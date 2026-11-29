import { speechSafeText } from '../shell/names.js';
import { chunkText } from '../shell/speech-chunker.js';

export const READ_INSTEAD = 'No Hebrew voice on this device — read it as written here';
export const STARTUP_MS = 4600;

export function hebrewVoice(speech) {
  try {
    const voices = speech?.getVoices?.() || [];
    return voices.find(v => /^he[-_]IL$/i.test(v.lang)) || voices.find(v => /^he(?:[-_]|$)/i.test(v.lang)) || null;
  } catch { return null; }
}

export function createHebrewSpeech(speech, Utterance) {
  let interrupt;
  const supported = !!(speech && Utterance);
  function cancel() {
    interrupt?.();
    try { speech?.cancel?.(); } catch { /* the device may already be idle */ }
  }
  function speak(text, { rate = 1, deadline = Date.now() + STARTUP_MS, onMedia } = {}) {
    cancel();
    const safe = speechSafeText(text);
    if (!supported || !safe.ok) return Promise.resolve({ ok: false, error: safe.reason || 'no-speech-synthesis' });
    const pieces = chunkText(safe.text);
    if (!pieces.length) return Promise.resolve({ ok: false, error: 'unknown-item' });
    return new Promise(resolve => {
      let timer, voice, attempt = 0, offset = 0, index = 0, active = true, utterance;
      const finish = result => {
        if (!active) return;
        active = false; clearTimeout(timer);
        speech.removeEventListener?.('voiceschanged', voicesChanged);
        interrupt = undefined; resolve(result);
      };
      interrupt = () => finish({ ok: true, stopped: true });
      function fail(error) {
        const failedUtterance = utterance;
        utterance = null;
        if (failedUtterance) {
          failedUtterance.onend = failedUtterance.onstart = failedUtterance.onerror = null;
          try { speech.cancel(); } catch { /* continue to the written reading */ }
        }
        if (!active) return;
        if (attempt < 2 && Date.now() < deadline) { start(); return; }
        finish({ ok: false, error });
      }
      function start() {
        clearTimeout(timer);
        attempt++;
        voice = hebrewVoice(speech);
        const budget = Math.max(0, (deadline - Date.now()) / (3 - attempt));
        timer = setTimeout(() => fail(voice ? 'speech-timeout' : 'no-hebrew-browser-voice'), voice ? budget : Math.min(budget, 420));
        if (!voice) {
          if (!speech.addEventListener) { fail('no-hebrew-browser-voice'); return; }
          speech.addEventListener('voiceschanged', voicesChanged);
          return;
        }
        playPiece();
      }
      function voicesChanged() {
        if (!active || !(voice = hebrewVoice(speech))) return;
        speech.removeEventListener?.('voiceschanged', voicesChanged);
        playPiece();
      }
      function playPiece() {
        const u = new Utterance(pieces[index]); utterance = u;
        u.lang = 'he-IL'; u.voice = voice; u.rate = rate;
        const current = () => active && utterance === u;
        u.onstart = () => {
          if (!current()) return;
          clearTimeout(timer);
          onMedia?.({ type: 'playing', spoken: safe.text });
          // A device can drop an end event. Give a started chunk time to finish at its chosen rate.
          timer = setTimeout(() => fail('speech-timeout'), Math.max(5000, pieces[index].length * 180 / rate));
        };
        u.onboundary = ev => { if (current() && ev.name !== 'sentence') onMedia?.({ type: 'boundary', charIndex: offset + ev.charIndex, spoken: safe.text }); };
        u.onerror = () => { if (current()) fail('speech-error'); };
        u.onend = () => {
          if (!current()) return;
          clearTimeout(timer);
          if (++index === pieces.length) { onMedia?.({ type: 'ended' }); finish({ ok: true, ended: true }); return; }
          offset = safe.text.indexOf(pieces[index], offset + pieces[index - 1].length);
          timer = setTimeout(() => fail('speech-timeout'), 2200);
          playPiece();
        };
        try { speech.speak(u); } catch { fail('speech-error'); }
      }
      start();
    });
  }
  return { supported, speak, cancel };
}
