// Camera Translator (#/camera): photograph a Hebrew sign or menu and see the English drawn over the Hebrew, on the photo.
// mount(root, ctx) -> unmount. Loaded lazily by the router; nothing here is in the first-install precache.
//
// Everything runs in the browser: the app's own Hebrew reader, the sign word list, the app phrasebook and dictionary.
// There is no server and no upload. Every photo is redrawn through a canvas first, which drops location and camera
// details, so a saved translated photo carries none. Nothing is stored: the photo is gone when the screen closes.
// The four-letter name is never drawn, shown as text or spoken: such a line is left as photographed.
import { h, heSpan, deviceVoiceState, medal } from '../shell/ui.js';
import { rimonSays } from '../shell/rimon-inline.js';
import { speechSafeText } from '../shell/names.js';
import { isPointed } from '../photo/hebrew.js';
import { createGlossary, createDictionary, wordBreakdown, percentBox, sourceLabel, MAX_PHOTO_SIDE, HELD_NOTE } from './camera-model.js';
import { loadGlossaryData, loadPhrasebook, loadDictionaryIndex } from './camera-client.js';

export const ON_DEVICE_NOTICE = 'Your photo stays on this device. It is read and translated here, in your browser, and nothing is sent anywhere. Common sign and menu words get the best results; other lines are translated word for word from the Aleph dictionary when every word is found.';
export const PACK_READY_NOTE = 'The Hebrew to English language pack is on this device, so lines outside the sign list are translated as whole lines.';
export const PACK_MISSING_NOTE = 'For whole-line translation of signs outside the sign list, add the Hebrew to English language pack on the Talk screen. It is a large download, so use Wi-Fi.';
export const ACCURACY_NOTICE = 'This reader has only been measured on computer-made sign images, not on real photos. Expect mistakes with glare, angles, small or decorative lettering. Do not rely on it for anything important.';

const CSS = `
.camera-tr{max-inline-size:46rem;margin-inline:auto;display:grid;gap:1rem}
.camera-tr figure{margin:0}
.camera-tr .row{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center}
.camera-tr .pick{position:relative;overflow:hidden;display:inline-flex;align-items:center;min-block-size:44px;block-size:auto;white-space:normal;cursor:pointer}
.camera-tr .pick input{position:absolute;inset:0;opacity:0;cursor:pointer;inline-size:100%;block-size:100%;min-block-size:0;margin:0;padding:0}
.camera-tr .pick:focus-within{outline:3px solid currentColor;outline-offset:2px}
.camera-tr .note{border-inline-start:4px solid var(--gold,#c9a227);padding:.4rem .8rem;margin:0}
.camera-tr .stage{position:relative;display:inline-block;max-inline-size:100%;line-height:0}
.camera-tr .stage img{display:block;max-inline-size:100%;block-size:auto;border-radius:6px}
.camera-tr .hit{position:absolute;background:transparent;border:2px solid transparent;border-radius:4px;padding:0;margin:0;cursor:pointer;min-block-size:0;min-inline-size:0}
.camera-tr .hit:hover,.camera-tr .hit:focus-visible,.camera-tr .hit[aria-pressed="true"]{border-color:var(--gold,#c9a227);box-shadow:0 0 0 2px rgba(0,0,0,.55)}
.camera-tr .detail{display:grid;gap:.4rem}
.camera-tr .detail .he{font-size:1.9rem}
.camera-tr .words{display:grid;gap:.5rem;padding:0;margin:0;list-style:none}
.camera-tr .words li{display:grid;gap:.15rem;padding:.4rem 0;border-block-start:1px solid var(--line,#d7d0c4)}
.camera-tr .words .he{font-size:1.4rem}
.camera-tr .regions{display:flex;flex-wrap:wrap;gap:.5rem;padding:0;margin:0;list-style:none}
.camera-tr button,.camera-tr a.btn{min-block-size:44px}
`;

