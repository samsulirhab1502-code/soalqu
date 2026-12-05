/* SoalQu core: model data, penyimpanan, tempel cepat, acak, versi A/B, lisensi.
   Tanpa dependensi. Dipakai editor.js, render.js, dan lisensi.html. */
(function () {
  "use strict";
  const SQ = (window.SQ = window.SQ || {});

  /* ---------- util ---------- */
  SQ.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  SQ.clone = (o) => JSON.parse(JSON.stringify(o));
  SQ.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  SQ.huruf = (i) => "ABCDEFGHIJ"[i] || "?";

  /* ---------- tipe soal ---------- */
  SQ.TIPE = {
    pg: { nama: "Pilihan Ganda", judulBagian: "Pilihan Ganda", petunjuk: "Berilah tanda silang (X) pada huruf A, B, C, D{E} di depan jawaban yang paling benar!" },
    bs: { nama: "Benar - Salah", judulBagian: "Benar atau Salah", petunjuk: "Lingkarilah B jika pernyataan benar dan S jika pernyataan salah!" },
    isian: { nama: "Isian Singkat", judulBagian: "Isian Singkat", petunjuk: "Isilah titik-titik di bawah ini dengan jawaban yang tepat!" },
    jodoh: { nama: "Menjodohkan", judulBagian: "Menjodohkan", petunjuk: "Pasangkan pernyataan di lajur kiri dengan jawaban yang tepat di lajur kanan!" },
    essay: { nama: "Essay / Uraian", judulBagian: "Uraian", petunjuk: "Jawablah pertanyaan-pertanyaan berikut dengan jelas dan benar!" },
  };
  SQ.URUT_TIPE = ["pg", "bs", "isian", "jodoh", "essay"];

  SQ.JENIS_UJIAN = [
    "Ulangan Harian", "Sumatif Lingkup Materi", "Sumatif Tengah Semester", "Sumatif Akhir Semester",
    "Sumatif Akhir Tahun", "Ujian Pondok / Imtihan", "Lainnya",
  ];

  SQ.soalBaru = (tipe, opsiN = 4) => {
    const base = { id: SQ.uid(), tipe, teks: "", skor: 1 };
    if (tipe === "pg") return { ...base, opsi: Array(opsiN).fill(""), kunci: 0 };
    if (tipe === "bs") return { ...base, kunci: true };
    if (tipe === "isian") return { ...base, kunci: "", skor: 2 };
    if (tipe === "essay") return { ...base, kunci: "", skor: 10, garis: null };
    if (tipe === "jodoh") return { ...base, teks: "", pasangan: [{ kiri: "", kanan: "" }, { kiri: "", kanan: "" }, { kiri: "", kanan: "" }], urutKanan: [0, 1, 2], skor: 1 };
    return base;
  };

  SQ.metaDefault = () => ({
    judul: "", mapel: "", kelas: "", fase: "", jenis: "Sumatif Lingkup Materi", jenisLain: "",
    hariTanggal: "", waktu: "", semester: "",
    petunjukUmum: [
      "Berdoalah sebelum mengerjakan soal.",
      "Tulislah identitas Anda pada tempat yang tersedia.",
      "Bacalah setiap soal dengan teliti sebelum menjawab.",
      "Periksa kembali jawaban Anda sebelum diserahkan kepada pengawas.",
    ],
  });

  SQ.tampilanDefault = () => ({
    tema: "umum",           // umum | madrasah | pondok
    font: "serif",          // serif | sans
    ukuran: 12,             // pt
    kolomPG: "auto",        // auto | 1 | 2
    opsiPG: 4,              // jumlah opsi untuk soal PG baru (4 = A-D, 5 = A-E)
    garisEssay: 4,          // baris garis jawaban per essay (0 = tanpa garis)
    tampilSkor: false,      // tampilkan skor di lembar soal
    identitas: ["Nama", "Kelas", "No. Absen"],
    pedoman: "Nilai akhir = (jumlah skor yang diperoleh ÷ skor maksimal) × 100",
  });

  SQ.kopDefault = () => ({
    instansi: "", nama: "", namaArab: "", alamat: "", kontak: "", tahunAjaran: "", logo: "", logoKanan: "",
  });

  SQ.setBaru = (judul = "Set soal baru") => ({
    format: "soalqu", versi: 1, id: SQ.uid(), dibuat: Date.now(), diubah: Date.now(),
    meta: { ...SQ.metaDefault(), judul }, tampilan: SQ.tampilanDefault(), soal: [],
  });

  /** Lengkapi set lama/impor dengan bidang default yang hilang. */
  SQ.normalisasi = (s) => {
    const set = { ...SQ.setBaru(), ...(s || {}) };
    set.meta = { ...SQ.metaDefault(), ...(s?.meta || {}) };
    set.tampilan = { ...SQ.tampilanDefault(), ...(s?.tampilan || {}) };
    set.soal = (Array.isArray(s?.soal) ? s.soal : []).filter((q) => q && SQ.TIPE[q.tipe]).map((q) => {
      const b = SQ.soalBaru(q.tipe, Array.isArray(q.opsi) ? Math.min(5, Math.max(2, q.opsi.length)) : 4);
      const out = { ...b, ...q, id: q.id || SQ.uid() };
      if (out.tipe === "jodoh") {
        out.pasangan = (out.pasangan || []).map((p) => ({ kiri: p?.kiri || "", kanan: p?.kanan || "" }));
        if (!Array.isArray(out.urutKanan) || out.urutKanan.length !== out.pasangan.length) out.urutKanan = SQ.acakIndeks(out.pasangan.length);
      }
      out.skor = Number(out.skor) || 0;
      return out;
    });
    return set;
  };

  /* ---------- penyimpanan (localStorage) ---------- */
  const K = { index: "soalqu.index", set: (id) => "soalqu.set." + id, kop: "soalqu.kop", lis: "soalqu.lisensi", aktif: "soalqu.aktif" };
  const getJ = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const setJ = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { alert("Penyimpanan perangkat penuh. Hapus beberapa set soal atau ekspor ke file .soalqu dulu."); return false; }
  };
  SQ.store = {
    daftar: () => getJ(K.index, []),
    ambil: (id) => { const s = getJ(K.set(id), null); return s ? SQ.normalisasi(s) : null; },
    simpan: (set) => {
      set.diubah = Date.now();
      if (!setJ(K.set(set.id), set)) return false;
      const idx = SQ.store.daftar().filter((x) => x.id !== set.id);
      idx.unshift({ id: set.id, judul: set.meta.judul || "Tanpa judul", mapel: set.meta.mapel, kelas: set.meta.kelas, jumlah: set.soal.length, diubah: set.diubah });
      return setJ(K.index, idx);
    },
    hapus: (id) => { localStorage.removeItem(K.set(id)); setJ(K.index, SQ.store.daftar().filter((x) => x.id !== id)); },
    kop: () => ({ ...SQ.kopDefault(), ...getJ(K.kop, {}) }),
    simpanKop: (kop) => setJ(K.kop, kop),
    aktif: () => localStorage.getItem(K.aktif),
    setAktif: (id) => localStorage.setItem(K.aktif, id),
    lisensi: () => getJ(K.lis, null),
    simpanLisensi: (l) => (l ? setJ(K.lis, l) : localStorage.removeItem(K.lis)),
  };

  /* ---------- ekspor / impor .soalqu ---------- */
  SQ.eksporBerkas = (sets, namaBerkas) => {
    const data = { format: "soalqu", versi: 1, dibuatDengan: "SoalQu by Ibnul Fadani", diekspor: new Date().toISOString(), sets: sets.map((s) => { const c = SQ.clone(s); return c; }) };
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (namaBerkas || "bank-soal").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").toLowerCase() + ".soalqu";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  /** Kembalikan array set yang sudah dinormalisasi (id baru agar tidak menimpa). */
  SQ.bacaBerkas = (teks) => {
    let data;
    try { data = JSON.parse(teks); } catch { throw new Error("Berkas bukan file .soalqu yang valid."); }
    const sets = Array.isArray(data?.sets) ? data.sets : data?.format === "soalqu" && Array.isArray(data?.soal) ? [data] : null;
    if (!sets || !sets.length) throw new Error("Tidak ada set soal di dalam berkas ini.");
    return sets.map((s) => { const n = SQ.normalisasi(s); n.id = SQ.uid(); n.dibuat = Date.now(); return n; });
  };

  /* ---------- acak ---------- */
  // PRNG deterministik supaya versi B selalu sama untuk set yang sama.
  SQ.rng = (seedStr) => {
    let h = 1779033703 ^ seedStr.length;
    for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  SQ.acakIndeks = (n, rnd = Math.random) => {
    const a = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  SQ.acakOpsiPG = (q, rnd = Math.random) => {
    const p = SQ.acakIndeks(q.opsi.length, rnd);
    q.opsi = p.map((i) => q.opsi[i]);
    q.kunci = p.indexOf(q.kunci);
  };
  /** Acak urutan soal di dalam tiap tipe (bagian), posisi antar-bagian tetap. */
  SQ.acakUrutan = (soal, rnd = Math.random) => {
    const out = soal.slice();
    for (const t of SQ.URUT_TIPE) {
      const pos = []; out.forEach((q, i) => q.tipe === t && pos.push(i));
      const isi = pos.map((i) => out[i]);
      const p = SQ.acakIndeks(isi.length, rnd);
      pos.forEach((i, k) => (out[i] = isi[p[k]]));
    }
    return out;
  };
  /** Buat versi B: urutan soal & opsi diacak, deterministik dari id set. */
  SQ.versiB = (set) => {
    const b = SQ.clone(set);
    const rnd = SQ.rng(set.id + "|B");
    b.soal = SQ.acakUrutan(b.soal, rnd);
    b.soal.forEach((q) => {
      if (q.tipe === "pg") SQ.acakOpsiPG(q, rnd);
      if (q.tipe === "jodoh") q.urutKanan = SQ.acakIndeks(q.pasangan.length, rnd);
    });
    return b;
  };

  /* ---------- bagian & skor ---------- */
  SQ.bagian = (set) => {
    const order = [];
    set.soal.forEach((q) => { if (!order.includes(q.tipe)) order.push(q.tipe); });
    return order.map((t) => ({ tipe: t, soal: set.soal.filter((q) => q.tipe === t) }));
  };
  SQ.skorSoal = (q) => (q.tipe === "jodoh" ? (Number(q.skor) || 0) * q.pasangan.filter((p) => p.kiri || p.kanan).length : Number(q.skor) || 0);
  SQ.totalSkor = (set) => set.soal.reduce((a, q) => a + SQ.skorSoal(q), 0);

  /* ---------- tempel cepat ---------- */
  const ARAB_DIGIT = /[٠-٩]/g;
  const normDigit = (s) => s.replace(ARAB_DIGIT, (d) => String(d.charCodeAt(0) - 0x660));
  const RE_NOMOR = /^\s*(\d{1,3})\s*[.)\-:]\s*(.*)$/;
  const RE_OPSI = /^\s*\(?([a-eA-E]|[أبجدهـ]|ه)\s*[.)]\s*(.*)$/;
  const ARAB_OPSI = { "أ": 0, "ب": 1, "ج": 2, "د": 3, "ه": 4, "هـ": 4 };
  const RE_KUNCI = /^\s*(kunci(?:\s*jawaban)?|jawaban|jwb|ans(?:wer)?|key)\s*[:=]\s*(.+)$/i;
  const RE_SKOR = /^\s*(skor|bobot|nilai|poin)\s*[:=]\s*(\d+)/i;
  const RE_BAGIAN = /^\s*(?:[A-H]\s*[.)]\s*|bagian\s+[A-H1-9]\s*[.:)\-]?\s*|[IVX]+\s*[.)]\s*)?(pilihan\s*ganda|pilgan|benar\s*[-\/]?\s*salah|b\s*\/\s*s|isian(?:\s*singkat)?|isilah|menjodohkan|jodohkan|essay|esai|uraian)\b.*$/i;
  const tipeDariJudul = (s) => {
    s = s.toLowerCase();
    if (/pilihan|pilgan/.test(s)) return "pg";
    if (/benar|b\s*\/\s*s/.test(s)) return "bs";
    if (/isian|isilah/.test(s)) return "isian";
    if (/jodoh/.test(s)) return "jodoh";
    return "essay";
  };
  const tandaKunci = (s) => { const m = s.match(/^(.*?)\s*(\*|✓|✔|\(benar\)|\[benar\])\s*$/i); return m ? m[1] : null; };

  /**
   * Urai teks tempelan menjadi array soal.
   * Format: nomor "1." / "1)" , opsi "a." "b)" , kunci ditandai * di akhir opsi
   * atau baris "Kunci: B". Judul bagian (Pilihan Ganda / Isian / Essay / Benar-Salah / Menjodohkan) mengganti tipe.
   */
  SQ.uraiTempel = (teks, opt = {}) => {
    const baris = normDigit(String(teks || "")).replace(/\r/g, "").replace(/\t/g, " ").split("\n");
    const hasil = []; const catatan = [];
    let tipeBagian = opt.tipeAwal || null;
    let cur = null;
    const tutup = () => {
      if (!cur) return;
      const q = cur; cur = null;
      q.teks = q.teks.trim();
      if (q.tipeJodoh) { return; }
      let tipe = tipeBagian;
      if (q.opsi.length >= 2) tipe = "pg";
      else if (!tipe || tipe === "pg") {
        if (q.kunciTeks && /^(b|s|benar|salah|true|false)$/i.test(q.kunciTeks.trim())) tipe = "bs";
        else if (/(\.{3,}|…|_{3,})/.test(q.teks)) tipe = "isian";
        else tipe = q.kunciTeks && q.kunciTeks.length < 60 ? "isian" : "essay";
      }
      const s = SQ.soalBaru(tipe, Math.min(5, Math.max(4, q.opsi.length)));
      s.teks = q.teks;
      if (q.skor) s.skor = q.skor;
      if (tipe === "pg") {
        s.opsi = q.opsi.map((o) => o.teks.trim());
        let k = q.opsi.findIndex((o) => o.kunci);
        if (k < 0 && q.kunciTeks) {
          const h = q.kunciTeks.trim().replace(/[.)]$/, "");
          k = /^[a-e]$/i.test(h) ? "abcde".indexOf(h.toLowerCase()) : ARAB_OPSI[h] ?? -1;
        }
        if (k < 0) { k = 0; catatan.push(`Soal "${s.teks.slice(0, 40)}…" belum punya kunci, sementara diisi A.`); }
        s.kunci = k;
        if (s.opsi.length < 2) return;
      } else if (tipe === "bs") {
        s.kunci = q.kunciTeks ? /^(b|benar|true)/i.test(q.kunciTeks.trim()) : true;
        if (!q.kunciTeks) catatan.push(`Soal benar-salah "${s.teks.slice(0, 40)}…" belum punya kunci.`);
      } else {
        s.kunci = (q.kunciTeks || "").trim();
      }
      if (!s.teks && tipe !== "jodoh") return;
      hasil.push(s);
    };
    let jodoh = null;
    const tutupJodoh = () => { if (jodoh && jodoh.pasangan.length) { jodoh.urutKanan = SQ.acakIndeks(jodoh.pasangan.length); hasil.push(jodoh); } jodoh = null; };

    // opsi yang ditulis berderet dalam satu baris ("a. x   b. y   c. z   d. w") dipecah jadi baris sendiri
    const pecah = [];
    for (const b of baris) {
      const tanda = b.match(/(?:^|\s)\(?[a-eA-E][.)]\s/g) || [];
      if (tanda.length >= 3) pecah.push(...b.split(/\s+(?=\(?[a-eA-E][.)]\s)/));
      else pecah.push(b);
    }
    for (let raw of pecah) {
      const line = raw.replace(/\s+$/, "");
      if (!line.trim()) continue;
      const mb = line.trim().length < 80 && line.match(RE_BAGIAN);
      if (mb && !RE_NOMOR.test(line.replace(/^\s*[A-H]\s*[.)]\s*/, "x"))) {
        tutup(); tutupJodoh();
        tipeBagian = tipeDariJudul(mb[1]);
        if (tipeBagian === "jodoh") jodoh = SQ.soalBaru("jodoh"), (jodoh.pasangan = []);
        continue;
      }
      if (tipeBagian === "jodoh" && jodoh) {
        const m = line.match(RE_NOMOR);
        const isi = m ? m[2] : line.trim();
        const bagi = isi.split(/\s*(?:=|→|->|\|| – | - )\s*/);
        if (bagi.length >= 2) { jodoh.pasangan.push({ kiri: bagi[0].trim(), kanan: bagi.slice(1).join(" ").trim() }); continue; }
        if (!jodoh.pasangan.length) { jodoh.teks = (jodoh.teks + " " + isi).trim(); continue; }
        continue;
      }
      const mk = line.match(RE_KUNCI);
      if (mk && cur) { cur.kunciTeks = mk[2].trim(); continue; }
      const ms = line.match(RE_SKOR);
      if (ms && cur) { cur.skor = Number(ms[2]); continue; }
      const mo = line.match(RE_OPSI);
      if (mo && cur && (cur.opsi.length > 0 || cur.teks)) {
        const hurufIdx = /[a-e]/i.test(mo[1]) ? "abcde".indexOf(mo[1].toLowerCase()) : ARAB_OPSI[mo[1]];
        if (hurufIdx === cur.opsi.length) {
          let t = mo[2]; const tk = tandaKunci(t);
          cur.opsi.push({ teks: tk ?? t, kunci: tk !== null });
          continue;
        }
      }
      const mn = line.match(RE_NOMOR);
      if (mn) { tutup(); cur = { teks: mn[2], opsi: [], kunciTeks: "", skor: 0 }; continue; }
      if (cur) {
        if (cur.opsi.length) cur.opsi[cur.opsi.length - 1].teks += " " + line.trim();
        else cur.teks += "\n" + line.trim();
      }
    }
    tutup(); tutupJodoh();
    return { soal: hasil, catatan };
  };

  /* ---------- lisensi (ECDSA P-256, diverifikasi di browser) ---------- */
  const b64u = {
    enc: (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
    dec: (s) => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); },
  };
  SQ.b64u = b64u;
  const enc = new TextEncoder();
  /** Kode lisensi: SQ1.<payload base64url>.<tanda tangan base64url>; payload = "nama|kadaluarsa(YYYY-MM-DD atau -)" */
  SQ.cekLisensi = async (kode) => {
    try {
      kode = String(kode || "").trim().replace(/\s+/g, "");
      const [pfx, p, sig] = kode.split(".");
      if (pfx !== "SQ1" || !p || !sig) return { ok: false, alasan: "Format kode tidak dikenali." };
      if (!window.crypto?.subtle) return { ok: false, alasan: "Browser ini tidak mendukung pemeriksaan lisensi. Buka lewat https." };
      const key = await crypto.subtle.importKey("jwk", window.CONFIG.lisensi.publicKey, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      const valid = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, b64u.dec(sig), enc.encode(p));
      if (!valid) return { ok: false, alasan: "Kode lisensi tidak valid." };
      const isi = new TextDecoder().decode(b64u.dec(p)).split("|");
      const nama = isi[0] || "Pengguna", exp = isi[1] && isi[1] !== "-" ? isi[1] : null;
      if (exp && new Date(exp + "T23:59:59+07:00").getTime() < Date.now()) return { ok: false, alasan: `Lisensi atas nama ${nama} sudah berakhir (${exp}).` };
      return { ok: true, nama, exp };
    } catch (e) { return { ok: false, alasan: "Kode lisensi tidak valid." }; }
  };
  SQ.buatLisensi = async (privJwk, nama, exp) => {
    const key = await crypto.subtle.importKey("jwk", privJwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    const p = b64u.enc(enc.encode(`${String(nama).replace(/\|/g, " ").trim()}|${exp || "-"}`));
    const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(p));
    return `SQ1.${p}.${b64u.enc(sig)}`;
  };
  /** Status lisensi tersimpan (dicek ulang setiap halaman dibuka). */
  SQ.lisensiAktif = async () => {
    const l = SQ.store.lisensi();
    if (!l?.kode) return null;
    const r = await SQ.cekLisensi(l.kode);
    return r.ok ? r : null;
  };
})();
