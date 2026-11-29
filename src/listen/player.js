// One sacred-listen recording at a time. Nothing plays until the learner presses Play.
// A missing file or a refused play() is reported; it does not throw. Playback never loops.
import { mediaPolicy } from '../audio/policy.js';
import { playableFile } from './catalog.js';

export function createShelfPlayer({ makeAudio = (url) => new globalThis.Audio(url), base = 'audio/listen/', pauseOnSpeech = false } = {}) {
  let node = null, timeout;
  let currentId = null;
  let phase = 'idle';
  let error = '';
  const subs = new Set();
  const snap = () => ({ id: currentId, phase, error });
  const emit = () => { for (const fn of subs) { try { fn(snap()); } catch { /* a view must not break playback */ } } };
  function clearNode() {
    clearTimeout(timeout);
    if (!node) return;
    try { node.pause(); } catch { /* already gone */ }
    try { node.removeAttribute?.('src'); node.load?.(); node.remove?.(); } catch { /* ignore */ }
    node = null;
  }
  function releaseLayer() { mediaPolicy.setCantorial(false); }
  function stop() {
    clearNode();
    releaseLayer();
    currentId = null;
    phase = 'idle';
    error = '';
    emit();
  }
  function play(item, retry = false) {
    if (!item?.file) {
      currentId = item?.id ?? null;
      phase = 'error';
      error = 'This recording has no file.';
      emit();
      return;
    }
    stop();
    currentId = item.id;
    let audio;
    // A retry asks the server directly (a query the offline cache has never stored): a song that played once and then failed
    // on replay (Yachad, review 4) points at a broken cached copy, not a missing file.
    try { audio = makeAudio(base + playableFile(item.file) + (retry ? `?fresh=${Date.now()}` : '')); } catch {
      phase = 'error';
      error = 'This browser could not open the recording.';
      emit();
      return;
    }
    if (!audio) {
      phase = 'error';
      error = 'This browser could not open the recording.';
      emit();
      return;
    }
    node = audio;
    try { audio.setAttribute?.('data-alef-audio', 'listen'); globalThis.document?.body?.append?.(audio); } catch { /* keeping it off-DOM still plays */ }
    audio.preload = 'none';
    audio.loop = false;
    const still = () => currentId === item.id && node === audio;
    function failed() {
      if (!still()) return;
      clearTimeout(timeout);
      if (!retry) { play(item, true); return; }
      clearNode();
      phase = 'missing';
      error = 'This recording could not load. Press Play to try again.';
      releaseLayer();
      emit();
    }
    audio.addEventListener?.('error', failed);
    audio.addEventListener?.('playing', () => { if (still()) { clearTimeout(timeout); phase = 'playing'; error = ''; emit(); } });
    audio.addEventListener?.('pause', () => { if (still() && phase === 'playing') { phase = 'paused'; emit(); } });
    audio.addEventListener?.('ended', () => { if (still()) { clearTimeout(timeout); phase = 'ended'; releaseLayer(); emit(); } });
    audio.addEventListener?.('waiting', () => {
      if (!still() || audio.paused) return;
      phase = 'loading'; emit();
      clearTimeout(timeout); timeout = setTimeout(failed, 2250);
    });
    begin();
    function begin() {
      phase = 'loading'; error = '';
      clearTimeout(timeout); timeout = setTimeout(failed, 2250);
      mediaPolicy.setCantorial(true); emit();
      function rejected() {
        if (!still()) return;
        clearTimeout(timeout);
        phase = 'rejected'; error = 'The browser refused playback. Press Play to try again.';
        releaseLayer(); emit();
      }
      try { audio.play()?.catch?.(rejected); } catch { rejected(); }
    }
    resume = begin;
  }
  let resume = null;
  function pause() {
    if (!node) return;
    clearTimeout(timeout);
    try { node.pause(); } catch { /* ignore */ }
    releaseLayer();
    if (phase === 'playing' || phase === 'loading') { phase = 'paused'; emit(); }
  }
  function toggle(item) {
    if (currentId === item.id && node) {
      if (phase === 'playing' || phase === 'loading') { pause(); return; }
      if (phase === 'paused' && resume) { resume(); return; }
    }
    play(item);
  }
  // Songs page: a lesson voice or word clip that starts pauses the song (never music over learner speech). The learner presses play again.
  // pause() itself emits a policy change (releaseLayer), so the guard stops it re-entering.
  let hushing = false;
  const unSpeech = pauseOnSpeech ? mediaPolicy.subscribe((s) => {
    if (!s.speech || hushing || !(phase === 'playing' || phase === 'loading')) return;
    hushing = true; try { pause(); } finally { hushing = false; }
  }) : () => {};
  return {
    play, pause, toggle, stop,
    dispose() { unSpeech(); stop(); },
    snapshot: snap,
    subscribe(fn) { subs.add(fn); fn(snap()); return () => subs.delete(fn); },
  };
}