function styleOnce(doc) {
  if (doc.getElementById('camera-tr-style')) return;
  const s = doc.createElement('style'); s.id = 'camera-tr-style'; s.textContent = CSS; doc.head?.append(s);
}

/** Redraw a picked photo through a canvas: upright, at most 2000 px on the long side, JPEG, no metadata. */
export async function cleanPhoto(file, doc = document) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { bmp = await createImageBitmap(file); }
  const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = Object.assign(doc.createElement('canvas'), { width: Math.max(1, Math.round(bmp.width * scale)), height: Math.max(1, Math.round(bmp.height * scale)) });
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close?.();
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.9));
  if (!blob) throw new Error('could not prepare the photo');
  return { blob, width: canvas.width, height: canvas.height };
}

export function mount(root, ctx = {}) {
  const doc = root.ownerDocument; const win = doc.defaultView;
  styleOnce(doc);
  const urls = new Set();
  const urlOf = new WeakMap();   // one object URL per picture, revoked when a new photo is taken or the view closes
  const objectUrl = (blob) => { let u = urlOf.get(blob); if (!u) { u = URL.createObjectURL(blob); urlOf.set(blob, u); urls.add(u); } return u; };
  const dropUrls = () => { for (const u of urls) URL.revokeObjectURL(u); urls.clear(); };
  let glossary = null; let engine = null; let photo = null; let result = null; let showing = 'english'; let selected = null; let alive = true;

  // The Hebrew to English language pack (shared with the Talk screen): used when it is already on this device; never downloaded from here.
  /** @type {((he:string)=>Promise<string|{en:string, source:string}>)|null} */
  let translator = ctx.cameraTranslator || null;
  let packReady = !!ctx.cameraTranslator;
  const packNote = h('p', { class: 'muted camera-pack', role: 'note', hidden: true });
  const armPack = async () => {
    if (translator || typeof fetch !== 'function') return;
    // Sentences of the lessons with their English (data/talk/tm): answered with or without a pack. Fetched only when a line is looked up.
    /** @type {any} */ let memory = null;
    try { memory = (await import('../talk/nmt/memory.js')).sharedMemory(); } catch { memory = null; }
    const fromMemory = async (he) => { const hit = memory ? await memory.lookup(he) : null; return hit && hit.en ? { en: hit.en, source: 'lesson-sentence' } : null; };
    if (memory) translator = async (he) => (await fromMemory(he)) || '';
    if (typeof Worker !== 'function' || typeof caches === 'undefined') return;
    try {
      const [{ sharedPack }, { finishLine }, { HQ_PACK }] = await Promise.all([import('../talk/nmt/client.js'), import('../talk/nmt/postedit.js'), import('../talk/nmt/pack.js')]);
      const pack = sharedPack();
      // The high-quality pack answers when it is on this device; otherwise the ordinary one. Neither is downloaded from here.
      let ready = false;
      try { const hq = await pack.state(HQ_PACK); if (hq.ready && hq.offered !== false) ready = await pack.load(HQ_PACK); } catch { /* no such pack in the list */ }
      if (!alive) return;
      if (!ready) {
        const st = await pack.state('he-en');
        if (!alive) return;
        if (!st.ready) { packNote.hidden = false; packNote.replaceChildren(PACK_MISSING_NOTE + ' ', h('a', { href: '#/talk' }, 'Open Talk')); return; }
        if (!(await pack.load('he-en')) || !alive) return;
      }
      let terms = null; try { terms = await (await fetch(new URL('../../data/talk/terms.json', import.meta.url))).json(); } catch { /* optional */ }
      translator = async (he) => (await fromMemory(he)) || finishLine(await pack.translate('he-en', he), he, 'he-en', terms);
      packReady = true;
      packNote.hidden = false; packNote.textContent = PACK_READY_NOTE;
    } catch { /* no pack list (offline and nothing kept): the word list, the lesson sentences and the dictionary still work */ }
  };
  const status = h('p', { class: 'camera-status', role: 'status', 'aria-live': 'polite' });
  const modeNote = h('p', { class: 'note camera-mode', role: 'note' }, ON_DEVICE_NOTICE);
  const takeInput = h('input', { type: 'file', accept: 'image/*', capture: 'environment', 'aria-label': 'Take a photo' });
  const chooseInput = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', 'aria-label': 'Choose a photo' });
  const sampleBtn = h('button', { type: 'button', class: 'btn secondary', id: 'camera-sample' }, 'Try A Sample Sign');
  // Live camera: a viewfinder that says what to fix and takes the photo once it is sharp and steady (src/photo/live-capture.js).
  // Same test as liveCameraAvailable() in live-capture.js, inline so that module loads only when Live Camera is pressed.
  const liveOk = ctx.liveCapture !== false && (ctx.liveCapture || (!!win?.navigator?.mediaDevices?.getUserMedia && win?.isSecureContext !== false));
  const liveBtn = liveOk ? h('button', { type: 'button', class: 'btn', id: 'camera-live' }, 'Live Camera') : null;
  const liveSlot = h('div', { class: 'camera-live' });
  let live = null;
  const out = h('div', { class: 'camera-out' });
  const helper = rimonSays('Point me at a sign. We will read it together.', { action: 'point', size: 96 });
  const wrap = h('section', { class: 'card camera-tr', 'aria-labelledby': 'view-title' },
    h('h1', { id: 'view-title', tabindex: '-1' }, 'Camera Translator'),
    h('div', { class: 'alef-feature-hero' }, medal('home', 'camera', 54), helper.el),
    h('p', {}, 'Take a photo of a Hebrew sign or menu. The English is drawn over the Hebrew, right on your photo. Tap any line to hear the Hebrew and see how to say it.'),
    modeNote, packNote,
    h('div', { class: 'row' },
      liveBtn,
      h('label', { class: 'btn pick' }, 'Take A Photo', takeInput),
      h('label', { class: 'btn secondary pick' }, 'Choose A Photo', chooseInput),
      sampleBtn),
    liveSlot, status, out,
    h('p', { class: 'muted camera-accuracy', role: 'note' }, ACCURACY_NOTICE));
  root.replaceChildren(wrap);

  /** Speak Hebrew with the device voice. Returns 'yes' | 'unknown' (tried; the device may have no Hebrew voice) | 'no'. */
  const speak = (text) => {
    const synth = win?.speechSynthesis; const Utter = win?.SpeechSynthesisUtterance;
    const state = deviceVoiceState(synth, Utter);
    if (state === 'no') return 'no';
    const safe = speechSafeText(text);
    if (!safe.ok) return 'no';
    const u = new Utter(safe.text); u.lang = 'he-IL'; synth.cancel(); synth.speak(u); return state;
  };
  const VOICE_NOTE = { yes: 'Playing with this device\u2019s own voice. It is not a recorded voice.',
    unknown: 'Trying this device\u2019s own voice. If you hear nothing, this device has no Hebrew voice.',
    no: 'This device has no Hebrew voice, so it cannot play this.' };

  let translitFn; // loaded on first need: the app's own transliteration for text that carries vowel points
  const sayIt = async (r) => {
    if (r.translit) return r.translit;
    if (r.he && isPointed(r.he)) {
      if (translitFn === undefined) { try { translitFn = (await import('../pronunciation/transliterate.js')).transliterate || null; } catch { translitFn = null; } }
      try { if (translitFn) return translitFn(r.he, { scheme: 'siddur', tradition: 'israeli' }); } catch { /* fall through */ }
    }
    return null;
  };

  // Word-by-word help: the second layer, opened on request. It loads the app's own dictionary the first time (about 0.9 MB).
  let dictionary = null;
  const getDictionary = async () => {
    if (!dictionary) { try { dictionary = createDictionary(ctx.cameraDictionary || await loadDictionaryIndex()); } catch { dictionary = createDictionary(null); } }
    return dictionary;
  };
  const KIND_NOTE = { 'sign-list': 'From the built-in sign word list.', dictionary: 'From the Aleph dictionary.', unknown: 'Not in the Aleph dictionary as written.', number: '',
    joined: 'This may be the joined form of the word shown here (the form a noun takes before another noun, as in \u201cstation of\u201d). Check it against the sign.',
    plural: 'This may be the plural of the word shown here. Check it against the sign.' };
  const showWords = async (r, btn) => {
    const box = btn.closest('.camera-detail')?.querySelector('.camera-words'); if (!box) return;
    btn.setAttribute('disabled', ''); box.replaceChildren(h('p', { class: 'muted' }, 'Looking up each word…'));
    await getDictionary();
    if (!alive) return;
    const words = wordBreakdown(r.he, glossary, dictionary).filter((w) => w.kind !== 'number');
    const item = (w) => {
      const first = w.senses[0];
      const more = w.senses.length > 1 ? `This spelling can also be: ${w.senses.slice(1).map((x) => `${x.translit || x.he} (${x.en})`).join('; ')}.` : '';
      const note = w.kind === 'prefix' ? `The first letter ${w.prefix.letter} may be the prefix \u201c${w.prefix.meaning}\u201d, joined to the word shown here. Check it against the sign.` : KIND_NOTE[w.kind];
      return h('li', {},
        h('span', {}, heSpan(first ? first.he : w.word)),
        first ? h('span', {}, first.translit ? h('strong', {}, `${first.translit}: `) : null, first.en) : null,
        h('span', { class: 'muted' }, [note, more].filter(Boolean).join(' ')),
        h('span', {}, h('button', { type: 'button', class: 'btn secondary', onclick: (e) => { const s = speak(first ? first.he : w.word); e.currentTarget.nextSibling.textContent = ` ${VOICE_NOTE[s]}`; } }, 'Hear This Word'), h('span', { class: 'muted', role: 'status' })));
    };
    box.replaceChildren(h('h3', {}, 'Word By Word'),
      words.length ? h('ul', { class: 'words' }, ...words.map(item)) : h('p', { class: 'muted' }, 'There are no words to look up on this line.'),
      h('p', { class: 'muted' }, 'Signs are written without vowel points, so one spelling can be more than one word. The most common one is shown first.'));
    btn.removeAttribute('disabled');
  };

  const detail = h('div', { class: 'card detail camera-detail', role: 'region', 'aria-live': 'polite', 'aria-label': 'Selected line' });
  const showDetail = async (r, autoplay) => {
    selected = r.id;
    for (const b of out.querySelectorAll('.hit, .camera-region-btn')) b.setAttribute('aria-pressed', String(b.dataset.region === r.id));
    if (r.held) { detail.replaceChildren(h('p', {}, HELD_NOTE)); return; }
    const audioNote = h('p', { class: 'muted', role: 'status' });
    const hear = () => { audioNote.textContent = VOICE_NOTE[speak(r.pointed || r.he)]; };
    const wordsBox = h('div', { class: 'camera-words', 'aria-live': 'polite' });
    const say = await sayIt(r);
    if (!alive || selected !== r.id) return;
    // Vowel marks from the optional packs (src/nikud): offered for a line that came without points, when a pack is on this device.
    const heLine = h('p', {}, heSpan(r.pointed || r.he));
    const marksBox = h('div', { class: 'camera-marks' });
    if (!r.pointed && !isPointed(r.he)) import('../nikud/panel.js').then((m) => {
      if (!alive || selected !== r.id) return;
      const sounds = h('div', {});
      const c = m.marksControl({ getText: () => r.he, settings: ctx.settings,
        show: (got) => { heLine.replaceChildren(heSpan(got.text)); sounds.replaceChildren(...m.soundLines(got)); } });
      marksBox.append(c.el, sounds); c.refresh();
    }).catch(() => { /* no vowel-mark code in this copy of the site */ });
    detail.replaceChildren(...[
      heLine, marksBox,
      say ? h('p', {}, h('strong', {}, 'Sounds like: '), say) : h('p', { class: 'muted' }, 'This line has no vowel points and is not in the built-in word list, so a reliable way to say it cannot be shown.'),
      r.en ? h('p', {}, h('strong', {}, 'English: '), r.en) : h('p', {}, 'No English is available for this line here.'),
      r.en ? h('p', { class: 'muted' }, sourceLabel(r.translationSource)) : null,
      r.partial ? h('p', { class: 'muted camera-partial' }, 'Part of this line could not be read, so the English may be incomplete.') : null,
      h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', onclick: hear }, 'Hear The Hebrew'),
        h('button', { type: 'button', class: 'btn secondary camera-words-btn', onclick: (e) => showWords(r, e.currentTarget) }, 'Word By Word')),
      audioNote, wordsBox].filter(Boolean));
    if (autoplay) hear();
  };

  const render = () => {
    out.replaceChildren();
    if (!result) return;
    const english = result.blob && showing === 'english';
    const img = h('img', { src: objectUrl(english ? result.blob : photo.blob), width: String(result.width), height: String(result.height),
      alt: english ? 'Your photo with the Hebrew replaced by English' : 'Your photo as taken' });
    const stage = h('div', { class: 'stage' }, img);
    result.regions.forEach((r, i) => {
      const p = percentBox(english ? r.box : (r.boxOriginal || r.box), result.width, result.height);
      const label = r.held ? `Line ${i + 1}: sacred text` : `Line ${i + 1}: ${r.en || 'not translated'}. Hear the Hebrew.`;
      const b = h('button', { type: 'button', class: 'hit', 'data-region': r.id, 'aria-label': label, 'aria-pressed': 'false', onclick: () => showDetail(r, !r.held) });
      b.style.left = p.left; b.style.top = p.top; b.style.width = p.width; b.style.height = p.height;
      stage.append(b);
    });
    for (const n of result.notices) out.append(h('p', { class: 'note' }, n));
    out.append(h('figure', { class: 'camera-figure' }, stage,
      h('figcaption', { class: 'muted' }, 'Read and translated on this device.')));
    const controls = h('div', { class: 'row' });
    if (result.blob) {
      controls.append(h('button', { type: 'button', class: 'btn secondary', id: 'camera-toggle', 'aria-pressed': String(showing === 'original'),
        onclick: () => { showing = showing === 'english' ? 'original' : 'english'; const keep = selected; render(); if (keep) { const r = result.regions.find((x) => x.id === keep); if (r) showDetail(r, false); } out.querySelector('#camera-toggle')?.focus(); } },
      showing === 'english' ? 'Show The Original' : 'Show The English'));
      controls.append(h('a', { class: 'btn secondary', href: objectUrl(result.blob), download: 'aleph-translated-photo.jpg' }, 'Save The Translated Photo'));
    }
    out.append(controls);
    if (result.regions.length) {
      out.append(h('h2', {}, 'Lines Found'),
        h('ul', { class: 'regions' }, ...result.regions.map((r, i) => h('li', {},
          h('button', { type: 'button', class: 'btn secondary camera-region-btn', 'data-region': r.id, 'aria-pressed': 'false', onclick: () => showDetail(r, !r.held) },
            r.held ? `${i + 1}. Sacred text` : `${i + 1}. ${r.en || 'Not translated'}`)))),
        detail);
      detail.replaceChildren(h('p', { class: 'muted' }, 'Tap a line on the photo, or a button above, to hear the Hebrew and see how to say it.'));
    }
    out.dataset.done = '1';
  };

  const fail = (message) => { status.textContent = message; out.dataset.done = '1'; };

  const runOnDevice = async () => {
    if (!photo) return;
    out.dataset.done = ''; status.textContent = 'Reading the photo on this device… The first time, this downloads about 5 MB.';
    out.replaceChildren(h('figure', {}, h('img', { src: objectUrl(photo.blob), width: String(photo.width), height: String(photo.height), alt: 'Your photo as taken', style: 'max-inline-size:100%;block-size:auto;border-radius:6px' })));
    try {
      const { translateOnDevice } = await import('./on-device.js');
      const fixer = ctx.cameraFixer !== undefined ? ctx.cameraFixer : await (await import('../handcheck/ocr-fix.js')).loadFix();
      const r = await translateOnDevice(photo.blob, { glossary, engine: ctx.cameraEngine || engine || undefined, doc, dictionaryLoader: getDictionary, translator: translator || undefined, fixer,
        onProgress: (m) => { if (alive && m?.status) status.textContent = `Reading on this device: ${m.status}${typeof m.progress === 'number' ? ` ${Math.round(m.progress * 100)}%` : ''}`; } });
      engine = r.engine;
      if (!alive) return;
      result = r; showing = 'english'; selected = null; status.textContent = ''; render();
    } catch { if (alive) fail('This photo could not be read on this device. Try a clearer, closer photo.'); }
  };

  const take = async (file) => {
    if (!file) return;
    dropUrls(); result = null; selected = null; out.dataset.done = ''; out.replaceChildren();
    status.textContent = 'Preparing the photo…';
    try { photo = await cleanPhoto(file, doc); } catch { photo = null; fail('That file could not be opened as a photo. Please choose a JPEG or PNG picture.'); return; }
    if (!alive) return;
    if (!glossary) { try { glossary = createGlossary(ctx.cameraGlossary || await loadGlossaryData(), { phrasebook: await loadPhrasebook() }); } catch { glossary = createGlossary({ entries: [] }); } }
    runOnDevice();
  };
  const onTake = () => { take(takeInput.files?.[0]); takeInput.value = ''; };
  const onChoose = () => { take(chooseInput.files?.[0]); chooseInput.value = ''; };
  takeInput.addEventListener('change', onTake); chooseInput.addEventListener('change', onChoose);
  liveBtn?.addEventListener('click', async () => {
    if (live) return;
    liveBtn.setAttribute('disabled', '');
    try {
      const open = ctx.liveCapture?.open || (await import('../photo/live-capture.js')).openLiveCapture;
      live = await open({ doc, announce: (t) => { status.textContent = t; },
        onPhoto: (blob) => { live = null; liveBtn.removeAttribute('disabled'); take(blob); },
        onClose: () => { live = null; liveBtn.removeAttribute('disabled'); liveBtn.focus?.(); } });
      if (!alive) { live.close(); live = null; return; }
      liveSlot.replaceChildren(live.el);
    } catch (e) { live = null; liveBtn.removeAttribute('disabled'); status.textContent = e?.message || 'The camera could not be opened. You can still take or choose a photo.'; }
  });
  sampleBtn.addEventListener('click', async () => {
    sampleBtn.setAttribute('disabled', '');
    try {
      const r = await fetch(new URL('../../data/camera/sample-sign.jpg', import.meta.url));
      if (!r.ok) throw new Error('missing');
      await take(await r.blob());
    } catch { status.textContent = 'The sample sign could not be loaded. You can still take or choose a photo.'; }
    sampleBtn.removeAttribute('disabled');
  });

  armPack().finally(() => { if (alive) wrap.dataset.pack = packReady ? 'ready' : 'none'; });
  wrap.dataset.mode = 'device';

  // Word notes on tapped Hebrew: only when the Words language pack is already on this device (src/words/anywhere.js, lazy).
  let offWords = () => {};
  import('../words/anywhere.js').then((m) => m.armIfPackReady(root, h)).then((off) => { if (alive) offWords = off; else off(); }).catch(() => {});

  return () => {
    alive = false; offWords();
    try { live?.close(); } catch { /* ignore */ } live = null;
    takeInput.removeEventListener('change', onTake); chooseInput.removeEventListener('change', onChoose);
    try { win?.speechSynthesis?.cancel(); } catch { /* ignore */ }
    try { engine?.terminate?.(); } catch { /* ignore */ }
    dropUrls(); photo = null; result = null; root.textContent = '';
  };
}
