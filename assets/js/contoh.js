/* Contoh set soal bawaan untuk demo. Tidak memuat ayat, hadis, atau perkataan ulama. */
(function () {
  const pg = (teks, opsi, kunci, skor = 2) => ({ tipe: "pg", teks, opsi, kunci, skor });
  window.SQ_CONTOH = [
    {
      format: "soalqu", versi: 1, id: "contoh-ipas-5",
      meta: { judul: "Contoh: IPAS Kelas 5 — Ekosistem", mapel: "IPAS", kelas: "V (Lima)", fase: "Fase C", jenis: "Sumatif Lingkup Materi", semester: "Semester Ganjil", hariTanggal: "Senin, 7 Desember 2026", waktu: "60 menit",
        petunjukUmum: ["Berdoalah sebelum mengerjakan soal.", "Tulislah nama, kelas, dan nomor absen pada tempat yang tersedia.", "Kerjakan soal yang kamu anggap mudah terlebih dahulu.", "Periksa kembali jawabanmu sebelum diserahkan."] },
      tampilan: { tema: "umum", font: "serif", ukuran: 12, kolomPG: "auto", garisEssay: 4, tampilSkor: false, identitas: ["Nama", "Kelas", "No. Absen"], pedoman: "Nilai akhir = (jumlah skor yang diperoleh ÷ 39) × 100" },
      soal: [
        pg("Kumpulan makhluk hidup dan lingkungan tak hidup yang saling berinteraksi disebut ....", ["habitat", "ekosistem", "populasi", "komunitas"], 1),
        pg("Berikut ini yang termasuk komponen abiotik adalah ....", ["rumput", "cacing tanah", "cahaya matahari", "jamur"], 2),
        pg("Makhluk hidup yang dapat membuat makanannya sendiri disebut ....", ["produsen", "konsumen I", "konsumen II", "pengurai"], 0),
        pg("Perhatikan rantai makanan berikut!\npadi → tikus → ular → elang\nYang berperan sebagai konsumen tingkat II adalah ....", ["padi", "tikus", "ular", "elang"], 2),
        pg("Jamur dan bakteri berperan sebagai pengurai karena ....", ["memakan tumbuhan hijau", "menguraikan sisa makhluk hidup yang mati", "membuat makanan dari cahaya", "memangsa hewan kecil"], 1),
        pg("Jika populasi ular di sawah berkurang drastis, yang paling mungkin terjadi adalah ....", ["populasi tikus meningkat", "populasi padi meningkat", "populasi elang meningkat", "populasi tikus menurun"], 0),
        pg("Kumpulan beberapa ekor sapi yang hidup di sebuah padang rumput disebut ....", ["individu", "populasi", "komunitas", "biosfer"], 1),
        pg("Tindakan yang dapat menjaga keseimbangan ekosistem sawah adalah ....", ["memburu burung hantu", "menebang pohon di sekitar sawah", "tidak membunuh ular sawah sembarangan", "membuang sampah ke saluran air"], 2),
        { tipe: "bs", teks: "Tumbuhan hijau termasuk konsumen dalam rantai makanan.", kunci: false, skor: 1 },
        { tipe: "bs", teks: "Air dan tanah termasuk komponen abiotik.", kunci: true, skor: 1 },
        { tipe: "bs", teks: "Hewan pemakan tumbuhan disebut herbivora.", kunci: true, skor: 1 },
        { tipe: "isian", teks: "Hewan yang memakan daging disebut ....................", kunci: "karnivora", skor: 2 },
        { tipe: "isian", teks: "Tempat hidup suatu makhluk hidup disebut ....................", kunci: "habitat", skor: 2 },
        { tipe: "jodoh", teks: "", pasangan: [{ kiri: "Kambing", kanan: "Herbivora" }, { kiri: "Harimau", kanan: "Karnivora" }, { kiri: "Ayam", kanan: "Omnivora" }, { kiri: "Bakteri", kanan: "Pengurai" }], urutKanan: [2, 0, 3, 1], skor: 1 },
        { tipe: "essay", teks: "Sebutkan tiga contoh komponen biotik dan tiga contoh komponen abiotik di lingkungan sekolahmu!", kunci: "Biotik: misalnya pohon, rumput, semut, burung, manusia. Abiotik: misalnya tanah, air, udara, cahaya matahari, batu. (Jawaban lain diterima jika benar.)", rubrik: "Skor 1 untuk setiap contoh yang benar, maksimal 6.", skor: 6 },
        { tipe: "essay", teks: "Jelaskan apa yang terjadi pada ekosistem sawah jika semua burung hantu diburu!", kunci: "Populasi tikus meningkat karena pemangsanya hilang, sehingga tanaman padi banyak dimakan tikus dan hasil panen menurun. Keseimbangan ekosistem terganggu.", rubrik: "Menyebut tikus bertambah (2), padi rusak / panen turun (2), keseimbangan terganggu (2).", skor: 6, garis: 5 },
      ],
    },
    {
      format: "soalqu", versi: 1, id: "contoh-arab-mts",
      meta: { judul: "Contoh: Bahasa Arab — Isim Isyarah & Mufradat", mapel: "Bahasa Arab", kelas: "VII", fase: "Fase D", jenis: "Ujian Pondok / Imtihan", semester: "Semester Ganjil", hariTanggal: "Sabtu, 12 Desember 2026", waktu: "45 menit",
        petunjukUmum: ["Tulislah nama dan kelas pada tempat yang tersedia.", "Kerjakan dengan tenang dan jujur.", "Tulis jawaban bahasa Arab dengan jelas dan lengkap harakatnya bila perlu."] },
      tampilan: { tema: "pondok", font: "serif", ukuran: 12, kolomPG: "auto", garisEssay: 3, tampilSkor: false, identitas: ["Nama", "Kelas", "Kamar / Asrama"], pedoman: "Nilai akhir = (jumlah skor yang diperoleh ÷ skor maksimal) × 100" },
      soal: [
        pg("Arti kata «مَدْرَسَةٌ» adalah ....", ["masjid", "sekolah", "rumah", "pasar"], 1),
        pg("Bahasa Arab dari «buku» adalah ....", ["قَلَمٌ", "كِتَابٌ", "بَابٌ", "مَكْتَبٌ"], 1),
        pg("هٰذَا ____ (pena)", ["قَلَمٌ", "كُرْسِيٌّ", "سَبُّورَةٌ", "مِسْطَرَةٌ"], 0),
        pg("Isim isyarah untuk benda dekat yang berjenis muannats adalah ....", ["هٰذَا", "هٰذِهِ", "ذٰلِكَ", "تِلْكَ"], 1),
        pg("____ سَيَّارَةٌ (benda jauh)", ["هٰذَا", "هٰذِهِ", "ذٰلِكَ", "تِلْكَ"], 3),
        pg("Arti «ذٰلِكَ بَيْتٌ» adalah ....", ["Ini rumah", "Itu rumah", "Ini masjid", "Itu masjid"], 1),
        { tipe: "bs", teks: "Kata «تِلْكَ» dipakai untuk menunjuk benda jauh berjenis mudzakkar.", kunci: false, skor: 1 },
        { tipe: "bs", teks: "هٰذِهِ مِسْطَرَةٌ artinya “ini penggaris”.", kunci: true, skor: 1 },
        { tipe: "jodoh", teks: "Pasangkan kata berikut dengan artinya!", pasangan: [{ kiri: "بَابٌ", kanan: "pintu" }, { kiri: "نَافِذَةٌ", kanan: "jendela" }, { kiri: "كُرْسِيٌّ", kanan: "kursi" }, { kiri: "مَكْتَبٌ", kanan: "meja tulis" }], urutKanan: [1, 3, 0, 2], skor: 1 },
        { tipe: "isian", teks: "هٰذَا ............... (masjid)", kunci: "مَسْجِدٌ", skor: 2 },
        { tipe: "essay", teks: "Terjemahkan ke dalam bahasa Arab!\n1) Ini kursi.  2) Itu jendela.  3) Ini sekolah.", kunci: "1) هٰذَا كُرْسِيٌّ\n2) تِلْكَ نَافِذَةٌ\n3) هٰذِهِ مَدْرَسَةٌ", rubrik: "Skor 2 untuk tiap kalimat yang benar isim isyarah dan kosakatanya.", skor: 6 },
      ],
    },
  ];
})();
