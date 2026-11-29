// Recovery when the player module failed to load on first paint.
import { createHebrewSpeech, READ_INSTEAD, STARTUP_MS } from '../audio/hebrew-speech.js';

export function createStubAudio({ recover } = {}) {
  const voice = createHebrewSpeech(globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance);
  let pending, player, generation = 0;
  const api = {
    unlock() { player?.unlock?.(); },
    flags: ['tts-fallback'],
    source: 'stub',
    get available() { return player?.available ?? voice.supported; },
    has(...args) { return player?.has(...args) || false; },
    async play(kind, id, opts = {}) {
      const request = ++generation;
      const deadline = Date.now() + STARTUP_MS;
      if (!player && recover) {
        pending ||= recover().then(value => { player = value; }).catch(() => {});
        let timer;
        await Promise.race([pending, new Promise(resolve => { timer = setTimeout(resolve, 650); })]);
        clearTimeout(timer);
      }
      if (request !== generation) return { source: 'none', stopped: true, played: false };
      if (player) return player.play(kind, id, opts);
      const text = opts.text || (/[א-ת]/.test(id) ? id : '');
      if (!text || opts.tradition === 'english' || !/[א-ת]/.test(text)) {
        return { source: 'none', played: false, readingHint: 'Playback is unavailable. Read the text here.' };
      }
      const result = await voice.speak(text, { deadline, rate: opts.rate, onMedia: opts.onMedia });
      const played = result.ok && !result.stopped;
      return { source: played ? 'tts-fallback' : 'none', played, ended: played, stopped: !!result.stopped,
        readingHint: played ? '' : READ_INSTEAD, flags: api.flags };
    },
    async playSequence(items) {
      for (const item of items) {
        const [kind, id, opts] = Array.isArray(item) ? item : [item.kind, item.id, item];
        const result = await api.play(kind, id, opts);
        if (result.stopped || result.source === 'none') return result;
      }
      return { ended: true, played: true };
    },
    stop() { generation++; player?.stop(); voice.cancel(); },
  };
  return api;
}
