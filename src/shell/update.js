// @ts-check
// Update UX: notice that a new service worker is installed and offer "Reload"; never reloads in the middle of a page. A waiting update
// is applied by itself only at a moment when nothing can be lost: at boot (below) and when the learner moves to another page (onHash).
// One exception, boot-apply: a worker that is ALREADY waiting when the app starts is applied at once
// (startUpdateBanner opts in), because at startup nothing is in progress yet — that is what makes the
// "close Aleph and open it again" remedy actually deliver the update (owner report, Nov 7 2026: on the
// owner's phone, updates sat waiting behind the banner and the newest build 'never arrived').
//
// HOW IN-PROGRESS WORK SURVIVES (and what does not):
//  - Progress, settings and SRS cards live in localStorage (src/store.js writes synchronously on every change), so a reload loses none.
//  - The route is in the URL hash, so the learner comes back to the same screen.
//  - NOT saved: whatever a view keeps only in memory (an exercise half answered, a recording in progress, a running sprint timer).
//    So nothing here reloads automatically; the banner is a non-modal status with "Reload now" and "Later", and callers can register
//    `beforeReload` hooks (views that can flush state do it there).
//  - sw.js now installs and then WAITS (no skipWaiting in `install`); it takes over only after this module posts SKIP_WAITING
//    (Reload pressed, not mid-exercise) or when every tab is closed. That is the "waiting" state below. "activated" is kept for the
//    other case: the page sees controllerchange without having asked (e.g. a worker from before this change, or another tab's Reload),
//    so lazily imported modules may come from a newer cache than the running page; the banner then offers a plain reload.
//  - Busy guard: the banner's "Reload now" never reloads while an exercise is in progress (see isBusy). The click is remembered, the
//    banner says it will reload when the exercise is finished, and the reload happens only then (route change or idle check).
//    Views mark an exercise in progress with markBusy(true) or a data-busy="true" attribute on their root.
import { storageNotice } from "./settings.data.js";
export const SKIP_WAITING_MESSAGE = Object.freeze({ type: "SKIP_WAITING" });
/** Posted to the running worker just before the hand-over: it lets go of its background clip work so the new worker can take over. */
export const RELEASE_BACKGROUND_MESSAGE = Object.freeze({ type: "RELEASE_BACKGROUND" });
export const STALL_MS = 4000;

/** @typedef {"idle"|"waiting"|"activated"|"stalled"} UpdateState */

/**
 * @param {any} [g] window-like. Needs navigator.serviceWorker; everything optional.
 * @param {{checkEveryMs?:number, setInterval?:Function, clearInterval?:Function, setTimeout?:Function, clearTimeout?:Function, beforeReload?:(()=>any)[]}} [opt]
 * @returns {{supported:boolean, state:()=>UpdateState, onChange:(fn:(s:UpdateState)=>void)=>()=>void, check:()=>Promise<boolean>, apply:(o?:{beforeReload?:(()=>any)[]})=>Promise<void>, stop:()=>void}}
 */
