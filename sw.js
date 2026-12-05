/* SoalQu service worker: simpan semua berkas agar bisa dipakai offline.
   Naikkan VERSI setiap kali Anda mengubah berkas lalu publish ulang. */
const VERSI = "soalqu-v1";
const BERKAS = [
  "./", "./index.html", "./editor.html", "./manifest.webmanifest",
  "./assets/css/app.css", "./assets/css/sheet.css", "./assets/css/fonts.css",
  "./assets/js/config.js", "./assets/js/icons.js", "./assets/js/core.js", "./assets/js/render.js",
  "./assets/js/contoh.js", "./assets/js/pdf.js", "./assets/js/editor.js", "./assets/js/pwa.js",
  "./assets/vendor/jspdf.umd.min.js",
  "./assets/img/icon.svg", "./assets/img/icon-192.png", "./assets/img/icon-512.png",
  "./assets/fonts/Amiri-400-arabic.woff2",
  "./assets/fonts/Amiri-400-latin-ext.woff2",
  "./assets/fonts/Amiri-400-latin.woff2",
  "./assets/fonts/Amiri-700-arabic.woff2",
  "./assets/fonts/Amiri-700-latin-ext.woff2",
  "./assets/fonts/Amiri-700-latin.woff2",
  "./assets/fonts/Arimo-400-latin-ext.woff2",
  "./assets/fonts/Arimo-400-latin.woff2",
  "./assets/fonts/Arimo-400i-latin-ext.woff2",
  "./assets/fonts/Arimo-400i-latin.woff2",
  "./assets/fonts/Arimo-700-latin-ext.woff2",
  "./assets/fonts/Arimo-700-latin.woff2",
  "./assets/fonts/PlusJakartaSans-400-latin-ext.woff2",
  "./assets/fonts/PlusJakartaSans-400-latin.woff2",
  "./assets/fonts/PlusJakartaSans-500-latin-ext.woff2",
  "./assets/fonts/PlusJakartaSans-500-latin.woff2",
  "./assets/fonts/PlusJakartaSans-600-latin-ext.woff2",
  "./assets/fonts/PlusJakartaSans-600-latin.woff2",
  "./assets/fonts/PlusJakartaSans-700-latin-ext.woff2",
  "./assets/fonts/PlusJakartaSans-700-latin.woff2",
  "./assets/fonts/PlusJakartaSans-800-latin-ext.woff2",
  "./assets/fonts/PlusJakartaSans-800-latin.woff2",
  "./assets/fonts/Tinos-400-latin-ext.woff2",
  "./assets/fonts/Tinos-400-latin.woff2",
  "./assets/fonts/Tinos-400i-latin-ext.woff2",
  "./assets/fonts/Tinos-400i-latin.woff2",
  "./assets/fonts/Tinos-700-latin-ext.woff2",
  "./assets/fonts/Tinos-700-latin.woff2",
];
self.addEventListener("install", (ev) => {
  ev.waitUntil(caches.open(VERSI).then((c) => c.addAll(BERKAS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (ev) => {
  ev.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSI).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Jaringan dulu untuk halaman & config (agar perubahan cepat terlihat), cache dulu untuk sisanya.
self.addEventListener("fetch", (ev) => {
  const req = ev.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const segar = req.mode === "navigate" || req.url.includes("/config.js");
  if (segar) {
    ev.respondWith(fetch(req).then((res) => { const c = res.clone(); caches.open(VERSI).then((ca) => ca.put(req, c)); return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("./editor.html"))));
  } else {
    ev.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req).then((res) => { const c = res.clone(); caches.open(VERSI).then((ca) => ca.put(req, c)); return res; })));
  }
});
