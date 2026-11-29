import { signalRimon } from '../shell/rimon-events.js';
// Hebrew Word Finder: day-zero word recognition with a real sourced lexicon.
// One tap to hear, one tap to find. No timers, typing, lives or penalties.
import { h, heSpan } from '../shell/ui.js';
import { FIRST_WORDS } from '../lib/counts.js';
import { speak, loadGameImages, GAME_ENV, playRecordedClip, hasRecordedClip } from './engine.js';
import { castEnvNode } from './cast-env.js';
import { recordScore } from './scores.js';
import { sfx } from '../audio/sfx.js';
import { isAudioFree } from '../shell/audiofree.js';
import { STORE_KEY, TOPIC_FIRST, TOPIC_ALL, ROUND_SIZE,
  LEVEL_DESCRIPTIONS, assertWordBank, recordFound, nextRound, choiceWords } from './wordfinder.model.js';

const DATA_URL = new URL('../../data/games/firstwords.json', import.meta.url);

/** D6 (lane games-books): #/wordfinder-listen plays the same game by ear: no English and no sounds-like line until the word is found,
 *  only words whose clip plays from a file, and its finds are kept apart (games.wordfinder-listen.v1). */
export const LISTEN_KEY = 'games.wordfinder-listen.v1';
export const isListenMode = (ctx) => ctx?.query?.listen === '1' || ctx?.route?.query?.listen === '1';

