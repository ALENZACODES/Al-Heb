# Aleph

[![CI on main: test, browser, build-dist](https://github.com/ALENZACODES/Al-Heb/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ALENZACODES/Al-Heb/actions/workflows/ci.yml?query=branch%3Amain)

Aleph is an interactive Hebrew course, a web app with a companion book, built around two goals: reading Torah and
prayers aloud with a congregation, and getting around in Israel without sounding like an outsider. It is a static PWA
with no dependencies: plain ES modules, no build step, and any static file server can host it. The course is called
Aleph; the repository is named Al-Heb.

## Inspiration

Aleph was inspired by Rabbi Bill Tepper (IJL class) and Rabbi Eliza McCaroll (Holy Blossom Temple).

## Screens

Four screens of the running app, from [`assets/screens/`](assets/screens/) (1280×800, last committed 2026-11-04). The repo's screenshot script captured them; they were not photographed on a phone. The banner on each one says that no recordings exist, and nothing shown in them has been reviewed.

| Home | Letters |
|---|---|
| ![Wide home. Aleph, tagline Read Hebrew aloud. Speak it in Israel. Today's lesson is the first 10 minutes. A banner says no recordings exist yet.](assets/screens/wide-home.png) | ![Wide letters. A quiz titled find the letter, with Hebrew tiles and Latin names.](assets/screens/wide-letters.png) |
| Review | Torah reading |
| ![Wide review. Card 1 of 6, Shin and Bet, asks to name the letter bet and say its sound.](assets/screens/wide-lesson.png) | ![Wide Torah reading. A draft banner says the page is not reviewed. A ladder for reading the Priestly Blessing without vowels.](assets/screens/wide-torah-line.png) |

A 1280×640 crop of the wide home screen is kept at [`.github/social-preview.png`](.github/social-preview.png) for upload as the GitHub social preview. GitHub does not pick that file up on its own.

## Status

Early draft. The code runs and has unit tests, but a directory full of drafts is not a finished course.

- **Content.** The lessons, vocabulary and other Hebrew content are drafts built by programs. No native speaker, teacher or clergy member has reviewed any of the Hebrew (0 of 3,718 rows in the review packs).
- **Audio.** There is no recorded teacher. The app plays 35,134 short clips in a synthetic voice that no native speaker has reviewed: 20,595 counted by `cat data/audio/summary.json`, plus 14,539 the summary does not yet count (11,692 Torah-reading lines, 1,488 book-page clips, 408 word-builder clips, 374 English Torah clips, 370 arcade-game lines, 160 home-screen clips, 30 interface sounds, 14 listen clips and 3 music clips). Counts are as of 2026-11-08, taken from the `main` tree at ed69a1b3a7. Of the 26,886 clips listed in the manifests, none is a person's voice.
- **Images.** The maintainer approved 1,231 images in `data/images/approvals.json` (1,836 rows in the manifest, counted 2026-11-07). No teacher has reviewed them.
- **Testing.** Checked so far: scripted walks in headless Chromium at phone size (plus Firefox and WebKit emulation for one cross-engine run), unit tests, and read-through content checks written in this repo. Not checked: any real phone or screen reader.
- **Hosting.** The review build is live at https://alef-review.onrender.com/. Render deploys it automatically from `main`.

Measured counts, known gaps and the latest QA and content-check results are in [docs/STATUS.md](docs/STATUS.md). The steps for going live are in
[docs/deploy/GO-LIVE-CHECKLIST.md](docs/deploy/GO-LIVE-CHECKLIST.md), which was written for the Render host; the review site is already live there.

**v0 versus preview.** The app has 352 routes (counted 2026-11-28 from `ROUTES` in `src/shell/router.js`). 33 are tier `v0`, the intended first release: the welcome and first-day flow, the first lesson path and review, letters, progress, settings with backup, restore and delete, and the about, credits, privacy, install, offline and search pages. The other 319 are tier `preview`: still reachable by direct link and search, but unreviewed, labelled
"Preview" and shown only in a collapsed group in the More sheet. The tier is the `tier` field on each route; the list and the promotion bar (native review, tests, a real-phone check and a metadata scan) are in
[docs/v0/SCOPE.md](docs/v0/SCOPE.md). No route has met that bar yet, so "v0" names the intended first-release set, not a reviewed one.

**Letter memory chain (draft).** Each of the 27 letter forms has a picture that turns into the letter, a sound hook word (for example loch, hut, cup, mailbox, swim ring, shortcake, feather, nuts) and one example word, with a short story written for each of the three pronunciation settings. The chain appears as a memory card on the letter page (above the tracing box until the letter has been traced), as review practice cards, and as a poster, flashcards and a book section. Of the 28 pictures, 9 are installed for offline use and 19 load on demand. The letters tests passed in a run on 2026-11-04 (223 tests: 222 passed, 1 skipped). No native speaker, teacher or learner has reviewed the chain, and its pictures are self-rated. See [docs/letters/MEMORY-SYSTEM.md](docs/letters/MEMORY-SYSTEM.md) and [docs/review/MEMORY-CHAIN-AUDIT.md](docs/review/MEMORY-CHAIN-AUDIT.md).

## Run locally

Aleph needs Node 22 (v22.23.4 was used). There is nothing to install.

```sh
node tools/serve.mjs 8080     # static server, default port 8080; also `npm run serve`
```

Then open http://localhost:8080/. (Checked on 2026-11-04: the server started on another port, `GET /` returned 200
`text/html` with the title "Aleph", and the server was then stopped.)

## Tests

```sh
npm test               # unit tier: the fast tests in tests/*.test.js
npm run test:browser   # browser tier: launches a real browser, one file at a time, slow
npm run test:all       # both tiers
node tools/docs/linkcheck.mjs [--all]   # relative-link check for README and docs (see tests/docs.linkcheck.test.js)
```

The tiers are defined in `tools/test/tiers.mjs`. The browser tier needs Playwright, which the repo does not depend on;
`tools/smoke.mjs` and the browser tests expect a global install. The last measured result of the full suites is recorded,
with its age, in [docs/STATUS.md](docs/STATUS.md). `node tools/meta/scan.mjs --text` is the text scan that every tracked
file must pass.

Before publishing, run `node tools/build-precache.mjs` to regenerate `precache-manifest.js` (see [docs/DEPLOY.md](docs/DEPLOY.md)).

## Project structure

```text
Al-Heb/
├── .github/              # CI workflows (19 files)
├── assets/               # Fonts, images and screenshots (5692 files)
├── audio/                # Recorded word, letter and prayer clips (83115 files)
├── audio-takes/          # Raw recording takes (372 files)
├── audit/                # Audit notes (1 file)
├── book/                 # Companion book sources and build scripts (34 files)
├── data/                 # Lessons, vocabulary, corpus, calendar and legal data (1641 files)
├── docs/                 # Documentation; start at docs/INDEX.md (4725 files)
├── preview/              # Preview pages (14 files)
├── src/                  # App code: shell, router and feature modules (775 files)
├── synagogues/           # Synagogue directory page (1 file)
├── tests/                # node --test suites (566 files)
├── tools/                # Build, deploy, QA and content scripts (598 files)
├── .gitattributes
├── .gitignore
├── .mailmap
├── 404.html              # Not-found page
├── 404.js
├── _headers
├── CONTRIBUTING.md       # How to contribute
├── index.html            # App entry page
├── LICENSE               # Licence
├── manifest.webmanifest  # Web app manifest
├── media-hosts.js
├── offline.html          # Offline fallback page
├── package.json          # npm scripts and dependencies
├── precache-manifest.js  # Generated precache list
├── README.md             # This file
├── render.yaml           # Render deploy settings
├── robots.txt
├── SECURITY.md
├── sitemap.xml
└── sw.js                 # Service worker for offline use
```

## Repo map

Folder-by-folder guide to the docs: [docs/INDEX.md](docs/INDEX.md).

| Path | What is there |
|---|---|
| `index.html`, `manifest.webmanifest`, `sw.js`, `offline.html`, `precache-manifest.js` | PWA entry points; the precache manifest is generated |
| `src/` | App code: `app.js`, `store.js`, `shell/` (router, nav, settings, i18n) and lane modules (curriculum, letters, pronunciation, audio, corpus, photo, and more); views export `mount(root, ctx)` |
| `data/` | Lesson, vocabulary, corpus, audio-manifest, image, calendar and legal data (JSON/CSV) |
| `assets/` | Fonts, images, screenshots |
| `tools/` | Dev and QA scripts: `serve.mjs`, `smoke.mjs`, `test/`, `meta/`, `deploy/`, `docs/`, and per-lane tooling |
| `tests/` | `node --test` files (`*.test.js`) |
| `docs/` | All documentation; see below |
| `book/` | Companion book sources and build scripts (`build.mjs`, `make_print.mjs`); `book/out/` holds generated PDFs |
| `dist/` | Generated deploy build, git-ignored |

Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Build contract: [docs/CONTRACT.md](docs/CONTRACT.md).
Tooling notes: [docs/TOOLING.md](docs/TOOLING.md). Handoff: [docs/HANDOFF.md](docs/HANDOFF.md).
Hosting: Render serves the review site from `main`. See [docs/DEPLOY.md](docs/DEPLOY.md). The Cloudflare Pages notes in [docs/deploy/CLOUDFLARE-PAGES.md](docs/deploy/CLOUDFLARE-PAGES.md) are an archived alternative, not the live host.

## Decisions needed

Decisions that only the owner can make (licence, hosting account, recordings, images, reviewers and more) are listed in [docs/DECISIONS-NEEDED.md](docs/DECISIONS-NEEDED.md). Other next steps are in
[docs/NEXT-STEPS-JOHN.md](docs/NEXT-STEPS-JOHN.md), and a comparison with Duolingo Hebrew is in [docs/strategy/DUOLINGO-100.md](docs/strategy/DUOLINGO-100.md).

## Licence

All rights reserved. Aleph is © 2026 John Khan; the terms are in [`LICENSE`](LICENSE). No open-source licence has been
chosen. Fonts, images, audio and liturgical and Scripture texts each carry their own provenance and licence terms, and
third-party material keeps the licence of its owner. The licence options are compared in
[docs/legal/LICENCE-OPTIONS.md](docs/legal/LICENCE-OPTIONS.md), the dated source-by-source audit is
[docs/legal/CONTENT-LICENCE-AUDIT.md](docs/legal/CONTENT-LICENCE-AUDIT.md), and the open questions are in
[docs/legal/DECISIONS-FOR-JOHN.md](docs/legal/DECISIONS-FOR-JOHN.md). None of this is legal advice, and no lawyer has reviewed it.
