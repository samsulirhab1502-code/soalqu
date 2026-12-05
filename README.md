# SoalQu — by Ibnul Fadani

Website statis untuk guru, madrasah, dan ustadz pondok: ketik soal, SoalQu merapikannya jadi PDF ujian siap cetak plus lembar kunci jawaban.

- Tanpa server, tanpa login, tanpa database. Semua jalan di browser.
- Data tersimpan di browser perangkat pengguna (localStorage).
- Sekali publish, jalan terus tanpa biaya server. Bisa dibuka offline (PWA).

---

## Isi folder

```
index.html            halaman depan
editor.html           ruang kerja (editor + pratinjau + ekspor PDF)
lisensi.html          pembuat kode lisensi (khusus Anda, tidak ditautkan dari menu)
manifest.webmanifest  + sw.js   supaya bisa dipasang & dibuka offline
assets/js/config.js   ← SATU-SATUNYA file yang perlu Anda ubah sehari-hari
assets/js/contoh.js   contoh set soal bawaan
assets/js/core.js     data, tempel cepat, acak, paket A/B, lisensi
assets/js/render.js   tata letak lembar soal & lembar kunci
assets/js/pdf.js      ekspor PDF & cetak
assets/js/editor.js   tampilan editor
assets/css/           gaya (sheet.css = lembar ujian)
assets/fonts/         font Tinos, Arimo, Amiri, Plus Jakarta Sans (disimpan sendiri)
assets/vendor/        jsPDF (disimpan sendiri, jadi tidak tergantung CDN)
```

Tidak ada build step. Apa yang ada di folder inilah yang dipublish.

---

## Publish ke Netlify (paling gampang)

