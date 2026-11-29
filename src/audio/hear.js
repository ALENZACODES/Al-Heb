import { congregationOf, respell } from '../pronunciation/forTradition.js';
import { READ_INSTEAD } from './hebrew-speech.js';

export async function hearHebrew(ctx, { text, id = '', kind = 'word', reading = '', tradition, rate }, note) {
  const style = tradition || congregationOf(ctx?.settings);
  const written = reading || respell(text, style);
  const fallback = READ_INSTEAD + (written ? ': ' + written : '');
  const update = value => { if (note) note.textContent = value; };
  update('Looking for the clip…');
  try {
    const result = await ctx?.audio?.play?.(kind, id, { text, tradition: style, respelling: written, rate,
      onMedia(ev) {
        if (ev.type === 'playing') update(ev.source === 'file' ? 'Playing the clip.' : 'Playing in the device’s Hebrew voice.');
        if (ev.type === 'waiting' || ev.type === 'paused') update('Paused.');
      },
    });
    if (result?.stopped) update('');
    else if (result?.source === 'file' || result?.source === 'tts-fallback') update('Finished.');
    else update(result?.readingHint || fallback);
    return result;
  } catch { update(fallback); return { source: 'none', readingHint: fallback }; }
}
