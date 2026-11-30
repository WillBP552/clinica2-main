/**
 * Controlador Principal del Sistema Clínico de Historias y Gestión de Personal Médico
 * Clínica San Jorge C.A.
 */
(function(){
  "use strict";

  const CFG = window.CSJ_CONFIG || {};
  const DRAFT = CFG.DRAFT || "hcsj.borrador.v1";
  const STORE = CFG.STORE || "hcsj.historias.v1";
  const PACI  = CFG.PACI  || "hcsj.pacientes.v1";
  const THEME_KEY = CFG.THEME_KEY || "csj_theme_v1";
  const STAFF_STORE_KEY = CFG.STAFF_STORE_KEY || "csj_personal_salud_v1";
  const SESSION_KEY = CFG.SESSION_KEY || "csj_session_v1";

  const DEFAULT_PERSONAL_SALUD = window.CSJ_DEFAULT_PERSONAL_SALUD || [];
  const ADMIN_ACCOUNTS = window.CSJ_ADMIN_ACCOUNTS || [];
  const EXPORTERS = window.CSJ_EXPORTERS || {};

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ================= Sincronización de Tema con el Portal Principal ================= */
  function syncPortalTheme(){
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === "dark") {
        document.body.classList.add("theme-dark");
      } else {
        document.body.classList.remove("theme-dark");
      }
    } catch(e){}
  }
  syncPortalTheme();
  window.addEventListener("storage", (e) => {
    if (e.key === THEME_KEY) syncPortalTheme();
  });

  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function uid(){
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function num(v){
    const n = parseFloat(String(v == null ? "" : v).replace(",", "."));
    return isFinite(n) ? n : null;
  }

  /* ================= Toast ================= */
  let toastTimer;
  function toast(msg){
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("on"), 3000);
  }

  /* ================= Filas dinámicas ================= */
  const COL_LABELS = {
    fecha: "Fecha",
    hora: "Hora",
    ta: "T/A",
    pulso: "Pulso",
    resp: "Resp.",
    temp: "Temp.",
    spo2: "SpO₂",
    peso: "Peso",
    firma: "Firma",
    nota: "Nota de evolución",
    responsable: "Responsable",
    turno: "Turno",
    reporte: "Reporte",
    enfermera: "Enfermera/o"
  };

  const ROW_TEMPLATES = {
    sv: (d = {}) => `
      <td><input data-col="fecha" type="date" value="${esc(d.fecha)}"></td>
      <td><input data-col="hora" type="time" value="${esc(d.hora)}"></td>
      <td><input data-col="ta" value="${esc(d.ta)}" placeholder="120/80"></td>
      <td><input data-col="pulso" value="${esc(d.pulso)}"></td>
      <td><input data-col="resp" value="${esc(d.resp)}"></td>
      <td><input data-col="temp" value="${esc(d.temp)}"></td>
      <td><input data-col="spo2" value="${esc(d.spo2)}"></td>
      <td><input data-col="peso" value="${esc(d.peso)}"></td>
      <td><input data-col="firma" value="${esc(d.firma)}"></td>
      <td class="row-actions no-print"><button type="button" class="icon" data-del title="Eliminar fila">&times;</button></td>`,

    evo: (d = {}) => `
      <td><input data-col="fecha" type="date" value="${esc(d.fecha)}"></td>
      <td><input data-col="hora" type="time" value="${esc(d.hora)}"></td>
      <td><textarea data-col="nota" rows="2">${esc(d.nota)}</textarea></td>
      <td><input data-col="responsable" value="${esc(d.responsable)}"></td>
      <td class="row-actions no-print"><button type="button" class="icon" data-del title="Eliminar fila">&times;</button></td>`,

    enf: (d = {}) => `
      <td><input data-col="fecha" type="date" value="${esc(d.fecha)}"></td>
      <td><input data-col="turno" value="${esc(d.turno)}" placeholder="Mat./Vesp./Noche"></td>
      <td><textarea data-col="reporte" rows="2">${esc(d.reporte)}</textarea></td>
      <td><input data-col="enfermera" value="${esc(d.enfermera)}"></td>
      <td class="row-actions no-print"><button type="button" class="icon" data-del title="Eliminar fila">&times;</button></td>`
  };
  const TABLE_OF = { sv: "#tbl-sv", evo: "#tbl-evo", enf: "#tbl-enf" };

  function addRow(kind, data){
    const tbody = $(TABLE_OF[kind] + " tbody");
    const tr = document.createElement("tr");
    tr.innerHTML = ROW_TEMPLATES[kind](data);
    tr.querySelector("[data-del]").addEventListener("click", () => {
      tr.remove();
      if (!tbody.rows.length) addRow(kind);
      renderAlerts(); queueDraft();
    });
    tbody.appendChild(tr);
    return tr;
  }
  function readTable(kind){
    return Array.from($(TABLE_OF[kind] + " tbody").rows).map(tr => {
      const o = {};
      $$("[data-col]", tr).forEach(inp => { o[inp.dataset.col] = inp.value; });
      return o;
    }).filter(o => Object.values(o).some(v => String(v).trim() !== ""));
  }
  function clearTable(kind){ $(TABLE_OF[kind] + " tbody").innerHTML = ""; }

  /* ================= Limpieza y Marcado de Errores de Validación ================= */
  function clearFieldError(wrapper){
    if (!wrapper) return;
    wrapper.classList.remove("invalid", "cell-invalid");
    const msg = wrapper.querySelector(".field-error-msg, .cell-error-msg");
    if (msg) msg.remove();
  }

  function clearAllValidationErrors(){
    $$(".f.invalid").forEach(clearFieldError);
    $$("td.cell-invalid").forEach(clearFieldError);
    const banner = $("#validation-banner");
    if (banner) banner.classList.add("hidden");
  }

  function markFieldInvalid(inputEl, labelText){
    const wrapper = inputEl.closest(".f");
    if (!wrapper) return;
    wrapper.classList.add("invalid");
    if (!wrapper.querySelector(".field-error-msg")) {
      const msg = document.createElement("span");
      msg.className = "field-error-msg";
      msg.textContent = "⚠ Faltó rellenar: " + labelText;
      wrapper.appendChild(msg);
    }
  }

  function markCellInvalid(inputEl, labelText){
    const td = inputEl.closest("td");
    if (!td) return;
    td.classList.add("cell-invalid");
    if (!td.querySelector(".cell-error-msg")) {
      const msg = document.createElement("span");
      msg.className = "cell-error-msg";
      msg.textContent = "Faltó: " + labelText;
      td.appendChild(msg);
    }
  }

  function validateFullFormForExport(formatLabel){
    clearAllValidationErrors();
    let missingCount = 0;
    let firstInvalidEl = null;

    const tabacoVal = ($('[data-k="tabaco"]') || {}).value || "";
    const drogasVal = ($('[data-k="drogas"]') || {}).value || "";

    $$("[data-k]").forEach(el => {
      const k = el.dataset.k;
      if (k === "_id" || k === "_paciente" || el.type === "checkbox" || el.type === "hidden") return;

      if ((k === "tabaco_n" || k === "tabaco_edad") && tabacoVal === "No" && !String(el.value || "").trim()) {
        el.value = "N/A";
      }
      if (k === "drogas_cual" && drogasVal === "No" && !String(el.value || "").trim()) {
        el.value = "Ninguna";
      }

      const val = String(el.value || "").trim();
      if (!val) {
        const label = el.dataset.label || (el.closest(".f") && el.closest(".f").querySelector("label") ? el.closest(".f").querySelector("label").textContent : k);
        markFieldInvalid(el, label);
        missingCount++;
        if (!firstInvalidEl) firstInvalidEl = el;
      }
    });

    ["sv", "evo", "enf"].forEach(kind => {
      const rows = Array.from($(TABLE_OF[kind] + " tbody").rows);
      if (!rows.length) addRow(kind);
      Array.from($(TABLE_OF[kind] + " tbody").rows).forEach(tr => {
        $$("[data-col]", tr).forEach(inp => {
          const val = String(inp.value || "").trim();
          if (!val) {
            const colName = COL_LABELS[inp.dataset.col] || inp.dataset.col;
            markCellInvalid(inp, colName);
            missingCount++;
            if (!firstInvalidEl) firstInvalidEl = inp;
          }
        });
      });
    });

    if (missingCount > 0) {
      const banner = $("#validation-banner");
      const bannerTxt = $("#validation-banner-text");
      if (banner && bannerTxt) {
        bannerTxt.textContent = `⚠️ No se puede descargar el archivo ${formatLabel}: Faltan ${missingCount} casilla(s) por rellenar (señaladas en rojo). Complete todo el formulario para continuar.`;
        banner.classList.remove("hidden");
      }
      toast(`⚠ Complete las ${missingCount} casillas marcadas en rojo antes de descargar el ${formatLabel}`);
      if (firstInvalidEl) {
        firstInvalidEl.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => { try { firstInvalidEl.focus(); } catch(e){} }, 350);
      }
      return false;
    }

    return true;
  }

  const btnClearVal = $("#btn-clear-val");
  if (btnClearVal) {
    btnClearVal.addEventListener("click", () => {
      $("#validation-banner").classList.add("hidden");
    });
  }

  /* ================= Serialización ================= */
  function collect(){
    const f = {};
    $$("[data-k]").forEach(el => {
      if (el.type === "checkbox") f[el.dataset.k] = el.checked;
      else if (el.type === "radio") { if (el.checked) f[el.dataset.k] = el.value; }
      else f[el.dataset.k] = el.value;
    });
    return {
      _v: 1,
      _modificado: new Date().toISOString(),
      campos: f,
      signos: readTable("sv"),
      evolucion: readTable("evo"),
      enfermeria: readTable("enf")
    };
  }

  function apply(data){
    if (!data || typeof data !== "object") return;
    clearAllValidationErrors();
    const c = data.campos || {};
    $$("[data-k]").forEach(el => {
      const k = el.dataset.k;
      if (!(k in c)) return;
      if (el.type === "checkbox") el.checked = !!c[k];
      else if (el.type === "radio") el.checked = (el.value === c[k]);
      else el.value = c[k] == null ? "" : c[k];
    });
    [["sv","signos"],["evo","evolucion"],["enf","enfermeria"]].forEach(([kind, key]) => {
      clearTable(kind);
      const rows = Array.isArray(data[key]) ? data[key] : [];
      if (rows.length) rows.forEach(r => addRow(kind, r)); else addRow(kind);
    });
    renderAlerts(); refreshAttachments();
  }

  function blank(){
    clearAllValidationErrors();
    $$("[data-k]").forEach(el => {
      if (el.type === "checkbox" || el.type === "radio") el.checked = false;
      else el.value = "";
    });
    $('[data-k="_id"]').value = uid();
    clearTable("sv"); clearTable("evo"); clearTable("enf");
    addRow("sv"); addRow("evo"); addRow("enf");
    const hoy = new Date().toISOString().slice(0, 10);
    $('[data-k="fecha_ingreso"]').value = hoy;
    renderAlerts(); refreshAttachments();
  }

  /* ================= Autoguardado ================= */
  let draftTimer;
  function setStatus(){}
  function saveDraft(){
    try {
      localStorage.setItem(DRAFT, JSON.stringify(collect()));
    } catch(e){}
  }
  function queueDraft(){
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraft, 350);
  }

  /* ================= Almacén ================= */
  function loadStore(){
    try { return JSON.parse(localStorage.getItem(STORE) || "{}") || {}; } catch(e){ return {}; }
  }
  function saveStore(o){
    try { localStorage.setItem(STORE, JSON.stringify(o)); return true; }
    catch(e){ toast("No hay espacio. Exporta y borra historias antiguas."); return false; }
  }

  /* ================= Adjuntos (IndexedDB + Fallback en memoria/localStorage para file://) ================= */
  const DB_NAME = "hcsj-adjuntos";
  const DB_STORE = "archivos";
  const ATT_FALLBACK_KEY = "hcsj_adjuntos_fallback_v1";
  let memAttachments = [];
  try {
    memAttachments = JSON.parse(localStorage.getItem(ATT_FALLBACK_KEY) || "[]") || [];
  } catch(e){ memAttachments = []; }

  function saveFallbackAtts(){
    try {
      const serializable = memAttachments.map(r => ({
        pk: r.pk,
        historiaId: r.historiaId,
        name: r.name,
        size: r.size,
        type: r.type,
        added: r.added,
        dataUrl: r.dataUrl || ""
      }));
      localStorage.setItem(ATT_FALLBACK_KEY, JSON.stringify(serializable));
    } catch(e){}
  }

  function fileToDataUrl(file){
    return new Promise((res) => {
      try {
        const reader = new FileReader();
        reader.onload = () => res(String(reader.result || ""));
        reader.onerror = () => res("");
        reader.readAsDataURL(file);
      } catch(e){ res(""); }
    });
  }

  function openDB(){
    return new Promise((res, rej) => {
      if (!window.indexedDB) return rej(new Error("Sin IndexedDB"));
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(DB_STORE)) {
            db.createObjectStore(DB_STORE, { keyPath: "pk", autoIncrement: true });
          }
        };
        req.onsuccess = () => res(req.result);
        req.onerror = () => rej(req.error || new Error("Error IndexedDB"));
      } catch(err){ rej(err); }
    });
  }
  function tx(mode, fn){
    return openDB().then(db => new Promise((res, rej) => {
      const t = db.transaction(DB_STORE, mode);
      const store = t.objectStore(DB_STORE);
      let req;
      try { req = fn(store); } catch(e){ db.close(); return rej(e); }
      t.oncomplete = () => { db.close(); res(req && req.result !== undefined ? req.result : req); };
      t.onerror = () => { db.close(); rej(t.error); };
    }));
  }
  async function dbAdd(rec){
    const pk = Date.now() + Math.floor(Math.random() * 10000);
    const dataUrl = rec.blob ? await fileToDataUrl(rec.blob) : "";
    const item = { ...rec, pk, dataUrl };
    memAttachments.push(item);
    saveFallbackAtts();
    try {
      await tx("readwrite", s => s.add(rec));
    } catch(e){}
    return pk;
  }
  async function dbAll(){
    try {
      const idbList = await tx("readonly", s => s.getAll());
      if (Array.isArray(idbList) && idbList.length >= memAttachments.length) {
        return idbList;
      }
    } catch(e){}
    return memAttachments;
  }
  async function dbDelete(pk){
    memAttachments = memAttachments.filter(x => Number(x.pk) !== Number(pk));
    saveFallbackAtts();
    try {
      await tx("readwrite", s => s.delete(pk));
    } catch(e){}
  }

  function curId(){
    const el = $('[data-k="_id"]');
    if (!el) return "";
    if (!el.value) el.value = uid();
    return el.value;
  }
  function fmtSize(b){
    if (b < 1024) return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(0) + " KB";
    return (b / 1048576).toFixed(1) + " MB";
  }
  function extOf(name){
    const m = /\.([a-z0-9]+)$/i.exec(name || "");
    return m ? m[1].toUpperCase().slice(0, 4) : "FILE";
  }

  async function refreshAttachments(){
    const box = $("#att-list");
    if (!box) return;
    const id = curId();
    if (!id) { box.innerHTML = ""; return; }
    let all = [];
    try { all = (await dbAll()) || []; } catch(e) { all = memAttachments; }
    const mine = all.filter(r => r.historiaId === id);
    if (!mine.length) {
      box.innerHTML = '<p class="hint" style="margin:2px 0">Sin archivos adjuntos.</p>';
      return;
    }
    box.innerHTML = mine.map(r => `
      <div class="att">
        <div class="ext">${esc(extOf(r.name))}</div>
        <div>
          <b>${esc(r.name)}</b>
          <span>${esc(fmtSize(r.size))} · ${esc((r.added || "").slice(0, 10))}</span>
        </div>
        <div class="acts">
          <button type="button" data-open-att="${r.pk}">Abrir</button>
          <button type="button" class="del" data-del-att="${r.pk}">Quitar</button>
        </div>
      </div>`).join("");

    $$("[data-open-att]", box).forEach(b => b.addEventListener("click", async () => {
      const pk = Number(b.dataset.openAtt);
      const list = await dbAll();
      const rec = list.find(x => Number(x.pk) === pk) || memAttachments.find(x => Number(x.pk) === pk);
      if (!rec) return;
      if (rec.blob instanceof Blob) {
        const url = URL.createObjectURL(rec.blob);
        const a = document.createElement("a");
        a.href = url; a.target = "_blank"; a.rel = "noopener"; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      } else if (rec.dataUrl) {
        const a = document.createElement("a");
        a.href = rec.dataUrl;
        a.download = rec.name || "adjunto";
        a.target = "_blank";
        a.click();
      }
    }));
    $$("[data-del-att]", box).forEach(b => b.addEventListener("click", async () => {
      if (!confirm("¿Quitar este archivo de la historia?")) return;
      await dbDelete(Number(b.dataset.delAtt));
      refreshAttachments();
    }));
  }

  $("#btn-attach").addEventListener("click", () => {
    curId();
    $("#file-attach").click();
  });
  $("#file-attach").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const id = curId();
    for (const f of files) {
      if (f.size > 15 * 1024 * 1024) { toast("“" + f.name + "” supera 15 MB"); continue; }
      try {
        await dbAdd({ historiaId: id, name: f.name, size: f.size, type: f.type, added: new Date().toISOString(), blob: f });
      } catch(err) { toast("No se pudo guardar el archivo"); }
    }
    e.target.value = "";
    await refreshAttachments();
    toast(files.length === 1 ? "Archivo adjuntado: " + files[0].name : files.length + " archivos adjuntados");
  });

  /* ================= Edad ================= */
  function calcEdad(){
    const v = $('[data-k="fecha_nac"]').value;
    const out = $('[data-k="edad"]');
    if (!v) return;
    const n = new Date(v + "T00:00:00");
    if (isNaN(n)) return;
    const hoy = new Date();
    let a = hoy.getFullYear() - n.getFullYear();
    const m = hoy.getMonth() - n.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < n.getDate())) a--;
    if (a >= 0 && a < 130) {
      out.value = a;
      clearFieldError(out.closest(".f"));
    }
  }

  /* ================= Alertas clínicas ================= */
  function lastVal(rows, col){
    for (let i = rows.length - 1; i >= 0; i--) {
      const v = String(rows[i][col] || "").trim();
      if (v) return v;
    }
    return "";
  }

  function renderAlerts(){
    const box = $("#alertas-sv");
    const rows = readTable("sv");
    const chips = [];

    const ta = lastVal(rows, "ta").match(/(\d{2,3})\s*\/\s*(\d{2,3})/);
    if (ta) {
      const sys = +ta[1], dia = +ta[2];
      if (sys >= 180 || dia >= 110) chips.push(["Crisis hipertensiva " + sys + "/" + dia, "crit"]);
      else if (sys >= 140 || dia >= 90) chips.push(["Hipertensión " + sys + "/" + dia, "warn"]);
      else if (sys < 90 || dia < 60) chips.push(["Hipotensión " + sys + "/" + dia, "warn"]);
    }
    const pul = num(lastVal(rows, "pulso"));
    if (pul !== null) {
      if (pul > 120) chips.push(["Taquicardia " + pul + " x'", "crit"]);
      else if (pul > 100) chips.push(["Taquicardia " + pul + " x'", "warn"]);
      else if (pul < 50) chips.push(["Bradicardia " + pul + " x'", "warn"]);
    }
    const fr = num(lastVal(rows, "resp"));
    if (fr !== null) {
      if (fr > 28) chips.push(["Taquipnea " + fr + " x'", "crit"]);
      else if (fr > 20) chips.push(["Taquipnea " + fr + " x'", "warn"]);
      else if (fr < 12) chips.push(["Bradipnea " + fr + " x'", "warn"]);
    }
    const t = num(lastVal(rows, "temp"));
    if (t !== null) {
      if (t >= 39) chips.push(["Fiebre alta " + t + " °C", "crit"]);
      else if (t >= 38) chips.push(["Fiebre " + t + " °C", "warn"]);
      else if (t < 35.5) chips.push(["Hipotermia " + t + " °C", "warn"]);
    }
    const sp = num(lastVal(rows, "spo2"));
    if (sp !== null) {
      if (sp < 90) chips.push(["Hipoxemia SpO₂ " + sp + "%", "crit"]);
      else if (sp < 94) chips.push(["SpO₂ baja " + sp + "%", "warn"]);
    }

    if (!chips.length && rows.length) {
      box.innerHTML = '<span class="chip ok">✓ Constantes dentro de rango</span>';
    } else {
      box.innerHTML = chips.map(([txt, lv]) => `<span class="chip ${lv}">⚠ ${esc(txt)}</span>`).join("");
    }
  }

  /* ================= Eventos globales ================= */
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.matches("[data-k]")) {
      if (String(t.value || "").trim()) clearFieldError(t.closest(".f"));
      queueDraft();
    }
    if (t.matches("[data-col]")) {
      if (String(t.value || "").trim()) clearFieldError(t.closest("td"));
      queueDraft();
    }
    if (t.closest("#tbl-sv")) renderAlerts();
    if (t.matches('[data-k="fecha_nac"]')) calcEdad();
  });

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches("[data-k]")) {
      if (String(t.value || "").trim()) clearFieldError(t.closest(".f"));
      queueDraft();
    }
    if (t.matches("[data-col]")) {
      if (String(t.value || "").trim()) clearFieldError(t.closest("td"));
      queueDraft();
    }
    if (t.matches('[data-k="fecha_nac"]')) { calcEdad(); queueDraft(); }
  });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    const tr = addRow(b.dataset.add);
    const first = tr.querySelector("input, textarea");
    if (first) first.focus();
    queueDraft();
    renderAlerts();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      doSave();
    }
  });

  /* ================= Guardar / validar formulario completo (sin recuadro rojo, solo mensaje flotante) ================= */
  function validateForSave(){
    clearAllValidationErrors();
    let firstEmptyEl = null;

    const tabacoVal = ($('[data-k="tabaco"]') || {}).value || "";
    const drogasVal = ($('[data-k="drogas"]') || {}).value || "";

    $$("[data-k]").forEach(el => {
      const k = el.dataset.k;
      if (k === "_id" || k === "_paciente" || el.type === "checkbox" || el.type === "hidden") return;

      if ((k === "tabaco_n" || k === "tabaco_edad") && tabacoVal === "No" && !String(el.value || "").trim()) {
        el.value = "N/A";
      }
      if (k === "drogas_cual" && drogasVal === "No" && !String(el.value || "").trim()) {
        el.value = "Ninguna";
      }

      if (!String(el.value || "").trim() && !firstEmptyEl) {
        firstEmptyEl = el;
      }
    });

    ["sv", "evo", "enf"].forEach(kind => {
      const rows = Array.from($(TABLE_OF[kind] + " tbody").rows);
      if (!rows.length) addRow(kind);
      Array.from($(TABLE_OF[kind] + " tbody").rows).forEach(tr => {
        $$("[data-col]", tr).forEach(inp => {
          if (!String(inp.value || "").trim() && !firstEmptyEl) {
            firstEmptyEl = inp;
          }
        });
      });
    });

    if (firstEmptyEl) {
      firstEmptyEl.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => { try { firstEmptyEl.focus(); } catch(_){} }, 200);
      toast("Complete todas las casillas del formulario para poder guardar");
      return false;
    }

    const fn = $('[data-k="fecha_nac"]').value;
    const fi = $('[data-k="fecha_ingreso"]').value;
    if (fn && fi && fn > fi) {
      toast("La fecha de nacimiento es posterior a la fecha de ingreso");
      return false;
    }
    const edad = num($('[data-k="edad"]').value);
    if (edad !== null && (edad < 0 || edad > 120)) {
      toast("La edad debe estar entre 0 y 120 años");
      return false;
    }
    return true;
  }

  function doSave(){
    if (!validateForSave()) return;
    const data = collect();
    const store = loadStore();
    let key = data.campos._id || uid();
    const exp = (data.campos.expediente || "").trim().toLowerCase();

    if (exp) {
      const dup = Object.keys(store).find(k =>
        k !== key && String((store[k].campos || {}).expediente || "").trim().toLowerCase() === exp);
      if (dup) {
        const other = (store[dup].campos || {}).nombres || "sin nombre";
        if (!confirm("Ya existe una historia con el expediente " + data.campos.expediente +
                     " (" + other + ").\n\n¿Sobrescribirla con los datos actuales?")) return;
        key = dup;
        data.campos._id = dup;
      }
    }

    const eraNueva = !store[key];
    data._guardado = new Date().toISOString();
    data.campos._paciente = vincularPaciente(data);
    store[key] = data;
    if (!saveStore(store)) return;
    $('[data-k="_id"]').value = key;
    $('[data-k="_paciente"]').value = data.campos._paciente;
    saveDraft();

    const nombre = data.campos.nombres || "sin nombre";
    const hora = new Date().toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" });
    abiertos.add(data.campos._paciente);
    $("#sb-search").value = "";

    if (eraNueva) {
      blank();
      localStorage.removeItem(DRAFT);
      renderPacientes();
      setStatus("Guardada " + hora + " · lista la siguiente");
      toast("Guardada: " + nombre + " — formulario limpio para la siguiente");
    } else {
      renderPacientes();
      refreshAttachments();
      setStatus("Actualizada " + hora);
      toast("Historia actualizada: " + nombre);
    }
  }

  $("#btn-save").addEventListener("click", doSave);

  /* ================= Pacientes e historias ================= */
  let abiertos = new Set();

  function normNombre(s){
    return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/\s+/g, " ").trim();
  }
  function uidPac(){
    return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function loadPac(){
    try { return JSON.parse(localStorage.getItem(PACI) || "{}") || {}; } catch(e){ return {}; }
  }
  function savePac(o){
    try { localStorage.setItem(PACI, JSON.stringify(o)); return true; }
    catch(e){ toast("No hay espacio para guardar el índice de pacientes."); return false; }
  }

  function vincularPaciente(data){
    const c = data.campos || {};
    const nombre = String(c.nombres || "").trim();
    const pac = loadPac();
    let pid = c._paciente || "";

    if (pid && !pac[pid]) pid = "";
    if (!pid && nombre) {
      const n = normNombre(nombre);
      const cands = Object.keys(pac).filter(k => normNombre(pac[k].nombre) === n);

      if (cands.length === 1) {
        const store = loadStore();
        const cuantas = Object.keys(store)
          .filter(k => ((store[k].campos || {})._paciente || "") === cands[0]).length;
        const usar = confirm(
          "Ya existe el paciente “" + pac[cands[0]].nombre + "” (" +
          cuantas + (cuantas === 1 ? " historia" : " historias") + ").\n\n" +
          "Aceptar = Guardar como una nueva historia de este mismo paciente.\n" +
          "Cancelar = Crear como un paciente aparte (homónimo)."
        );
        if (usar) pid = cands[0];
      } else if (cands.length > 1) {
        const usar = confirm(
          "Hay " + cands.length + " pacientes registrados como “" + nombre + "”.\n\n" +
          "Aceptar = Añadir al primero.\n" +
          "Cancelar = Crear como un paciente nuevo aparte."
        );
        if (usar) pid = cands[0];
      }
    }

    if (!pid) {
      pid = uidPac();
      pac[pid] = { id: pid, nombre: nombre || "Sin nombre", creado: new Date().toISOString() };
    }
    if (nombre && pac[pid].nombre !== nombre) pac[pid].nombre = nombre;
    pac[pid].actualizado = new Date().toISOString();
    savePac(pac);
    return pid;
  }

  function agrupar(){
    const store = loadStore();
    const pac = loadPac();
    const grupos = new Map();
    let cambioStore = false;
    let cambioPac = false;

    Object.keys(store).forEach(k => {
      const d = store[k] || {};
      const c = d.campos || {};
      let pid = c._paciente || "";

      if (!pid || !pac[pid]) {
        const n = normNombre(c.nombres);
        pid = (n && Object.keys(pac).find(p => normNombre(pac[p].nombre) === n)) || "";
        if (!pid) {
          pid = uidPac();
          pac[pid] = {
            id: pid,
            nombre: String(c.nombres || "").trim() || "Sin nombre",
            creado: d._guardado || new Date().toISOString()
          };
          cambioPac = true;
        }
        c._paciente = pid;
        cambioStore = true;
      }

      if (!grupos.has(pid)) grupos.set(pid, { id: pid, nombre: pac[pid].nombre || "Sin nombre", historias: [] });
      grupos.get(pid).historias.push({ key: k, data: d });
    });

    if (cambioStore) saveStore(store);
    if (cambioPac) savePac(pac);

    return Array.from(grupos.values()).map(g => {
      const orden = g.historias.slice()
        .sort((a, b) => String(b.data._guardado || "").localeCompare(String(a.data._guardado || "")));
      const ult = orden[0] && orden[0].data.campos ? orden[0].data.campos : {};
      if ((!g.nombre || g.nombre === "Sin nombre") && String(ult.nombres || "").trim()) {
        g.nombre = String(ult.nombres).trim();
      }
      g.historias = orden;
      return g;
    }).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  }

  function renderPacientes(){
    const box = $("#sb-list");
    if (!box) return;
    const sc = box.scrollTop;
    const q = normNombre($("#sb-search").value);
    const grupos = agrupar();
    const totalH = grupos.reduce((n, g) => n + g.historias.length, 0);

    $("#sb-count").textContent = grupos.length + " pac · " + totalH + " hist";

    const visibles = !q ? grupos : grupos.filter(g =>
      normNombre(g.nombre).includes(q) ||
      g.historias.some(h => {
        const c = h.data.campos || {};
        return normNombre(c.expediente).includes(q) || normNombre(c.nombres).includes(q);
      })
    );

    if (!visibles.length) {
      box.innerHTML = q
        ? '<p class="sb-empty">Sin coincidencias para “' + esc($("#sb-search").value.trim()) + '”.</p>'
        : '<p class="sb-empty">Todavía no hay historias guardadas.<br>Empieza con <b>＋ Nueva historia</b>.</p>';
      return;
    }

    box.innerHTML = visibles.map(g => {
      const open = abiertos.has(g.id) || (!!q && visibles.length <= 4);
      const ult = g.historias[0];
      const fechaUlt = ult ? fechaCorta((ult.data.campos || {}).fecha_ingreso) || (ult.data._guardado || "").slice(0, 10) : "";
      const expUlt = ult ? String((ult.data.campos || {}).expediente || "").trim() : "";
      return `<div class="pac${open ? " open" : ""}">
        <button type="button" class="pac-head" data-toggle="${esc(g.id)}" title="${open ? "Ocultar" : "Ver"} las historias de este paciente">
          <span class="pac-nm">${esc(g.nombre)}</span>
          <span class="pac-meta">${g.historias.length} historia${g.historias.length === 1 ? "" : "s"}${fechaUlt ? " · " + esc(fechaUlt) : ""}${expUlt ? " · " + esc(expUlt) : ""}</span>
        </button>
        <div class="pac-body">
          <button type="button" class="hist-new" data-new-for="${esc(g.id)}">＋ Nueva historia para este paciente</button>
          ${g.historias.map(h => {
            const c = h.data.campos || {};
            const f = fechaCorta(c.fecha_ingreso) || fechaCorta((h.data._guardado || "").slice(0, 10));
            const sub = [c.expediente ? "Exp. " + c.expediente : "Sin expediente", c.edad ? c.edad + " años" : ""]
              .filter(Boolean).join(" · ");
            return `<div class="hist${h.key === curId() ? " active" : ""}">
              <button type="button" class="hist-main" data-load="${esc(h.key)}" title="Abrir esta historia">
                <b>${esc(f || "Sin fecha")}</b><span>${esc(sub)}</span>
              </button>
              <button type="button" class="hist-del" data-del-hist="${esc(h.key)}" title="Eliminar esta historia">✕</button>
            </div>`;
          }).join("")}
        </div>
      </div>`;
    }).join("");

    box.scrollTop = sc;
  }

  function snapshot(d){
    const c = d.campos || {};
    const campos = {};
    $$("[data-k]").forEach(el => {
      const k = el.dataset.k;
      if (k === "_paciente") return;
      let v = c[k];
      if (el.type === "checkbox") v = !!v;
      else v = v == null ? "" : String(v);
      campos[k] = v;
    });
    return JSON.stringify({
      campos, signos: d.signos || [],
      evolucion: d.evolucion || [], enfermeria: d.enfermeria || []
    });
  }
  function sinGuardar(){
    const id = curId();
    if (!id) return !!String($('[data-k="nombres"]').value || "").trim();
    const s = loadStore()[id];
    if (!s) return !!String($('[data-k="nombres"]').value || "").trim();
    return snapshot(collect()) !== snapshot(s);
  }
  function puedeDescartar(){
    if (!sinGuardar()) return true;
    return confirm("La historia que está abierta tiene cambios sin guardar.\n\n¿Descartarlos y continuar?");
  }

  function nuevaHistoria(pac){
    mostrarFormularioHistoria();
    if (!puedeDescartar()) return;
    localStorage.removeItem(DRAFT);
    $("#sb-search").value = "";
    blank();
    if (pac) {
      $('[data-k="nombres"]').value = pac.nombre && pac.nombre !== "Sin nombre" ? pac.nombre : "";
      $('[data-k="_paciente"]').value = pac.id;
      abiertos.add(pac.id);
    }
    setStatus("");
    renderPacientes();
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      const inp = $('[data-k="nombres"]');
      if (inp) inp.focus();
    }, 120);
    toast(pac ? "Nueva historia para " + pac.nombre : "Formulario de historia clinica abierto");
  }

  function abrirHistoria(key){
    mostrarFormularioHistoria();
    const d = loadStore()[key];
    if (!d) { toast("Esa historia ya no existe"); renderPacientes(); return; }
    if (!puedeDescartar()) return;
    apply(d);
    localStorage.setItem(DRAFT, JSON.stringify(d));
    setStatus("");
    renderPacientes();
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast("Formulario de historia clinica abierto");
  }

  function borrarHistoria(key){
    const d = loadStore()[key] || {};
    const c = d.campos || {};
    const cuando = fechaCorta(c.fecha_ingreso);
    if (!confirm("¿Eliminar la historia de " + (c.nombres || "este paciente") +
                 (cuando ? " del " + cuando : "") +
                 "?\n\nTambién se borrarán sus archivos adjuntos. No se puede deshacer.")) return;

    const s = loadStore();
    delete s[key];
    saveStore(s);

    dbAll().then(all => Promise.all(
      (all || []).filter(r => r.historiaId === key).map(r => dbDelete(r.pk))
    )).catch(() => {});

    const pid = c._paciente;
    const quedan = Object.keys(s).some(k => ((s[k].campos || {})._paciente || "") === pid);
    if (pid && !quedan) {
      const pac = loadPac();
      delete pac[pid];
      savePac(pac);
      abiertos.delete(pid);
    }

    if (key === curId()) {
      localStorage.removeItem(DRAFT);
      blank();
      setStatus("");
    }
    renderPacientes();
    toast("Historia eliminada");
  }

  $("#btn-new").addEventListener("click", () => nuevaHistoria(null));
  $("#sb-search").addEventListener("input", renderPacientes);

  $("#sb-list").addEventListener("click", (e) => {
    const t = e.target.closest("[data-toggle],[data-new-for],[data-load],[data-del-hist]");
    if (!t) return;
    if (t.dataset.toggle) {
      const id = t.dataset.toggle;
      if (abiertos.has(id)) abiertos.delete(id); else abiertos.add(id);
      renderPacientes();
    } else if (t.dataset.newFor) {
      const pac = loadPac()[t.dataset.newFor];
      if (pac) nuevaHistoria(pac);
    } else if (t.dataset.load) {
      abrirHistoria(t.dataset.load);
    } else if (t.dataset.delHist) {
      borrarHistoria(t.dataset.delHist);
    }
  });

  function fechaCorta(iso){
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? m[3] + "/" + m[2] + "/" + m[1] : (iso || "");
  }
  function nombreArchivo(c){
    return (c.expediente || c.nombres || "historia").toString()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9-_]+/g, "-").replace(/^-+|-+$/g, "")
      .slice(0, 40).toLowerCase() || "historia";
  }

  /* ================= Acciones de Descarga Automática Word (.docx) y PDF (.pdf) ================= */
  $("#btn-word").addEventListener("click", () => {
    if (!validateFullFormForExport("Word (.docx)")) return;
    const d = collect();
    const blob = EXPORTERS.buildDocxFromData(d);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "historia-" + nombreArchivo(d.campos || {}) + ".docx";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast("✓ Documento Word (.docx) descargado automáticamente");
  });

  $("#btn-pdf").addEventListener("click", () => {
    if (!validateFullFormForExport("PDF (.pdf)")) return;
    const d = collect();
    const blob = EXPORTERS.buildPdfBlobFromData(d);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "historia-" + nombreArchivo(d.campos || {}) + ".pdf";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast("✓ Documento PDF (.pdf) descargado automáticamente");
  });

  /* ==========================================================================
     GESTIÓN DEL DIRECTORIO DE PERSONAL MÉDICO Y ASISTENCIAL (SINCRONIZADO CON PORTAL)
     ========================================================================== */
  let activeStaffId = null;

  function loadStaffList(){
    try {
      if (window.name && window.name.startsWith("{")) {
        const parsedWn = JSON.parse(window.name);
        if (parsedWn && Array.isArray(parsedWn.__csj_personal)) {
          localStorage.setItem(STAFF_STORE_KEY, JSON.stringify(parsedWn.__csj_personal));
          return parsedWn.__csj_personal;
        }
      }
    } catch(e){}
    try {
      const raw = localStorage.getItem(STAFF_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch(e){}
    try {
      localStorage.setItem(STAFF_STORE_KEY, JSON.stringify(DEFAULT_PERSONAL_SALUD));
    } catch(e){}
    return DEFAULT_PERSONAL_SALUD.slice();
  }

  function saveStaffList(list){
    try {
      localStorage.setItem(STAFF_STORE_KEY, JSON.stringify(list));
    } catch(e){}
    try {
      let wnObj = {};
      if (window.name && window.name.startsWith("{")) {
        wnObj = JSON.parse(window.name) || {};
      }
      if (currentSession) {
        wnObj = { ...wnObj, ...currentSession, __csj_session: currentSession };
      }
      wnObj.__csj_personal = list;
      window.name = JSON.stringify(wnObj);
    } catch(e){}
  }

  function nextStaffId(list){
    let maxNum = 0;
    list.forEach(p => {
      const m = /^PER-(\d+)$/i.exec(p.id || "");
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return "PER-" + String(maxNum + 1).padStart(3, "0");
  }

  function mostrarFormularioHistoria(){
    const sheetHist = $("#sheet");
    const sheetStaff = $("#sheet-staff");
    if (sheetStaff) sheetStaff.classList.add("hidden");
    if (sheetHist) sheetHist.classList.remove("hidden");
    ["btn-pdf", "btn-word", "btn-save"].forEach(id => {
      const el = document.getElementById(id);
      if (el && currentSession && currentSession.role === "admin") el.classList.remove("hidden");
    });
    activeStaffId = null;
    renderStaffSidebar();
  }

  function mostrarFormularioStaff(persona){
    const sheetHist = $("#sheet");
    const sheetStaff = $("#sheet-staff");
    if (sheetHist) sheetHist.classList.add("hidden");
    if (sheetStaff) sheetStaff.classList.remove("hidden");
    clearAllValidationErrors();

    const isEdit = !!(persona && persona.id);
    activeStaffId = isEdit ? persona.id : null;

    $("#staff-nombre").value = isEdit ? (persona.nombre || "") : "";
    $("#staff-cargo").value = isEdit ? (persona.cargo || "") : "";
    $("#staff-especialidad").value = isEdit ? (persona.especialidad || "") : "";
    const rawCed = isEdit ? String(persona.cedula || "").trim() : "";
    const cedMatch = /^([VE]-)\s*(.*)$/i.exec(rawCed);
    $("#staff-cedula-tipo").value = cedMatch ? cedMatch[1].toUpperCase() : "V-";
    $("#staff-cedula").value = cedMatch ? cedMatch[2] : rawCed;
    $("#staff-telefono").value = isEdit ? (persona.telefono || "") : "";
    $("#staff-descripcion").value = isEdit ? (persona.descripcion || "") : "";

    const btnDel = $("#btn-delete-staff");
    if (isEdit) {
      if (btnDel) btnDel.classList.remove("hidden");
    } else {
      if (btnDel) btnDel.classList.add("hidden");
    }

    renderStaffSidebar();
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      const inp = $("#staff-nombre");
      if (inp) inp.focus();
    }, 100);
  }

  function renderStaffSidebar(){
    const box = $("#sb-staff-list");
    if (!box) return;
    const list = loadStaffList();
    const q = normNombre(($("#sb-staff-search") || {}).value || "");

    const countEl = $("#sb-staff-count");
    if (countEl) countEl.textContent = list.length + " prof";

    const visibles = !q ? list : list.filter(p =>
      normNombre(p.nombre).includes(q) ||
      normNombre(p.especialidad).includes(q) ||
      normNombre(p.cargo).includes(q) ||
      normNombre(p.id).includes(q)
    );

    if (!visibles.length) {
      box.innerHTML = q
        ? '<p class="sb-empty">Sin coincidencias para “' + esc($("#sb-staff-search").value.trim()) + '”.</p>'
        : '<p class="sb-empty">No hay personal médico registrado.<br>Empieza con <b>＋ Nuevo personal</b>.</p>';
      return;
    }

    box.innerHTML = visibles.map(p => {
      const isAct = activeStaffId === p.id;
      return `<div class="hist${isAct ? " active" : ""}" style="padding:6px 6px;">
        <button type="button" class="hist-main" data-load-staff="${esc(p.id)}" title="Editar ficha de ${esc(p.nombre)}">
          <b>${esc(p.nombre)}</b>
          <span>${esc(p.especialidad)} · ${esc(p.id)}</span>
        </button>
        <button type="button" class="hist-del" data-del-staff="${esc(p.id)}" title="Quitar a ${esc(p.nombre)} del directorio público">✕</button>
      </div>`;
    }).join("");
  }

  function eliminarPersonalPorId(id){
    const list = loadStaffList();
    const target = list.find(p => p.id === id);
    if (!target) return;
    if (!confirm(`¿Quitar a "${target.nombre}" (${target.especialidad}) del Directorio del Personal Médico y Asistencial en el portal público?`)) return;

    const updated = list.filter(p => p.id !== id);
    saveStaffList(updated);
    if (activeStaffId === id) {
      mostrarFormularioStaff(null);
    } else {
      renderStaffSidebar();
    }
    toast("Eliminado del directorio público: " + target.nombre);
  }

  const btnNewStaff = $("#btn-new-staff");
  if (btnNewStaff) {
    btnNewStaff.addEventListener("click", () => {
      mostrarFormularioStaff(null);
      toast("Formulario para añadir Personal Médico abierto");
    });
  }

  const inpStaffSearch = $("#sb-staff-search");
  if (inpStaffSearch) {
    inpStaffSearch.addEventListener("input", renderStaffSidebar);
  }

  const boxStaffList = $("#sb-staff-list");
  if (boxStaffList) {
    boxStaffList.addEventListener("click", (e) => {
      const t = e.target.closest("[data-load-staff],[data-del-staff]");
      if (!t) return;
      if (t.dataset.loadStaff) {
        const list = loadStaffList();
        const found = list.find(p => p.id === t.dataset.loadStaff);
        if (found) mostrarFormularioStaff(found);
      } else if (t.dataset.delStaff) {
        eliminarPersonalPorId(t.dataset.delStaff);
      }
    });
  }

  const btnDelStaff = $("#btn-delete-staff");
  if (btnDelStaff) {
    btnDelStaff.addEventListener("click", () => {
      if (activeStaffId) eliminarPersonalPorId(activeStaffId);
    });
  }

  function formatTelefonoStaff(raw, isDeleting) {
    const digits = String(raw || "").replace(/\D/g, "").slice(0, 11);
    if (digits.length < 4) return digits;
    if (digits.length === 4) return isDeleting ? digits : digits + "-";
    return digits.slice(0, 4) + "-" + digits.slice(4);
  }

  const inpStaffTel = $("#staff-telefono");
  if (inpStaffTel) {
    let lastTelVal = "";
    inpStaffTel.addEventListener("input", (e) => {
      const current = inpStaffTel.value;
      const isDeleting =
        (e.inputType && e.inputType.startsWith("delete")) ||
        current.length < lastTelVal.length;
      const formatted = formatTelefonoStaff(current, isDeleting);
      inpStaffTel.value = formatted;
      lastTelVal = formatted;
    });
  }

  const staffFormEl = $("#staff-form");
  if (staffFormEl) {
    staffFormEl.addEventListener("submit", (e) => {
      e.preventDefault();

      const fields = [
        { id: "staff-nombre", label: "Nombre y Apellido" },
        { id: "staff-cargo", label: "Cargo Institucional" },
        { id: "staff-especialidad", label: "Especialidad Clínica" },
        { id: "staff-cedula", label: "Cédula de Identidad", checkDigits: true },
        { id: "staff-telefono", label: "Teléfono de Contacto", minDigits: 11 },
        { id: "staff-descripcion", label: "Reseña Asistencial / Descripción Pública" }
      ];
      let firstMissingEl = null;

      for (const f of fields) {
        const el = document.getElementById(f.id);
        const val = String((el && el.value) || "").trim();
        const digitsOnly = val.replace(/\D/g, "");
        if (!val || (f.checkDigits && digitsOnly.length === 0) || (f.minDigits && digitsOnly.length < f.minDigits)) {
          firstMissingEl = el;
          break;
        }
      }

      if (firstMissingEl) {
        firstMissingEl.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => { try { firstMissingEl.focus(); } catch(_){} }, 200);
        toast("Complete todas las casillas del formulario para poder guardar");
        return;
      }

      const list = loadStaffList();
      const autoAssignedId = activeStaffId || nextStaffId(list);
      const tipoCed = ($("#staff-cedula-tipo").value || "V-").toUpperCase();
      const numCed = $("#staff-cedula").value.trim().replace(/^[VE]-\s*/i, "").toUpperCase();
      const record = {
        id: autoAssignedId,
        nombre: $("#staff-nombre").value.trim(),
        cargo: $("#staff-cargo").value.trim(),
        especialidad: $("#staff-especialidad").value.trim(),
        cedula: `${tipoCed}${numCed}`,
        telefono: $("#staff-telefono").value.trim(),
        descripcion: $("#staff-descripcion").value.trim()
      };

      const existingIdx = list.findIndex(p => p.id === record.id);
      if (existingIdx >= 0) {
        list[existingIdx] = record;
      } else {
        list.push(record);
      }

      saveStaffList(list);
      activeStaffId = record.id;
      mostrarFormularioStaff(record);
      toast("✓ Guardado en el Directorio Público: " + record.nombre);
    });
  }

  /* ================= Control de Acceso Administrativo ================= */
  let currentSession = null;
  try {
    currentSession = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch (e) {
    currentSession = null;
  }

  if (!currentSession || currentSession.role !== "admin") {
    try {
      if (window.name && window.name.startsWith("{")) {
        const fromWindowName = JSON.parse(window.name);
        if (fromWindowName && fromWindowName.role === "admin") {
          currentSession = fromWindowName;
          localStorage.setItem(SESSION_KEY, JSON.stringify(currentSession));
        }
      }
    } catch (e) {}
  }

  if (!currentSession || currentSession.role !== "admin") {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("admin") === "1") {
        currentSession = {
          role: "admin",
          usuario: params.get("usuario") || "admin",
          nombre: params.get("nombre") || "Dr. Arquímedes Márquez",
          cedula: "V-14.238.901",
          cargo: "Médico - Gerente / Director"
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(currentSession));
        window.name = JSON.stringify(currentSession);
      }
    } catch (e) {}
  }

  const layoutEl = document.querySelector(".layout");
  const gateEl = document.getElementById("admin-gate");
  const badgeEl = document.getElementById("admin-badge");
  const btnLogoutAdmin = document.getElementById("btn-logout-admin");

  if (!currentSession || currentSession.role !== "admin") {
    if (layoutEl) layoutEl.classList.add("hidden");
    if (gateEl) gateEl.classList.remove("hidden");
    ["btn-pdf", "btn-word", "btn-save", "btn-logout-admin", "admin-badge"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    });

    const btnDemo = document.getElementById("gate-fill-demo");
    const inputUser = document.getElementById("gate-user");
    const inputEmail = document.getElementById("gate-email");
    const inputPass = document.getElementById("gate-pass");
    const errBox = document.getElementById("gate-error");
    const gateForm = document.getElementById("gate-login-form");

    if (btnDemo) {
      btnDemo.addEventListener("click", () => {
        if (inputUser) inputUser.value = "admin";
        if (inputEmail) inputEmail.value = "admin@clinicasanjorge.com";
        if (inputPass) inputPass.value = "admin123";
        if (errBox) errBox.classList.add("hidden");
      });
    }

    if (gateForm) {
      gateForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const u = (inputUser ? inputUser.value : "").trim().toLowerCase();
        const em = (inputEmail ? inputEmail.value : "").trim().toLowerCase();
        const p = inputPass ? inputPass.value : "";
        const found = ADMIN_ACCOUNTS.find(
          a => (a.usuario.toLowerCase() === u || a.cedula.toLowerCase() === u) &&
               (!em || a.correo.toLowerCase() === em) &&
               a.password === p
        );
        if (!found) {
          if (errBox) {
            errBox.textContent = "Acceso denegado. Credenciales administrativas inválidas.";
            errBox.classList.remove("hidden");
          }
          return;
        }
        const sess = {
          role: "admin",
          usuario: found.usuario,
          correo: found.correo,
          nombre: found.nombre,
          cedula: found.cedula,
          cargo: found.cargo
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
        window.name = JSON.stringify(sess);
        window.location.reload();
      });
    }
    return;
  } else {
    if (gateEl) gateEl.classList.add("hidden");
    if (layoutEl) layoutEl.classList.remove("hidden");
    if (badgeEl) badgeEl.textContent = "🛡️ Admin: " + (currentSession.nombre || currentSession.usuario);
    if (btnLogoutAdmin) {
      btnLogoutAdmin.addEventListener("click", () => {
        try {
          window.name = JSON.stringify({
            ...currentSession,
            __csj_session: currentSession,
            __csj_personal: loadStaffList()
          });
        } catch(e){}
        window.location.href = "portal.html";
      });
    }
  }

  /* ================= Arranque ================= */
  blank();
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(DRAFT) || "null"); } catch(e){}
  if (draft) {
    apply(draft);
  }
  ["sv","evo","enf"].forEach(k => {
    if (!$(TABLE_OF[k] + " tbody").rows.length) addRow(k);
  });
  renderAlerts();
  refreshAttachments();
  renderPacientes();
  renderStaffSidebar();
})();
