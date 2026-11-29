# The learner record

Four review rounds each found a new place where two pages disagreed about the same learner. The cause was the same every
time: a fact was stored, or counted, in more than one place. This page states the rule that replaces that, and the two tests
that hold it.

## The rule

1. **A fact is stored once, by one owner.**
2. **Everything else is derived from it when it is needed, and never stored a second time.**
3. **Every page that prints a number about the learner is checked against one record.**

## Primary records and their owners

| Record | What it holds | Written by |
| --- | --- | --- |
| `curriculum.progress` | which lessons are done, and when | `src/curriculum/actions.js` |
| `srs.cards`, `srs.vocab`, `israel.cards` | review cards | the lesson, vocabulary and Israel decks |
| `streak` | study time today and the days that counted | the lesson actions, the time tracker, the rewards boot, the first-lesson page, the rest-day toggle, the streak restore |
| `retention.v1` | XP, gems, hearts, what has been paid | `src/retention/state.js` only |
| `games.scores.v1`, `games.<id>.v1` | plays, bests, stars | `src/games/scores.js`, the play tracker, each game |
| settings: voice, reading style | app-wide choices | Settings, the first-run questions, and controls that say they change the whole app |

## Derived, never stored twice

| Derived fact | From | Where |
| --- | --- | --- |
| lessons today, lessons by track | `curriculum.progress` | `src/lib/counts.js` |
| a lesson finished today makes today count, and its XP is owed | `curriculum.progress` against the awards in `retention.v1` | `owedToday` in `src/lib/learner.js`, paid by `reconcile` in `src/retention/boot.js` |
| games played, mastered, rounds | the ledger and each game's record | `gamesRecord` in `src/lib/learner.js` |
| everything a page prints | all of the above | `learnerRecord` in `src/lib/learner.js` |

`reconcile` runs at start-up, at midnight, when the page comes back into view and on every page change. It leaves the lesson
on screen to its own end card, so a finish that was watched keeps its accuracy bonus. A finish that was not watched (the First
10 Minutes page has no end card; a tab can be closed on one; the rewards code loads ten seconds after the first screen) is paid
base XP from the lesson record and counts the day.

## The two tests

- `tests/learner.record.test.js` seeds one learner through the app's own write paths, mounts Home, Learn, Progress, the Games
  Library, Awards and the Daily page against the same store, and checks that each prints the record's numbers.
- `tests/learner.ownership.test.js` fails when a file outside the owners writes a primary record or an app-wide setting.

A new page that shows a learner number should read it from `src/lib/learner.js` or `src/lib/counts.js` and add its line to the
first test.