export function watchForUpdates(g = globalThis, opt = {}) {
  const swc = g?.navigator?.serviceWorker;
  let state = /** @type {UpdateState} */ ("idle"), reg = null, waiting = null, reloading = false, requested = false, stallTimer = null, interval = null;
  const subs = new Set();
  const emit = () => { for (const f of subs) { try { f(state); } catch { /* listener bug */ } } };
  const set = (s) => { if (state !== s) { state = s; emit(); } };
  const setT = opt.setTimeout ?? ((f, ms) => globalThis.setTimeout(f, ms)), clrT = opt.clearTimeout ?? ((h) => globalThis.clearTimeout(h));
  const hadController = !!swc?.controller; // a first-ever install also fires controllerchange; that is not an update

  const inert = { supported: false, state: () => "idle", onChange: () => () => {}, check: async () => false, apply: async () => {}, stop() {} };
  if (!swc) return /** @type {any} */ (inert);

  let tracked = null;
  let bootWorker = null; // the worker that was already waiting when this page loaded (boot-apply target)
  const track = (r) => {
    if (!r || r === tracked) return; reg = tracked = r;
    if (r.waiting && hadController) {
      waiting = r.waiting; set("waiting");
      // Boot-apply: this worker finished installing in a PREVIOUS session, so no exercise can be in
      // progress yet. Apply exactly this worker, after first paint; if a newer worker has taken its
      // place as `waiting` by then, leave it to the banner instead (that one is a mid-session arrival).
      if (opt.applyWaitingAtBoot && !bootWorker) {
        bootWorker = r.waiting;
        setT(() => { if (state === "waiting" && waiting === bootWorker) doApply(); }, opt.bootApplyDelayMs ?? 900);
      }
    }
    let observedWorker = null;
    const observeInstalling = () => {
      const w = r.installing;
      if (!w || w === observedWorker) return;
      observedWorker = w;
      const stateChanged = () => {
        if (w !== observedWorker) return;
        if (w.state === "installed" && swc.controller) {
          waiting = w;
          set("waiting");
          if (requested) { try { w.postMessage(SKIP_WAITING_MESSAGE); } catch { /* registration will be rechecked */ } }
        } else if (w.state === "activated" && hadController && state !== "waiting") set("activated");
      };
      w.addEventListener?.("statechange", stateChanged);
      stateChanged();
    };
    r.addEventListener?.("updatefound", observeInstalling);
    observeInstalling(); // The banner can attach after updatefound while the worker is still installing.
  };
  const onControllerChange = () => {
    // `requested` outlives the stall timer: the old worker can hold the hand-over while it finishes background work (a clip still
    // downloading), so the new worker may take over after the page has said "stalled". The learner asked for it; reload then.
    if (reloading || requested) { if (stallTimer != null) clrT(stallTimer); reloading = false; requested = false; try { g.location?.reload?.(); } catch { /* ignore */ } return; }
    if (hadController) set("activated"); // a different worker now controls this page
  };
  swc.addEventListener?.("controllerchange", onControllerChange);
  Promise.resolve(swc.getRegistration?.()).then(track).catch(() => {});
  swc.ready?.then(track).catch(() => {});

  const check = async () => { try { if (!reg) track(await swc.getRegistration?.()); if (reg && !hadController && !reg.active) return false; await reg?.update?.(); return state !== "idle"; } catch { return false; } };
  if ((opt.checkEveryMs ?? 3600000) > 0) {
    const si = opt.setInterval ?? ((f, ms) => globalThis.setInterval(f, ms));
    interval = si(() => { check(); }, opt.checkEveryMs ?? 3600000);
  }

  // Look for a new version at the moments one is most likely to be waiting upstream: the device came back online, or the app came
  // back into view (a phone that was in a pocket for a day). At most once a minute. Opt-in (startUpdateBanner turns it on).
  let lastCheck = 0, offResume = () => {};
  if (opt.checkOnResume) {
    const soon = () => { const t = Date.now(); if (t - lastCheck < (opt.minCheckGapMs ?? 60000)) return; lastCheck = t; check(); };
    const onVis = () => { try { if (g.document?.visibilityState === "visible") soon(); } catch { /* no document */ } };
    try { g.addEventListener?.("online", soon); g.document?.addEventListener?.("visibilitychange", onVis); } catch { /* no events here */ }
    offResume = () => { try { g.removeEventListener?.("online", soon); g.document?.removeEventListener?.("visibilitychange", onVis); } catch { /* gone */ } };
  }

  const doApply = async (o = {}) => {
    if (reloading) return;
    reloading = true;
    for (const h of [...(opt.beforeReload || []), ...(o.beforeReload || [])]) { try { await h(); } catch { /* keep going */ } }
    // Read the live registration on each attempt. Another tab may already have
    // promoted the worker, or a later install may have replaced it.
    try { if (!reg || reg.waiting?.state === "redundant") reg = (await swc.getRegistration?.()) || reg; } catch { /* use the current handle */ }
    requested = true;
    const target = reg?.waiting || (reg?.installing === waiting && waiting?.state === "installed" ? waiting : null);
    if (!target || target.state === "activated" || target.state === "redundant") {
      if (reg?.active?.state === "activating") return; // controllerchange finishes the request
      onControllerChange();
      return;
    }
    const promote = (worker) => {
      try { swc.controller?.postMessage?.(RELEASE_BACKGROUND_MESSAGE); } catch { /* the old tab may be going away */ }
      worker.postMessage(SKIP_WAITING_MESSAGE);
    };
    try { promote(target); } catch { /* recheck the registration below */ }
    if (stallTimer != null) clrT(stallTimer);
    stallTimer = setT(() => {
      if (!requested) return;
      const next = reg?.waiting;
      if (!next && reg?.active?.state === "activated") { onControllerChange(); return; }
      try { if (next) promote(next); } catch { /* keep the retry control available */ }
      // A tab can keep a streaming response from the old worker open after
      // skipWaiting. A single navigation releases its outstanding requests.
      if (next && reg?.active?.state === "activated") {
        try {
          const key = "alef.update.handoffAt";
          if (g.sessionStorage && Date.now() - Number(g.sessionStorage.getItem(key) || 0) > 60000) {
            g.sessionStorage.setItem(key, String(Date.now()));
            g.location.reload();
            return;
          }
        } catch { /* controllerchange still completes the handoff */ }
      }
      reloading = false;
      set("stalled");
    }, STALL_MS);
  };

  return {
    supported: true,
    state: () => state,
    onChange(fn) { subs.add(fn); return () => subs.delete(fn); },
    check,
    apply: (o) => doApply(o),
    stop() { offResume(); swc.removeEventListener?.("controllerchange", onControllerChange); if (stallTimer != null) clrT(stallTimer); if (interval != null) (opt.clearInterval ?? ((h) => globalThis.clearInterval(h)))(interval); subs.clear(); },
  };
}

