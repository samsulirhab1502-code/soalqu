/* SoalQu ekspor PDF.
   Cara kerja "Unduh PDF": lembar dirender oleh mesin browser sendiri (SVG foreignObject),
   jadi huruf Arab, harakat, dan campuran Arab-Latin tampil persis seperti di layar.
   Halaman dipotong di antara soal (tidak ada soal terbelah), lalu disusun jadi PDF A4 dengan jsPDF. */
(function () {
  "use strict";
  const SQ = window.SQ;
  const WM = "Dibuat dengan SoalQu by Ibnul Fadani";
  const MM = 96 / 25.4;              // px per mm (CSS)
  const ISI_W = 180, ISI_H = 267;    // area isi A4 setelah margin 15mm
  const MARGIN = 15;
  const FORMAT = "PNG";             // PNG: putih bersih & huruf tajam (JPEG meninggalkan bayang abu tipis)

  /* ---------- muat jsPDF sesuai kebutuhan ---------- */
  let muat = null;
  const muatJsPDF = () => muat || (muat = new Promise((ok, gagal) => {
    if (window.jspdf) return ok();
    const s = document.createElement("script");
    s.src = "assets/vendor/jspdf.umd.min.js";
    s.onload = () => ok(); s.onerror = () => { muat = null; gagal(new Error("Gagal memuat mesin PDF. Periksa koneksi lalu coba lagi.")); };
    document.head.appendChild(s);
  }));

  async function siapkanFont() {
    try {
      await Promise.all(["12pt Tinos", "bold 12pt Tinos", "italic 12pt Tinos", "12pt Arimo", "bold 12pt Arimo", "italic 12pt Arimo"].map((f) => document.fonts.load(f)));
      await Promise.all(["12pt AmiriSQ", "bold 12pt AmiriSQ", "12pt Amiri", "bold 12pt Amiri"].map((f) => document.fonts.load(f, "بسم")));
      await document.fonts.ready;
    } catch (_) { /* lanjut dengan font cadangan */ }
  }

  /* ---------- CSS + font sebagai data URL (untuk SVG) ---------- */
  const cacheCss = {};
  const keDataUrl = async (url) => {
    const b = await (await fetch(url)).blob();
    return new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
  };
  async function cssTertanam(font) {
    if (cacheCss[font]) return cacheCss[font];
    const [fontsCss, sheetCss] = await Promise.all([fetch("assets/css/fonts.css").then((r) => r.text()), fetch("assets/css/sheet.css").then((r) => r.text())]);
    const keluarga = font === "sans" ? ["Arimo", "Amiri", "AmiriSQ"] : ["Tinos", "Amiri", "AmiriSQ"];
    const blok = fontsCss.match(/@font-face\s*\{[^}]*\}/g) || [];
    const dipakai = blok.filter((b) => keluarga.some((k) => b.includes(`'${k}'`)));
    const hasil = await Promise.all(dipakai.map(async (b) => {
      const m = b.match(/url\(([^)]+)\)/); if (!m) return b;
      const data = await keDataUrl(new URL(m[1].replace(/['"]/g, ""), new URL("assets/css/", location.href)).href);
      return b.replace(m[0], `url(${data})`);
    }));
    return (cacheCss[font] = hasil.join("\n") + "\n" + sheetCss);
  }

  /* ---------- pemotongan halaman ---------- */
  // Elemen yang tidak boleh terbelah. Yang besar (mis. tabel menjodohkan) boleh dipotong di antara barisnya.
  const ATOM = ".kop, .judul-ujian, .info-ujian, .identitas, .petunjuk, .bagian-kepala, .bagian-judul, .daftar > li, .q-jodoh > .tx, tr, .kunci-grid, .kunci-ket, .kunci-list > li, .pedoman, .rekap-blok, .sheet-kosong, .wm";
  const IKUT_BERIKUTNYA = ".bagian-kepala, .bagian-judul, .q-jodoh > .tx, thead tr";

  /** Hitung titik awal tiap halaman (px, relatif terhadap atas lembar). */
  SQ.potongHalaman = (sheetEl, skala = 1, tinggiHal = ISI_H * MM) => {
    const top0 = sheetEl.getBoundingClientRect().top;
    const atoms = [...sheetEl.querySelectorAll(ATOM)].map((el) => {
      const r = el.getBoundingClientRect();
      return { el, top: (r.top - top0) / skala, bottom: (r.bottom - top0) / skala, ikut: el.matches(IKUT_BERIKUTNYA) };
    }).filter((a) => a.bottom > a.top).sort((a, b) => a.top - b.top || b.bottom - a.bottom);
    const total = sheetEl.scrollHeight;
    const awal = [0];
    let start = 0, guard = 0;
    for (let i = 0; i < atoms.length && guard < 500; i++) {
      const a = atoms[i];
      if (a.bottom <= start + tinggiHal + 0.5) continue;     // muat di halaman ini
      if (a.top < start + 1) {                              // atom lebih tinggi dari satu halaman
        if (a.bottom - a.top > tinggiHal) continue;         // biar anak-anaknya (baris) yang menentukan
      }
      let potong = a.top;
      // jangan tinggalkan judul bagian sendirian di bawah halaman
      for (let j = i - 1; j >= 0; j--) {
        const p = atoms[j];
        if (p.bottom > potong + 0.5) continue;              // pembungkus / tumpang-tindih
        if (p.ikut && p.top > start + 1) potong = p.top;
        break;
      }
      if (potong <= start + 1) potong = Math.min(a.top > start + 1 ? a.top : start + tinggiHal, start + tinggiHal);
      start = potong; awal.push(start); guard++;
      i--;                                                  // periksa lagi atom ini di halaman baru
    }
    // potong paksa bila masih ada sisa yang lebih panjang dari satu halaman
    const out = [];
    awal.forEach((s, k) => {
      const akhir = k + 1 < awal.length ? awal[k + 1] : total;
      // sisa beberapa px di bawah halaman biasanya hanya jarak kosong: cukup dipangkas
      for (let p = s; p < akhir - 0.5; p += tinggiHal) {
        if (p > s && akhir - p < 24) break;
        out.push([p, Math.min(akhir, p + tinggiHal)]);
      }
    });
    return out.filter(([a, b]) => b - a > 2 || out.length === 1);
  };

  /* ---------- render satu potongan jadi gambar ---------- */
  function svgPotongan(xhtml, css, y0, tinggi) {
    const w = ISI_W * MM;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${tinggi}" viewBox="0 0 ${w} ${tinggi}">` +
      `<foreignObject x="0" y="0" width="${w}" height="${tinggi}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${tinggi}px;overflow:hidden;background:#fff">` +
      `<style><![CDATA[${css.replace(/\]\]>/g, "")}]]></style><div style="transform:translateY(${-y0}px)">${xhtml}</div></div></foreignObject></svg>`;
  }
  async function gambar(svg, skala) {
    // data: URL (bukan blob:) agar kanvas tidak "tercemar" dan bisa diekspor
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    {
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * skala); c.height = Math.round(img.height * skala);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL(FORMAT === "PNG" ? "image/png" : "image/jpeg", 0.92);
    }
  }

  const namaBerkas = (set, mode, versi) => {
    const dasar = [set.meta.mapel, set.meta.kelas].filter(Boolean).join(" ") || set.meta.judul || "soal";
    const isi = mode === "kunci" ? "kunci" : mode === "keduanya" ? "soal-dan-kunci" : "soal";
    const pk = versi === "AB" ? "-paket-AB" : versi === "B" ? "-paket-B" : "";
    return (dasar + "-" + isi + pk).toLowerCase().replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") + ".pdf";
  };

  /** Unduh PDF langsung. */
  SQ.unduhPDF = async (set, kop, { mode, versi, watermark }, progres = () => {}) => {
    await Promise.all([muatJsPDF(), siapkanFont()]);
    const css = await cssTertanam(set.tampilan.font);
    const host = document.createElement("div");
    host.setAttribute("aria-hidden", "true");
    host.style.cssText = `position:fixed;left:-20000px;top:0;width:${ISI_W}mm;background:#fff;pointer-events:none`;
    document.body.appendChild(host);
    const hp = /iPhone|iPad|Android/i.test(navigator.userAgent);
    const skala = hp ? 2 : 2.6;
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
    let halaman = 0;
    try {
      const sheets = SQ.halamanEkspor(set, kop, { mode, versi, watermark: false });
      const ser = new XMLSerializer();
      let tugas = [];
      for (const html of sheets) {
        host.innerHTML = html;
        const el = host.firstElementChild;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const potong = SQ.potongHalaman(el);
        const xhtml = ser.serializeToString(el);
        potong.forEach(([a, b]) => tugas.push({ xhtml, a, b }));
      }
      // render sekali untuk memanaskan font di dalam SVG (penting di sebagian browser)
      if (tugas[0]) await gambar(svgPotongan(tugas[0].xhtml, css, tugas[0].a, Math.max(10, tugas[0].b - tugas[0].a)), 0.2).catch(() => {});
      for (const t of tugas) {
        const tinggi = Math.ceil(t.b - t.a);
        let data;
        try { data = await gambar(svgPotongan(t.xhtml, css, t.a, tinggi), skala); }
        catch (err) { console.error("render", err && (err.name + ": " + err.message)); throw new Error("Browser ini belum mendukung unduh PDF langsung. Pakai tombol “Cetak / Simpan via printer”, lalu pilih Simpan sebagai PDF."); }
        if (halaman > 0) pdf.addPage();
        pdf.addImage(data, FORMAT, MARGIN, MARGIN, ISI_W, tinggi / MM, undefined, "FAST");
        halaman++;
        progres(halaman, tugas.length);
      }
    } finally { host.remove(); }
    const n = pdf.internal.getNumberOfPages();
    const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
    pdf.setFont("helvetica", "normal");
    for (let i = 1; i <= n; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8); pdf.setTextColor(120);
      pdf.text(`${i} / ${n}`, W - MARGIN, H - 8, { align: "right" });
      if (watermark) { pdf.setFontSize(7.5); pdf.setTextColor(140); pdf.text(WM, W / 2, H - 8, { align: "center" }); }
    }
    pdf.setProperties({ title: set.meta.judul || "Soal", creator: "SoalQu by Ibnul Fadani" });
    pdf.save(namaBerkas(set, mode, versi));
    return n;
  };

  /** Cetak lewat dialog printer browser (hasil vektor, bisa "Simpan sebagai PDF"). */
  SQ.cetak = async (set, kop, { mode, versi, watermark }) => {
    await siapkanFont();
    const root = document.getElementById("print-root");
    // Nomor halaman + watermark di margin bawah setiap halaman (@page margin box)
    const kaki = watermark ? `"${WM}"` : `""`;
    root.innerHTML = `<style>@page { @bottom-center { content: ${kaki}; font: 7.5pt Arimo, Arial, sans-serif; color: #888; } @bottom-right { content: counter(page) " / " counter(pages); font: 8pt Arimo, Arial, sans-serif; color: #777; } }</style>` +
      SQ.halamanEkspor(set, kop, { mode, versi, watermark: false }).join("");
    document.body.classList.add("printing");
    const judulAsli = document.title;
    document.title = namaBerkas(set, mode, versi).replace(/\.pdf$/, "");
    const selesai = () => { document.body.classList.remove("printing"); root.innerHTML = ""; document.title = judulAsli; window.removeEventListener("afterprint", selesai); };
    window.addEventListener("afterprint", selesai);
    setTimeout(() => { window.print(); setTimeout(() => { if (!matchMedia("print").matches) selesai(); }, 1500); }, 60);
  };
})();
