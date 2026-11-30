/**
 * Motores Nativos de Exportación Word (.docx OpenXML ZIP) y PDF (.pdf 1.4)
 * Clínica San Jorge C.A. — Sistema Clínico de Expedientes
 */
(function(global){
  "use strict";

  function fechaCorta(iso){
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? m[3] + "/" + m[2] + "/" + m[1] : (iso || "");
  }

  /* ==========================================================================
     GENERADOR NATIVO DE ARCHIVOS WORD (.docx - OpenXML ZIP)
     ========================================================================== */
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes){
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function createZipBlob(files, mimeType){
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    files.forEach(f => {
      const nameBytes = enc.encode(f.name);
      const dataBytes = enc.encode(f.content);
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x21, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x21, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + size;
    });

    const centralSize = centralParts.reduce((a, b) => a + b.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: mimeType });
  }

  function xmlEsc(s){
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function wHeading(txt){
    return `<w:p><w:pPr><w:spacing w:before="220" w:after="80"/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="1D4ED8"/></w:pBdr></w:pPr><w:r><w:rPr><w:b/><w:color w:val="1E3A8A"/><w:sz w:val="22"/></w:rPr><w:t>${xmlEsc(txt)}</w:t></w:r></w:p>`;
  }

  function wFieldLine(label, value){
    return `<w:p><w:pPr><w:spacing w:before="40" w:after="40"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="334155"/><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">${xmlEsc(label)}: </w:t></w:r><w:r><w:rPr><w:color w:val="0F172A"/><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">${xmlEsc(value || "—")}</w:t></w:r></w:p>`;
  }

  function buildDocxFromData(d){
    const c = d.campos || {};
    const famFlags = [
      ["f_pulmonar", "Pulmonares"],
      ["f_cancer", "Cáncer"],
      ["f_dm", "Diabetes"],
      ["f_cardio", "Cardiopatía"],
      ["f_hta", "Hipertensión"],
      ["f_malf", "Malformaciones congénitas"],
      ["f_osteo", "E. osteomusculares"],
      ["f_epilepsia", "Epilepsia"],
      ["f_lues", "Lues"],
      ["f_atopia", "Atopia"],
      ["f_farmaco", "Farmacodependencia"],
      ["f_mental", "Trastornos mentales"],
      ["f_otros", "Otras"]
    ].map(([k, lbl]) => `${c[k] ? "[X]" : "[ ]"} ${lbl}`).join("   ");

    let bodyXml = "";
    bodyXml += `<w:p><w:pPr><w:spacing w:after="40"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="0F172A"/><w:sz w:val="30"/></w:rPr><w:t>CLÍNICA SAN JORGE C.A.</w:t></w:r></w:p>`;
    bodyXml += `<w:p><w:pPr><w:spacing w:after="160"/></w:pPr><w:r><w:rPr><w:color w:val="475569"/><w:sz w:val="18"/></w:rPr><w:t>HISTORIA CLÍNICA DIGITAL · RIF: J-40812903-1 · TEMBLADOR, ESTADO MONAGAS</w:t></w:r></w:p>`;
    bodyXml += wFieldLine("Historia N° (Expediente)", c.expediente);
    bodyXml += wFieldLine("Fecha de Ingreso", fechaCorta(c.fecha_ingreso));

    bodyXml += wHeading("I. DATOS GENERALES");
    bodyXml += wFieldLine("Nombre y Apellido", c.nombres);
    bodyXml += wFieldLine("Edad", c.edad + " años");
    bodyXml += wFieldLine("Fecha de Nacimiento", fechaCorta(c.fecha_nac));
    bodyXml += wFieldLine("Profesión", c.ocupacion);
    bodyXml += wFieldLine("Empresa", c.empresa);
    bodyXml += wFieldLine("Cargo Propuesto", c.cargo);

    bodyXml += wHeading("II. ANTECEDENTES PATOLÓGICOS Y HÁBITOS");
    bodyXml += wFieldLine("Antecedentes Patológicos / Quirúrgicos / Accidentes", c.ant_patologicos);
    bodyXml += wFieldLine("Cigarrillos", `${c.tabaco} (N.° al día: ${c.tabaco_n} · Edad inicio: ${c.tabaco_edad})`);
    bodyXml += wFieldLine("Alcohol", c.alcohol);
    bodyXml += wFieldLine("Otras Drogas", `${c.drogas} (Cuál: ${c.drogas_cual})`);
    bodyXml += wFieldLine("Sueño", `${c.sueno} hrs diarias · Ritmo: ${c.sueno_ritmo}`);
    bodyXml += wFieldLine("Hobby", c.hobby);
    bodyXml += wFieldLine("Actividad Física / Deportes", c.actividad);
    bodyXml += wFieldLine("Dieta", c.dieta);

    bodyXml += wHeading("III. ANTECEDENTES FAMILIARES");
    bodyXml += wFieldLine("Padre", c.fam_padre);
    bodyXml += wFieldLine("Madre", c.fam_madre);
    bodyXml += wFieldLine("Hermanos/as", c.fam_hermanos);
    bodyXml += wFieldLine("Consanguíneos", c.fam_consanguineos);
    bodyXml += wFieldLine("Patologías Familiares Marcadas", famFlags);

    bodyXml += wHeading("IV. ANTECEDENTES OCUPACIONALES");
    bodyXml += wFieldLine("Detalle Ocupacional", c.ocupacional);

    bodyXml += wHeading("V. SIGNOS VITALES");
    (d.signos || []).forEach((r, idx) => {
      bodyXml += wFieldLine(
        `Toma #${idx + 1} (${fechaCorta(r.fecha)} ${r.hora})`,
        `T/A: ${r.ta} mmHg | Pulso: ${r.pulso} x' | Resp: ${r.resp} x' | Temp: ${r.temp} °C | SpO2: ${r.spo2}% | Peso: ${r.peso} kg | Firma: ${r.firma}`
      );
    });

    bodyXml += wHeading("VI. EVOLUCIÓN / NOTAS MÉDICAS");
    (d.evolucion || []).forEach((r, idx) => {
      bodyXml += wFieldLine(
        `Evolución #${idx + 1} (${fechaCorta(r.fecha)} ${r.hora} - Resp: ${r.responsable})`,
        r.nota
      );
    });

    bodyXml += wHeading("VII. REPORTE DE ENFERMERÍA");
    (d.enfermeria || []).forEach((r, idx) => {
      bodyXml += wFieldLine(
        `Reporte #${idx + 1} (${fechaCorta(r.fecha)} · Turno ${r.turno} · Enf: ${r.enfermera})`,
        r.reporte
      );
    });

    bodyXml += wHeading("VIII. FIRMAS Y RESPONSABLES");
    bodyXml += wFieldLine("Médico Responsable", `${c.medico} (Colegiación: ${c.colegiacion})`);
    bodyXml += wFieldLine("Recibido por", `${c.recibido_por} (Parentesco: ${c.recibido_parentesco})`);

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

    const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyXml}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    return createZipBlob([
      { name: "[Content_Types].xml", content: contentTypes },
      { name: "_rels/.rels", content: rels },
      { name: "word/document.xml", content: docXml }
    ], "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }

  /* ==========================================================================
     GENERADOR NATIVO DE ARCHIVOS PDF (.pdf) DESCARGABLE AUTOMÁTICAMENTE
     ========================================================================== */
  function win1252Bytes(str){
    const map = {
      0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
      0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
      0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
      0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
      0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
      0x017E: 0x9E, 0x0178: 0x9F
    };
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code <= 0xFF) out[i] = code;
      else if (map[code]) out[i] = map[code];
      else out[i] = 0x20;
    }
    return out;
  }

  function pdfEsc(str){
    return String(str == null ? "" : str)
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)")
      .replace(/\r?\n/g, " ");
  }

  function wrapText(text, maxChars){
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let cur = "";
    words.forEach(w => {
      if (!cur) cur = w;
      else if ((cur + " " + w).length <= maxChars) cur += " " + w;
      else {
        lines.push(cur);
        cur = w;
      }
    });
    if (cur) lines.push(cur);
    return lines.length ? lines : ["—"];
  }

  function buildPdfBlobFromData(d){
    const c = d.campos || {};
    const famFlags = [
      ["f_pulmonar", "Pulmonares"],
      ["f_cancer", "Cáncer"],
      ["f_dm", "Diabetes"],
      ["f_cardio", "Cardiopatía"],
      ["f_hta", "Hipertensión"],
      ["f_malf", "Malformaciones congénitas"],
      ["f_osteo", "E. osteomusculares"],
      ["f_epilepsia", "Epilepsia"],
      ["f_lues", "Lues"],
      ["f_atopia", "Atopia"],
      ["f_farmaco", "Farmacodependencia"],
      ["f_mental", "Trastornos mentales"],
      ["f_otros", "Otras"]
    ].filter(([k]) => !!c[k]).map(([, lbl]) => lbl).join(", ") || "Ninguna marcada";

    const items = [
      { type: "section", text: "I. DATOS GENERALES DEL PACIENTE" },
      { type: "kv", k: "Historia N° (Expediente)", v: `${c.expediente}   |   Fecha de Ingreso: ${fechaCorta(c.fecha_ingreso)}` },
      { type: "kv", k: "Nombre y Apellido", v: c.nombres },
      { type: "kv", k: "Edad / Fecha de Nacimiento", v: `${c.edad} años   |   Nacimiento: ${fechaCorta(c.fecha_nac)}` },
      { type: "kv", k: "Profesión / Empresa / Cargo", v: `${c.ocupacion}   |   Empresa: ${c.empresa}   |   Cargo: ${c.cargo}` },

      { type: "section", text: "II. ANTECEDENTES PATOLÓGICOS Y HÁBITOS" },
      { type: "kv", k: "Antecedentes Patológicos", v: c.ant_patologicos },
      { type: "kv", k: "Cigarrillos y Alcohol", v: `Cigarrillos: ${c.tabaco} (N.°/día: ${c.tabaco_n}, Edad inicio: ${c.tabaco_edad})   |   Alcohol: ${c.alcohol}` },
      { type: "kv", k: "Otras Drogas y Sueño", v: `Drogas: ${c.drogas} (Cuál: ${c.drogas_cual})   |   Sueño: ${c.sueno} hrs (${c.sueno_ritmo})` },
      { type: "kv", k: "Hobby, Deporte y Dieta", v: `Hobby: ${c.hobby}   |   Actividad física: ${c.actividad}   |   Dieta: ${c.dieta}` },

      { type: "section", text: "III. ANTECEDENTES FAMILIARES" },
      { type: "kv", k: "Padre / Madre", v: `Padre: ${c.fam_padre}   |   Madre: ${c.fam_madre}` },
      { type: "kv", k: "Hermanos / Consanguíneos", v: `Hermanos: ${c.fam_hermanos}   |   Consanguíneos: ${c.fam_consanguineos}` },
      { type: "kv", k: "Patologías Familiares", v: famFlags },

      { type: "section", text: "IV. ANTECEDENTES OCUPACIONALES" },
      { type: "kv", k: "Detalle Ocupacional", v: c.ocupacional },

      { type: "section", text: "V. SIGNOS VITALES" }
    ];

    (d.signos || []).forEach((r, idx) => {
      items.push({
        type: "kv",
        k: `Toma #${idx + 1} (${fechaCorta(r.fecha)} ${r.hora})`,
        v: `T/A: ${r.ta} mmHg | Pulso: ${r.pulso} x' | Resp: ${r.resp} x' | Temp: ${r.temp} °C | SpO2: ${r.spo2}% | Peso: ${r.peso} kg | Firma: ${r.firma}`
      });
    });

    items.push({ type: "section", text: "VI. EVOLUCIÓN / NOTAS MÉDICAS" });
    (d.evolucion || []).forEach((r, idx) => {
      items.push({
        type: "kv",
        k: `Nota #${idx + 1} (${fechaCorta(r.fecha)} ${r.hora} - ${r.responsable})`,
        v: r.nota
      });
    });

    items.push({ type: "section", text: "VII. REPORTE DE ENFERMERÍA" });
    (d.enfermeria || []).forEach((r, idx) => {
      items.push({
        type: "kv",
        k: `Reporte #${idx + 1} (${fechaCorta(r.fecha)} - Turno: ${r.turno} - ${r.enfermera})`,
        v: r.reporte
      });
    });

    items.push({ type: "section", text: "VIII. FIRMAS Y RESPONSABLES" });
    items.push({ type: "kv", k: "Médico Responsable", v: `${c.medico}   |   Colegiación: ${c.colegiacion}` });
    items.push({ type: "kv", k: "Recibido por", v: `${c.recibido_por}   |   Parentesco: ${c.recibido_parentesco}` });

    const pages = [];
    let curStream = "";
    let y = 0;

    function startPage(){
      curStream = "";
      curStream += "0.04 0.09 0.16 rg 40 772 515 42 re f\n";
      curStream += "0.11 0.31 0.85 rg 40 769 515 3 re f\n";
      curStream += `BT /F2 9 Tf 0.58 0.77 0.99 rg 52 798 Td (${pdfEsc("CLÍNICA SAN JORGE C.A. • RIF: J-40812903-1 • TEMBLADOR, ESTADO MONAGAS")}) Tj ET\n`;
      curStream += `BT /F2 13 Tf 1 1 1 rg 52 781 Td (${pdfEsc("HISTORIA CLÍNICA DIGITAL — EXPEDIENTE N° " + (c.expediente || ""))}) Tj ET\n`;
      y = 746;
    }

    function finishPage(pageNum){
      curStream += "0.80 0.84 0.88 RG 0.7 w 40 42 m 555 42 l S\n";
      curStream += `BT /F1 8.5 Tf 0.40 0.45 0.52 rg 42 29 Td (${pdfEsc("Clínica San Jorge C.A. • Historia Clínica Digital Generada el " + new Date().toLocaleDateString("es-VE"))}) Tj ET\n`;
      curStream += `BT /F2 8.5 Tf 0.40 0.45 0.52 rg 505 29 Td (${pdfEsc("Página " + pageNum)}) Tj ET\n`;
      pages.push(curStream);
    }

    startPage();

    items.forEach(item => {
      if (item.type === "section") {
        if (y < 90) {
          finishPage(pages.length + 1);
          startPage();
        }
        y -= 4;
        const boxY = y - 5;
        curStream += `0.93 0.95 0.98 rg 40 ${boxY} 515 18 re f\n`;
        curStream += `0.11 0.31 0.85 rg 40 ${boxY} 4 18 re f\n`;
        curStream += `BT /F2 9.5 Tf 0.06 0.15 0.35 rg 50 ${y} Td (${pdfEsc(item.text)}) Tj ET\n`;
        y -= 18;
      } else if (item.type === "kv") {
        const wrapped = wrapText(item.v, 82);
        const needed = 14 + (wrapped.length - 1) * 12;
        if (y - needed < 56) {
          finishPage(pages.length + 1);
          startPage();
        }
        curStream += `BT /F2 8.8 Tf 0.08 0.16 0.32 rg 46 ${y} Td (${pdfEsc(item.k + ": ")}) Tj /F1 8.8 Tf 0.18 0.23 0.30 rg (${pdfEsc(wrapped[0])}) Tj ET\n`;
        y -= 13;
        for (let i = 1; i < wrapped.length; i++) {
          curStream += `BT /F1 8.8 Tf 0.18 0.23 0.30 rg 58 ${y} Td (${pdfEsc(wrapped[i])}) Tj ET\n`;
          y -= 12;
        }
      }
    });

    finishPage(pages.length + 1);

    const objs = [];
    const pageObjIds = pages.map((_, i) => 6 + i * 2);
    objs.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
    objs.push(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map(id => id + " 0 R").join(" ")}] /Count ${pages.length} >>\nendobj\n`);
    objs.push(`3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n`);
    objs.push(`4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n`);
    objs.push(`5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>\nendobj\n`);

    pages.forEach((streamStr, i) => {
      const pageId = 6 + i * 2;
      const contentId = pageId + 1;
      const streamBytes = win1252Bytes(streamStr);
      objs.push(`${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`);
      objs.push(`${contentId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${streamStr}endstream\nendobj\n`);
    });

    const parts = [win1252Bytes("%PDF-1.4\n")];
    const offsets = [];
    let pos = parts[0].length;

    objs.forEach(o => {
      offsets.push(pos);
      const b = win1252Bytes(o);
      parts.push(b);
      pos += b.length;
    });

    let xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    offsets.forEach(off => {
      xref += String(off).padStart(10, "0") + " 00000 n \n";
    });
    xref += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${pos}\n%%EOF`;
    parts.push(win1252Bytes(xref));

    return new Blob(parts, { type: "application/pdf" });
  }

  global.CSJ_EXPORTERS = {
    buildDocxFromData: buildDocxFromData,
    buildPdfBlobFromData: buildPdfBlobFromData
  };
})(window);
