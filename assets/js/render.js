/* SoalQu render: membangun HTML lembar soal & lembar kunci dari sebuah set. */
(function () {
  "use strict";
  const SQ = window.SQ;
  const e = SQ.esc;
  // Teks pengguna: escape + baris baru jadi <br>. dir=auto agar Arab/Latin mengalir benar.
  // Arah tulisan per baris. Kalimat Indonesia yang menyelipkan kata Arab tetap kiri-ke-kanan;
  // selain itu arah mengikuti huruf kuat pertama (seperti dir=auto).
  const RE_AR = /[\u0621-\u064A\u0671-\u06D3\u06FA-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFC]/g;
  const RE_LA = /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/g;
  const arah = (s) => {
    s = String(s ?? "");
    const ar = (s.match(RE_AR) || []).length, la = (s.match(RE_LA) || []).length;
    if (!ar) return "ltr";
    if (la > 2 * ar) return "ltr";
    const pertama = s.match(/[A-Za-z\u00C0-\u024F\u1E00-\u1EFF\u0621-\u064A\u0671-\u06D3\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFC]/);
    return pertama && /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/.test(pertama[0]) ? "ltr" : "rtl";
  };
  SQ.arah = arah;
  const tx = (s, tag = "div", cls = "tx") => {
    const baris = String(s ?? "").split("\n");
    if (baris.length === 1) return `<${tag} class="${cls}" dir="${arah(s)}">${e(s)}</${tag}>`;
    return `<${tag} class="${cls}">${baris.map((b) => `<div dir="${arah(b)}">${b.trim() ? e(b) : "&#160;"}</div>`).join("")}</${tag}>`;
  };
  const inl = (s) => `<span dir="${arah(s)}">${e(s).replace(/\n/g, "<br/>")}</span>`;
  const romawi = (n) => ["", "A", "B", "C", "D", "E", "F", "G", "H"][n] || n;

  const namaJenis = (m) => (m.jenis === "Lainnya" ? m.jenisLain : m.jenis) || "";

  function kop(kop, tampilan, kecil, ekspor) {
    const ada = kop.nama || kop.instansi || kop.alamat || kop.logo || kop.namaArab;
    if (!ada && ekspor) return "";
    if (!ada) return `<div class="kop kop-kosong">${kecil ? "" : '<div class="kop-hint">Isi kop sekolah/pondok di tab “Kop & Identitas”.</div>'}</div>`;
    return `<header class="kop${kecil ? " kop-kecil" : ""}">
      <div class="kop-logo">${kop.logo ? `<img src="${kop.logo}" alt="">` : ""}</div>
      <div class="kop-teks">
        ${kop.instansi ? `<div class="kop-instansi">${e(kop.instansi)}</div>` : ""}
        ${kop.namaArab && tampilan.tema === "pondok" ? `<div class="kop-arab" dir="rtl" lang="ar">${e(kop.namaArab)}</div>` : ""}
        ${kop.nama ? `<div class="kop-nama">${e(kop.nama)}</div>` : ""}
        ${kop.namaArab && tampilan.tema !== "pondok" ? `<div class="kop-arab" dir="rtl" lang="ar">${e(kop.namaArab)}</div>` : ""}
        ${kop.alamat ? `<div class="kop-alamat">${e(kop.alamat)}</div>` : ""}
        ${kop.kontak ? `<div class="kop-kontak">${e(kop.kontak)}</div>` : ""}
      </div>
      <div class="kop-logo">${kop.logoKanan ? `<img src="${kop.logoKanan}" alt="">` : ""}</div>
    </header>`;
  }

  function judulUjian(set, kopData, label) {
    const m = set.meta;
    const baris1 = [namaJenis(m), m.semester].filter(Boolean).join(" ");
    const ta = kopData.tahunAjaran ? `Tahun Ajaran ${kopData.tahunAjaran}` : "";
    return `<div class="judul-ujian">
      ${baris1 ? `<div class="ju-1">${e(baris1)}</div>` : ""}
      ${ta ? `<div class="ju-2">${e(ta)}</div>` : ""}
      ${label ? `<div class="ju-paket">${e(label)}</div>` : ""}
    </div>`;
  }

  function infoUjian(set) {
    const m = set.meta;
    const kiri = [["Mata Pelajaran", m.mapel], ["Kelas / Fase", [m.kelas, m.fase].filter(Boolean).join(" / ")]];
    const kanan = [["Hari, Tanggal", m.hariTanggal], ["Waktu", m.waktu]];
    const sel = ([k, v]) => `<td class="ik">${e(k)}</td><td class="ic">:</td><td class="iv">${e(v || "")}</td>`;
    return `<table class="info-ujian"><tbody>
      <tr>${sel(kiri[0])}${sel(kanan[0])}</tr>
      <tr>${sel(kiri[1])}${sel(kanan[1])}</tr>
    </tbody></table>`;
  }

  function identitas(t) {
    const f = (t.identitas || []).filter(Boolean);
    if (!f.length) return "";
    return `<table class="identitas"><tbody>${f.map((k) => `<tr><td class="idk">${e(k)}</td><td class="ic">:</td><td class="idv"></td></tr>`).join("")}</tbody></table>`;
  }

  function petunjukUmum(m) {
    const p = (m.petunjukUmum || []).filter((s) => s && s.trim());
    if (!p.length) return "";
    return `<div class="petunjuk q"><div class="pet-judul">Petunjuk Umum</div><ol>${p.map((s) => `<li>${inl(s)}</li>`).join("")}</ol></div>`;
  }

  const opsiPendek = (q) => q.opsi.every((o) => o.length <= 32 && !o.includes("\n"));
  const adaArab = (s) => /[؀-ۿ]/.test(s);

  function soalPG(q, no, t) {
    const dua = t.kolomPG === "2" || (t.kolomPG === "auto" && opsiPendek(q));
    const hrf = null;
    return `<li class="q q-pg" value="${no}">
      ${tx(q.teks)}${skorTag(q, t)}
      <ol class="opsi${dua ? " dua" : ""}">${q.opsi.map((o, i) => `<li><span class="oh">${hrf ? hrf[i] : SQ.huruf(i)}.</span>${inl(o)}</li>`).join("")}</ol>
    </li>`;
  }
  const skorTag = (q, t) => (t.tampilSkor ? `<span class="skor-tag">(skor ${SQ.skorSoal(q)})</span>` : "");

  function soalBS(q, no, t) {
    return `<li class="q q-bs" value="${no}"><span class="bs-pilih">B &nbsp;–&nbsp; S</span>${tx(q.teks)}${skorTag(q, t)}</li>`;
  }
  function soalIsian(q, no, t) {
    const adaTitik = /(\.{3,}|…|_{3,})/.test(q.teks);
    return `<li class="q q-isian" value="${no}">${tx(q.teks + (adaTitik ? "" : " ......................................"))}${skorTag(q, t)}</li>`;
  }
  function soalEssay(q, no, t) {
    const n = q.garis ?? t.garisEssay;
    return `<li class="q q-essay" value="${no}">${tx(q.teks)}${skorTag(q, t)}
      ${n > 0 ? `<div class="garis">${"<div></div>".repeat(n)}</div>` : ""}</li>`;
  }
  function soalJodoh(q, noAwal, t) {
    const ps = q.pasangan.filter((p) => p.kiri || p.kanan);
    const urut = (q.urutKanan || []).filter((i) => i < ps.length);
    while (urut.length < ps.length) urut.push(urut.length);
    const kanan = urut.map((i) => ps[i]?.kanan ?? "");
    const rows = ps.map((p, i) => `<tr>
        <td class="jn">${noAwal + i}.</td><td class="jk">${inl(p.kiri)}</td><td class="jb">(&nbsp;&nbsp;&nbsp;&nbsp;)</td>
        <td class="jh">${SQ.huruf(i)}.</td><td class="jr">${inl(kanan[i])}</td></tr>`).join("");
    return `<div class="q q-jodoh">${q.teks ? tx(q.teks) : ""}<table class="jodoh"><tbody>${rows}</tbody></table></div>`;
  }

  function bagianSoal(set, t) {
    const bag = SQ.bagian(set);
    return bag.map((b, bi) => {
      const info = SQ.TIPE[b.tipe];
      const maxOpsi = Math.max(0, ...b.soal.map((q) => (q.opsi || []).length));
      const kepala = `<div class="bagian-kepala q"><div class="bagian-judul">${romawi(bi + 1)}. ${e(info.judulBagian)}</div><div class="bagian-pet">${e(petunjukBagian(b.tipe, maxOpsi))}</div></div>`;
      if (b.tipe === "jodoh") {
        let no = 1;
        return `<section class="bagian">${kepala}${b.soal.map((q) => { const h = soalJodoh(q, no, t); no += q.pasangan.filter((p) => p.kiri || p.kanan).length; return h; }).join("")}</section>`;
      }
      const fn = { pg: soalPG, bs: soalBS, isian: soalIsian, essay: soalEssay }[b.tipe];
      return `<section class="bagian">${kepala}<ol class="daftar daftar-${b.tipe}">${b.soal.map((q, i) => fn(q, i + 1, t)).join("")}</ol></section>`;
    }).join("");
  }
  function petunjukBagian(tipe, maxOpsi) {
    if (tipe === "pg") return `Berilah tanda silang (X) pada huruf ${maxOpsi >= 5 ? "A, B, C, D, atau E" : "A, B, C, atau D"} di depan jawaban yang paling benar!`;
    return SQ.TIPE[tipe].petunjuk;
  }

  const kelasSheet = (t) => `sheet tema-${t.tema} font-${t.font}`;
  const gayaSheet = (t) => `--fs:${Number(t.ukuran) || 12}pt`;
  const wm = (opts) => (opts.watermark ? `<div class="wm">Dibuat dengan SoalQu by Ibnul Fadani</div>` : "");

  /** Lembar soal */
  SQ.renderSoal = (set, kopData, opts = {}) => {
    const t = set.tampilan;
    const kosong = !set.soal.length ? `<div class="sheet-kosong">Belum ada soal. Tambahkan soal di panel kiri atau pakai “Tempel cepat”.</div>` : "";
    return `<article class="${kelasSheet(t)}" style="${gayaSheet(t)}" lang="id">
      ${kop(kopData, t, false, opts.ekspor)}
      ${judulUjian(set, kopData, opts.label)}
      ${infoUjian(set)}
      ${identitas(t)}
      ${petunjukUmum(set.meta)}
      ${bagianSoal(set, t)}${kosong}
      ${wm(opts)}
    </article>`;
  };

  /** Lembar kunci jawaban + pedoman penskoran */
  SQ.renderKunci = (set, kopData, opts = {}) => {
    const t = set.tampilan;
    const bag = SQ.bagian(set);
    const isi = bag.map((b, bi) => {
      const info = SQ.TIPE[b.tipe];
      const head = `<div class="bagian-judul q">${romawi(bi + 1)}. ${e(info.judulBagian)}</div>`;
      if (b.tipe === "pg" || b.tipe === "bs") {
        const sel = b.soal.map((q, i) => `<div class="kg"><span class="kg-no">${i + 1}</span><span class="kg-j">${b.tipe === "pg" ? SQ.huruf(q.kunci) : q.kunci ? "B" : "S"}</span></div>`).join("");
        const skor = [...new Set(b.soal.map((q) => SQ.skorSoal(q)))];
        return `<section class="bagian">${head}<div class="kunci-grid q">${sel}</div>
          <div class="kunci-ket">${b.tipe === "bs" ? "B = Benar, S = Salah. " : ""}Skor tiap soal: ${skor.length === 1 ? skor[0] : "lihat masing-masing"}. Jumlah skor bagian ini: ${b.soal.reduce((a, q) => a + SQ.skorSoal(q), 0)}.</div>
          ${b.tipe === "pg" && b.soal.some((q) => q.pembahasan) ? `<ol class="kunci-list">${b.soal.map((q, i) => q.pembahasan ? `<li value="${i + 1}">${inl(q.pembahasan)}</li>` : "").join("")}</ol>` : ""}</section>`;
      }
      if (b.tipe === "jodoh") {
        let no = 1;
        const rows = b.soal.map((q) => {
          const ps = q.pasangan.filter((p) => p.kiri || p.kanan);
          const urut = (q.urutKanan || []).filter((i) => i < ps.length);
          return ps.map((p, i) => `<div class="kg"><span class="kg-no">${no++}</span><span class="kg-j">${SQ.huruf(urut.indexOf(i))}</span></div>`).join("");
        }).join("");
        return `<section class="bagian">${head}<div class="kunci-grid q">${rows}</div>
          <div class="kunci-ket">Jumlah skor bagian ini: ${b.soal.reduce((a, q) => a + SQ.skorSoal(q), 0)}.</div></section>`;
      }
      // isian & essay
      return `<section class="bagian">${head}<table class="kunci-tabel"><thead><tr><th class="kt-no">No</th><th>${b.tipe === "essay" ? "Kunci / Uraian Jawaban" : "Kunci Jawaban"}</th><th class="kt-skor">Skor</th></tr></thead><tbody>
        ${b.soal.map((q, i) => `<tr class="q"><td class="kt-no">${i + 1}</td><td>${q.kunci ? tx(q.kunci) : '<span class="muted">(belum diisi)</span>'}${q.rubrik ? tx(q.rubrik, "div", "tx rubrik") : ""}</td><td class="kt-skor">${SQ.skorSoal(q)}</td></tr>`).join("")}
        </tbody></table></section>`;
    }).join("");

    const rekap = bag.map((b, bi) => `<tr><td>${romawi(bi + 1)}. ${e(SQ.TIPE[b.tipe].judulBagian)}</td><td class="r">${b.tipe === "jodoh" ? b.soal.reduce((a, q) => a + q.pasangan.filter((p) => p.kiri || p.kanan).length, 0) : b.soal.length}</td><td class="r">${b.soal.reduce((a, q) => a + SQ.skorSoal(q), 0)}</td></tr>`).join("");
    const total = SQ.totalSkor(set);

    return `<article class="${kelasSheet(t)} lembar-kunci" style="${gayaSheet(t)}" lang="id">
      ${kop(kopData, t, true, opts.ekspor)}
      <div class="judul-ujian"><div class="ju-1">Kunci Jawaban dan Pedoman Penskoran</div>
        <div class="ju-2">${e([set.meta.mapel, [set.meta.kelas, set.meta.fase].filter(Boolean).join(" / "), namaJenis(set.meta)].filter(Boolean).join(" · "))}</div>
        ${opts.label ? `<div class="ju-paket">${e(opts.label)}</div>` : ""}</div>
      ${isi || '<div class="sheet-kosong">Belum ada soal.</div>'}
      <section class="bagian rekap-blok">
        <div class="bagian-judul">Rekap Skor dan Pedoman Nilai</div>
        <table class="rekap"><thead><tr><th>Bagian</th><th class="r">Jumlah soal</th><th class="r">Skor maksimal</th></tr></thead>
        <tbody>${rekap}<tr class="tot"><td>Total</td><td class="r"></td><td class="r">${total}</td></tr></tbody></table>
        <div class="pedoman">${e(t.pedoman || "")}</div>
      </section>
      ${wm(opts)}
    </article>`;
  };

  /** Daftar halaman untuk ekspor: mode = soal | kunci | keduanya; versi = A | B | AB */
  SQ.halamanEkspor = (set, kopData, { mode, versi, watermark }) => {
    const varian = versi === "AB" ? [["Paket A", set], ["Paket B", SQ.versiB(set)]] : versi === "B" ? [["Paket B", SQ.versiB(set)]] : [[null, set]];
    const out = [];
    for (const [label, s] of varian) {
      if (mode !== "kunci") out.push(SQ.renderSoal(s, kopData, { label, watermark, ekspor: true }));
      if (mode !== "soal") out.push(SQ.renderKunci(s, kopData, { label, watermark, ekspor: true }));
    }
    return out;
  };
})();
