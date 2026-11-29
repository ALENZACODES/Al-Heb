// @ts-check
/* Books shelf: the little read-along books (Sifrei Ha-Aleph-Bet), grouped by
   level with a "Start here" first group (U-16: 62 flat cards read as a
   warehouse). Data: data/books/index.json + data/books/<id>.json. Covers
   use each book's page-1 picture when it exists; the badges say honestly
   what is still missing (pictures, voices) per book. */
import { h, heSpan } from "../shell/ui.js";
import { LEVEL_ORDER, shelfOrder } from "./order.js";

const fetchJson = async (ctx, url) => {
  const r = await (ctx.fetchFn ?? fetch)(url, { signal: AbortSignal.timeout(4800) });
  return r && r.ok !== false ? r.json() : null;
};

export async function mount(root, ctx) {
  root.append(h("h1", {}, "Little books"));
  root.append(h("p", { class: "muted" },
    "Start with a Beginner 1 story. Read the large, fully pointed Hebrew one page at a time. Where a page has a clip, you can listen as you read."));
  root.append(h("p", {}, h("a", { href: "#/practical" }, "Practice these places"), "."));
  const first = h("a", { href: "#/book/1" }, "Open the first beginner book");
  const wrap = h("div", { class: "book-groups" }, first, h("p", { class: "muted", role: "status" }, "Loading the bookshelf…")); // plan 4.9: no empty shelf while it loads
  root.append(wrap);
  const data = await fetchJson(ctx, "data/books/index.json").catch(() => null);
  wrap.replaceChildren();
  if (!data || !Array.isArray(data.books)) {
    wrap.append(first, h("p", { class: "muted", role: "status" }, "The bookshelf could not be loaded just now."),
      h("button", { class: "btn", onclick: () => { root.replaceChildren(); mount(root, ctx); } }, "Retry bookshelf"));
    return;
  }
  // Reading place written by the reader (books.v1): a finished book says so on its card.
  const numberOf = new Map(shelfOrder(data.books).map((b, i) => [b.id, i + 1])); // shelf numbers: #/book/<n> opens book n (S-07)
  let places = {};
  try { places = (await ctx.store.get("books.v1")) || {}; } catch { /* the shelf works without it */ }
  const cardFor = (b) => {
    const cover = h("div", { class: "book-cover" });
    if (b.hasImages) {
      cover.append(h("img", {
        src: `assets/books/${b.id}/BOOK${b.id.slice(4)}_p01.jpg`,
        alt: "", width: 448, height: 256, loading: "lazy", decoding: "async",
      }));
    } else {
      cover.classList.add("book-cover-soon");
      cover.append(heSpan(b.titleHe, "book-cover-title"), h("span", { class: "book-soon-banner" }, "Artwork coming soon"));
    }
    const marks = [];
    // Learner-facing marks only: what the book does for the reader, not how far production has got.
    if (b.hasAudio) marks.push("Read aloud by Ari and Noa");
    else if (b.audioPages > 0) marks.push(`Read aloud by Ari and Noa on ${b.audioPages} of ${b.pageCount} pages${b.audioHeldPages ? `; ${b.audioHeldPages} ${b.audioHeldPages === 1 ? "page is" : "pages are"} held for review` : ""}`); // S-04: say how much, never nothing
    if (places[b.id] && places[b.id].finishedAt) marks.push("Finished");
    return h("a", { class: "card book-card", href: `#/book/${b.id}` },
      cover,
      h("div", { class: "book-meta" },
        heSpan(b.titleHe, "book-title-he"),
        h("span", { class: "book-title-en" }, `${b.titleTranslit} — ${b.titleEn}`),
        h("span", { class: "muted" }, `Book ${numberOf.get(b.id)} · ${b.level} · ${b.pageCount} pages`),
        h("span", { class: "book-badges" }, marks.join(" · "))));
  };
  // A book left mid-read comes first, before the level groups.
  const openEntry = Object.entries(places).find(([, v]) => v && v.lastPage > 0 && !v.finishedAt);
  const openBook = openEntry ? data.books.find((b) => b.id === openEntry[0]) : null;
  if (openBook) {
    wrap.append(h("h2", { class: "book-group-title" }, "Continue reading"));
    const grid = h("div", { class: "book-shelf" });
    grid.append(cardFor(openBook));
    wrap.append(grid);
  }
  const groups = new Map();
  for (const b of data.books) { const k = b.level || "More books"; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(b); }
  const keys = [...groups.keys()].sort((a, b) => {
    const ia = LEVEL_ORDER.indexOf(a), ib = LEVEL_ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  for (const k of keys) {
    wrap.append(h("h2", { class: "book-group-title" }, k === keys[0] ? `Start here: ${k}` : k));
    const grid = h("div", { class: "book-shelf" });
    for (const b of groups.get(k)) grid.append(cardFor(b));
    wrap.append(grid);
  }
  // lane games-books (E1, E9, E10): difficulty and known-word share on each card, finished count per level, reading challenge line
  (async () => { try {
    const [{ decorateShelf, SERIES_NOTE }, { CHALLENGE_KEY, challengeProgress }] = await Promise.all([import("./extras.js"), import("./challenge.js")]);
    let rec = null; try { rec = await ctx.store.get(CHALLENGE_KEY); } catch { rec = null; }
    const p = challengeProgress(rec, data.books, places);
    wrap.prepend(h("p", { class: "book-challenge-line" }, p ? `Reading challenge: ${p.text} ` : "", h("a", { href: "#/reading-challenge" }, p ? "Change it" : "Set a reading challenge"),
      h("span", { class: "muted" }, ` · ${SERIES_NOTE}`)));
    await decorateShelf(h, wrap, data.books, ctx, places);
  } catch { /* the shelf works without its extras */ } })();
}
