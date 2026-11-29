// My Profile (#/profile): a learner profile kept on this device. There is no server account and no password: the name, the reason
// for learning and the start date are stored with the rest of the learner's progress, travel in the same backup file, and move to
// another phone with Move to Another Device. Home greets the learner by this name.
import { h } from '../shell/ui.js';

export const PROFILE_KEY = 'learner.profile.v1';
export const NAME_MAX = 40;
export const GOALS = [
  ['', 'Choose one (optional)'],
  ['friday', 'Follow a Friday night service'],
  ['aliyah', 'Read from the Torah (an aliyah, bar or bat mitzvah)'],
  ['class', 'A class: Introduction to Judaism or conversion'],
  ['israel', 'A trip to Israel'],
  ['family', 'Learn with my family'],
  ['curious', 'I am curious about Hebrew'],
];
const GOAL_IDS = new Set(GOALS.map(([id]) => id));

/** A clean profile from whatever was stored or typed: a trimmed name of at most NAME_MAX characters, a known goal, a start date. */
export function normalizeProfile(raw, today) {
  const p = raw && typeof raw === 'object' ? raw : {};
  const name = typeof p.name === 'string' ? p.name.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX) : '';
  const goal = typeof p.goal === 'string' && GOAL_IDS.has(p.goal) ? p.goal : '';
  const since = typeof p.since === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.since) ? p.since : (today || '');
  return { name, goal, since };
}

/** The greeting Home shows, or '' when no name is saved. */
export const greeting = (profile) => { const n = normalizeProfile(profile).name; return n ? `Shalom, ${n}.` : ''; };

const isoToday = (now) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const longDate = (iso) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

function download(text, name) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function mount(root, ctx) {
  const store = ctx?.store;
  const now = ctx?.now ? ctx.now() : new Date();
  const read = () => { try { return store?.get?.(PROFILE_KEY) || null; } catch { return null; } };
  const stored = read();
  let profile = normalizeProfile(stored, isoToday(now));
  const status = h('p', { role: 'status', 'aria-live': 'polite', class: 'muted' });
  const nameInput = h('input', { id: 'profile-name', type: 'text', maxlength: String(NAME_MAX), autocomplete: 'given-name', value: profile.name });
  const goalSelect = h('select', { id: 'profile-goal' }, ...GOALS.map(([id, label]) => h('option', { value: id, selected: id === profile.goal ? '' : null }, label)));
  const since = h('p', { class: 'muted' }, stored ? `Learning with Aleph since ${longDate(profile.since)}.` : '');
  const save = (e) => {
    e?.preventDefault?.();
    profile = normalizeProfile({ name: nameInput.value, goal: goalSelect.value, since: profile.since }, isoToday(now));
    try { store.set(PROFILE_KEY, profile); status.textContent = profile.name ? `Saved on this device. Home will greet you as ${profile.name}.` : 'Saved on this device.'; since.textContent = `Learning with Aleph since ${longDate(profile.since)}.`; }
    catch { status.textContent = 'This device did not save the profile. Check that the browser allows storage for this site.'; }
  };
  root.append(h('section', { class: 'card', 'aria-labelledby': 'view-title' },
    h('h1', { id: 'view-title', tabindex: '-1' }, 'My Profile'),
    h('p', {}, 'Your profile and your progress are saved on this device. There is no password and nothing is sent anywhere.'),
    h('form', { onsubmit: save },
      h('p', {}, h('label', { for: 'profile-name' }, 'Your first name'), h('br', {}), nameInput),
      h('p', {}, h('label', { for: 'profile-goal' }, 'What are you learning Hebrew for?'), h('br', {}), goalSelect),
      h('p', {}, h('button', { type: 'submit', class: 'btn' }, 'Save my profile'))),
    status, since,
    h('h2', {}, 'Keep It Safe'),
    h('p', {}, 'A backup file holds your profile and all your progress. Keep one in case this phone is lost or its browser data is cleared.'),
    h('p', {}, h('button', { type: 'button', class: 'btn secondary', onclick: () => {
      try { download(store.exportJSON(), `aleph-backup-${isoToday(now)}.json`); status.textContent = 'Backup file downloaded.'; }
      catch { status.textContent = 'The backup could not be made on this device.'; }
    } }, 'Download my backup file')),
    h('h2', {}, 'Use It on Another Device'),
    h('p', {}, h('a', { class: 'btn secondary', href: '#/move' }, 'Move to another device'), ' ', h('a', { class: 'btn secondary', href: '#/settings' }, 'Restore a backup file (Settings)'))));
  return () => {};
}
