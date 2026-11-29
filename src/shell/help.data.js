// @ts-check
// Help answers (28 Nov 2026). One list, so the Help page, its search box and the tests read the same words. Each answer is a few
// plain sentences and the way onward. An answer here states a rule only as the code keeps it: the test tests/help.answers.test.js
// ties the numbers (hearts, refill hours, gems, the streak rule) to the modules that own them.
import { HEARTS } from '../retention/hearts.js';
import { EARN } from '../retention/gems.js';
import { GOAL_GLOSSARY } from '../lib/counts.js';

/** Minutes of study that count a day toward the streak (src/awards/eligibility.js says the same). */
export const STREAK_MINUTES = 5;
const hours = Math.round(HEARTS.refillMs / 3600000);

/** @typedef {{ id:string, q:string, a:string[], links?:[string,string][], also?:string }} Answer */
/** @type {{ id:string, title:string, items:Answer[] }[]} */
export const HELP_GROUPS = [
  { id: 'day', title: 'Goals, streaks and rewards', items: [
    { id: 'goals', q: 'What are minutes, XP and review cards?', a: [GOAL_GLOSSARY, 'You can change your daily XP goal on the Daily goal page.'], links: [['#/progress', 'Progress'], ['#/daily', 'Daily goal']], also: 'points score ring target' },
    { id: 'streak', q: 'What counts as a day for my streak?', a: [`A day counts when you study for ${STREAK_MINUTES} minutes or pass a lesson. Opening the app is not enough.`, 'Shabbat and festival days are rest days. A rest day never breaks your streak, and nothing is counted on it: no streak day, no XP and no quests. Lessons and reviews you do on a rest day are still saved.'], links: [['#/calendar', 'Calendar'], ['#/progress', 'Progress']], also: 'chain days in a row lost broke rest saturday holiday' },
    { id: 'hearts', q: 'What are hearts, and what happens when I run out?', a: [`You have up to ${HEARTS.max} hearts. A wrong first answer in a lesson costs one. Hearts start only after your first ${HEARTS.unlockLessons} lessons, and they never stop a lesson you are already in.`, `To get hearts back, practise old material in Review, or wait: one heart returns every ${hours} hours. Reading, prayers, Torah, songs and games never use hearts.`, 'If hearts make study less pleasant, switch them off on the Shop page, or turn on Calm mode in Settings.'], links: [['#/learn?review=1', 'Review'], ['#/shop', 'Streak, hearts and reminders']], also: 'lives out of hearts refill blocked' },
    { id: 'gems', q: 'What are gems for?', a: [`Gems are a small reward. You earn ${EARN.goal} for meeting your daily goal, ${EARN.first} for your first lesson, and a few for a lesson with very few mistakes.`, 'You can spend them in the Shop, for example on a streak freeze. Gems are never needed to study: every lesson, prayer and book is free to open.'], links: [['#/shop', 'Shop']], also: 'coins currency buy pay' },
    { id: 'awards', q: 'Where are my awards?', a: ['The Awards page shows every medallion, earned or locked, and says exactly what each one needs. Awards are saved on this device.'], links: [['#/awards', 'Awards']], also: 'badges medals trophies achievements' },
    { id: 'calm', q: 'Can I turn off streaks, timers and sounds?', a: ['Yes. Calm mode in Settings turns off movement, sound effects and vibration, hides streaks, timers and countdowns, and shows one thing at a time.'], links: [['#/settings', 'Settings'], ['#/accessibility', 'Accessibility']], also: 'quiet stress pressure motion animation' },
  ] },
  { id: 'study', title: 'Lessons and review', items: [
    { id: 'review', q: 'What is Review, and what does “due” mean?', a: ['Review shows you letters and words you have already met, as flashcards. After you rate a card, Aleph waits longer before showing it again: a day, then a few days, then weeks.', 'A card is “due” when that wait is over. Doing the due cards most days is what makes the words stay.'], links: [['#/learn?review=1', 'Review']], also: 'flashcards spaced repetition srs again hard good easy' },
    { id: 'next', q: 'What should I do next?', a: ['Home always shows one next step at the top. If you only have a few minutes, do the due Review cards. If you have longer, do the next lesson.'], links: [['#/', 'Home'], ['#/learn', 'Learn']], also: 'lost where plan today' },
    { id: 'redo', q: 'Can I repeat a lesson I finished?', a: ['Yes, as often as you like. Practising again never takes away a finished mark, and it does not cost hearts when you do it from Review.'], links: [['#/learn', 'Learn']], also: 'again redo retake' },
    { id: 'skip', q: 'I already know some Hebrew. Can I skip ahead?', a: ['Yes. The placement check asks a few questions and starts you at the right lesson. Inside the course, a lesson you know can be tested out.'], links: [['#/placement', 'Placement check']], also: 'test out too easy advanced level' },
    { id: 'paths', q: 'What is the difference between the two paths?', a: ['“Read the prayer book” teaches you to read Hebrew aloud: letters, vowel signs, then prayers and Torah. “Speak in Israel” teaches everyday modern Hebrew for travel and conversation.', 'You can do both. Change your main path in Settings at any time; nothing you finished is lost.'], links: [['#/settings', 'Settings'], ['#/learn', 'Learn']], also: 'track course siddur modern israel goal' },
    { id: 'time', q: 'How long does a lesson take?', a: ['Most lessons are planned for about 10 to 20 minutes, and many can be done in short parts of about 3 minutes. The times are estimates; the lessons have not been timed with learners.'], links: [['#/learn', 'Learn']], also: 'minutes duration short' },
  ] },
  { id: 'sound', title: 'Sound and pronunciation', items: [
    { id: 'style', q: 'How do I change how Hebrew is pronounced?', a: ['Open Settings and choose your Pronunciation style: Israeli, Sephardi or Ashkenazi. Every page follows it. A sound that exists in only one style is labelled.', 'Not sure which one your community uses? The guide below asks three questions.'], links: [['#/settings', 'Settings'], ['#/traditions/guide', 'Which tradition should I learn?']], also: 'tradition accent ashkenazi sephardi israeli style' },
    { id: 'voice', q: 'How do I change the voice?', a: ['In Settings, choose Noa (a woman’s voice) or Ari (a man’s voice). Both are computer-made voices, not recordings of people.'], links: [['#/settings', 'Settings']], also: 'male female speaker narrator' },
    { id: 'slow', q: 'Can I hear it more slowly?', a: ['Yes. The prayer reading pages and the story books have a speed control, and Aleph remembers the speed you choose.'], links: [['#/read', 'Read the prayers']], also: 'speed fast rate tempo' },
    { id: 'nosound', q: 'There is no sound. I hear nothing at all.', a: ['Check that the phone is not on silent and the volume is up. On an iPhone the side switch silences web pages. Then tap Listen again: browsers only play sound after a tap.', 'If one word stays silent and says “No audio yet”, that word has no clip. The spelling under the Hebrew shows how to say it.'], links: [['#/accessibility', 'Accessibility']], also: 'mute silent audio broken speaker' },
  ] },
  { id: 'find', title: 'Finding things', items: [
    { id: 'dictionary', q: 'Where is the dictionary?', a: ['The Dictionary has about 5,000 words, most used first. Type English or Hebrew in the search box at the top. Each word opens with its meaning, how to say it, and examples where Aleph has them.'], links: [['#/vocab', 'Dictionary']], also: 'vocabulary words look up translate meaning' },
    { id: 'verbs', q: 'Where are the verb tables?', a: ['Roots and verbs shows 24 core verbs in every person: past, present, future and command. The full tables are a draft and are not yet checked by a Hebrew teacher.'], links: [['#/roots?mode=verbs', 'Verb tables']], also: 'conjugation grammar tense' },
    { id: 'print', q: 'Can I print practice pages?', a: ['Yes. Printable workbooks makes a workbook for any belt of the course, for any dictionary word pack, for the verb tables, or for the conversations, each with its answers at the back. Use your browser’s Print, or choose “Save as PDF”.'], links: [['#/workbook', 'Printable workbooks']], also: 'paper worksheet pdf handwriting tracing workbook' },
    { id: 'games', q: 'Where are the games?', a: ['The Games page lists every game. Games never use hearts, and each one saves your best score on this device.'], links: [['#/games', 'Games']], also: 'play fun arcade' },
    { id: 'letters', q: 'How do I practise writing the letters?', a: ['Open a letter on the Letters page and choose Trace it: you draw over the letter with your finger, stroke by stroke. For paper, print the letter-tracing pages.'], links: [['#/letters', 'Letters'], ['#/workbook', 'Printable workbooks']], also: 'handwriting write draw alphabet aleph alef bet' },
    { id: 'books', q: 'Where are the story books?', a: ['Books has short illustrated stories in levels, from a first reader upward. Each page shows the Hebrew large, with how to say it and the English under it, and a Listen button.'], links: [['#/books', 'Books']], also: 'stories reading library' },
    { id: 'search', q: 'I cannot find a page.', a: ['Use Search. It finds pages by name (try “scan”, “prayers”, “games”) as well as Hebrew words and letters. The More tab also lists every section.'], links: [['#/search', 'Search']], also: 'lost menu navigation' },
  ] },
  { id: 'device', title: 'Your device and your data', items: [
    { id: 'saved', q: 'Is my progress saved? Do I need an account?', a: ['Your progress is saved on this device, in this browser. There is no account and nothing is sent to a server.', 'Because it lives in the browser, clearing the browser’s site data erases it. Download a backup in Settings now and then.'], links: [['#/settings', 'Settings'], ['#/privacy', 'Privacy']], also: 'login sign in register cloud lost' },
    { id: 'move', q: 'How do I move my progress to another phone or computer?', a: ['Use Move to another device: it makes a link, a QR code or a file, and the other device merges it in. No account is needed.'], links: [['#/move', 'Move to another device']], also: 'transfer sync new phone backup restore import export' },
    { id: 'offline', q: 'Does Aleph work without the internet?', a: ['Yes, once it has been opened online. Lessons, review and reading work offline. A sound, picture or page you have played or opened is kept on the device by itself, so it works the next time without a connection. Some large extras, such as printable PDFs and optional language packs, download only when you ask for them.'], links: [['#/offline', 'Use Aleph offline'], ['#/packs', 'Language packs']], also: 'install app airplane no connection data download saved cache' },
    { id: 'update', q: 'How does Aleph update?', a: ['By itself. When the device is online, Aleph looks for a new version when it starts, every 15 minutes, and whenever you come back to it. The new version loads at a quiet moment: when you open Aleph, move to another page, or switch away from it. It never reloads in the middle of an exercise, and your progress is already saved.'], links: [['#/settings', 'Settings'], ['#/install', 'Install Aleph']], also: 'update updates version new latest refresh reload automatic automatically' },
    { id: 'reset', q: 'How do I start over?', a: ['Open Settings, then “Back up, restore or delete”. Deleting everything asks you to type a word first, so it cannot happen by accident. Download a backup before you do it if you might want your progress back.'], links: [['#/settings', 'Settings']], also: 'delete erase wipe reset clear' },
    { id: 'text', q: 'The text is too small, or the screen moves too much.', a: ['The Accessibility page has larger text, more space between lines and letters, colour themes, larger buttons and less movement. Your device’s own “reduce motion” setting is always followed.'], links: [['#/accessibility', 'Accessibility']], also: 'font size zoom dyslexia contrast big' },
  ] },
];

/** Every answer, flat. */
export const HELP_ANSWERS = HELP_GROUPS.flatMap((g) => g.items.map((x) => ({ ...x, group: g.id })));

const fold = (s) => String(s || '').toLowerCase().replace(/[“”"'’.,?!]/g, ' ');
/** Answers that match the words typed (every word must appear in the question, the answer or its extra search words). */
export function searchHelp(query) {
  const words = fold(query).split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return HELP_ANSWERS;
  return HELP_ANSWERS.map((x) => {
    const q = fold(x.q), rest = fold(x.a.join(' ') + ' ' + (x.also || '') + ' ' + (x.links || []).map((l) => l[1]).join(' '));
    let score = 0;
    for (const w of words) { if ((' ' + q).includes(' ' + w)) score += 3; else if ((' ' + rest).includes(' ' + w)) score += 1; else return null; } // a word matches from its start
    return { x, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score).map((r) => r.x);
}

export { HELP_FOR_ROUTE, helpHref } from './help.route.js';
