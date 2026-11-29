// Shell audio: wraps lane 4's player (src/audio/player.js) with the manifest and an honest status indicator.
// The wrapper keeps the player's interface (play, playSequence, has, status, stop) and publishes what is actually
// being used for sound: a recorded file, the browser's text-to-speech voice, or nothing.
// Status wording comes from ./audio-labels.js (one table for every screen and report).
import { READ_INSTEAD, STARTUP_MS } from '../audio/hebrew-speech.js';
import { respell } from '../pronunciation/forTradition.js';
import { fileLabel, isSyntheticStatus, STATUS_LABELS, PLAYS_ISRAELI } from './audio-labels.js';
import { spokenClips } from './audio-truth.js';
import { gameMusic } from '../audio/music.js';
import { sfx } from '../audio/sfx.js';
import { mediaPolicy } from '../audio/policy.js';
import { chapterPlaybackRate } from '../audio/player.js';
export const REASONS = {
  'english-recording-unavailable': 'the English clip is unavailable',
  'no-hebrew-browser-voice': 'your browser has no Hebrew voice installed',
  'tts-pronunciation-mismatch': 'the browser voice only reads Israeli pronunciation and you chose another tradition',
  'no-speech-synthesis': 'this browser has no speech synthesis',
  'unknown-item': 'no audio entry exists for this item',
  'invalid-voice': 'invalid voice setting',
  'invalid-tradition': 'invalid pronunciation setting',
  'no-audio-support': 'this browser cannot play audio files',
  'speech-error': 'the browser voice reported an error',
  'checking audio...': 'still checking which clips are available',
};
const TRAD = { israeli: 'Israeli', sephardi: 'Sephardi', ashkenazi: 'Ashkenazi' };

/** Pure: summarise the manifest ({total, recorded, tts, playsIsraeli, missing}); playsIsraeli rows play the Israeli clip by rule. */
export function summarizeManifest(manifest) {
  const s = { total: manifest.length, recorded: 0, tts: 0, playsIsraeli: 0, missing: 0 };
  for (const e of manifest) { if (e.status === 'recorded') s.recorded++; else if (isSyntheticStatus(e.status)) s.tts++; else if (e.status === PLAYS_ISRAELI) s.playsIsraeli++; else s.missing++; }
  return s;
}

/** Pure: status text for the indicator from a player plan/result. */
export function describeResult(r, congregation = 'israeli') {
  if (!r) return { mode: 'none', text: '' };
  if (r.readingHint) return { mode: 'none', text: r.readingHint };
  if (r.source === 'file') {
    return { mode: 'file', text: `Sound: ${fileLabel(r.entryStatus, r.fileTradition || r.tradition, r.entrySource)} · ${TRAD[r.tradition || congregation] || r.tradition || congregation} reading shown · ${r.voice === 'm' ? 'Man (Ari)' : 'Woman (Noa)'}` };
  }
  if (r.held && r.source === 'tts-fallback') return { mode: 'tts', text: "This clip is held for review. Your device’s Hebrew voice reads the words." };
  if (r.held && r.source !== 'file' && r.played !== true) return { mode: 'none', text: 'This clip is held for review. This device has no Hebrew voice to read the words.' };
  if (r.source === 'tts-fallback' || r.played === true) {
    const mismatch = r.mismatch || (r.tradition && r.tradition !== 'israeli');
    return { mode: 'tts', text: `Your device chooses the voice${mismatch ? `. It uses Israeli pronunciation while you follow the ${TRAD[r.tradition] || r.tradition} reading` : ''}.` };
  }
  return { mode: 'none', text: `No sound: ${REASONS[r.reason] || r.reason || r.error || 'unavailable'}.` };
}