/**
 * The learner is on "Page not found" for an address this build does not have. A newer build may have it, so: if an update is waiting,
 * or a newer worker already controls the page ("activated"), apply it now; otherwise ask the server once and apply if one turns up
 * within `waitMs`. Nothing is in progress on a "Page not found" screen, so this does not wait for Reload. Returns a cancel function.
 * `onTimeout` (optional) runs when no update arrived in time (the stale-build recovery in src/app.js reloads from there).
 * @param {ReturnType<typeof watchForUpdates>} handle
 * @param {{onUpdating?:()=>void, waitMs?:number, setTimeout?:Function, clearTimeout?:Function}} [o]
 */
export function updateForMissingPage(handle, { onUpdating = () => {}, onTimeout = null, waitMs = 8000, setTimeout: st = (f, ms) => globalThis.setTimeout(f, ms), clearTimeout: ct = (h) => globalThis.clearTimeout(h) } = {}) {
  if (!handle?.supported) { if (onTimeout) { try { onTimeout(); } catch { /* best effort */ } } return () => {}; }
  let done = false, off = () => {}, timer = null;
  const stop = () => { done = true; off(); if (timer != null) ct(timer); };
  const go = () => { if (done) return; stop(); try { onUpdating(); } catch { /* the label is optional */ } handle.apply(); };
  const ready = (s) => s === "waiting" || s === "activated";
  if (ready(handle.state())) { go(); return stop; }
  off = handle.onChange((s) => { if (ready(s)) go(); });
  // No update within waitMs: stop listening; a caller that asked for it (a stale-build crash) gets one last chance to recover.
  timer = st(() => { const was = done; stop(); if (!was && onTimeout) { try { onTimeout(); } catch { /* best effort */ } } }, waitMs);
  Promise.resolve().then(() => handle.check()).catch(() => {});
  return stop;
}

/** Set/clear the "exercise in progress" flag on <body>. Views call this when an exercise starts and when it ends. */
export function markBusy(on, doc = globalThis.document) { try { if (on) doc?.body?.setAttribute("data-busy", "true"); else doc?.body?.removeAttribute("data-busy"); } catch { /* ignore */ } }

/** True while the learner is mid-exercise or has typed an unsent answer. Conservative: when unsure, an unsent text answer counts as busy. */
export function isBusyDefault(doc = globalThis.document) {
  try {
    if (!doc?.querySelector) return false;
    if (doc.querySelector('[data-busy="true"],[data-exercise-active],.exercise-active')) return true;
    for (const el of doc.querySelectorAll?.('textarea, input[type="text"], input:not([type])') || []) {
      if (el.readOnly || el.disabled || el.closest?.('#s-settings, #alef-update-banner, [data-no-busy]')) continue;
      if (String(el.value ?? "").trim() !== "") return true;
    }
  } catch { /* ignore */ }
  return false;
}

/**
 * Banner for any screen. Appends one status region to document.body; hidden until there is an update.
 * "Later" hides it until the state changes again (a second update), it does not disable detection.
 * @returns {() => void} remove
 */
