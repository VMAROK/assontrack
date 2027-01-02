// Offline support: the app opens without a connection; data syncs when back online.
const VERSION = "aot-v2194";
const LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4";
const SHELL = ["./", "./index.html", "./config.js", "./css/app.css", "./css/bootstrap-grid.scoped.min.css","./css/passions.css", "./css/base.css", "./css/boot.css", "./css/splash.css", "./js/app.js", "./js/boot/app-height.js", "./js/boot/phone-scale.js", "./js/boot/phone-scroll.js", "./js/boot/sounds.js", "./js/boot/splash.js", "./js/budget/phone-card.js", "./js/budget/portrait-scale.js", "./js/budget/privacy.js", "./js/budget/tiles-roll.js", "./js/dashboard/calendar-swipe.js", "./js/nutrition/calorie-calc.js", "./js/nutrition/hologram-settings.js", "./js/nutrition/meals-usuals.js", "./js/nutrition/phone-body-first.js", "./js/nutrition/phone-history-swipe.js", "./js/passions/folder-menu.js", "./js/passions/folder-swipe.js", "./js/passions/folder-toggle.js", "./js/passions/no-autoscroll.js", "./js/passions/panel-strip.js", "./js/passions/passion-menu.js", "./js/ui/side-passions.js", "./js/passions/project-drag.js", "./js/passions/repair-isolations.js", "./js/passions/tasks-gradient.js", "./js/passions/tasks-projects.js", "./js/passions/tree.js", "./js/passions/stars.js", "./js/phone/dashboard.js", "./js/phone/header.js", "./js/themes/chrome.js", "./js/themes/light.js", "./js/themes/settings-art.js", "./js/themes/silk.js", "./js/themes/stipple.js", "./js/themes/wallpaper-motion.js", "./js/ui/page-canvas.js", "./js/ui/ring-animate.js", "./js/ui/side-grip.js", "./js/ui/side-tabs.js", "./js/ui/tabbar-reorder.js", "./js/ui/title-strip.js", "./ramsau.jpg", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

// v2147: the files are kept per version and served from this device, so opening the app doesn't download it all again.
// Once per open the server is asked one tiny thing (version.txt): same version = use the copy, newer = load the new one now.
const fetchNew = u => fetch(u + (u.includes("?") ? "&" : "?") + "_=" + Date.now(), { cache: "no-store", credentials: "same-origin" });
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION), num = VERSION.split("-v")[1];
    await Promise.all(SHELL.map(async u => {
      if (u === LIB) { const r = await fetch(u); if (r.ok || r.type === "opaque") await c.put(u, r); return; }
      const r = await fetchNew(u); if (!r.ok) throw new Error("missing " + u);
      // the server can still hold the older file for a few minutes: never keep that one under the new version's name
      if (u === "./js/app.js" && !(await r.clone().text()).includes('APPV="' + num + '"')) throw new Error("old app.js");
      await c.put(u, r);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== "aot-img").map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (/(^|\.)(supabase\.co|dropboxapi\.com|dropboxusercontent\.com)$/.test(url.hostname)) return;            // account data: always live
  if (req.url.startsWith(LIB)) {                                // pinned library: cache first
    e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
    return;
  }
  // restaurant icons: keep a copy so the tiles still show them offline
  if (url.hostname === "www.google.com" && url.pathname.startsWith("/s2/favicons") || url.hostname === "icons.duckduckgo.com") {
    e.respondWith(caches.open("aot-img").then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }))));
    return;
  }
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open("aot-img").then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // wallpapers never change under the same name: keep them on the device so switching is instant
  if (/\/wp\/|\/lib\/|ramsau\.jpg$/.test(url.pathname)) {
    e.respondWith(caches.open("aot-img").then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  if (/\/(version\.txt|sw\.js)$/.test(url.pathname)) return;     // always asked live
  if (req.mode === "navigate") self.sameV = isSame();
  e.respondWith((async () => {
    const hit = await (await caches.open(VERSION)).match(req, { ignoreSearch: req.mode === "navigate" });
    if (hit && await (self.sameV || (self.sameV = isSame()))) return hit;
    try {
      const res = await fetchNew(url.origin + url.pathname + url.search);
      if (res.ok && !/^\?[uv]=/.test(url.search)) { const copy = res.clone(); isSame().then(ok => ok && caches.open(VERSION).then(c => c.put(req, copy))); }
      return res;
    } catch (err) {
      const any = hit || await caches.match(req) || (req.mode === "navigate" ? await caches.match("./index.html") : undefined);
      if (any) return any; throw err;
    }
  })());
});
// is the version on the server still this one? No answer within 3 seconds (slow or no connection) = use the copy
let sameT = 0, sameP = null;
function isSame() {
  if (sameP && Date.now() - sameT < 5000) return sameP;
  sameT = Date.now();
  return sameP = Promise.race([
    fetchNew("version.txt").then(r => r.ok ? r.text() : "").then(t => !/^\d+$/.test(t.trim()) || +t.trim() <= +VERSION.split("-v")[1]).catch(() => true),
    new Promise(r => setTimeout(() => r(true), 3000))]);
}
