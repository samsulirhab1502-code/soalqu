/* Daftarkan service worker agar SoalQu bisa dibuka tanpa internet. */
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
