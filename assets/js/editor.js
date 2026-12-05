/* SoalQu editor */
(function () {
  "use strict";
  const SQ = window.SQ, C = window.CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const e = SQ.esc;

  let set = null;          // set aktif
  let kop = SQ.store.kop();
  let lisensi = null;      // hasil cek lisensi
  let pv = { mode: "soal", paket: "A" };

  /* ---------- util UI ---------- */
  const toast = (msg, ms = 2400) => { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), ms); };
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const open = (id) => { const d = $(id); if (!d.open) d.showModal(); };
  $$("dialog").forEach((d) => {
    d.addEventListener("click", (ev) => { if (ev.target === d || ev.target.closest("[data-close]")) d.close(); });
  });
  const autoGrow = (ta) => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight + 2, 420) + "px"; };

  /* ---------- simpan & pratinjau ---------- */
  const simpanSekarang = () => {
    if (SQ.store.simpan(set)) { $("#saveState").textContent = "Tersimpan di perangkat"; }
  };
  const simpan = debounce(simpanSekarang, 500);
  const segarkanPratinjau = debounce(renderPratinjau, 180);
  function berubah({ list = false, preview = true } = {}) {
    $("#saveState").textContent = "Menyimpan…";
    simpan();
    if (list) renderDaftar();
    else ringkasan();
    if (preview) segarkanPratinjau();
  }

  function renderPratinjau() {
    const s = pv.paket === "B" ? SQ.versiB(set) : set;
    const label = pv.paket === "B" ? "Paket B" : null;
    const html = pv.mode === "kunci" ? SQ.renderKunci(s, kop, { label, watermark: !lisensi }) : SQ.renderSoal(s, kop, { label, watermark: !lisensi });
    const page = $("#pvPage");
    page.innerHTML = html;
    // garis batas halaman: memakai pemotongan yang sama dengan ekspor PDF
    skalaPratinjau();
    requestAnimationFrame(() => {
      const sheet = page.querySelector(".sheet"); if (!sheet) return;
      const sc = parseFloat($("#pvZoom").dataset.z) || 1;
      const potong = SQ.potongHalaman(sheet, sc);
      page.style.minHeight = Math.max(1, potong.length) * 297 + "mm";
      $$(".pg-guide", page).forEach((x) => page.removeChild(x));
      potong.slice(1).forEach(([y], i) => {
        const g = document.createElement("div");
        g.className = "pg-guide";
        g.style.cssText = `position:absolute;left:0;right:0;top:calc(15mm + ${y}px);border-top:1.5px dashed rgba(180,55,47,.55);pointer-events:none`;
        g.innerHTML = `<span style="position:absolute;right:4mm;top:-1.5em;font:600 9px var(--font);color:rgba(180,55,47,.8)">halaman ${i + 2}</span>`;
        page.appendChild(g);
      });
      $("#pvInfo").textContent = `${potong.length} halaman`;
      skalaPratinjau();
    });
  }
  function skalaPratinjau() {
    const box = $("#pvScroll"), z = $("#pvZoom");
    const cs = getComputedStyle(box);
    const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
    const pageW = 210 * 96 / 25.4;
    const sc = Math.min(1.15, avail / pageW);
    z.style.width = pageW + "px";
    z.style.transformOrigin = "top left";
    z.style.transform = `scale(${sc})`;
    z.dataset.z = sc;
    z.style.marginBottom = `${-(1 - sc) * z.scrollHeight}px`;
    z.style.marginLeft = `${Math.max(0, (avail - pageW * sc) / 2)}px`;
  }
  window.addEventListener("resize", debounce(skalaPratinjau, 120));

  /* ---------- daftar soal ---------- */
  const NAMA = (t) => SQ.TIPE[t].nama;
  function ringkasan() {
    const n = set.soal.length;
    $("#countSoal").textContent = n;
    const per = SQ.URUT_TIPE.map((t) => [t, set.soal.filter((q) => q.tipe === t).length]).filter(([, c]) => c);
    $("#summary").textContent = n ? `${per.map(([t, c]) => `${c} ${{ pg: "PG", bs: "B-S", isian: "isian", jodoh: "jodoh", essay: "essay" }[t]}`).join(" · ")} · skor ${SQ.totalSkor(set)}` : "";
  }

  function nomorPerBagian() {
    const c = {}; const out = {};
    set.soal.forEach((q) => { c[q.tipe] = (c[q.tipe] || 0) + 1; out[q.id] = c[q.tipe]; });
    return out;
  }

  function kartu(q, no) {
    const tools = `<div class="qskor">skor<input type="number" min="0" max="100" value="${q.skor}" data-f="skor" title="${q.tipe === "jodoh" ? "Skor per pasangan" : "Skor soal"}"></div>
      <button class="btn btn-icon btn-ghost btn-sm" data-act="up" title="Naikkan">${SQicon("up")}</button>
      <button class="btn btn-icon btn-ghost btn-sm" data-act="down" title="Turunkan">${SQicon("down")}</button>
      <button class="btn btn-icon btn-ghost btn-sm" data-act="dup" title="Duplikat">${SQicon("copy")}</button>
      <button class="btn btn-icon btn-ghost btn-sm btn-danger" data-act="del" title="Hapus">${SQicon("trash")}</button>`;
    let body = "";
    const ph = { pg: "Tulis pertanyaan…", essay: "Tulis pertanyaan uraian…", isian: "Tulis pernyataan dengan titik-titik, mis. Ibu kota Jawa Barat adalah ....", bs: "Tulis pernyataan yang bernilai benar atau salah…", jodoh: "Perintah (opsional), mis. Pasangkan kata dengan artinya!" }[q.tipe];
    body += `<textarea class="qtext" data-f="teks" dir="auto" rows="2" placeholder="${ph}">${e(q.teks)}</textarea>`;
    if (q.tipe === "pg") {
      body += `<div class="opts">${q.opsi.map((o, i) => `<div class="opt${q.kunci === i ? " key" : ""}">
          <button class="letter" data-act="key" data-i="${i}" title="Jadikan kunci jawaban">${SQ.huruf(i)}</button>
          <input type="text" dir="auto" data-f="opsi" data-i="${i}" value="${e(o)}" placeholder="Opsi ${SQ.huruf(i)}"></div>`).join("")}</div>
        <div class="subrow"><span class="keyhint">Klik huruf untuk menandai kunci (hijau).</span><span style="flex:1"></span>
          ${q.opsi.length < 5 ? `<button class="btn btn-sm btn-ghost" data-act="addOpt">+ Opsi E</button>` : `<button class="btn btn-sm btn-ghost" data-act="rmOpt">− Opsi E</button>`}
          <button class="btn btn-sm btn-ghost" data-act="shufOpt">${SQicon("shuffle")}Acak opsi</button></div>
        <details class="more"${q.pembahasan ? " open" : ""}><summary>Pembahasan (opsional, tampil di lembar kunci)</summary><textarea data-f="pembahasan" dir="auto" rows="2">${e(q.pembahasan || "")}</textarea></details>`;
    } else if (q.tipe === "bs") {
      body += `<div class="bsrow"><span class="lbl">Kunci:</span><button data-act="bs" data-v="1" class="${q.kunci ? "on" : ""}">Benar</button><button data-act="bs" data-v="0" class="${!q.kunci ? "on" : ""}">Salah</button></div>`;
    } else if (q.tipe === "isian") {
      body += `<div class="kfield"><label>Kunci jawaban</label><input type="text" dir="auto" data-f="kunci" value="${e(q.kunci)}"></div>`;
    } else if (q.tipe === "essay") {
      body += `<div class="kfield"><label>Kunci / uraian jawaban ideal</label><textarea data-f="kunci" dir="auto" rows="2">${e(q.kunci)}</textarea></div>
        <details class="more"${q.rubrik ? " open" : ""}><summary>Rubrik penilaian (opsional)</summary><textarea data-f="rubrik" dir="auto" rows="2" placeholder="Mis. Menyebut 3 contoh benar (3), penjelasan runtut (2)…">${e(q.rubrik || "")}</textarea></details>
        <div class="subrow"><span class="keyhint">Garis jawaban untuk soal ini:</span><input type="number" min="0" max="20" data-f="garis" value="${q.garis ?? ""}" placeholder="${set.tampilan.garisEssay}" style="width:4.2em;padding:.25em .4em;border:1px solid var(--line-2);border-radius:6px"><span class="keyhint">(kosong = ikut pengaturan)</span></div>`;
    } else if (q.tipe === "jodoh") {
      body += `<div class="pairs"><div class="pairs-head"><span></span><span>Lajur kiri (soal)</span><span>Lajur kanan (jawaban benar)</span><span></span></div>
        ${q.pasangan.map((p, i) => `<div class="pair"><span class="n">${i + 1}</span>
          <input type="text" dir="auto" data-f="kiri" data-i="${i}" value="${e(p.kiri)}">
          <input type="text" dir="auto" data-f="kanan" data-i="${i}" value="${e(p.kanan)}">
          <button class="btn btn-icon btn-ghost btn-sm" data-act="rmPair" data-i="${i}" title="Hapus pasangan">${SQicon("x")}</button></div>`).join("")}</div>
        <div class="subrow"><button class="btn btn-sm btn-ghost" data-act="addPair">+ Pasangan</button><span style="flex:1"></span>
          <button class="btn btn-sm btn-ghost" data-act="shufPair">${SQicon("shuffle")}Acak lajur kanan</button></div>
        <p class="keyhint" style="margin:.3rem 0 0">Isi pasangan yang benar di baris yang sama. Lajur kanan otomatis diacak di lembar soal.</p>`;
    }
    return `<div class="qcard" data-id="${q.id}">
      <div class="qhead"><span class="qno">${no}.</span><span class="qtype t-${q.tipe}">${NAMA(q.tipe)}</span><span class="grow"></span>${tools}</div>
      <div class="qbody">${body}</div></div>`;
  }

  function renderDaftar(fokusId) {
    const list = $("#qlist");
    if (!set.soal.length) {
      list.innerHTML = `<div class="empty"><b>Belum ada soal</b>Klik tombol tambah di atas, atau pakai <a href="#" data-act="openPaste">Tempel cepat</a> untuk menempel soal dari Word.</div>`;
    } else {
      const no = nomorPerBagian();
      list.innerHTML = set.soal.map((q) => kartu(q, no[q.id])).join("");
      $$("textarea", list).forEach(autoGrow);
    }
    $("#addbar2").innerHTML = set.soal.length > 2 ? $("#addbar").innerHTML : "";
    ringkasan();
    if (fokusId) {
      const c = list.querySelector(`[data-id="${fokusId}"]`);
      if (c) { c.scrollIntoView({ block: "center", behavior: "smooth" }); c.classList.add("flash"); setTimeout(() => c.querySelector("textarea")?.focus({ preventScroll: true }), 250); }
    }
  }

  const cari = (el) => { const c = el.closest(".qcard"); if (!c) return [null, -1]; const i = set.soal.findIndex((q) => q.id === c.dataset.id); return [set.soal[i], i]; };

  $("#qlist").addEventListener("input", (ev) => {
    const el = ev.target; const f = el.dataset.f; if (!f) return;
    const [q] = cari(el); if (!q) return;
    const i = Number(el.dataset.i);
    if (f === "skor") q.skor = Math.max(0, Number(el.value) || 0);
    else if (f === "opsi") q.opsi[i] = el.value;
    else if (f === "kiri" || f === "kanan") q.pasangan[i][f] = el.value;
    else if (f === "garis") q.garis = el.value === "" ? null : Math.max(0, Math.min(20, Number(el.value) || 0));
    else q[f] = el.value;
    if (el.tagName === "TEXTAREA") autoGrow(el);
    berubah();
  });

  $("#qlist").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-act]"); if (!b) return;
    const act = b.dataset.act;
    if (act === "openPaste") { ev.preventDefault(); bukaTempel(); return; }
    const [q, idx] = cari(b); if (!q) return;
    const i = Number(b.dataset.i);
    switch (act) {
      case "key": q.kunci = i; break;
      case "bs": q.kunci = b.dataset.v === "1"; break;
      case "addOpt": q.opsi.push(""); break;
      case "rmOpt": if (q.kunci === 4) q.kunci = 3; q.opsi = q.opsi.slice(0, 4); break;
      case "shufOpt": SQ.acakOpsiPG(q); toast("Opsi diacak, kunci ikut menyesuaikan."); break;
      case "addPair": q.pasangan.push({ kiri: "", kanan: "" }); q.urutKanan = SQ.acakIndeks(q.pasangan.length); break;
      case "rmPair": q.pasangan.splice(i, 1); q.urutKanan = SQ.acakIndeks(q.pasangan.length); break;
      case "shufPair": q.urutKanan = SQ.acakIndeks(q.pasangan.length); toast("Lajur kanan diacak."); break;
      case "up": geser(idx, -1); return;
      case "down": geser(idx, 1); return;
      case "dup": { const c = SQ.clone(q); c.id = SQ.uid(); set.soal.splice(idx + 1, 0, c); berubah({ list: true }); renderDaftar(c.id); return; }
      case "del": {
        const simpanan = SQ.clone(q);
        set.soal.splice(idx, 1); berubah({ list: true });
        toastUndo("Soal dihapus.", () => { set.soal.splice(idx, 0, simpanan); berubah({ list: true }); });
        return;
      }
    }
    berubah({ list: true });
  });

  function toastUndo(msg, undo) {
    const t = $("#toast");
    t.innerHTML = `${e(msg)} <button class="btn btn-sm" style="margin-left:.6rem;padding:.2em .6em">Urungkan</button>`;
    t.classList.add("on");
    t.querySelector("button").onclick = () => { undo(); t.classList.remove("on"); };
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 5000);
  }

  function geser(idx, d) {
    const j = idx + d;
    if (j < 0 || j >= set.soal.length) return;
    [set.soal[idx], set.soal[j]] = [set.soal[j], set.soal[idx]];
    const id = set.soal[j].id;
    berubah({ list: true });
    const c = $(`#qlist [data-id="${id}"]`); c?.scrollIntoView({ block: "nearest" });
  }

  function tambah(tipe) {
    const q = SQ.soalBaru(tipe, Number(set.tampilan.opsiPG) || 4);
    // sisipkan setelah soal terakhir dengan tipe sama agar bagian tetap rapi
    let pos = -1; set.soal.forEach((x, i) => { if (x.tipe === tipe) pos = i; });
    if (pos < 0) set.soal.push(q); else set.soal.splice(pos + 1, 0, q);
    berubah({ list: true });
    renderDaftar(q.id);
  }
  document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-add]"); if (b) tambah(b.dataset.add); });

  $("#btnShuffleQ").onclick = () => {
    if (!set.soal.length) return;
    set.soal = SQ.acakUrutan(set.soal); berubah({ list: true }); toast("Urutan soal di tiap bagian sudah diacak.");
  };
  $("#btnShuffleO").onclick = () => {
    const pg = set.soal.filter((q) => q.tipe === "pg"); if (!pg.length) return toast("Belum ada soal pilihan ganda.");
    pg.forEach((q) => SQ.acakOpsiPG(q)); berubah({ list: true }); toast(`Opsi ${pg.length} soal PG diacak. Kunci ikut menyesuaikan.`);
  };

  /* ---------- tab ---------- */
  $$(".tabs button").forEach((b) => b.onclick = () => {
    $$(".tabs button").forEach((x) => x.classList.toggle("on", x === b));
    $$(".tabpane").forEach((p) => p.classList.toggle("on", p.id === "tab-" + b.dataset.tab));
  });

  /* ---------- kop & meta ---------- */
  $("#selJenis").innerHTML = SQ.JENIS_UJIAN.map((j) => `<option>${e(j)}</option>`).join("");
  function isiFormKop() {
    $$("[data-kop]").forEach((i) => (i.value = kop[i.dataset.kop] || ""));
    $$("[data-meta]").forEach((i) => (i.value = set.meta[i.dataset.meta] || ""));
    $("#jenisLainWrap").hidden = set.meta.jenis !== "Lainnya";
    $("#inIdentitas").value = (set.tampilan.identitas || []).join(", ");
    $("#inPetunjuk").value = (set.meta.petunjukUmum || []).join("\n");
    renderLogo();
  }
  $$("[data-kop]").forEach((i) => i.addEventListener("input", () => { kop[i.dataset.kop] = i.value; SQ.store.simpanKop(kop); segarkanPratinjau(); }));
  $$("[data-meta]").forEach((i) => i.addEventListener("input", () => {
    set.meta[i.dataset.meta] = i.value;
    if (i.dataset.meta === "jenis") $("#jenisLainWrap").hidden = i.value !== "Lainnya";
    berubah();
  }));
  $("#inIdentitas").addEventListener("input", (ev) => { set.tampilan.identitas = ev.target.value.split(",").map((s) => s.trim()).filter(Boolean); berubah(); });
  $("#inPetunjuk").addEventListener("input", (ev) => { set.meta.petunjukUmum = ev.target.value.split("\n"); berubah(); });

  let logoTarget = "logo";
  function renderLogo() {
    $$("[data-logo]").forEach((box) => {
      const k = box.dataset.logo, v = kop[k];
      box.innerHTML = `${v ? `<img src="${v}" alt="">` : `<div class="ph">logo</div>`}
        <div class="meta">${k === "logo" ? "Logo kiri" : "Logo kanan (opsional)"}
          <span><button class="btn btn-sm" data-pick="${k}">${v ? "Ganti" : "Pilih gambar"}</button>
          ${v ? `<button class="btn btn-sm btn-ghost btn-danger" data-rmlogo="${k}">Hapus</button>` : ""}</span></div>`;
    });
  }
  document.addEventListener("click", (ev) => {
    const p = ev.target.closest("[data-pick]"); if (p) { logoTarget = p.dataset.pick; $("#fileLogo").click(); }
    const r = ev.target.closest("[data-rmlogo]"); if (r) { kop[r.dataset.rmlogo] = ""; SQ.store.simpanKop(kop); renderLogo(); segarkanPratinjau(); }
  });
  $("#fileLogo").addEventListener("change", async (ev) => {
    const f = ev.target.files[0]; ev.target.value = ""; if (!f) return;
    try { kop[logoTarget] = await kecilkanGambar(f, 360); SQ.store.simpanKop(kop); renderLogo(); segarkanPratinjau(); }
    catch { toast("Gambar tidak bisa dibaca."); }
  });
  function kecilkanGambar(file, maks) {
    return new Promise((ok, gagal) => {
      const r = new FileReader();
      r.onerror = gagal;
      r.onload = () => {
        const img = new Image();
        img.onerror = gagal;
        img.onload = () => {
          const sk = Math.min(1, maks / Math.max(img.width, img.height));
          const c = document.createElement("canvas"); c.width = Math.round(img.width * sk); c.height = Math.round(img.height * sk);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          ok(c.toDataURL("image/png"));
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }

  /* ---------- tampilan ---------- */
  function isiFormTampilan() {
    const t = set.tampilan;
    $$("#themePick button").forEach((b) => b.classList.toggle("on", b.dataset.v === t.tema));
    $$("[data-seg]").forEach((s) => $$("button", s).forEach((b) => b.classList.toggle("on", String(t[s.dataset.seg] ?? (s.dataset.seg === "opsiPG" ? 4 : "")) === b.dataset.v)));
    $$("[data-tam]").forEach((i) => { if (i.type === "checkbox") i.checked = !!t[i.dataset.tam]; else i.value = t[i.dataset.tam] ?? ""; });
    $("#lblUkuran").textContent = t.ukuran; $("#lblGaris").textContent = t.garisEssay;
  }
  $("#themePick").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (!b) return; set.tampilan.tema = b.dataset.v; isiFormTampilan(); berubah(); });
  $$("[data-seg]").forEach((s) => s.addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    const k = s.dataset.seg;
    if (k === "opsiPG") {
      const n = Number(b.dataset.v);
      const pg = set.soal.filter((q) => q.tipe === "pg");
      if (n === 4 && pg.some((q) => q.opsi.length === 5 && (q.opsi[4] || q.kunci === 4))) {
        if (!confirm("Beberapa soal punya isi di opsi E. Opsi E akan dihapus (kunci E pindah ke D). Lanjutkan?")) return;
      }
      pg.forEach((q) => { if (n === 5 && q.opsi.length === 4) q.opsi.push(""); if (n === 4 && q.opsi.length === 5) { if (q.kunci === 4) q.kunci = 3; q.opsi = q.opsi.slice(0, 4); } });
      set.tampilan.opsiPG = n; isiFormTampilan(); berubah({ list: true }); return;
    }
    set.tampilan[k] = b.dataset.v; isiFormTampilan(); berubah();
  }));
  $$("[data-tam]").forEach((i) => i.addEventListener("input", () => {
    const k = i.dataset.tam;
    set.tampilan[k] = i.type === "checkbox" ? i.checked : i.type === "range" ? Number(i.value) : i.value;
    $("#lblUkuran").textContent = set.tampilan.ukuran; $("#lblGaris").textContent = set.tampilan.garisEssay;
    if (k === "garisEssay") $$('#qlist [data-f="garis"]').forEach((x) => (x.placeholder = set.tampilan.garisEssay));
    berubah();
  }));

  /* ---------- pratinjau kontrol ---------- */
  [["#pvMode", "mode"], ["#pvPaket", "paket"]].forEach(([sel, k]) => $(sel).addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    pv[k] = b.dataset.v; $$(sel + " button").forEach((x) => x.classList.toggle("on", x === b)); renderPratinjau();
  }));

  /* ---------- judul ---------- */
  $("#setTitle").addEventListener("input", (ev) => { set.meta.judul = ev.target.value; berubah({ preview: false }); document.title = (set.meta.judul || "Editor") + " — SoalQu"; });

  /* ---------- buka set ---------- */
  function bukaSet(s) {
    set = s; SQ.store.setAktif(set.id);
    $("#setTitle").value = set.meta.judul || "";
    document.title = (set.meta.judul || "Editor") + " — SoalQu";
    isiFormKop(); isiFormTampilan(); renderDaftar(); renderPratinjau();
  }

  /* ---------- dialog set saya ---------- */
  const terpilih = new Set();
  function renderSetList() {
    const d = SQ.store.daftar();
    const fmt = (t) => new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
    $("#setList").innerHTML = d.length ? d.map((x) => `<div class="setitem${x.id === set.id ? " cur" : ""}" data-sid="${x.id}">
        <input type="checkbox" data-sel ${terpilih.has(x.id) ? "checked" : ""} aria-label="Pilih untuk ekspor">
        <div class="info"><b>${e(x.judul)}</b><span>${e([x.mapel, x.kelas].filter(Boolean).join(" · "))}${x.mapel || x.kelas ? " · " : ""}${x.jumlah} soal · ${fmt(x.diubah)}</span></div>
        <div class="acts">${x.id === set.id ? '<span class="pill">sedang dibuka</span>' : '<button class="btn btn-sm" data-sact="open">Buka</button>'}
          <button class="btn btn-sm btn-ghost" data-sact="dup" title="Duplikat">${SQicon("copy")}</button>
          <button class="btn btn-sm btn-ghost" data-sact="exp" title="Ekspor .soalqu">${SQicon("download")}</button>
          <button class="btn btn-sm btn-ghost btn-danger" data-sact="del" title="Hapus">${SQicon("trash")}</button></div></div>`).join("")
      : `<div class="empty">Belum ada set soal.</div>`;
    $("#btnExportSel").disabled = !terpilih.size;
    $("#btnExportSel").lastChild.textContent = terpilih.size ? `Ekspor terpilih (${terpilih.size})` : "Ekspor terpilih";
  }
  $("#setList").addEventListener("change", (ev) => {
    if (!ev.target.matches("[data-sel]")) return;
    const id = ev.target.closest("[data-sid]").dataset.sid;
    ev.target.checked ? terpilih.add(id) : terpilih.delete(id); renderSetList();
  });
  $("#setList").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-sact]"); if (!b) return;
    const id = b.closest("[data-sid]").dataset.sid;
    const a = b.dataset.sact;
    if (a === "open") { simpanSekarang(); bukaSet(SQ.store.ambil(id)); $("#dlgSets").close(); }
    if (a === "dup") { const s = SQ.store.ambil(id); const c = SQ.clone(s); c.id = SQ.uid(); c.meta.judul = (s.meta.judul || "Set") + " (salinan)"; c.dibuat = Date.now(); SQ.store.simpan(c); renderSetList(); toast("Set diduplikat."); }
    if (a === "exp") { const s = SQ.store.ambil(id); SQ.eksporBerkas([s], s.meta.judul || "set-soal"); }
    if (a === "del") {
      const s = SQ.store.ambil(id);
      if (!confirm(`Hapus "${s.meta.judul || "Tanpa judul"}" dari perangkat ini? Tindakan ini tidak bisa dibatalkan kecuali Anda punya file .soalqu-nya.`)) return;
      SQ.store.hapus(id); terpilih.delete(id);
      if (id === set.id) { const sisa = SQ.store.daftar(); bukaSet(sisa.length ? SQ.store.ambil(sisa[0].id) : buatBaru()); }
      renderSetList();
    }
  });
  $("#btnExportSel").onclick = () => {
    const sets = [...terpilih].map((id) => SQ.store.ambil(id)).filter(Boolean);
    if (!sets.length) return;
    SQ.eksporBerkas(sets, sets.length === 1 ? sets[0].meta.judul : `bank-soal-${sets.length}-set`);
  };
  const bukaSets = () => { simpanSekarang(); renderSetList(); open("#dlgSets"); };
  $("#btnSets").onclick = bukaSets;
  function buatBaru() {
    const s = SQ.setBaru("Set soal baru");
    s.tampilan.tema = set?.tampilan.tema || "umum";
    SQ.store.simpan(s); return s;
  }
  $("#btnNew2").onclick = () => { simpanSekarang(); bukaSet(buatBaru()); $("#dlgSets").close(); toast("Set baru dibuat."); $("#setTitle").select(); };

  /* ---------- impor ---------- */
  const pilihImpor = () => $("#fileImport").click();
  $("#btnImport2").onclick = pilihImpor;
  $("#fileImport").addEventListener("change", async (ev) => {
    const files = [...ev.target.files]; ev.target.value = "";
    let total = 0, terakhir = null;
    for (const f of files) {
      try {
        const sets = SQ.bacaBerkas(await f.text());
        sets.forEach((s) => { SQ.store.simpan(s); terakhir = s; });
        total += sets.length;
      } catch (err) { toast(`${f.name}: ${err.message}`, 4000); }
    }
    if (total) {
      toast(`${total} set soal berhasil diimpor.`);
      if (total === 1 && terakhir) bukaSet(terakhir);
      if ($("#dlgSets").open) renderSetList(); else bukaSets();
    }
  });

  /* ---------- menu lainnya ---------- */
  $("#btnMore").onclick = (ev) => { ev.stopPropagation(); $("#moreMenu").classList.toggle("open"); };
  document.addEventListener("click", (ev) => { if (!ev.target.closest("#moreMenu")) $("#moreMenu").classList.remove("open"); });
  $("#moreMenu .menu-list").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-act]"); if (!b) return;
    $("#moreMenu").classList.remove("open");
    const a = b.dataset.act;
    if (a === "paste") bukaTempel();
    if (a === "new") { simpanSekarang(); bukaSet(buatBaru()); toast("Set baru dibuat."); $("#setTitle").select(); }
    if (a === "dup") { simpanSekarang(); const c = SQ.clone(set); c.id = SQ.uid(); c.meta.judul = (set.meta.judul || "Set") + " (salinan)"; c.dibuat = Date.now(); SQ.store.simpan(c); bukaSet(c); toast("Set diduplikat dan sekarang dibuka."); }
    if (a === "import") pilihImpor();
    if (a === "exportFile") { simpanSekarang(); SQ.eksporBerkas([set], set.meta.judul || "set-soal"); }
    if (a === "license") bukaLisensi();
    if (a === "shop") open("#dlgShop");
  });

  /* ---------- tempel cepat ---------- */
  let hasilTempel = null;
  function bukaTempel() { open("#dlgPaste"); setTimeout(() => $("#pasteText").focus(), 50); }
  $("#btnPaste").onclick = bukaTempel;
  const uraiTempel = debounce(() => {
    const t = $("#pasteText").value;
    hasilTempel = t.trim() ? SQ.uraiTempel(t) : null;
    const n = hasilTempel?.soal.length || 0;
    $("#btnPasteAdd").disabled = $("#btnPasteReplace").disabled = !n;
    const sum = $("#pasteSum"), list = $("#pasteList");
    if (!t.trim()) { sum.hidden = list.hidden = true; return; }
    sum.hidden = false;
    if (!n) { sum.className = "parse-sum warn"; sum.textContent = "Belum ada soal terbaca. Pastikan tiap soal diawali nomor, mis. “1.”"; list.hidden = true; return; }
    const per = SQ.URUT_TIPE.map((tp) => [tp, hasilTempel.soal.filter((q) => q.tipe === tp).length]).filter(([, c]) => c);
    sum.className = "parse-sum" + (hasilTempel.catatan.length ? " warn" : "");
    sum.innerHTML = `<b>${n} soal terbaca:</b> ${per.map(([tp, c]) => `${c} ${NAMA(tp)}`).join(", ")}${hasilTempel.catatan.length ? `<br>${hasilTempel.catatan.slice(0, 4).map(e).join("<br>")}${hasilTempel.catatan.length > 4 ? `<br>…dan ${hasilTempel.catatan.length - 4} catatan lain` : ""}` : ""}`;
    list.hidden = false;
    list.innerHTML = hasilTempel.soal.map((q, i) => `<div><b>${NAMA(q.tipe)}</b> · <span dir="auto">${e((q.teks || q.pasangan?.map((p) => p.kiri).join(", ") || "").slice(0, 90))}</span>${q.tipe === "pg" ? ` · kunci <b>${SQ.huruf(q.kunci)}</b>` : q.tipe === "bs" ? ` · kunci <b>${q.kunci ? "B" : "S"}</b>` : ""}</div>`).join("");
  }, 200);
  $("#pasteText").addEventListener("input", uraiTempel);
  const terapkanTempel = (ganti) => {
    if (!hasilTempel?.soal.length) return;
    if (ganti && set.soal.length && !confirm(`Ganti ${set.soal.length} soal yang ada dengan ${hasilTempel.soal.length} soal hasil tempel?`)) return;
    const baru = hasilTempel.soal;
    if (ganti) set.soal = baru;
    else baru.forEach((q) => { let pos = -1; set.soal.forEach((x, i) => { if (x.tipe === q.tipe) pos = i; }); pos < 0 ? set.soal.push(q) : set.soal.splice(pos + 1, 0, q); });
    if (baru.some((q) => q.tipe === "pg" && q.opsi.length === 5)) set.tampilan.opsiPG = 5;
    berubah({ list: true }); isiFormTampilan();
    $("#dlgPaste").close(); $("#pasteText").value = ""; uraiTempel();
    toast(`${baru.length} soal ditambahkan. Periksa kuncinya ya.`);
  };
  $("#btnPasteAdd").onclick = () => terapkanTempel(false);
  $("#btnPasteReplace").onclick = () => terapkanTempel(true);

  /* ---------- ekspor PDF ---------- */
  function bukaEkspor() {
    simpanSekarang();
    if (!set.soal.length) return toast("Belum ada soal untuk diekspor.");
    $("#exWm").innerHTML = lisensi ? `✓ Lisensi aktif atas nama <b>${e(lisensi.nama)}</b>: PDF tanpa watermark.` : `PDF akan memuat tulisan kecil “Dibuat dengan SoalQu by Ibnul Fadani”. <a href="#" id="exLic">Lepas dengan lisensi</a>.`;
    $("#exLic")?.addEventListener("click", (ev) => { ev.preventDefault(); $("#dlgExport").close(); bukaLisensi(); });
    open("#dlgExport");
  }
  $("#btnExport").onclick = bukaEkspor;
  const pilihan = () => ({ mode: $('input[name="exMode"]:checked').value, versi: $('input[name="exVersi"]:checked').value, watermark: !lisensi });
  $("#btnDoPdf").onclick = async () => {
    const b = $("#btnDoPdf"); b.disabled = true; $("#exProg").classList.add("on");
    const asli = b.innerHTML; b.textContent = "Menyiapkan PDF…";
    try {
      const n = await SQ.unduhPDF(set, kop, pilihan(), (i, t) => (b.textContent = `Halaman ${i} dari ${t}…`));
      toast(`PDF ${n} halaman selesai diunduh.`); $("#dlgExport").close();
    }
    catch (err) { console.error(err); toast(err.message || "Gagal membuat PDF. Coba tombol Cetak.", 5000); }
    finally { b.disabled = false; b.innerHTML = asli; $("#exProg").classList.remove("on"); }
  };
  $("#btnPrint").onclick = () => { $("#dlgExport").close(); SQ.cetak(set, kop, pilihan()); };

  /* ---------- lisensi ---------- */
  function renderLisensiBox() {
    const html = lisensi
      ? `<b>✓ Lisensi aktif</b> atas nama ${e(lisensi.nama)}${lisensi.exp ? ` · berlaku s.d. ${e(lisensi.exp)}` : " · seumur pakai"}. PDF tanpa watermark.`
      : `PDF memuat tulisan kecil “Dibuat dengan SoalQu by Ibnul Fadani”. <a href="#" data-openlic>Masukkan kode lisensi</a> untuk melepasnya.`;
    $("#licenseBox").innerHTML = html; $("#licenseBox").classList.toggle("ok", !!lisensi);
    $("#licStatus").innerHTML = lisensi ? html : "Belum ada lisensi aktif di perangkat ini.";
    $("#licStatus").classList.toggle("ok", !!lisensi);
    $("#licRemove").hidden = !lisensi;
  }
  document.addEventListener("click", (ev) => { if (ev.target.closest("[data-openlic]")) { ev.preventDefault(); bukaLisensi(); } });
  function bukaLisensi() { $("#licCode").value = SQ.store.lisensi()?.kode || ""; renderLisensiBox(); open("#dlgLicense"); }
  $("#licBuy").href = C.lisensi.beliUrl; $("#licBuy").textContent = `Beli lisensi · ${C.lisensi.harga}`;
  $("#licApply").onclick = async () => {
    const kode = $("#licCode").value.trim();
    if (!kode) return toast("Tempel kode lisensinya dulu.");
    const r = await SQ.cekLisensi(kode);
    if (!r.ok) return toast(r.alasan, 4000);
    SQ.store.simpanLisensi({ kode }); lisensi = r; renderLisensiBox(); renderPratinjau();
    toast(`Lisensi aktif. Terima kasih, ${r.nama}!`);
  };
  $("#licRemove").onclick = () => { SQ.store.simpanLisensi(null); lisensi = null; $("#licCode").value = ""; renderLisensiBox(); renderPratinjau(); };

  /* ---------- produk & dukung ---------- */
  $("#shopList").innerHTML = (C.produk || []).map((p) => `<a class="product" href="${e(p.url)}" target="_blank" rel="noopener">
      ${p.label ? `<span class="pill">${e(p.label)}</span>` : ""}<h3>${e(p.judul)}</h3><p>${e(p.deskripsi || "")}</p><span class="price">${e(p.harga || "")}</span></a>`).join("");
  $("#supportBox").innerHTML = `<p>${e(C.dukung.pesan)}</p><a class="btn btn-pencil" href="${e(C.dukung.url)}" target="_blank" rel="noopener">${SQicon("heart")}${e(C.dukung.label)}</a>`;

  /* ---------- tampilan HP ---------- */
  $$(".mobile-tabs button").forEach((b) => b.onclick = () => {
    if (b.dataset.view === "export") return bukaEkspor();
    $("#ws").dataset.view = b.dataset.view;
    $$(".mobile-tabs button").forEach((x) => x.classList.toggle("on", x === b));
    if (b.dataset.view === "preview") renderPratinjau();
  });

  /* ---------- pintasan ---------- */
  document.addEventListener("keydown", (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "s") { ev.preventDefault(); simpanSekarang(); toast("Tersimpan di perangkat."); }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "p") { ev.preventDefault(); bukaEkspor(); }
  });
  window.addEventListener("beforeunload", simpanSekarang);
  window.addEventListener("storage", (ev) => { if (ev.key === "soalqu.kop") { kop = SQ.store.kop(); isiFormKop(); renderPratinjau(); } });

  /* ---------- mulai ---------- */
  (async function mulai() {
    const q = new URLSearchParams(location.search);
    let daftar = SQ.store.daftar();
    // kunjungan pertama: muat contoh bawaan
    if (!daftar.length && !localStorage.getItem("soalqu.contohDimuat")) {
      window.SQ_CONTOH.slice().reverse().forEach((s) => SQ.store.simpan(SQ.normalisasi(SQ.clone(s))));
      localStorage.setItem("soalqu.contohDimuat", "1");
      daftar = SQ.store.daftar();
    }
    let awal = null;
    if (q.get("contoh")) {
      const c = window.SQ_CONTOH.find((s) => s.id === q.get("contoh")) || window.SQ_CONTOH[0];
      awal = SQ.store.ambil(c.id);
      if (!awal) { awal = SQ.normalisasi(SQ.clone(c)); SQ.store.simpan(awal); }
    } else if (q.get("baru")) {
      awal = SQ.setBaru("Set soal baru"); SQ.store.simpan(awal);
    }
    awal = awal || (SQ.store.aktif() && SQ.store.ambil(SQ.store.aktif())) || (daftar[0] && SQ.store.ambil(daftar[0].id)) || buatBaru();
    if (q.toString()) history.replaceState(null, "", location.pathname);
    window.SQfillIcons();
    bukaSet(awal);
    if (!SQ.store.kop().nama && !sessionStorage.getItem("soalqu.hintKop")) {
      sessionStorage.setItem("soalqu.hintKop", 1);
      setTimeout(() => toast("Tip: isi nama sekolah & logo di tab “Kop & Identitas”.", 4200), 900);
    }
    lisensi = await SQ.lisensiAktif();
    renderLisensiBox(); renderPratinjau();
    if (document.fonts) document.fonts.ready.then(renderPratinjau);
  })();
})();