export function mountUpdateBanner(handle, opt = {}) {
  const doc = opt.document ?? globalThis.document;
  if (!doc || !handle?.supported) return () => {};
  const bar = doc.createElement("div");
  bar.setAttribute("id", "alef-update-banner"); bar.setAttribute("role", "status"); bar.setAttribute("aria-live", "polite"); bar.hidden = true;
  bar.setAttribute("style", "position:fixed;inset-inline:0;inset-block-end:0;z-index:50;display:flex;gap:.75rem;align-items:center;justify-content:center;flex-wrap:wrap;padding:.75rem 1rem;background:var(--card,#fff);color:inherit;border-block-start:2px solid var(--accent,#036)");
  const msg = doc.createElement("span");
  const reload = doc.createElement("button"); reload.setAttribute("type", "button"); reload.setAttribute("id", "alef-update-reload"); reload.className = "btn"; reload.textContent = "Reload now";
  const later = doc.createElement("button"); later.setAttribute("type", "button"); later.setAttribute("id", "alef-update-later"); later.className = "btn secondary"; later.textContent = "Later";
  bar.append(msg, reload, later);
  const isBusy = opt.isBusy ?? (() => isBusyDefault(doc));
  let pending = false, poll = null, declined = false;
  const setT2 = opt.setInterval ?? ((f, ms) => globalThis.setInterval(f, ms));
  const clrT2 = opt.clearInterval ?? ((h) => globalThis.clearInterval(h));
  const stopPoll = () => { if (poll != null) { clrT2(poll); poll = null; } };
  const tryApply = () => { if (!pending) return; if (isBusy()) return; pending = false; stopPoll(); handle.apply({ beforeReload: opt.beforeReload }); };
  // "Later" lasts for the whole visit, across reloads of the tab (sessionStorage): the banner came back on nearly every page
  // after Later (27 Nov 2026 review) because every state report redrew it. The waiting version is used at the next start.
  const LATER_KEY = "alef.update.later";
  const ss = () => { try { return doc.defaultView?.sessionStorage ?? null; } catch { return null; } };
  try { if (ss()?.getItem(LATER_KEY) === "1") declined = true; } catch { /* no session storage */ }
  const render = (s) => {
    if (s === "idle" || (declined && s !== "stalled" && !pending)) { bar.hidden = true; return; }
    msg.textContent = s === "stalled" ? "Applying the update. This page will reload when it is ready."
      : opt.autoApply ? "A new version of Aleph is ready. It loads by itself at the next quiet moment, or you can reload now; your progress is already saved."
      : "A new version of Aleph is ready. Reload to use it; your progress is already saved.";
    reload.hidden = false; bar.hidden = false;
  };
  reload.addEventListener("click", () => {
    if (!isBusy()) { handle.apply({ beforeReload: opt.beforeReload }); return; }
    pending = true; msg.textContent = "You are in the middle of an exercise, so Aleph will reload when you finish it. Your progress is already saved.";
    if (poll == null) poll = setT2(tryApply, 2000);
  });
  later.addEventListener("click", () => { pending = false; declined = true; try { ss()?.setItem(LATER_KEY, "1"); } catch { /* this visit only */ } stopPoll(); bar.hidden = true; }); // Later also holds the quiet page-change update; the next start applies it
  const off0 = handle.onChange(render);
  // Quiet update at a page change (25 Nov 2026 audit: the banner followed the learner into every section until a reload). Leaving a
  // page already drops whatever it held in memory, and progress is in localStorage, so a waiting update is applied right there,
  // unless the new page is busy or the learner pressed Later. opt.applyOnNavigate === false keeps the old banner-only behaviour.
  const onHash = () => {
    if (pending) { tryApply(); return; }
    if (opt.applyOnNavigate !== false && !declined && handle.state() === "waiting" && !isBusy()) handle.apply({ beforeReload: opt.beforeReload });
  };
  try { doc.defaultView?.addEventListener?.("hashchange", onHash); } catch { /* ignore */ }
  // Automatic update (opt.autoApply, on in the app): a waiting version also loads by itself when the app goes out of view (the
  // learner switched away, so nothing on screen is interrupted) and after a few minutes with no tap, key or scroll. Never during an
  // exercise (isBusy), and never after Later. With the page-change and start-up rules above, a device that is online is on the new
  // version without the learner doing anything.
  let offAuto = () => {};
  if (opt.autoApply) {
    const win = doc.defaultView, idleMs = opt.idleApplyMs ?? 180000; let lastTouch = Date.now(), idlePoll = null;
    const quiet = () => !declined && !pending && handle.state() === "waiting" && !isBusy();
    const touched = () => { lastTouch = Date.now(); };
    const onVis = () => { try { if (doc.visibilityState === "hidden" && quiet()) handle.apply({ beforeReload: opt.beforeReload }); } catch { /* ignore */ } };
    const tick = () => { if (quiet() && Date.now() - lastTouch >= idleMs) handle.apply({ beforeReload: opt.beforeReload }); };
    try {
      for (const ev of ["pointerdown", "keydown", "scroll", "touchstart"]) win?.addEventListener?.(ev, touched, { passive: true, capture: true });
      doc.addEventListener?.("visibilitychange", onVis);
      idlePoll = setT2(tick, opt.idlePollMs ?? 15000);
    } catch { /* no events: the page-change and start-up rules still apply */ }
    offAuto = () => { try { for (const ev of ["pointerdown", "keydown", "scroll", "touchstart"]) win?.removeEventListener?.(ev, touched, { capture: true }); doc.removeEventListener?.("visibilitychange", onVis); if (idlePoll != null) clrT2(idlePoll); } catch { /* gone */ } };
  }
  const off = () => { off0(); stopPoll(); offAuto(); try { doc.defaultView?.removeEventListener?.("hashchange", onHash); } catch { /* ignore */ } };
  (doc.body || doc.documentElement)?.append(bar);
  render(handle.state());
  return () => { off(); bar.remove?.(); };
}