**Cara seret-lepas (tanpa GitHub):**
1. Masuk ke [app.netlify.com](https://app.netlify.com).
2. Buka **Sites → Add new site → Deploy manually**.
3. Seret **seluruh folder `soalqu`** (folder yang berisi `index.html`) ke kotak upload.
4. Tunggu beberapa detik. Selesai, Anda dapat alamat `https://nama-acak.netlify.app`.
5. Ganti nama di **Site configuration → Change site name**, misalnya `soalqu`.

Mau update? Buka situsnya di Netlify → tab **Deploys** → seret folder versi baru ke kotak "Need to update your site?".

**Cara lewat GitHub (otomatis setiap kali file berubah):**
1. Upload folder ini ke repositori GitHub (lihat bagian GitHub Pages langkah 1–2).
2. Di Netlify: **Add new site → Import an existing project → GitHub**, pilih repositorinya.
3. Build command: kosongkan. Publish directory: `.` (titik). Klik **Deploy**.

File `netlify.toml` sudah disiapkan, jadi pengaturan di atas biasanya terisi sendiri.

## Publish ke GitHub Pages

1. Buat repositori baru di GitHub, misalnya `soalqu` (boleh publik).
2. Klik **Add file → Upload files**, seret semua isi folder ini (bukan foldernya, tapi isinya: `index.html`, `editor.html`, folder `assets`, dst.), lalu **Commit changes**.
3. Buka **Settings → Pages**. Di **Build and deployment**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, klik **Save**.
4. Tunggu 1–2 menit. Alamatnya: `https://NAMA-AKUN.github.io/soalqu/`.

File `.nojekyll` sudah disertakan supaya GitHub tidak mengolah file apa pun.

> Catatan: buka lewat alamat `https://`. Kalau file `editor.html` dibuka langsung dari folder komputer (`file://`), editor tetap jalan, tapi fitur offline (PWA) dan pengecekan lisensi bisa tidak aktif di sebagian browser.

---

## Mengganti link, harga, dan produk (CONFIG)

Semua ada di **`assets/js/config.js`**. Buka dengan Notepad / VS Code / editor teks apa pun.

```js
tokoUrl: "https://lynk.id/ibnulfadani",      // link toko utama
dukung: { label: "Dukung & Infak", url: "...", pesan: "..." },
lisensi: { harga: "Rp 25.000", beliUrl: "...", publicKey: {...} },
produk: [
  { judul: "...", deskripsi: "...", harga: "Rp 35.000", url: "https://lynk.id/...", label: "Bank soal" },
  ...
],
kontak: { instagram: "", whatsapp: "" },
```

- **Semua link lynk.id di file ini masih contoh.** Ganti dengan link Anda sebelum dipublikasikan.
- Produk bisa ditambah/dihapus: satu baris `{ ... },` = satu kartu produk. Kartu tampil di halaman depan dan di menu **⋯ → Produk & dukung** di editor.
- Jangan ubah `publicKey` kecuali Anda sengaja membuat pasangan kunci baru (lihat bagian lisensi).

Setelah mengubah file, publish ulang (seret folder lagi ke Netlify, atau upload file yang berubah ke GitHub).

**Penting soal mode offline:** browser menyimpan salinan file. Setiap kali Anda mengubah file selain `config.js`, buka `sw.js` dan naikkan versinya, misalnya `soalqu-v1` → `soalqu-v2`. Dengan begitu pengguna otomatis mendapat versi terbaru. (`config.js` dan halaman HTML selalu diambil terbaru saat online.)

---

## Kode lisensi (melepas watermark)

PDF gratis memuat tulisan kecil *"Dibuat dengan SoalQu by Ibnul Fadani"* di kaki halaman. Pembeli lisensi memasukkan kode di editor (**⋯ → Lisensi tanpa watermark**), lalu tulisan itu hilang.

Cara kerjanya: kode ditandatangani dengan **kunci privat** (hanya Anda yang punya) dan diperiksa di browser dengan **kunci publik** (ada di config.js). Tanpa kunci privat, orang lain tidak bisa membuat kode yang sah. Ini cukup untuk mencegah pengguna awam; orang yang paham kode program tetap bisa mengakali file JavaScript-nya, dan itu wajar untuk website statis.

### Membuat kode untuk pembeli
1. Buka `https://alamat-situs-anda/lisensi.html` (halaman ini tidak muncul di menu).
2. Tempel **kunci privat** Anda di kotak nomor 1. Centang "Ingat di browser ini" kalau itu perangkat pribadi Anda.
3. Isi nama pembeli, tanggal berlaku (kosongkan = selamanya), klik **Buat kode**, lalu salin.
4. Kirim kodenya ke pembeli (misalnya lewat pesan otomatis/produk digital di lynk.id).

Bagian **Buat banyak sekaligus** bisa membuat puluhan kode dari daftar nama dan mengunduhnya sebagai CSV.

### Tentang kunci privat
- Kunci privat yang cocok dengan `config.js` saat ini diserahkan terpisah (file `RAHASIA-kunci-privat-lisensi.txt`). **Simpan baik-baik, jangan diupload ke GitHub/Netlify.**
- Kalau kunci privat bocor atau hilang: buka `lisensi.html` → bagian 3 → **Buat pasangan kunci baru**. Tempel kunci publik baru ke `config.js`, simpan kunci privat baru, publish ulang. Semua kode lama otomatis tidak berlaku.

---

## Membuat file bank soal `.soalqu` untuk dijual

File `.soalqu` adalah file JSON berisi satu atau beberapa set soal. Pembeli cukup klik **Set Saya → Impor .soalqu** (atau **⋯ → Impor file .soalqu**), dan semua set langsung masuk ke perangkatnya, lengkap dengan kunci dan skor.

Cara membuatnya:
1. Susun set soal di editor seperti biasa (satu set = satu paket ujian, misalnya "Fikih Kelas 7 — Thaharah"). Isi juga mapel, kelas, jenis ujian, petunjuk, dan tema lembar yang Anda sarankan.
2. Klik **Set Saya**, centang set-set yang mau dijadikan satu paket, klik **Ekspor terpilih**. Satu file `.soalqu` bisa berisi banyak set.
3. Upload file itu sebagai produk digital di lynk.id.

Tips:
- Kop sekolah **tidak** ikut tersimpan di file `.soalqu`. Kop selalu milik pembeli (diisi di perangkatnya sendiri). Jadi bank soal Anda bisa dipakai lembaga mana pun.
- Saat diimpor, setiap set mendapat ID baru, jadi tidak menimpa set milik pembeli.
- Sebelum menjual, cek ulang di perangkat lain: impor file Anda, unduh PDF-nya, periksa kunci jawabannya.
- Karena file ini teks biasa, pembeli bisa membagikannya ke orang lain. Itu risiko semua produk digital; harga yang wajar dan update rutin biasanya lebih efektif daripada proteksi.

Struktur singkat (untuk yang ingin membuat file sendiri dengan program lain):

```json
{
  "format": "soalqu", "versi": 1,
  "sets": [{
    "meta": { "judul": "...", "mapel": "...", "kelas": "...", "jenis": "Sumatif Lingkup Materi", "petunjukUmum": ["..."] },
    "tampilan": { "tema": "umum", "font": "serif", "ukuran": 12 },
    "soal": [
      { "tipe": "pg", "teks": "...", "opsi": ["...", "...", "...", "..."], "kunci": 1, "skor": 2 },
      { "tipe": "bs", "teks": "...", "kunci": true, "skor": 1 },
      { "tipe": "isian", "teks": "... ....", "kunci": "...", "skor": 2 },
      { "tipe": "jodoh", "teks": "", "pasangan": [{ "kiri": "...", "kanan": "..." }], "skor": 1 },
      { "tipe": "essay", "teks": "...", "kunci": "...", "rubrik": "...", "skor": 10 }
    ]
  }]
}
```

`kunci` pilihan ganda dihitung dari 0 (0 = A, 1 = B, dst.). `skor` menjodohkan dihitung per pasangan.

---

## Keputusan yang saya ambil (silakan koreksi)

- **Unduh PDF memakai mesin render browser sendiri, bukan html2pdf.** Saya sempat memakai html2pdf.js sesuai brief, tapi hasil ujinya merusak teks Arab: harakat bergeser, spasi antarkata hilang, dan kalimat campuran Arab-Latin terbalik. Sekarang setiap halaman digambar oleh browser (teknik SVG foreignObject), lalu disusun jadi PDF A4 dengan jsPDF. Hasil uji: harakat dan arah tulisan tampil persis seperti di layar.
- **Halaman dipotong di antara soal**, bukan di tengah soal. Judul bagian tidak ditinggal sendirian di bawah halaman. Garis merah putus-putus di pratinjau menunjukkan batas halaman yang sama persis dengan PDF.
- **PDF unduhan berupa gambar per halaman (resolusi tinggi).** Teks di dalamnya tidak bisa diseleksi/dicari. Untuk hasil vektor paling tajam, tersedia tombol **Cetak / Simpan via printer** (pilih "Simpan sebagai PDF"). Jalur cetak juga memberi nomor halaman dan watermark di kaki halaman (di Chrome/Edge).
- Kalau sebuah browser lama tidak mendukung unduh langsung, pengguna otomatis diminta memakai tombol Cetak.
- **Arah tulisan otomatis per baris:** kalimat Indonesia yang menyelipkan kata Arab tetap kiri-ke-kanan; baris yang diawali huruf Arab ditulis kanan-ke-kiri.
- **Huruf opsi tetap A, B, C, D** (bukan أ ب ج د) meskipun soalnya berbahasa Arab, supaya sama dengan grid lembar kunci.
- **Soal dikelompokkan per tipe** jadi bagian A, B, C… (urutan bagian mengikuti tipe yang muncul pertama). Nomor dimulai dari 1 di setiap bagian.
- **Paket B selalu sama untuk set yang sama** (pengacakan memakai "benih" dari ID set). Jadi mengunduh ulang Paket B tidak mengubah kuncinya.
- **Kunjungan pertama otomatis memuat 2 contoh set** (IPAS kelas 5 dan Bahasa Arab dasar). Contoh tidak memuat ayat, hadis, atau perkataan ulama.
- Font dan jsPDF disimpan di folder `assets` sendiri (bukan dari CDN), supaya tetap jalan offline dan tidak tergantung layanan luar.

## Batasan yang perlu diketahui
- Data hanya ada di browser perangkat itu. Ganti HP, ganti browser, atau "hapus data situs" = set soal hilang, kecuali sudah diekspor ke `.soalqu`. Ingatkan pengguna untuk rutin ekspor.
- Kapasitas localStorage sekitar 5 MB per situs, cukup untuk ratusan set soal. Logo otomatis dikecilkan agar hemat tempat.
- Logo yang sangat lebar akan dipaskan ke kotak 22 mm.
