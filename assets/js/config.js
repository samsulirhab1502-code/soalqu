/* =========================================================
   CONFIG SoalQu — satu-satunya tempat untuk mengganti
   link, harga, produk, dan kunci lisensi.
   Setelah diubah, simpan file lalu publish ulang.
   ========================================================= */
window.CONFIG = {
  namaAplikasi: "SoalQu",
  pembuat: "Ibnul Fadani",
  tagline: "Ketik soalnya, SoalQu rapikan jadi PDF ujian siap cetak.",

  // Link toko utama di lynk.id (GANTI dengan link Anda)
  tokoUrl: "https://lynk.id/ibnulfadani",

  // Tombol dukung / infak
  dukung: {
    label: "Dukung & Infak",
    url: "https://lynk.id/ibnulfadani",   // GANTI: link donasi (lynk.id, Saweria, Trakteer, dll.)
    pesan: "SoalQu gratis dipakai. Kalau terasa membantu, dukungan Anda menjaga alat ini tetap hidup.",
  },

  // Lisensi bebas watermark
  lisensi: {
    harga: "Rp 25.000",                     // GANTI sesuai harga Anda
    beliUrl: "https://lynk.id/ibnulfadani", // GANTI: halaman produk lisensi
    // Kunci publik ECDSA P-256. Buat pasangan kunci baru di lisensi.html bila perlu.
    publicKey: { kty: "EC", crv: "P-256",
      x: "5WxX5uWxas9N3RXX1utbOpXM-yBT7sZWwXKDfv6LuO0",
      y: "kcJj3nzd7hBYj4u8ML9cCzztCK0pAcTGlvbuiOpOhh8" },
  },

  // Etalase produk (tampil di halaman depan & di editor). Tambah/hapus sesukanya.
  produk: [
    { judul: "Bank Soal Fikih MTs (file .soalqu)", deskripsi: "Set soal siap impor, tinggal pilih dan cetak.", harga: "Rp 35.000", url: "https://lynk.id/ibnulfadani", label: "Bank soal" },
    { judul: "Bank Soal Bahasa Arab Dasar (file .soalqu)", deskripsi: "Mufradat dan qawa'id dasar, lengkap dengan kunci.", harga: "Rp 35.000", url: "https://lynk.id/ibnulfadani", label: "Bank soal" },
    { judul: "Lisensi SoalQu tanpa watermark", deskripsi: "PDF bersih tanpa tulisan kecil di kaki halaman.", harga: "Rp 25.000", url: "https://lynk.id/ibnulfadani", label: "Lisensi" },
  ],

  kontak: { instagram: "", whatsapp: "" }, // opsional, mis. "https://instagram.com/akun"
};