export function mount(root, ctx) {
  const leaveSfx = sfx.enter(ctx);
  const listen = isListenMode(ctx);
  const KEY = listen ? LISTEN_KEY : STORE_KEY;
  let alive = true;
  let englishSpeech = null, englishTimer;
  let bank = [], found = { version: 1, found: [], rounds: 0 };
  let topic = TOPIC_FIRST, deck = [], index = 0, phase = 'loading';
  let wrong = new Set(), hint = false, roundChoices = [], lastClean = true;
  const status = h('p', { class: 'wf-status', role: 'status', 'aria-live': 'polite' }, 'Getting your first words ready…');
  const sound = h('p', { class: 'wf-sound muted', role: 'status', 'aria-live': 'polite' });
  const progress = h('div', { class: 'wf-progress', role: 'group', 'aria-label': 'Your word-finding progress' });
  const stage = h('div', { class: 'wf-stage' });
  const more = h('div', { class: 'wf-menu' });

  root.replaceChildren(h('article', { class: 'card game-card wf-game' },
    h('div', { class: 'wf-eyebrow' }, listen ? 'LISTENING · BY EAR' : 'LEVEL 2 OF 9 · YOUR FIRST WORDS'),
    h('h1', { id: 'view-title', tabindex: '-1' }, listen ? 'Word Finder: Listening ' : 'Hebrew Word Finder ', heSpan('מִלָּה')),
    h('div', { class: 'wf-artifact', 'aria-hidden': 'true' }),
    h('p', { class: 'wf-intro' }, listen ? 'Hear a word, then find it among the Hebrew words. No English and no sounds-like help until you find it. Only words with a clip are used.' : 'Never heard Hebrew before? You belong here. Listen, look at the letters, then find the same word. You do not need to read yet.'),
    listen ? null : h('p', { class: 'muted' }, 'New to the letters? ', h('a', { href: '#/letters' }, 'Meet them first →')),
    listen ? null : h('p', { class: 'muted' }, h('a', { href: '#/wordfinder-listen' }, 'Play by ear: Word Finder Listening →')),
    h('p', { class: 'muted' }, 'Hebrew reads right to left ←. The dots help with sounds. Every word has an English meaning.'),
    progress, status, sound, stage, more,
    h('p', { class: 'muted wf-source' },
      `${FIRST_WORDS} words · 5 words per round`)));

  // The treasure-map backdrop made for this game (approved art, decorative
  // only — never a word cue). A missing picture leaves the page as it was.
  loadGameImages(ctx).then((R) => {
    if (!alive) return;
    const env = castEnvNode(h, R, 'wordfinder', GAME_ENV.wordfinder);
    const host = status.parentElement;
    if (env && host) host.insertBefore(env, status);
  }).catch(() => {});

  const current = () => deck[index];
  // Replacing the choice grid otherwise drops keyboard focus after a miss or hint.
  function focusStage(selector) {
    const target = stage.querySelector(selector);
    try { target?.focus?.({ preventScroll: true }); }
    catch { try { target?.focus?.(); } catch { /* no focus API in small test DOM */ } }
  }
  function focusNextChoice() {
    const candidates = stage.querySelectorAll?.('button.wf-choice') || stage.queryAll?.('button.wf-choice') || [];
    const next = [...candidates].find((node) => node.getAttribute('disabled') === null);
    try { next?.focus?.({ preventScroll: true }); }
    catch { try { next?.focus?.(); } catch { /* unsupported focus API */ } }
  }
  const audioOff = () => isAudioFree(ctx);
  function persist(word) {
    found = recordFound(found, word.id, bank);
    try { ctx?.store?.set?.(KEY, found); } catch { /* private mode: session remains playable */ }
  }
  function updateProgress() {
    const count = found.found.length;
    progress.replaceChildren(
      h('span', { class: 'wf-progress-label' }, listen ? `${count} / ${bank.length} words with a clip found by ear on this device` : count + ' / ' + FIRST_WORDS + ' words found on this device'),
      h('span', { class: 'wf-track', role: 'progressbar', 'aria-label': 'Words found', 'aria-valuemin': '0', 'aria-valuemax': String(FIRST_WORDS), 'aria-valuenow': String(count) },
        h('span', { class: 'wf-track-fill', style: 'width:' + (100 * count / FIRST_WORDS).toFixed(1) + '%' })));
  }
  function stopEnglish() {
    clearTimeout(englishTimer);
    if (!englishSpeech) return;
    englishSpeech = null;
    globalThis.speechSynthesis?.cancel();
  }
  function englishReadAloud(word) {
    stopEnglish();
    if (audioOff()) { sound.textContent = 'Audio is off in your Aleph settings.'; return; }
    const synth = globalThis.speechSynthesis, Ctor = globalThis.SpeechSynthesisUtterance;
    const unavailable = 'English read-aloud is unavailable. The meaning is written on the card.';
    if (!synth || !Ctor) { sound.textContent = unavailable; return; }
    try {
      synth.cancel();
      const speech = new Ctor(word.en + '. ' + word.use);
      englishSpeech = speech;
      speech.lang = 'en-CA';
      speech.rate = 0.85;
      const say = message => { if (alive && current()?.id === word.id) sound.textContent = message; };
      const finish = message => {
        if (englishSpeech !== speech) return;
        clearTimeout(englishTimer);
        englishSpeech = null;
        say(message);
      };
      speech.onstart = () => {
        if (englishSpeech !== speech) return;
        clearTimeout(englishTimer);
        say('English meaning playing through your device voice.');
      };
      speech.onend = () => finish('English meaning finished.');
      speech.onerror = () => finish(unavailable);
      say('Requesting an English device voice…');
      englishTimer = setTimeout(() => { finish(unavailable); synth.cancel(); }, 4500);
      synth.speak(speech);
    } catch { stopEnglish(); sound.textContent = unavailable; }
  }
  async function hebrewReadAloud(word) {
    stopEnglish();
    if (audioOff()) { sound.textContent = 'Audio is off in your Aleph settings.'; return; }
    const result = await speak(ctx, word.he, { kind: 'word', id: word.id,
      onStatus: (message) => { if (alive && current()?.id === word.id) sound.textContent = message; } });
    if (!alive || current()?.id !== word.id) return;
    if (result?.source === 'file') sound.textContent = 'Hebrew audio played from the Aleph library.';
    else if (result?.source === 'tts-fallback') sound.textContent = 'Spoken with your device’s Hebrew voice.';
    else sound.textContent = result?.message || 'No Hebrew audio available; use the pointed text and pronunciation guide.';
  }
  /** Listening mode: the word's own clip only (never the device voice). */
  async function playWord(word) {
    if (!word) return;
    if (audioOff()) { sound.textContent = 'Audio is off in your Aleph settings, so the listening game cannot play.'; return; }
    const ok = await playRecordedClip(ctx, 'word', word.id);
    if (alive && current()?.id === word.id) sound.textContent = ok ? 'Playing the word.' : 'The clip did not play. Tap Play the word again.';
  }
  function hearingButtons(word) {
    return h('div', { class: 'wf-actions' },
      h('button', { type: 'button', class: 'btn wf-hear', onclick: () => void hebrewReadAloud(word) }, 'Hear the Hebrew'),
      h('button', { type: 'button', class: 'btn secondary wf-meaning', onclick: () => englishReadAloud(word) }, 'Hear the meaning'));
  }
  function wordCard(word, heading) {
    return h('section', { class: 'wf-word-card' },
      h('p', { class: 'wf-step' }, heading),
      h('div', { class: 'wf-word-large' }, heSpan(word.he, 'he wf-hebrew')),
      h('p', { class: 'wf-translation' }, word.en),
      h('p', { class: 'wf-say' }, 'Say it: ', h('strong', {}, word.translit)),
      h('p', { class: 'wf-usage' }, 'Where you use it: ' + word.use));
  }
  function newRound(nextTopic = topic) {
    topic = nextTopic;
    deck = nextRound(bank, found, topic, ROUND_SIZE);
    index = 0;
    phase = deck.length ? 'learn' : 'empty';
    if (listen && deck.length) { phase = 'learn'; wrong = new Set(); hint = false; roundChoices = []; sound.textContent = ''; startFind(); playWord(current()); return; }
    wrong = new Set(); hint = false; roundChoices = [];
    sound.textContent = ''; paint();
  }
  function startFind() {
    if (!alive || phase !== 'learn') return;
    phase = 'find'; hint = false; wrong = new Set();
    roundChoices = choiceWords(bank, current(), 3);
    sound.textContent = ''; paint();
  }
  function choose(word) {
    if (!alive || phase !== 'find' || wrong.has(word.id)) return;
    const target = current();
    if (word.id !== target.id) {
      signalRimon('wrong');
      wrong.add(word.id);
      status.textContent = 'Good try! That is another word. You can try again, or tap “Show me”.';
      paint(false);
      focusNextChoice();
      return;
    }
    // C-01 (in miniature): only a clean find (no wrong pick first) is saved as found; after a miss the word comes back in a later round.
    const clean = wrong.size === 0;
    if (clean) persist(target);
    lastClean = clean;
    signalRimon('correct');
    sfx.play('success');
    phase = 'found';
    status.textContent = clean ? 'You found it on the first try! It counts as found.' : 'You found it. It does not count as found yet, because of the earlier pick: it will come back in a later round. There is no penalty for trying.';
    sound.textContent = '';
    paint();
    focusStage('button.wf-next');
  }
  function nextWord() {
    if (phase !== 'found') return;
    index++;
    if (index >= deck.length) {
      phase = 'done';
      found = { ...found, rounds: found.rounds + 1 };
      try { ctx?.store?.set?.(KEY, found); } catch { /* learner can continue without persistence */ }
      if (listen) recordScore(ctx?.store, 'wordfinder-listen', deck.filter((w) => found.found.includes(w.id)).length * 10, 0);
    } else phase = 'learn';
    if (listen && phase === 'learn') { startFind(); playWord(current()); focusStage('button.wf-hear'); return; }
    hint = false; wrong = new Set(); roundChoices = [];
    sound.textContent = '';
    paint();
    if (phase === 'done') focusStage('button.wf-next');
    else focusStage('button.wf-hear');
  }
  function menuNode() {
    const themes = [...new Set(bank.map((word) => word.theme))];
    const selected = topic;
    const options = [[TOPIC_FIRST, 'My first 24 words'], [TOPIC_ALL, `All ${FIRST_WORDS} words`],
      ...themes.map((theme) => [theme, theme])];
    return h('details', { class: 'wf-explore' },
      h('summary', {}, 'Explore more gentle word groups'),
      h('p', { class: 'muted' }, 'Every group is available now. You can return to the first 24 at any time.'),
      h('div', { class: 'wf-topic-list' }, ...options.map(([value, label]) =>
        h('button', { type: 'button', class: 'wf-topic', 'aria-pressed': value === selected ? 'true' : 'false',
          onclick: () => newRound(value) }, label))));
  }
  function paint(resetStatus = true) {
    if (!alive || !bank.length) return;
    updateProgress();
    more.replaceChildren(menuNode());
    if (phase === 'empty') { stage.replaceChildren(h('p', {}, 'This group has no words. Choose another group below.')); return; }
    if (phase === 'done') {
      const names = [...new Set(deck.map((word) => word.en))];
      status.textContent = 'Five words explored. Keep your first wins!';
      stage.replaceChildren(h('section', { class: 'wf-complete' },
        h('p', { class: 'wf-finish-symbol', 'aria-hidden': 'true' }, '✦'),
        h('h2', {}, 'You found your Hebrew words!'),
        h('p', {}, names.join(' · ')),
        h('p', {}, 'You can continue with five new words, or practice the same ones again.'),
        h('button', { type: 'button', class: 'btn wf-next', onclick: () => newRound() }, 'Find five more words'),
        h('a', { class: 'btn secondary', href: '#/games' }, 'See games for Levels 1–9')));
      return;
    }
    const word = current();
    const countText = 'Word ' + (index + 1) + ' of ' + deck.length;
    if (phase === 'learn') {
      if (resetStatus) status.textContent = countText + ' · 1. LOOK & LISTEN';
      stage.replaceChildren(
        wordCard(word, '1 · Meet your word'),
        hearingButtons(word),
        h('p', { class: 'wf-reassure' }, 'Look at the shapes. You do not have to memorise everything.'),
        h('button', { type: 'button', class: 'btn wf-next', onclick: startFind }, 'Now find this word →'));
    } else if (phase === 'find') {
      if (resetStatus) status.textContent = countText + ' · 2. FIND';
      stage.replaceChildren(
        h('section', { class: 'wf-find-header' },
          h('p', { class: 'wf-step' }, '2 · Find the same Hebrew word'),
          ...(listen ? [h('p', { class: 'wf-prompt' }, 'Find the word you heard.')] : [h('p', { class: 'wf-prompt' }, 'Find: ', h('strong', {}, word.en)),
            h('p', { class: 'wf-say' }, 'It sounds like: ', h('strong', {}, word.translit))]),
          hint ? h('div', { class: 'wf-hint' }, 'Look for these shapes: ', heSpan(word.he, 'he wf-hint-he')) : null),
        listen ? h('div', { class: 'wf-actions' }, h('button', { type: 'button', class: 'btn wf-hear', onclick: () => void playWord(word) }, 'Play the word again')) : hearingButtons(word),
        h('div', { class: 'wf-choices', role: 'group', 'aria-label': 'Choose the matching Hebrew word' },
          ...roundChoices.map(choice => h('button', {
            type: 'button',
            class: 'wf-choice' + (hint && choice.id === word.id ? ' wf-glow' : '') + (wrong.has(choice.id) ? ' wf-not-yet' : ''),
            disabled: wrong.has(choice.id),
            onclick: () => choose(choice)
          }, heSpan(choice.he, 'he wf-choice-he'), wrong.has(choice.id) ? h('span', { class: 'wf-choice-hint' }, 'Try another') : null))),
        h('button', { type: 'button', class: 'btn secondary wf-show', onclick: () => { hint = true; status.textContent = 'A little help: the matching shapes are highlighted in gold.'; paint(false); focusStage('button.wf-glow'); } }, 'Show me a hint'),
        listen ? null : h('button', { type: 'button', class: 'btn secondary wf-back', onclick: () => { phase = 'learn'; paint(); focusStage('button.wf-next'); } }, 'Look at the word again'));
    } else if (phase === 'found') {
      stage.replaceChildren(
        wordCard(word, lastClean ? '✦ You found it!' : '✦ You found it (not counted yet)'),
        hearingButtons(word),
        h('p', { class: 'wf-reassure' }, lastClean ? 'That is one more real word you can recognise.' : 'Pick it first time in a later round and it counts as found.'),
        h('button', { type: 'button', class: 'btn wf-next', onclick: nextWord }, index + 1 === deck.length ? 'Finish this round ✓' : 'Next word →'));
    }
  }

  (async () => {
    try {
      const loader = ctx?.fetchFn || globalThis.fetch;
      if (typeof loader !== 'function') throw new Error('No local data access');
      const response = await loader(DATA_URL);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      bank = assertWordBank(await response.json());
      if (listen) {
        bank = bank.filter((w) => hasRecordedClip(ctx, 'word', w.id));
        if (bank.length < 4) { status.textContent = audioOff() ? 'Audio is off in your Aleph settings, so the listening game cannot play.' : 'Not enough words have a clip that plays on this device yet.'; stage.replaceChildren(h('a', { class: 'btn', href: '#/wordfinder' }, 'Play Word Finder with English help')); return; }
      }
      if (!alive) return;
      try { found = recordFound(ctx?.store?.get?.(KEY), '', bank); }
      catch { found = { version: 1, found: [], rounds: 0 }; }
      status.textContent = 'Ready. Your first Hebrew word is waiting.';
      newRound(TOPIC_FIRST);
    } catch {
      if (!alive) return;
      status.textContent = 'The word bank could not be opened on this device.';
      stage.replaceChildren(h('p', {}, 'Try again online or use the First 10 Minutes lesson.'),
        h('a', { class: 'btn', href: '#/firstday' }, 'Start your first 10 minutes'));
    }
  })();
  return () => {
    alive = false;
    stopEnglish();
    try { leaveSfx?.(); } catch { /* optional SFX */ }
  };
}
