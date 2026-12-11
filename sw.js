// Offline support: the app opens without a connection; data syncs when back online.
const VERSION = "aot-v1670";
const LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4";
const SHELL = ["./", "./index.html", "./config.js", "./css/app.css", "./css/bootstrap-grid.scoped.min.css","./css/passions.css", "./css/base.css", "./css/boot.css", "./css/splash.css", "./js/app.js", "./js/boot/app-height.js", "./js/boot/phone-scale.js", "./js/boot/phone-scroll.js", "./js/boot/sounds.js", "./js/boot/splash.js", "./js/budget/phone-card.js", "./js/budget/portrait-scale.js", "./js/budget/privacy.js", "./js/budget/tiles-roll.js", "./js/dashboard/calendar-swipe.js", "./js/nutrition/calorie-calc.js", "./js/nutrition/hologram-settings.js", "./js/nutrition/meals-usuals.js", "./js/nutrition/phone-body-first.js", "./js/nutrition/phone-history-swipe.js", "./js/passions/folder-menu.js", "./js/passions/folder-swipe.js", "./js/passions/folder-toggle.js", "./js/passions/no-autoscroll.js", "./js/passions/panel-strip.js", "./js/passions/passion-menu.js", "./js/ui/side-passions.js", "./js/passions/project-drag.js", "./js/passions/repair-isolations.js", "./js/passions/tasks-gradient.js", "./js/passions/tasks-projects.js", "./js/passions/tree.js", "./js/passions/stars.js", "./js/phone/dashboard.js", "./js/phone/header.js", "./js/themes/chrome.js", "./js/themes/light.js", "./js/themes/settings-art.js", "./js/themes/silk.js", "./js/themes/stipple.js", "./js/themes/wallpaper-motion.js", "./js/ui/page-canvas.js", "./js/ui/ring-animate.js", "./js/ui/side-grip.js", "./js/ui/side-tabs.js", "./js/ui/tabbar-reorder.js", "./js/ui/title-strip.js", "./ramsau.jpg", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", LIB];

self.addEventListener("install", e => {
  // cache each file on its own (not caches.addAll, which fails the WHOLE install — and leaves
  // the browser stuck on the previous, slower version — if even one of these ~50 files has a
  // network blip). A file that fails here just gets fetched live next time it's needed.
  e.waitUntil(caches.open(VERSION).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== "aot-img").map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname.endsWith("supabase.co")) return;            // account data: always live
  if (req.url.startsWith(LIB)) {                                // pinned library: cache first
    e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
    return;
  }
  // restaurant icons: keep a copy so the tiles still show them offline
  if (url.hostname === "www.google.com" && url.pathname.startsWith("/s2/favicons") || url.hostname === "icons.duckduckgo.com") {
    e.respondWith(caches.open("aot-img").then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // wallpapers never change under the same name: keep them on the device so switching is instant
  if (/\/wp\/|\/lib\/|ramsau\.jpg$/.test(url.pathname)) {
    e.respondWith(caches.open("aot-img").then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  // the page itself: try the network first (briefly) so a reopen gets the newest shell,
  // but fall back to the cached copy fast instead of leaving the app blank while it waits
  if (req.mode === "navigate") {
    e.respondWith(Promise.race([
      fetch(req, { credentials: "same-origin" }).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }),
      new Promise(res => setTimeout(() => caches.match(req).then(hit => hit && res(hit)), 800))
    ]).catch(() => caches.match(req)).then(res => res || caches.match("./index.html")).then(res => res || new Response(
      "<!doctype html><meta charset=utf8><body style=\"background:#060b17;color:#9aaad6;font:15px system-ui;padding:40px;text-align:center\">Couldn't load AssOnTrack. Check your connection and reload.</body>",
      { status: 200, headers: { "Content-Type": "text/html" } }
    )));
    return;
  }
  // every other app file (JS, CSS, images): answer instantly from the cache when there is one,
  // and refresh that cache in the background so the NEXT load has the newest copy.
  // (the old code re-downloaded every file on every single load, with cache-busting on top
  // so the browser's own cache couldn't help either — that was the slow part.)
  e.respondWith(caches.match(req).then(hit => {
    const fresh = fetch(req, { credentials: "same-origin" }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => undefined);
    return hit || fresh;
  }));
});