/** Status from a real media event. Clicking Play does not produce this line. */
export function playbackLine(ev, plan = ev || {}) {
  const who = plan.voice === 'm' ? 'Man (Ari)' : 'Woman (Noa)';
  const speed = ev?.rate === 0.7 ? ' Slow, 0.7×.' : ev?.rate === 1 || !Number.isFinite(ev?.rate) ? ' Normal speed.' : ` ${ev.rate}× speed.`;
  if (ev?.type === 'playing' && (plan.source === 'file' || ev?.source === 'file')) {
    return { mode: 'file', text: `Playing: ${fileLabel(plan.entryStatus, plan.fileTradition || plan.tradition, plan.entrySource)} · ${who}.${speed}` };
  }
  if (ev?.type === 'playing' && plan.held) return { mode: 'tts', text: `Playing with this device’s Hebrew voice. The clip is held for review.${speed}` };
  if (ev?.type === 'playing') return { mode: 'tts', text: `Playing with this device's Hebrew voice.${speed}` };
  if (ev?.type === 'your-turn') return { mode: 'idle', text: 'Your turn: say it.' };
  if (ev?.type === 'ended' && ev?.step === 'your-turn') return { mode: 'idle', text: 'Sound finished. Press Play to hear it again.' };
  if (ev?.type === 'ended' && ev?.step === 'first') return { mode: 'idle', text: 'Now slowly.' };
  if (ev?.type === 'ended') return { mode: 'idle', text: 'Sound finished.' };
  if (ev?.type === 'error') return { mode: 'none', text: 'The clip did not load.' };
  if (ev?.type === 'paused') return { mode: 'idle', text: 'Paused.' };
  if (ev?.type === 'waiting') return { mode: 'idle', text: 'Waiting for the clip…' };
  if (ev?.type === 'stopped') return { mode: 'idle', text: 'Sound stopped.' };
  return { mode: 'none', text: 'No sound: unavailable.' };
}

/**
 * iOS/Safari audio unlock. Mobile Safari only lets a page make sound after a user gesture, and the FIRST sound call must be
 * synchronous inside that gesture (our play() awaits the manifest first, so its first call is too late). This primes every engine
 * the player may use, once, from the first pointerdown/keydown: resumes an AudioContext when the browser has one (no-op without),
 * plays a muted empty Audio element, and speaks an empty utterance. Pure of the DOM; everything optional; never throws.
 * @param {any} [g] window-like @returns {() => {done:boolean, context:boolean, audio:boolean, speech:boolean}}
 */
export function createAudioUnlock(g = globalThis) {
  let done = false, ctx = null;
  return function unlock() {
    if (done) return { done: true, context: false, audio: false, speech: false };
    done = true;
    const out = { done: true, context: false, audio: false, speech: false };
    try {
      const AC = g?.AudioContext || g?.webkitAudioContext;
      if (typeof AC === 'function') {
        ctx = ctx || new AC();
        if (ctx.state === 'suspended' && typeof ctx.resume === 'function') { const p = ctx.resume(); if (p && typeof p.catch === 'function') p.catch(() => {}); }
        out.context = true;
      }
    } catch { /* no AudioContext here */ }
    try {
      if (typeof g?.Audio === 'function') {
        const a = new g.Audio(); a.muted = true;
        const p = typeof a.play === 'function' ? a.play() : null; if (p && typeof p.catch === 'function') p.catch(() => {});
        out.audio = true;
      }
    } catch { /* no audio element */ }
    try {
      const sp = g?.speechSynthesis, U = g?.SpeechSynthesisUtterance;
      if (sp && typeof sp.speak === 'function' && typeof U === 'function') { const u = new U(''); u.volume = 0; sp.speak(u); out.speech = true; }
    } catch { /* no speech */ }
    return out;
  };
}

const CHECKING = 'checking audio...';
const IDLE_TEXT = "Sound: the list has not been loaded yet."; // one short line: the sound bar is one line at 360px; Details explains
// The idle line. `summary` is the loaded list's own count (core manifest + word shard: only part of the clips); `shipped` is
// data/audio/summary.json, whose `spoken` field counts every synthetic speech clip on disk, including the book, arcade and
// opening-prayer clips that no manifest lists (tools/audio/summary.mjs). The number is read from there, never typed here.
const spokenLine = (shipped) => {
  const n = spokenClips(shipped);
  return n > 0
    ? `Sound: ${n.toLocaleString('en-US')} Hebrew clips in Ari's and Noa's voices.`
    : "Sound: Hebrew clips in Ari's and Noa's voices.";
};
const initialText = (summary, shipped = null) => (summary.recorded > 0
  ? { mode: 'idle', text: `Sound: ${summary.recorded} clips listed as "${STATUS_LABELS.recorded}" and ${summary.tts} as "${STATUS_LABELS.tts}"; anything else uses your browser's voice.` }
  : summary.tts > 0
    ? { mode: 'idle', text: spokenLine(shipped) }
    : { mode: 'idle', text: "No recordings yet. Uses your device's Hebrew voice, if it has one." });