/**
 * Visible notice (non-modal, polite) when the store cannot save across reloads: private mode, blocked storage, quota.
 * @param {{status:()=>any, onStatus:(fn:Function)=>()=>void}} store
 * @returns {() => void} remove
 */
export function mountStorageNotice(store, opt = {}) {
  const doc = opt.document ?? globalThis.document;
  if (!doc || !store?.status || !store?.onStatus) return () => {};
  const bar = doc.createElement("div");
  bar.setAttribute("id", "alef-storage-notice"); bar.setAttribute("role", "status"); bar.setAttribute("aria-live", "polite"); bar.hidden = true;
  bar.setAttribute("style", "position:fixed;inset-inline:0;inset-block-start:0;z-index:50;padding:.6rem 1rem;background:var(--card,#fff);color:inherit;border-block-end:2px solid var(--warn,#a60);text-align:center");
  const msg = doc.createElement("span"); const link = doc.createElement("a"); link.setAttribute("href", "#/settings"); link.textContent = " Back up now";
  bar.append(msg, link);
  const render = () => { const m = storageNotice(store.status()); msg.textContent = m ? m.split(". ").slice(0, 2).join(". ").replace(/\.?$/, ".") : ""; bar.hidden = !m; };
  const off = store.onStatus(render);
  (doc.body || doc.documentElement)?.append(bar); render();
  return () => { off(); bar.remove?.(); };
}

/** Convenience for src/app.js: watch and show the banner (plus the storage notice when a store is given or window.alef.store exists). Never throws. */
export function startUpdateBanner(opt = {}) {
  try {
    const st = opt.store ?? globalThis.alef?.store; let rmN = () => {}; try { if (st) rmN = mountStorageNotice(st, opt); } catch { /* ignore */ }
    // Automatic updates: checked at start, every 15 minutes, when the device comes back online and when the app comes back into
    // view; applied at start, at a page change, when the app goes out of view, or after a few idle minutes (never mid-exercise).
    const handle = watchForUpdates(globalThis, { applyWaitingAtBoot: true, checkOnResume: true, checkEveryMs: 15 * 60000, ...opt }); const rmB = mountUpdateBanner(handle, { autoApply: true, ...opt });
    return { handle, remove() { rmB(); rmN(); } };
  } catch { return { handle: null, remove() {} }; }
}

/**
 * Loop guard for the stale-build recovery in src/app.js: true the first time an address asks to reload within a minute, false
 * after that, so a screen that still fails after the update shows its card instead of reloading again. Session storage only
 * (gone when the tab closes); without it the guard still allows exactly one try per page load.
 */
export const STALE_RELOAD_KEY = 'alef.staleReload';
let staleMemo = null;
export function staleReloadAllowed(path, now = Date.now(), ss = (() => { try { return globalThis.sessionStorage || null; } catch { return null; } })()) {
  let last = staleMemo; try { last = JSON.parse(ss?.getItem(STALE_RELOAD_KEY) || 'null') || staleMemo; } catch { /* keep the memo */ }
  if (last && last.path === path && now - last.at < 60000) return false;
  staleMemo = { path, at: now }; try { ss?.setItem(STALE_RELOAD_KEY, JSON.stringify(staleMemo)); } catch { /* memo only */ }
  return true;
}