/**
 * @param {{settings:any, manifest?:any[], loadManifest?:()=>Promise<any[]>, loadSummary?:()=>Promise<{recorded:number,tts:number}>, createAudio?:Function}} o
 * `loadSummary` (optional) reads the shipped data/audio/summary.json: when the list loads it supplies the clip count for the idle line;
 * when the list fails to load, a {recorded:0,tts:0} answer keeps the idle "No recordings yet" line.
 * Give `manifest` for an already-loaded list (state 'ready'), or `loadManifest` to resolve it lazily. Nothing is fetched at
 * creation: `manifestState` starts 'idle' (status text says no list is loaded). The first status()/has()/play()/playSequence()/
 * ensureManifest() moves it to 'checking' and starts the load; until it resolves has() is false and status() says "checking audio..."
 * for anything not already known to be a file, and play() waits for the list. A failed load gives 'offline' (retried on the next
 * play/ensureManifest, not on every status()). onNeed(fn) calls fn(kind) whenever something asks about a clip of that kind (the shell
 * uses it to load the word shard only when a word clip is asked about).
 */
export function createShellAudio({ settings, manifest, loadManifest, loadSummary, loadHolds, createAudio }) {
  let summary = summarizeManifest(manifest || []);
  const inner = createAudio({
    settings: {
      get voice() { return settings.get('voice'); },
      get congregation() { return settings.get('congregation'); },
      get clipRate() { return settings.get('clipRate'); },
      get echoMode() { return settings.get('echoMode'); },
    },
    manifest: manifest || [],
  });
  const subs = new Set(), mSubs = new Set();
  // Play lifecycle for the shared playing / finished / failed state on every control (src/shell/play-state.js, M-04).
  const playSubs = new Set(); let playToken = 0;
  const emitPlay = (ev) => { for (const f of playSubs) { try { f(ev); } catch { /* a listener must not break playback */ } } };
  const whyNot = (r) => (r?.fileError && r?.source !== 'tts-fallback' ? 'the recording did not load' : REASONS[r?.reason] || (r?.reason && !/^[a-z-]+$/.test(r.reason) ? r.reason : '') || '');
  const needSubs = new Set();
  let mstate = !manifest && typeof loadManifest === 'function' ? 'idle' : 'ready';
  let state = mstate === 'idle' ? { mode: 'idle', pending: true, text: IDLE_TEXT } : initialText(summary); // pending: nothing has been asked yet, so the sound bar stays hidden
  let note = '', raw = state, pending = null;
  const compose = (s) => (note ? { ...s, text: `${s.text} (${note})` } : s);
  const publish = (s) => { raw = s; state = compose(s); for (const f of subs) { try { f(state); } catch { /* ignore */ } } };
  const setM = (s) => { mstate = s; for (const f of mSubs) { try { f(s); } catch { /* ignore */ } } };
  const opts = (o = {}) => ({ allowMismatchedTts: !!settings.get('browserVoiceAnyway'), ...o });

  /** Resolve the core manifest once (memoised while in flight). Resolves true when ready, false when unavailable. Never throws. */
  function ensureManifest() {
    if (mstate === 'ready') return Promise.resolve(true);
    if (pending) return pending;
    if (typeof loadManifest !== 'function') return Promise.resolve(false);
    if (mstate !== 'checking') { setM('checking'); publish({ mode: 'idle', pending: true, text: 'Checking which clips are available…' }); }
    let timeout;
    const fetchList = async () => {
      const [list, holds, shipped] = await Promise.all([
        loadManifest(),
        typeof loadHolds === 'function' ? loadHolds() : null,
        typeof loadSummary === 'function' ? Promise.resolve().then(loadSummary).catch(() => null) : null,
      ]);
      return { list, holds, shipped };
    };
    pending = Promise.race([
      Promise.resolve().then(fetchList),
      new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error('timeout')), 4200); }),
    ]).then(({ list, holds, shipped }) => {
      inner.setHeld?.(holds || []); inner.extend(list); summary = summarizeManifest(list);
      setM('ready'); publish(initialText(summary, shipped)); return true;
    }).catch(async () => {
      setM('offline');
      const summaryTask = typeof loadSummary === 'function' ? Promise.resolve().then(loadSummary).catch(() => null) : Promise.resolve(null);
      let shipped = null;
      await waitFor([summaryTask.then(value => { shipped = value; })], 200);
      publish(shipped?.recorded === 0 && shipped?.tts === 0 ? initialText({ recorded: 0, tts: 0 }) : { mode: 'none', text: 'The clip list could not load. Press Listen to try again or follow the written reading.' });
      return false;
    }).finally(() => { clearTimeout(timeout); pending = null; });
    return pending;
  }
  const settle = () => mstate === 'ready' ? Promise.resolve(true) : ensureManifest();
  /** something asked about a clip: start the lazy load the first time, and tell the shell which kind (it may load a shard) */
  const need = (kind, id) => {
    if (mstate === 'idle') ensureManifest();
    const waits = [];
    for (const f of needSubs) { try { const r = f(kind, id); if (r && typeof r.then === 'function') waits.push(r); } catch { /* ignore */ } }
    return waits;
  };
  // A listener may return a promise (the word-clip shard loading): play() waits for it, at most this long, so the FIRST word a
  // learner taps plays its recording instead of falling to the device voice (silent on a computer with no Hebrew voice).
  function waitFor(waits, ms) {
    if (!waits.length) return Promise.resolve(true);
    let timer;
    return Promise.race([
      Promise.allSettled(waits).then(() => true),
      new Promise(resolve => { timer = setTimeout(() => resolve(false), Math.max(0, ms)); }),
    ]).finally(() => clearTimeout(timer));
  }
  function written(result, options) {
    const text = options?.respelling || respell(result.text || options?.text, result.tradition || settings.get('congregation'));
    const reason = ['no-hebrew-browser-voice', 'no-speech-synthesis', 'speech-error', 'speech-timeout'].includes(result.reason)
      ? READ_INSTEAD : 'Sound is unavailable — read it as written here';
    return { ...result, played: false, readingHint: text ? reason + ': ' + text : reason };
  }
  const checking = (kind, id) => ({ source: 'none', reason: CHECKING, kind, id });
  const gate = (r, kind, id) => (mstate === 'checking' && r.source !== 'file' ? checking(kind, id) : r);

  let speechDepth = 0;
  let playEpoch = 0;
  let playsInFlight = 0;
  const queuedChapters = new Set();
  const speechBegin = () => {
    speechDepth += 1;
    mediaPolicy.setSpeech(true);
    try { sfx.pause(); } catch { /* ignore */ }
    gameMusic.setSpeech(true);
  };
  const speechEnd = () => {
    speechDepth = Math.max(0, speechDepth - 1);
    if (!speechDepth) { mediaPolicy.clearSpeech(); gameMusic.setSpeech(false); }
  };
  return {
    ...inner,
    setPlaybackRate(value) {
      const rate = chapterPlaybackRate(value);
      for (const request of queuedChapters) request.rate = rate;
      const active = inner.setPlaybackRate?.(rate) ?? null;
      return active ?? (queuedChapters.size ? rate : null);
    },
    stop() {
      playEpoch += 1;
      queuedChapters.clear();
      speechDepth = 0; mediaPolicy.clearSpeech(); gameMusic.setSpeech(false);
      const r = inner.stop();
      if (r?.interrupted || playsInFlight > 0) publish({ mode: 'idle', text: 'Sound stopped.' });
      return r;
    },
    /** call synchronously inside the first user gesture (see createAudioUnlock); safe to call again */
    unlock: createAudioUnlock(globalThis),
    get summary() { return summary; },
    get state() { return state; },
    /** 'idle' (not asked for yet) | 'checking' | 'ready' | 'offline' - whether the core recording list is known. */
    get manifestState() { return mstate; },
    ensureManifest,
    /** the in-flight load (or null); never starts one */
    get loading() { return pending; },
    /** fn(kind) whenever status/has/play/playSequence is asked about a clip; returns an unsubscribe function */
    onNeed(fn) { needSubs.add(fn); return () => needSubs.delete(fn); },
    /** fn(state) on every manifest state change; returns an unsubscribe function. */
    onManifestState(fn) { mSubs.add(fn); return () => mSubs.delete(fn); },
    /** fn({phase:'start'|'playing'|'finished'|'failed'|'stopped', token, what?, why?}) for every play(); returns an unsubscribe function. */
    onPlay(fn) { playSubs.add(fn); return () => playSubs.delete(fn); },
    /** short extra note appended to the sound-status line (e.g. 'audio info unavailable offline'); '' clears it */
    setNote(n) { note = n || ''; publish(raw); },
    subscribe(fn) { subs.add(fn); fn(state); return () => subs.delete(fn); },
    status: (kind, id, o) => { need(kind, id); return gate(inner.status(kind, id, opts(o)), kind, id); },
    has: (kind, id, o) => { need(kind, id); return inner.has(kind, id, opts(o)); },
    async play(kind, id, o) {
      const queued = kind === 'torah-chapter' || kind === 'torah-chapter-en' ? { rate: o?.rate } : null;
      if (queued) queuedChapters.add(queued);
      const waits = need(kind, id);
      const hasText = typeof o?.text === 'string' && /[א-ת]/.test(o.text) && !kind.startsWith('torah-');
      if (hasText && !id) waits.push(...need('dictionary-word', id));
      if (playsInFlight) inner.stop();
      const epoch = ++playEpoch;
      const deadline = Date.now() + STARTUP_MS;
      playsInFlight += 1;
      const token = ++playToken; let phase = 'failed', why = '';
      emitPlay({ phase: 'start', token, kind, id, what: typeof o?.label === 'string' ? o.label : '' });
      try {
        const ready = await waitFor([settle()], 3200);
        if (ready && hasText && id && !inner.has?.(kind, id, opts(o))) waits.push(...need('dictionary-word', id));
        const shardsReady = !ready || inner.has?.(kind, id, opts(o)) || await waitFor(waits, deadline - Date.now() - 900);
        if (queued) queuedChapters.delete(queued);
        if (epoch !== playEpoch) { phase = 'stopped'; return { source: 'none', stopped: true, reason: 'stopped' }; }
        if (!ready || (!shardsReady && !inner.has?.(kind, id, opts(o)))) {
          const r = written({ source: 'none', reason: 'manifest-timeout' }, o);
          why = r.readingHint; phase = 'unavailable'; publish(describeResult(r)); return r;
        }
        const o2 = opts({ ...o, deadline, ...(queued ? { rate: queued.rate } : {}) });
        speechBegin();
        let fromMedia = false;
        try {
          let heldNow = false;
          try { heldNow = !!inner.status?.(kind, id, o2)?.held; } catch { heldNow = false; }
          let r = await inner.play(kind, id, { ...o2, onMedia(ev) {
            // A word boundary from the device voice is for followers only: it is not a status change.
            if (ev?.type === 'boundary') { if (epoch === playEpoch && typeof o?.onMedia === 'function') { try { o.onMedia(ev); } catch { /* ignore */ } } return; }
            fromMedia = true;
            if (epoch !== playEpoch) return;
            if (ev?.type === 'playing') emitPlay({ phase: 'playing', token, what: playbackLine(ev).text.replace(/^Playing: /, '').replace(/\. (?:Normal speed|Slow, [\d.]+×|[\d.]+× speed)\.$/, '') });
            if (ev?.type === 'paused' || ev?.type === 'waiting') emitPlay({ phase: ev.type, token });
            publish(playbackLine(heldNow ? { ...ev, held: true } : ev));
            // The caller's own listener (for example the Torah reader's word follower) hears the same events.
            if (typeof o?.onMedia === 'function') { try { o.onMedia(ev); } catch { /* a listener must not break playback */ } }
          } });
          if (epoch !== playEpoch || r?.stopped) { phase = 'stopped'; return { ...r, stopped: true }; }
          if (r?.source === 'none' && !r.held) r = written(r, o);
          if (!fromMedia || r?.source === 'tts-fallback' || r?.source === 'none' || r?.fileError) publish(describeResult(r));
          if (r && r.source !== 'none' && r.ok !== false && !(r.fileError && r.source !== 'tts-fallback')) phase = 'finished';
          else if (r?.readingHint) { phase = 'unavailable'; why = r.readingHint; }
          else why = whyNot(r);
          return r;
        } finally { speechEnd(); }
      } finally {
        if (queued) queuedChapters.delete(queued); playsInFlight = Math.max(0, playsInFlight - 1);
        emitPlay({ phase, token, why });
      }
    },
    async playSequence(items, so) {
      const waits = items.flatMap(it => Array.isArray(it) ? need(it[0], it[1]) : need(it?.kind, it?.id));
      const ready = await waitFor([settle()], 1800);
      if (!ready) { const r = written({ source: 'none', reason: 'manifest-timeout' }, items[0]); publish(describeResult(r)); return [r]; }
      await waitFor(waits, 900);
      speechBegin();
      try {
        const res = await inner.playSequence(items.map((it) => ({ ...(Array.isArray(it) ? { kind: it[0], id: it[1] } : it), ...opts() })), so);
        if (res.length) publish(describeResult(res[res.length - 1]));
        return res;
      } finally { speechEnd(); }
    },
  };
}
