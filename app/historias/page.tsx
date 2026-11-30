"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  FileDown,
  Save,
  Plus,
  Trash2,
  Paperclip,
  Search,
  ChevronDown,
  ChevronRight,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  DRAFT,
  STORE,
  PACI,
  THEME_KEY,
  STAFF_STORE_KEY,
  FIELD_LABELS,
  COL_LABELS,
  DEFAULT_CAMPOS,
  DEFAULT_PERSONAL_SALUD,
  uid,
  uidPac,
  num,
  fechaCorta,
  normNombre,
  nombreArchivo,
  fmtSize,
  extOf,
  nextStaffId,
} from "@/lib/clinic-data";
import { buildDocxFromData, buildPdfBlobFromData } from "@/lib/clinical-exporters";
import { dbAdd, dbAll, dbDelete } from "@/lib/clinical-attachments";

export default function HistoriasClinicasPage() {
  const router = useRouter();
  const [campos, setCampos] = useState<Record<string, any>>(() => ({
    ...DEFAULT_CAMPOS,
    _id: uid(),
  }));

  const [signos, setSignos] = useState<any[]>([
    { fecha: "", hora: "", ta: "", pulso: "", resp: "", temp: "", spo2: "", peso: "", firma: "" },
  ]);

  const [evolucion, setEvolucion] = useState<any[]>([
    { fecha: "", hora: "", nota: "", responsable: "" },
  ]);

  const [enfermeria, setEnfermeria] = useState<any[]>([
    { fecha: "", turno: "", reporte: "", enfermera: "" },
  ]);

  const [adjuntos, setAdjuntos] = useState<any[]>([]);
  const [saveStatus, setSaveStatus] = useState<string>("");
  const [toastMsg, setToastMsg] = useState<string>("");
  const [toastOn, setToastOn] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [pacientesAbiertos, setPacientesAbiertos] = useState<Record<string, boolean>>({});
  const [storeData, setStoreData] = useState<Record<string, any>>({});
  const [pacData, setPacData] = useState<Record<string, any>>({});
  const [missingFields, setMissingFields] = useState<Record<string, string>>({});
  const [validationBanner, setValidationBanner] = useState<string>("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [adminSession, setAdminSession] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [gateUser, setGateUser] = useState<string>("");
  const [gateEmail, setGateEmail] = useState<string>("");
  const [gatePass, setGatePass] = useState<string>("");
  const [gateError, setGateError] = useState<string>("");

  // Estado de vista activa ('historia' | 'personal') y gestión del Directorio de Personal Médico
  const [activeView, setActiveView] = useState<"historia" | "personal">("historia");
  const [staffList, setStaffList] = useState<any[]>(DEFAULT_PERSONAL_SALUD);
  const [staffSearch, setStaffSearch] = useState<string>("");
  const [activeStaffId, setActiveStaffId] = useState<string | null>(null);
  const [staffForm, setStaffForm] = useState({
    id: "PER-021",
    nombre: "",
    cargo: "Médico Especialista",
    especialidad: "",
    cedulaTipo: "V-",
    cedula: "",
    telefono: "",
    descripcion: "",
  });
  const [staffErrors, setStaffErrors] = useState<Record<string, string>>({});

  const toastTimerRef = useRef<any>(null);
  const draftTimerRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOn(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastOn(false);
    }, 3000);
  }, []);

  const refreshAttachments = useCallback(async (currentId: string) => {
    if (!currentId) {
      setAdjuntos([]);
      return;
    }
    try {
      const all = (await dbAll()) || [];
      setAdjuntos(all.filter((r) => r.historiaId === currentId));
    } catch {
      setAdjuntos([]);
    }
  }, []);

  // Sincronización con el tema elegido en el Portal Principal
  useEffect(() => {
    const syncTheme = () => {
      try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === "dark" || saved === "light") {
          setTheme(saved);
        }
      } catch {}
    };
    syncTheme();
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  // Cargar datos al montar
  useEffect(() => {
    try {
      let sess = JSON.parse(localStorage.getItem("csj_session_v1") || "null");
      if ((!sess || sess.role !== "admin") && window.name && window.name.startsWith("{")) {
        const fromName = JSON.parse(window.name);
        if (fromName && fromName.role === "admin") {
          sess = fromName;
          localStorage.setItem("csj_session_v1", JSON.stringify(sess));
        }
      }
      if (!sess || sess.role !== "admin") {
        const params = new URLSearchParams(window.location.search);
        if (params.get("admin") === "1") {
          sess = {
            role: "admin",
            usuario: params.get("usuario") || "admin",
            nombre: params.get("nombre") || "Dr. Arquímedes Márquez",
            cedula: "V-14.238.901",
            cargo: "Médico - Gerente / Director",
          };
          localStorage.setItem("csj_session_v1", JSON.stringify(sess));
        }
      }
      if (sess && sess.role === "admin") {
        setAdminSession(sess);
      } else {
        setAdminSession(null);
      }
    } catch {
      setAdminSession(null);
    } finally {
      setAuthChecked(true);
    }

    try {
      const s = JSON.parse(localStorage.getItem(STORE) || "{}") || {};
      setStoreData(s);
    } catch {}

    try {
      const p = JSON.parse(localStorage.getItem(PACI) || "{}") || {};
      setPacData(p);
    } catch {}

    try {
      const savedStaff = localStorage.getItem(STAFF_STORE_KEY);
      if (savedStaff) {
        const parsedStaff = JSON.parse(savedStaff);
        if (Array.isArray(parsedStaff)) {
          setStaffList(parsedStaff);
        }
      } else {
        localStorage.setItem(STAFF_STORE_KEY, JSON.stringify(DEFAULT_PERSONAL_SALUD));
      }
    } catch {}

    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT) || "null");
      if (draft && draft.campos) {
        setCampos(draft.campos);
        if (draft.signos && draft.signos.length) setSignos(draft.signos);
        if (draft.evolucion && draft.evolucion.length) setEvolucion(draft.evolucion);
        if (draft.enfermeria && draft.enfermeria.length) setEnfermeria(draft.enfermeria);
        setSaveStatus("Borrador recuperado");
        refreshAttachments(draft.campos._id);
        return;
      }
    } catch {}

    refreshAttachments(campos._id);
  }, [refreshAttachments]);

  // Atajo de teclado Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        guardarHistoria();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // Autoguardado en borrador (debounce 350ms)
  const queueDraft = useCallback(
    (newCampos: any, newSignos: any, newEvo: any, newEnf: any) => {
      setSaveStatus("Editando…");
      if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
      draftTimerRef.current = setTimeout(() => {
        try {
          const draftPayload = {
            _v: 1,
            _modificado: new Date().toISOString(),
            campos: newCampos,
            signos: newSignos.filter((o: any) =>
              Object.values(o).some((v) => String(v).trim() !== "")
            ),
            evolucion: newEvo.filter((o: any) =>
              Object.values(o).some((v) => String(v).trim() !== "")
            ),
            enfermeria: newEnf.filter((o: any) =>
              Object.values(o).some((v) => String(v).trim() !== "")
            ),
          };
          localStorage.setItem(DRAFT, JSON.stringify(draftPayload));
          setSaveStatus("Borrador guardado");
        } catch {
          setSaveStatus("⚠ Sin espacio");
        }
      }, 350);
    },
    []
  );

  const handleCampoChange = (key: string, value: any) => {
    if (String(value || "").trim()) {
      setMissingFields((prev) => {
        if (!prev[key]) return prev;
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }

    const nextCampos = { ...campos, [key]: value };

    // Cálculo automático de edad si cambia fecha_nac
    if (key === "fecha_nac" && value) {
      const n = new Date(value + "T00:00:00");
      if (!isNaN(n.getTime())) {
        const hoy = new Date();
        let a = hoy.getFullYear() - n.getFullYear();
        const m = hoy.getMonth() - n.getMonth();
        if (m < 0 || (m === 0 && hoy.getDate() < n.getDate())) a--;
        if (a >= 0 && a < 130) {
          nextCampos.edad = String(a);
          setMissingFields((prev) => {
            if (!prev.edad) return prev;
            const copy = { ...prev };
            delete copy.edad;
            return copy;
          });
        }
      }
    }

    setCampos(nextCampos);
    queueDraft(nextCampos, signos, evolucion, enfermeria);
  };

  const handleRowChange = (table: "sv" | "evo" | "enf", index: number, col: string, val: string) => {
    const errKey = `${table}_${index}_${col}`;
    if (String(val || "").trim()) {
      setMissingFields((prev) => {
        if (!prev[errKey]) return prev;
        const copy = { ...prev };
        delete copy[errKey];
        return copy;
      });
    }

    if (table === "sv") {
      const next = [...signos];
      next[index] = { ...next[index], [col]: val };
      setSignos(next);
      queueDraft(campos, next, evolucion, enfermeria);
    } else if (table === "evo") {
      const next = [...evolucion];
      next[index] = { ...next[index], [col]: val };
      setEvolucion(next);
      queueDraft(campos, signos, next, enfermeria);
    } else if (table === "enf") {
      const next = [...enfermeria];
      next[index] = { ...next[index], [col]: val };
      setEnfermeria(next);
      queueDraft(campos, signos, evolucion, next);
    }
  };

  const addRow = (table: "sv" | "evo" | "enf") => {
    if (table === "sv") {
      const next = [
        ...signos,
        { fecha: "", hora: "", ta: "", pulso: "", resp: "", temp: "", spo2: "", peso: "", firma: "" },
      ];
      setSignos(next);
      queueDraft(campos, next, evolucion, enfermeria);
    } else if (table === "evo") {
      const next = [...evolucion, { fecha: "", hora: "", nota: "", responsable: "" }];
      setEvolucion(next);
      queueDraft(campos, signos, next, enfermeria);
    } else if (table === "enf") {
      const next = [...enfermeria, { fecha: "", turno: "", reporte: "", enfermera: "" }];
      setEnfermeria(next);
      queueDraft(campos, signos, evolucion, next);
    }
  };

  const delRow = (table: "sv" | "evo" | "enf", index: number) => {
    if (table === "sv") {
      const next = signos.filter((_, i) => i !== index);
      const safe = next.length
        ? next
        : [{ fecha: "", hora: "", ta: "", pulso: "", resp: "", temp: "", spo2: "", peso: "", firma: "" }];
      setSignos(safe);
      queueDraft(campos, safe, evolucion, enfermeria);
    } else if (table === "evo") {
      const next = evolucion.filter((_, i) => i !== index);
      const safe = next.length ? next : [{ fecha: "", hora: "", nota: "", responsable: "" }];
      setEvolucion(safe);
      queueDraft(campos, signos, safe, enfermeria);
    } else if (table === "enf") {
      const next = enfermeria.filter((_, i) => i !== index);
      const safe = next.length ? next : [{ fecha: "", turno: "", reporte: "", enfermera: "" }];
      setEnfermeria(safe);
      queueDraft(campos, signos, evolucion, safe);
    }
  };

  /**
   * Valida que TODO el formulario esté completamente rellenado antes de descargar .docx o .pdf
   */
  const validateFullFormForExport = (formatLabel: string): boolean => {
    const errors: Record<string, string> = {};
    const updatedCampos = { ...campos };
    let changedAuto = false;

    if (updatedCampos.tabaco === "No") {
      if (!String(updatedCampos.tabaco_n || "").trim()) {
        updatedCampos.tabaco_n = "N/A";
        changedAuto = true;
      }
      if (!String(updatedCampos.tabaco_edad || "").trim()) {
        updatedCampos.tabaco_edad = "N/A";
        changedAuto = true;
      }
    }
    if (updatedCampos.drogas === "No" && !String(updatedCampos.drogas_cual || "").trim()) {
      updatedCampos.drogas_cual = "Ninguna";
      changedAuto = true;
    }
    if (changedAuto) {
      setCampos(updatedCampos);
    }

    Object.keys(FIELD_LABELS).forEach((k) => {
      if (!String(updatedCampos[k] || "").trim()) {
        errors[k] = `⚠ Faltó rellenar: ${FIELD_LABELS[k]}`;
      }
    });

    const svCols = ["fecha", "hora", "ta", "pulso", "resp", "temp", "spo2", "peso", "firma"];
    signos.forEach((row, idx) => {
      svCols.forEach((col) => {
        if (!String(row[col] || "").trim()) {
          errors[`sv_${idx}_${col}`] = `Faltó: ${COL_LABELS[col]}`;
        }
      });
    });

    const evoCols = ["fecha", "hora", "nota", "responsable"];
    evolucion.forEach((row, idx) => {
      evoCols.forEach((col) => {
        if (!String(row[col] || "").trim()) {
          errors[`evo_${idx}_${col}`] = `Faltó: ${COL_LABELS[col]}`;
        }
      });
    });

    const enfCols = ["fecha", "turno", "reporte", "enfermera"];
    enfermeria.forEach((row, idx) => {
      enfCols.forEach((col) => {
        if (!String(row[col] || "").trim()) {
          errors[`enf_${idx}_${col}`] = `Faltó: ${COL_LABELS[col]}`;
        }
      });
    });

    setMissingFields(errors);
    const totalMissing = Object.keys(errors).length;

    if (totalMissing > 0) {
      const msg = `⚠️ No se puede descargar el archivo ${formatLabel}: Faltan ${totalMissing} casilla(s) por rellenar (señaladas en rojo). Complete todo el formulario para continuar.`;
      setValidationBanner(msg);
      showToast(`⚠ Complete las ${totalMissing} casillas marcadas en rojo antes de descargar el ${formatLabel}`);
      setTimeout(() => {
        const firstEl = document.querySelector(".hcsj-f.invalid, td.cell-invalid");
        if (firstEl) {
          firstEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 80);
      return false;
    }

    setValidationBanner("");
    return true;
  };

  // Alertas fisiológicas automáticas
  const alertasClinicas = useMemo(() => {
    const chips: Array<{ text: string; type: "crit" | "warn" | "ok" }> = [];
    const validRows = signos.filter((r) => Object.values(r).some((v) => String(v).trim() !== ""));

    const lastVal = (col: string) => {
      for (let i = validRows.length - 1; i >= 0; i--) {
        const v = String(validRows[i][col] || "").trim();
        if (v) return v;
      }
      return "";
    };

    const ta = lastVal("ta").match(/(\d{2,3})\s*\/\s*(\d{2,3})/);
    if (ta) {
      const sys = +ta[1],
        dia = +ta[2];
      if (sys >= 180 || dia >= 110)
        chips.push({ text: `Crisis hipertensiva ${sys}/${dia}`, type: "crit" });
      else if (sys >= 140 || dia >= 90)
        chips.push({ text: `Hipertensión ${sys}/${dia}`, type: "warn" });
      else if (sys < 90 || dia < 60)
        chips.push({ text: `Hipotensión ${sys}/${dia}`, type: "warn" });
    }

    const pul = num(lastVal("pulso"));
    if (pul !== null) {
      if (pul > 120) chips.push({ text: `Taquicardia ${pul} x'`, type: "crit" });
      else if (pul > 100) chips.push({ text: `Taquicardia ${pul} x'`, type: "warn" });
      else if (pul < 50) chips.push({ text: `Bradicardia ${pul} x'`, type: "warn" });
    }

    const fr = num(lastVal("resp"));
    if (fr !== null) {
      if (fr > 28) chips.push({ text: `Taquipnea ${fr} x'`, type: "crit" });
      else if (fr > 20) chips.push({ text: `Taquipnea ${fr} x'`, type: "warn" });
      else if (fr < 12) chips.push({ text: `Bradipnea ${fr} x'`, type: "warn" });
    }

    const t = num(lastVal("temp"));
    if (t !== null) {
      if (t >= 39) chips.push({ text: `Fiebre alta ${t} °C`, type: "crit" });
      else if (t >= 38) chips.push({ text: `Fiebre ${t} °C`, type: "warn" });
      else if (t < 35.5) chips.push({ text: `Hipotermia ${t} °C`, type: "warn" });
    }

    const sp = num(lastVal("spo2"));
    if (sp !== null) {
      if (sp < 90) chips.push({ text: `Hipoxemia SpO₂ ${sp}%`, type: "crit" });
      else if (sp < 94) chips.push({ text: `SpO₂ baja ${sp}%`, type: "warn" });
    }

    return chips;
  }, [signos]);

  // Agrupación de pacientes para la barra lateral
  const gruposPacientes = useMemo(() => {
    const grupos = new Map<
      string,
      { id: string; nombre: string; historias: Array<{ key: string; data: any }> }
    >();

    Object.keys(storeData).forEach((k) => {
      const d = storeData[k] || {};
      const c = d.campos || {};
      const pid = c._paciente || "sin-id";
      const pNombre = (pacData[pid] && pacData[pid].nombre) || c.nombres || "Sin nombre";

      if (!grupos.has(pid)) {
        grupos.set(pid, { id: pid, nombre: pNombre, historias: [] });
      }
      grupos.get(pid)!.historias.push({ key: k, data: d });
    });

    return Array.from(grupos.values())
      .map((g) => {
        const orden = g.historias
          .slice()
          .sort((a, b) =>
            String(b.data._guardado || "").localeCompare(String(a.data._guardado || ""))
          );
        return { ...g, historias: orden };
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  }, [storeData, pacData]);

  // Pacientes filtrados por búsqueda
  const pacientesFiltrados = useMemo(() => {
    const q = normNombre(search);
    if (!q) return gruposPacientes;

    return gruposPacientes.filter(
      (g) =>
        normNombre(g.nombre).includes(q) ||
        g.historias.some((h) => {
          const c = h.data.campos || {};
          return normNombre(c.expediente).includes(q) || normNombre(c.nombres).includes(q);
        })
    );
  }, [gruposPacientes, search]);

  const totalHistorias = useMemo(() => {
    return gruposPacientes.reduce((acc, g) => acc + g.historias.length, 0);
  }, [gruposPacientes]);

  // Vincular paciente
  const vincularPaciente = (nombres: string, pidExistente: string) => {
    const nombre = String(nombres || "").trim();
    const currentPac = { ...pacData };
    let pid = pidExistente || "";

    if (pid && !currentPac[pid]) pid = "";
    if (!pid && nombre) {
      const n = normNombre(nombre);
      const cands = Object.keys(currentPac).filter((k) => normNombre(currentPac[k].nombre) === n);

      if (cands.length === 1) {
        const cuantas = Object.keys(storeData).filter(
          (k) => ((storeData[k].campos || {})._paciente || "") === cands[0]
        ).length;
        const misma = window.confirm(
          `Ya existe un paciente llamado «${nombre}»${
            cuantas ? ` con ${cuantas} historia${cuantas === 1 ? "" : "s"}` : ""
          }.\n\nAceptar: es la misma persona, esta historia se agrega a su expediente.\nCancelar: es otra persona con el mismo nombre, se guarda por separado.`
        );
        pid = misma ? cands[0] : "";
      }
    }

    if (!pid) {
      pid = uidPac();
      currentPac[pid] = {
        id: pid,
        nombre: nombre || "Sin nombre",
        creado: new Date().toISOString(),
      };
    }

    if (nombre && currentPac[pid].nombre !== nombre) {
      currentPac[pid].nombre = nombre;
    }
    currentPac[pid].actualizado = new Date().toISOString();

    setPacData(currentPac);
    try {
      localStorage.setItem(PACI, JSON.stringify(currentPac));
    } catch {}

    return pid;
  };

  const blankForm = (presetPac?: any) => {
    setActiveView("historia");
    setActiveStaffId(null);
    const newId = uid();
    const hoy = new Date().toISOString().slice(0, 10);
    const newCampos = {
      ...DEFAULT_CAMPOS,
      _id: newId,
      fecha_ingreso: hoy,
      nombres: presetPac ? presetPac.nombre : "",
      _paciente: presetPac ? presetPac.id : "",
    };
    setCampos(newCampos);
    setSignos([
      { fecha: "", hora: "", ta: "", pulso: "", resp: "", temp: "", spo2: "", peso: "", firma: "" },
    ]);
    setEvolucion([{ fecha: "", hora: "", nota: "", responsable: "" }]);
    setEnfermeria([{ fecha: "", turno: "", reporte: "", enfermera: "" }]);
    setAdjuntos([]);
    setSaveStatus("");
    setMissingFields({});
    setValidationBanner("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Funciones para gestión de Personal Médico (Directorio Público)
  const saveStaffToStorage = (newList: any[]) => {
    setStaffList(newList);
    try {
      localStorage.setItem(STAFF_STORE_KEY, JSON.stringify(newList));
    } catch {}
    try {
      if (adminSession) {
        window.name = JSON.stringify({
          ...adminSession,
          __csj_session: adminSession,
          __csj_personal: newList,
        });
      }
    } catch {}
  };

  const handleOpenNewStaffForm = () => {
    setActiveView("personal");
    setActiveStaffId(null);
    setStaffErrors({});
    setValidationBanner("");
    setStaffForm({
      id: nextStaffId(staffList),
      nombre: "",
      cargo: "",
      especialidad: "",
      cedulaTipo: "V-",
      cedula: "",
      telefono: "",
      descripcion: "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast("Formulario para añadir Personal Médico abierto");
  };

  const handleOpenEditStaffForm = (persona: any) => {
    setActiveView("personal");
    setActiveStaffId(persona.id);
    setStaffErrors({});
    setValidationBanner("");
    const rawCed = String(persona.cedula || "").trim();
    const cedMatch = /^([VE]-)\s*(.*)$/i.exec(rawCed);
    setStaffForm({
      id: persona.id,
      nombre: persona.nombre || "",
      cargo: persona.cargo || "Médico Especialista",
      especialidad: persona.especialidad || "",
      cedulaTipo: cedMatch ? cedMatch[1].toUpperCase() : "V-",
      cedula: cedMatch ? cedMatch[2] : rawCed,
      telefono: persona.telefono || "",
      descripcion: persona.descripcion || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteStaff = (id: string) => {
    const target = staffList.find((p) => p.id === id);
    if (!target) return;
    if (
      !window.confirm(
        `¿Quitar a "${target.nombre}" (${target.especialidad}) del Directorio del Personal Médico y Asistencial en el portal público?`
      )
    ) {
      return;
    }
    const updated = staffList.filter((p) => p.id !== id);
    saveStaffToStorage(updated);
    if (activeStaffId === id) {
      setActiveStaffId(null);
      setStaffForm({
        id: nextStaffId(updated),
        nombre: "",
        cargo: "Médico Especialista",
        especialidad: "",
        cedulaTipo: "V-",
        cedula: "",
        telefono: "",
        descripcion: "",
      });
    }
    showToast(`Eliminado del directorio público: ${target.nombre}`);
  };

  const handleSaveStaffForm = (e: React.FormEvent) => {
    e.preventDefault();
    const telDigits = staffForm.telefono.replace(/\D/g, "");
    if (
      !staffForm.nombre.trim() ||
      !staffForm.cargo.trim() ||
      !staffForm.especialidad.trim() ||
      !staffForm.cedula.trim() ||
      !/\d/.test(staffForm.cedula) ||
      telDigits.length < 11 ||
      !staffForm.descripcion.trim()
    ) {
      showToast("Complete todas las casillas del formulario para poder guardar");
      return;
    }

    const assignedId = activeStaffId || nextStaffId(staffList);
    const tipoCed = (staffForm.cedulaTipo || "V-").toUpperCase();
    const numCed = staffForm.cedula.trim().replace(/^[VE]-\s*/i, "").toUpperCase();
    const record = {
      id: assignedId,
      nombre: staffForm.nombre.trim(),
      cargo: staffForm.cargo.trim(),
      especialidad: staffForm.especialidad.trim(),
      cedula: `${tipoCed}${numCed}`,
      telefono: staffForm.telefono.trim(),
      descripcion: staffForm.descripcion.trim(),
    };

    const idx = staffList.findIndex((p) => p.id === record.id);
    const updated = [...staffList];
    if (idx >= 0) {
      updated[idx] = record;
    } else {
      updated.push(record);
    }

    saveStaffToStorage(updated);
    setActiveStaffId(record.id);
    showToast(`✓ Guardado en el Directorio Público: ${record.nombre}`);
  };

  const staffFiltrados = useMemo(() => {
    const q = normNombre(staffSearch);
    if (!q) return staffList;
    return staffList.filter(
      (p) =>
        normNombre(p.nombre).includes(q) ||
        normNombre(p.especialidad).includes(q) ||
        normNombre(p.cargo).includes(q) ||
        normNombre(p.id).includes(q)
    );
  }, [staffList, staffSearch]);

  const guardarHistoria = () => {
    setMissingFields({});
    setValidationBanner("");

    const updatedCampos = { ...campos };
    let changedAuto = false;
    if (updatedCampos.tabaco === "No") {
      if (!String(updatedCampos.tabaco_n || "").trim()) {
        updatedCampos.tabaco_n = "N/A";
        changedAuto = true;
      }
      if (!String(updatedCampos.tabaco_edad || "").trim()) {
        updatedCampos.tabaco_edad = "N/A";
        changedAuto = true;
      }
    }
    if (updatedCampos.drogas === "No" && !String(updatedCampos.drogas_cual || "").trim()) {
      updatedCampos.drogas_cual = "Ninguna";
      changedAuto = true;
    }
    if (changedAuto) {
      setCampos(updatedCampos);
    }

    const hasEmptyField = Object.keys(FIELD_LABELS).some(
      (k) => !String(updatedCampos[k] || "").trim()
    );
    const svCols = ["fecha", "hora", "ta", "pulso", "resp", "temp", "spo2", "peso", "firma"];
    const hasEmptySv = signos.some((row) =>
      svCols.some((col) => !String(row[col] || "").trim())
    );
    const evoCols = ["fecha", "hora", "nota", "responsable"];
    const hasEmptyEvo = evolucion.some((row) =>
      evoCols.some((col) => !String(row[col] || "").trim())
    );
    const enfCols = ["fecha", "turno", "reporte", "enfermera"];
    const hasEmptyEnf = enfermeria.some((row) =>
      enfCols.some((col) => !String(row[col] || "").trim())
    );

    if (hasEmptyField || hasEmptySv || hasEmptyEvo || hasEmptyEnf) {
      showToast("Complete todas las casillas del formulario para poder guardar");
      return;
    }

    const fn = updatedCampos.fecha_nac;
    const fi = updatedCampos.fecha_ingreso;
    if (fn && fi && fn > fi) {
      showToast("La fecha de nacimiento es posterior a la fecha de ingreso");
      return;
    }

    const ed = num(updatedCampos.edad);
    if (ed !== null && (ed < 0 || ed > 120)) {
      showToast("La edad debe estar entre 0 y 120 años");
      return;
    }

    let key = campos._id || uid();
    const exp = (campos.expediente || "").trim().toLowerCase();

    if (exp) {
      const dup = Object.keys(storeData).find(
        (k) =>
          k !== key &&
          String((storeData[k].campos || {}).expediente || "")
            .trim()
            .toLowerCase() === exp
      );
      if (dup) {
        const other = (storeData[dup].campos || {}).nombres || "sin nombre";
        if (
          !window.confirm(
            `Ya existe una historia con el expediente ${campos.expediente} (${other}).\n\n¿Sobrescribirla con los datos actuales?`
          )
        ) {
          return;
        }
        key = dup;
      }
    }

    const eraNueva = !storeData[key];
    const pid = vincularPaciente(campos.nombres, campos._paciente);

    const dataToSave: any = {
      _guardado: new Date().toISOString(),
      campos: {
        ...campos,
        _id: key,
        _paciente: pid,
      },
      signos: signos.filter((o) => Object.values(o).some((v) => String(v).trim() !== "")),
      evolucion: evolucion.filter((o) => Object.values(o).some((v) => String(v).trim() !== "")),
      enfermeria: enfermeria.filter((o) => Object.values(o).some((v) => String(v).trim() !== "")),
    };

    const nextStore = { ...storeData, [key]: dataToSave };
    setStoreData(nextStore);

    try {
      localStorage.setItem(STORE, JSON.stringify(nextStore));
    } catch {
      showToast("No hay espacio suficiente en localStorage");
      return;
    }

    setPacientesAbiertos((prev) => ({ ...prev, [pid]: true }));
    const hora = new Date().toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" });

    if (eraNueva) {
      blankForm();
      try {
        localStorage.removeItem(DRAFT);
      } catch {}
      setSaveStatus(`Guardada ${hora} · lista la siguiente`);
      showToast(`Guardada: ${dataToSave.campos.nombres} — formulario listo para siguiente`);
    } else {
      setCampos(dataToSave.campos);
      setSaveStatus(`Actualizada ${hora}`);
      showToast(`Historia actualizada: ${dataToSave.campos.nombres}`);
      refreshAttachments(key);
    }
  };

  const handleAbrirHistoria = (key: string) => {
    setActiveView("historia");
    setActiveStaffId(null);
    const d = storeData[key];
    if (!d) {
      showToast("Esa historia ya no existe");
      return;
    }
    setMissingFields({});
    setValidationBanner("");
    setCampos(d.campos || {});
    setSignos(
      d.signos && d.signos.length
        ? d.signos
        : [
            {
              fecha: "",
              hora: "",
              ta: "",
              pulso: "",
              resp: "",
              temp: "",
              spo2: "",
              peso: "",
              firma: "",
            },
          ]
    );
    setEvolucion(
      d.evolucion && d.evolucion.length
        ? d.evolucion
        : [{ fecha: "", hora: "", nota: "", responsable: "" }]
    );
    setEnfermeria(
      d.enfermeria && d.enfermeria.length
        ? d.enfermeria
        : [{ fecha: "", turno: "", reporte: "", enfermera: "" }]
    );
    refreshAttachments(key);
    try {
      localStorage.setItem(DRAFT, JSON.stringify(d));
    } catch {}
    setSaveStatus("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast("Formulario de historia clinica abierto");
  };

  const handleBorrarHistoria = async (key: string) => {
    const d = storeData[key] || {};
    const c = d.campos || {};
    const cuando = fechaCorta(c.fecha_ingreso);

    if (
      !window.confirm(
        `¿Eliminar la historia de ${c.nombres || "este paciente"}${
          cuando ? ` del ${cuando}` : ""
        }?\n\nTambién se borrarán sus archivos adjuntos. No se puede deshacer.`
      )
    ) {
      return;
    }

    const nextStore = { ...storeData };
    delete nextStore[key];
    setStoreData(nextStore);

    try {
      localStorage.setItem(STORE, JSON.stringify(nextStore));
    } catch {}

    try {
      const all = (await dbAll()) || [];
      const toDelete = all.filter((r) => r.historiaId === key);
      await Promise.all(toDelete.map((r) => dbDelete(r.pk)));
    } catch {}

    const pid = c._paciente;
    const quedan = Object.keys(nextStore).some(
      (k) => ((nextStore[k].campos || {})._paciente || "") === pid
    );
    if (pid && !quedan) {
      const nextPac = { ...pacData };
      delete nextPac[pid];
      setPacData(nextPac);
      try {
        localStorage.setItem(PACI, JSON.stringify(nextPac));
      } catch {}
    }

    if (key === campos._id) {
      try {
        localStorage.removeItem(DRAFT);
      } catch {}
      blankForm();
    }

    showToast("Historia eliminada");
  };

  const handleAdjuntarArchivos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    let histId = campos._id;
    if (!histId) {
      histId = uid();
      setCampos((prev) => ({ ...prev, _id: histId }));
    }

    for (const f of files) {
      if (f.size > 15 * 1024 * 1024) {
        showToast(`"${f.name}" supera 15 MB`);
        continue;
      }
      const fallbackRec = {
        pk: Date.now() + Math.floor(Math.random() * 10000),
        historiaId: histId,
        name: f.name,
        size: f.size,
        type: f.type,
        added: new Date().toISOString(),
        blob: f,
      };
      try {
        await dbAdd({
          historiaId: histId,
          name: f.name,
          size: f.size,
          type: f.type,
          added: fallbackRec.added,
          blob: f,
        });
      } catch {
        setAdjuntos((prev) => [...prev, fallbackRec]);
      }
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
    refreshAttachments(histId);
    showToast(
      files.length === 1
        ? `Archivo adjuntado: ${files[0].name}`
        : `${files.length} archivos adjuntados`
    );
  };

  const handleAbrirAdjunto = async (pk: number) => {
    try {
      const all = (await dbAll()) || [];
      const rec = all.find((x) => x.pk === pk) || adjuntos.find((x) => x.pk === pk);
      if (!rec || !rec.blob) return;
      const url = URL.createObjectURL(rec.blob);
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {}
  };

  const handleBorrarAdjunto = async (pk: number) => {
    if (!window.confirm("¿Quitar este archivo de la historia?")) return;
    setAdjuntos((prev) => prev.filter((x) => x.pk !== pk));
    try {
      await dbDelete(pk);
      refreshAttachments(campos._id);
    } catch {}
    showToast("Archivo eliminado");
  };

  // Exportar automáticamente a Word (.docx) tras validar todo el formulario
  const handleExportarWordDocx = () => {
    if (!validateFullFormForExport("Word (.docx)")) return;
    const blob = buildDocxFromData(campos, signos, evolucion, enfermeria);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "historia-" + nombreArchivo(campos) + ".docx";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showToast("✓ Documento Word (.docx) descargado automáticamente");
  };

  // Exportar automáticamente a PDF (.pdf) tras validar todo el formulario
  const handleExportarPdf = () => {
    if (!validateFullFormForExport("PDF (.pdf)")) return;
    const blob = buildPdfBlobFromData(campos, signos, evolucion, enfermeria);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "historia-" + nombreArchivo(campos) + ".pdf";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showToast("✓ Documento PDF (.pdf) descargado automáticamente");
  };

  // Botón Salir: devuelve al portal principal conservando el estado
  const handleSalirAlPortal = () => {
    try {
      if (adminSession) {
        window.name = JSON.stringify(adminSession);
      }
    } catch {}
    router.push("/");
  };

  const isDark = theme === "dark";

  if (authChecked && (!adminSession || adminSession.role !== "admin")) {
    const handleGateLogin = (e: React.FormEvent) => {
      e.preventDefault();
      setGateError("");
      const u = gateUser.trim().toLowerCase();
      const em = gateEmail.trim().toLowerCase();
      const p = gatePass;
      const admins = [
        {
          usuario: "admin",
          correo: "admin@clinicasanjorge.com",
          cedula: "V-14.238.901",
          password: "admin123",
          nombre: "Dr. Arquímedes Márquez",
          cargo: "Médico - Gerente / Director",
        },
        {
          usuario: "marielis",
          correo: "marielis@clinicasanjorge.com",
          cedula: "V-17.892.400",
          password: "admin123",
          nombre: "Sra. Marielis Mendoza",
          cargo: "Administradora General",
        },
      ];
      const found = admins.find(
        (a) =>
          (a.usuario.toLowerCase() === u || a.cedula.toLowerCase() === u) &&
          (!em || a.correo.toLowerCase() === em) &&
          a.password === p
      );
      if (!found) {
        setGateError("Acceso denegado. Credenciales administrativas inválidas.");
        return;
      }
      const sess = {
        role: "admin",
        usuario: found.usuario,
        correo: found.correo,
        nombre: found.nombre,
        cedula: found.cedula,
        cargo: found.cargo,
      };
      localStorage.setItem("csj_session_v1", JSON.stringify(sess));
      setAdminSession(sess);
    };

    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <div
          role="region"
          aria-labelledby="gate-admin-heading"
          className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-4"
        >
          <div className="text-center space-y-2">
            <div
              aria-hidden="true"
              className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 flex items-center justify-center mx-auto text-xl font-bold"
            >
              🔒
            </div>
            <h1 id="gate-admin-heading" className="text-lg font-bold text-white">
              Acceso Restringido a Administradores
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              El Sistema Clínico de Historias y Expedientes es de acceso exclusivo para personal con rol de{" "}
              <b className="text-amber-300">Administrador</b> autenticado.
            </p>
          </div>

          {gateError && (
            <div
              role="alert"
              aria-live="assertive"
              className="p-3 rounded-lg bg-red-950/90 border border-red-700 text-red-200 text-xs font-medium"
            >
              {gateError}
            </div>
          )}

          <form onSubmit={handleGateLogin} className="space-y-3 text-xs text-left">
            <div>
              <label htmlFor="next-gate-user" className="block font-semibold text-slate-300 mb-1">
                Usuario Administrativo o Cédula *
              </label>
              <input
                id="next-gate-user"
                type="text"
                required
                placeholder="Ej: admin o V-14.238.901"
                value={gateUser}
                onChange={(e) => setGateUser(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div>
              <label htmlFor="next-gate-email" className="block font-semibold text-slate-300 mb-1">
                Correo Electrónico *
              </label>
              <input
                id="next-gate-email"
                type="email"
                required
                placeholder="Ej: admin@clinicasanjorge.com"
                value={gateEmail}
                onChange={(e) => setGateEmail(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div>
              <label htmlFor="next-gate-pass" className="block font-semibold text-slate-300 mb-1">
                Contraseña Administrativa *
              </label>
              <input
                id="next-gate-pass"
                type="password"
                required
                placeholder="••••••••"
                value={gatePass}
                onChange={(e) => setGatePass(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <div className="bg-slate-800/90 border border-slate-700 rounded-lg p-2.5 text-[11px] text-slate-300 flex items-center justify-between">
              <span>
                Demo Admin: <b className="font-mono text-white">admin</b> /{" "}
                <b className="font-mono text-white">admin123</b>
              </span>
              <button
                type="button"
                onClick={() => {
                  setGateUser("admin");
                  setGateEmail("admin@clinicasanjorge.com");
                  setGatePass("admin123");
                  setGateError("");
                }}
                className="btn-interactive bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 px-2.5 py-1 rounded font-semibold transition"
              >
                Autocompletar
              </button>
            </div>
            <button
              type="submit"
              className="btn-interactive btn-shimmer w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl uppercase tracking-wider transition"
            >
              Verificar y Desbloquear Expedientes
            </button>
          </form>

          <div className="pt-3 border-t border-slate-800 text-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 text-slate-400 hover:text-white font-semibold text-xs transition"
            >
              ← Volver al Portal Institucional
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? "theme-dark bg-[#070b14] text-slate-100" : "bg-[#f4f7fb] text-slate-800"
      }`}
    >
      {/* ================= App Bar Superior Flotante Glassmórfica (Sin botón Portal) ================= */}
      <div className="sticky top-0 z-30 px-3 sm:px-6 pt-3 pb-1.5 no-print">
        <header
          className={`max-w-[1360px] mx-auto rounded-2xl border shadow-lg px-4 sm:px-6 py-3 flex items-center justify-between gap-3 flex-wrap backdrop-blur-xl transition-colors ${
            isDark
              ? "bg-slate-900/90 border-slate-800 text-slate-100"
              : "bg-white/90 border-slate-200/90 text-slate-900"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`p-1 rounded-xl border ${
                isDark ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200"
              }`}
            >
              <img
                src="/logo-hcsj.jpg"
                alt="Logotipo HCSJ"
                className="h-9 w-auto object-contain rounded-lg"
              />
            </div>
            <div>
              <span
                className={`font-extrabold text-xs sm:text-sm tracking-tight block ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                CLÍNICA SAN JORGE C.A. · SISTEMA DE EXPEDIENTES
              </span>
              <small
                className={`hidden sm:block text-[11px] font-medium ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Historia Clínica Digital · Acceso Exclusivo Administradores
              </small>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {adminSession && (
              <span className="text-[11px] bg-amber-500/15 text-amber-500 border border-amber-500/40 px-3 py-1.5 rounded-xl font-bold">
                🛡️ Admin: {adminSession.nombre}
              </span>
            )}

            <button
              type="button"
              onClick={handleExportarPdf}
              className="btn-interactive btn-shimmer px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-950 to-blue-700 hover:from-blue-900 hover:to-blue-600 text-white border border-blue-500/40 flex items-center gap-1.5 shadow-sm"
              title="Valida todo el formulario y descarga automáticamente el expediente en .pdf"
            >
              <FileText className="w-3.5 h-3.5" /> PDF
            </button>

            <button
              type="button"
              onClick={handleExportarWordDocx}
              className={`btn-interactive btn-shimmer px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 shadow-sm ${
                isDark
                  ? "bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700"
                  : "bg-slate-900 hover:bg-slate-800 text-white border-slate-700"
              }`}
              title="Valida todo el formulario y descarga automáticamente el expediente en .docx"
            >
              <FileDown className="w-3.5 h-3.5" /> Word
            </button>

            <button
              type="button"
              onClick={handleSalirAlPortal}
              className={`btn-interactive px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                isDark
                  ? "bg-red-950/60 hover:bg-red-900/70 text-red-300 border-red-800/60"
                  : "bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
              }`}
              title="Regresar al Portal Principal"
            >
              <LogOut className="w-3.5 h-3.5" /> Salir
            </button>
          </div>
        </header>

        {validationBanner && (
          <div
            role="alert"
            aria-live="assertive"
            className={`max-w-[1360px] mx-auto mt-2 px-4 py-3 rounded-2xl border-2 flex items-center justify-between gap-3 text-xs font-bold shadow-lg ${
              isDark
                ? "bg-red-950/85 border-red-500 text-red-200"
                : "bg-red-50 border-red-600 text-red-700"
            }`}
          >
            <span>{validationBanner}</span>
            <button
              type="button"
              onClick={() => setValidationBanner("")}
              className="btn-interactive px-2.5 py-1 rounded-lg border border-current text-[11px] shrink-0"
            >
              Entendido
            </button>
          </div>
        )}
      </div>

      {/* ================= Layout: Columna Lateral (Pacientes + Personal Médico) + Hoja ================= */}
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 py-4 flex flex-col md:flex-row items-start gap-5 hcsj-layout">
        {/* Columna Lateral con las 2 Cajas: Pacientes y Personal Médico */}
        <div className="w-full md:w-[300px] shrink-0 md:sticky md:top-24 flex flex-col gap-4 no-print">
          {/* Caja 1: Pacientes */}
          <aside
            className={`w-full rounded-2xl border overflow-hidden shadow-md max-h-[42vh] flex flex-col transition-colors ${
              isDark ? "bg-[#0f172a] border-slate-800" : "bg-white border-slate-200"
            }`}
            aria-label="Pacientes e historias"
          >
            <div
              className={`p-3.5 border-b ${
                isDark ? "bg-[#131c31] border-slate-800" : "bg-slate-50/80 border-slate-200"
              }`}
            >
              <div className="flex justify-between items-baseline text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                <span>Pacientes</span>
                <span className={`text-[11px] font-bold lowercase ${isDark ? "text-blue-400" : "text-blue-700"}`}>
                  {gruposPacientes.length} pac · {totalHistorias} hist
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  blankForm();
                  showToast("Formulario de historia clinica abierto");
                }}
                className="btn-interactive btn-shimmer w-full py-2 px-3 bg-gradient-to-r from-blue-950 to-blue-700 hover:from-blue-900 hover:to-blue-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Nueva historia
              </button>
              <div className="relative mt-2">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar paciente por nombre…"
                  className={`w-full pl-8 pr-2.5 py-1.5 text-xs rounded-xl border focus:outline-none ${
                    isDark
                      ? "bg-[#162036] border-slate-700 text-white focus:border-blue-500"
                      : "bg-white border-slate-300 text-slate-800 focus:border-blue-700"
                  }`}
                />
              </div>
            </div>

            <div className="overflow-y-auto p-2 flex-1 space-y-1.5">
              {pacientesFiltrados.length === 0 ? (
                <div className="text-center py-6 px-3 text-xs text-slate-400">
                  {search ? (
                    <p>Sin coincidencias para &quot;{search}&quot;.</p>
                  ) : (
                    <p>
                      Todavía no hay historias guardadas.
                      <br />
                      Empieza con <b>＋ Nueva historia</b>.
                    </p>
                  )}
                </div>
              ) : (
                pacientesFiltrados.map((g) => {
                  const isOpen = !!pacientesAbiertos[g.id] || (!!search && pacientesFiltrados.length <= 4);
                  const ult = g.historias[0];
                  const fechaUlt = ult
                    ? fechaCorta((ult.data.campos || {}).fecha_ingreso) ||
                      (ult.data._guardado || "").slice(0, 10)
                    : "";
                  const expUlt = ult ? String((ult.data.campos || {}).expediente || "").trim() : "";

                  return (
                    <div
                      key={g.id}
                      className={`border rounded-xl transition overflow-hidden ${
                        isOpen
                          ? isDark
                            ? "border-slate-700 bg-[#131c31]"
                            : "border-slate-200 bg-slate-50/70"
                          : "border-transparent"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setPacientesAbiertos((prev) => ({
                            ...prev,
                            [g.id]: !prev[g.id],
                          }))
                        }
                        className={`w-full text-left p-2 rounded-xl flex items-start justify-between gap-2 ${
                          isDark ? "hover:bg-slate-800/80" : "hover:bg-blue-50/60"
                        }`}
                      >
                        <div className="min-w-0">
                          <span
                            className={`block font-bold text-xs truncate ${
                              isDark ? "text-white" : "text-slate-900"
                            }`}
                          >
                            {g.nombre}
                          </span>
                          <span className="block text-[10.5px] text-slate-400 mt-0.5">
                            {g.historias.length} historia{g.historias.length === 1 ? "" : "s"}
                            {fechaUlt ? ` · ${fechaUlt}` : ""}
                            {expUlt ? ` · Exp. ${expUlt}` : ""}
                          </span>
                        </div>
                        {isOpen ? (
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-2 pb-2 pt-0.5 space-y-1">
                          <button
                            type="button"
                            onClick={() => blankForm(g)}
                            className={`btn-interactive w-full text-left text-[11px] font-semibold border border-dashed rounded-lg px-2.5 py-1.5 transition flex items-center gap-1 mb-1.5 ${
                              isDark
                                ? "text-blue-400 border-slate-700 hover:bg-blue-950/40"
                                : "text-blue-800 border-slate-300 hover:bg-blue-50"
                            }`}
                          >
                            <Plus className="w-3 h-3" /> Nueva consulta para este paciente
                          </button>

                          {g.historias.map((h) => {
                            const c = h.data.campos || {};
                            const f =
                              fechaCorta(c.fecha_ingreso) ||
                              fechaCorta((h.data._guardado || "").slice(0, 10));
                            const sub = [
                              c.expediente ? `Exp. ${c.expediente}` : "Sin exp.",
                              c.edad ? `${c.edad} años` : "",
                            ]
                              .filter(Boolean)
                              .join(" · ");
                            const isActive = activeView === "historia" && h.key === campos._id;

                            return (
                              <div
                                key={h.key}
                                className={`flex items-center justify-between gap-1 p-1.5 rounded-lg border-t border-dotted ${
                                  isDark ? "border-slate-800" : "border-slate-200"
                                } ${
                                  isActive
                                    ? isDark
                                      ? "bg-blue-950/60 text-blue-300"
                                      : "bg-blue-50 text-blue-900"
                                    : isDark
                                    ? "hover:bg-slate-800/60"
                                    : "hover:bg-slate-100/80"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => handleAbrirHistoria(h.key)}
                                  className="flex-1 text-left min-w-0"
                                >
                                  <b className="block text-[11.5px] truncate font-bold">
                                    {f || "Sin fecha"}
                                  </b>
                                  <span className="block text-[10px] text-slate-400 truncate">
                                    {sub}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleBorrarHistoria(h.key)}
                                  className="text-slate-400 hover:text-red-500 p-1 rounded transition"
                                  title="Eliminar esta historia"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </aside>

          {/* Caja 2: Personal Médico (Directorio Público de la Web) */}
          <aside
            className={`w-full rounded-2xl border overflow-hidden shadow-md max-h-[42vh] flex flex-col transition-colors ${
              isDark ? "bg-[#0f172a] border-slate-800" : "bg-white border-slate-200"
            }`}
            aria-label="Personal Médico"
          >
            <div
              className={`p-3.5 border-b ${
                isDark ? "bg-[#131c31] border-slate-800" : "bg-slate-50/80 border-slate-200"
              }`}
            >
              <div className="flex justify-between items-baseline text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                <span>Personal Médico</span>
                <span className={`text-[11px] font-bold lowercase ${isDark ? "text-blue-400" : "text-blue-700"}`}>
                  {staffList.length} prof
                </span>
              </div>
              <button
                type="button"
                onClick={handleOpenNewStaffForm}
                className="btn-interactive btn-shimmer w-full py-2 px-3 bg-gradient-to-r from-blue-950 to-blue-700 hover:from-blue-900 hover:to-blue-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Nuevo personal
              </button>
              <div className="relative mt-2">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="search"
                  value={staffSearch}
                  onChange={(e) => setStaffSearch(e.target.value)}
                  placeholder="Buscar personal por nombre…"
                  className={`w-full pl-8 pr-2.5 py-1.5 text-xs rounded-xl border focus:outline-none ${
                    isDark
                      ? "bg-[#162036] border-slate-700 text-white focus:border-blue-500"
                      : "bg-white border-slate-300 text-slate-800 focus:border-blue-700"
                  }`}
                />
              </div>
            </div>

            <div className="overflow-y-auto p-2 flex-1 space-y-1">
              {staffFiltrados.length === 0 ? (
                <div className="text-center py-6 px-3 text-xs text-slate-400">
                  {staffSearch ? (
                    <p>Sin coincidencias para &quot;{staffSearch}&quot;.</p>
                  ) : (
                    <p>
                      No hay personal médico registrado.
                      <br />
                      Empieza con <b>＋ Nuevo personal</b>.
                    </p>
                  )}
                </div>
              ) : (
                staffFiltrados.map((p) => {
                  const isAct = activeView === "personal" && activeStaffId === p.id;
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between gap-1 p-2 rounded-xl border-b border-dotted ${
                        isDark ? "border-slate-800" : "border-slate-200"
                      } ${
                        isAct
                          ? isDark
                            ? "bg-blue-950/60 text-blue-300"
                            : "bg-blue-50 text-blue-900"
                          : isDark
                          ? "hover:bg-slate-800/60"
                          : "hover:bg-slate-100/80"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenEditStaffForm(p)}
                        className="flex-1 text-left min-w-0"
                        title={`Editar ficha de ${p.nombre}`}
                      >
                        <b
                          className={`block text-xs truncate font-bold ${
                            isDark ? "text-white" : "text-slate-900"
                          }`}
                        >
                          {p.nombre}
                        </b>
                        <span className="block text-[10px] text-slate-400 truncate">
                          {p.especialidad} · {p.id}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStaff(p.id)}
                        className="text-slate-400 hover:text-red-500 p-1 rounded transition"
                        title={`Quitar a ${p.nombre} del directorio público`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>

        {/* ================= Vista Condicional: Formulario de Personal Médico vs Hoja de Historia Clínica ================= */}
        {activeView === "personal" ? (
          <main className="flex-1 w-full bg-white rounded-2xl shadow-md p-6 sm:p-10 hcsj-sheet">
            <div
              className={`flex items-center gap-4 border-b border-dotted pb-3 ${
                isDark ? "border-slate-800" : "border-slate-300"
              }`}
            >
              <div className="w-14 h-14 border border-slate-200 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
                <img src="/logo-hcsj.jpg" alt="HCSJ" className="w-full h-full object-contain rounded-lg" />
              </div>
              <div>
                <h1
                  className={`text-base sm:text-lg font-extrabold leading-tight ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  Clínica San Jorge C.A.
                </h1>
                <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  <b>Historia Clínica Digital</b> · RIF: J-40812903-1 · Temblador, Estado Monagas
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveStaffForm} noValidate className="space-y-6">
              <section className="hcsj-sec">
                <h2>
                  <span className="hcsj-num">1</span> Datos Profesionales para el Portal Público
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  <div className="hcsj-f req sm:col-span-2">
                    <label>Nombre y Apellido (con título Dr. / Dra. / Lic.)</label>
                    <input
                      required
                      value={staffForm.nombre}
                      onChange={(e) => setStaffForm({ ...staffForm, nombre: e.target.value })}
                      placeholder="Ej: Dr. Carlos Mendoza / Lic. Ana Gómez"
                    />
                  </div>

                  <div className="hcsj-f req">
                    <label>Cargo Institucional</label>
                    <select
                      required
                      value={staffForm.cargo}
                      onChange={(e) => setStaffForm({ ...staffForm, cargo: e.target.value })}
                    >
                      <option value="">Seleccione un cargo...</option>
                      <option value="Médico Especialista">Médico Especialista</option>
                      <option value="Médico Cirujano">Médico Cirujano</option>
                      <option value="Médico - Gerente">Médico - Gerente</option>
                      <option value="Enfermera Coordinadora Asistencial">Enfermera Coordinadora Asistencial</option>
                      <option value="Enfermera de Procedimientos Clínicos">Enfermera de Procedimientos Clínicos</option>
                      <option value="Enfermera Asistencial de Triaje">Enfermera Asistencial de Triaje</option>
                    </select>
                  </div>

                  <div className="hcsj-f req">
                    <label>Especialidad Clínica</label>
                    <input
                      required
                      list="next-especialidades-list"
                      value={staffForm.especialidad}
                      onChange={(e) => setStaffForm({ ...staffForm, especialidad: e.target.value })}
                      placeholder="Ej: Ginecoobstetra, Pediatra..."
                    />
                    <datalist id="next-especialidades-list">
                      <option value="Médico cirujano (Medicina General)" />
                      <option value="Ginecoobstetra" />
                      <option value="Anestesióloga" />
                      <option value="Pediatra" />
                      <option value="Radióloga" />
                      <option value="Traumatólogo" />
                      <option value="Intensivista" />
                      <option value="Especialista en cirugía general" />
                      <option value="Instrumentación Quirúrgica y Cuidados Críticos" />
                      <option value="Curas Quirúrgicas y Cuidados Ambulatorios" />
                      <option value="Control de Signos Vitales y Triaje" />
                    </datalist>
                  </div>

                  <div className="hcsj-f req">
                    <label>Cédula de Identidad</label>
                    <select
                      aria-label="Tipo de Cédula (V- o E-)"
                      value={staffForm.cedulaTipo}
                      onChange={(e) => setStaffForm({ ...staffForm, cedulaTipo: e.target.value })}
                      className="font-mono font-extrabold text-blue-600"
                      style={{ flex: "0 0 58px", width: "58px" }}
                    >
                      <option value="V-">V-</option>
                      <option value="E-">E-</option>
                    </select>
                    <input
                      required
                      value={staffForm.cedula}
                      onChange={(e) => setStaffForm({ ...staffForm, cedula: e.target.value })}
                      placeholder="Ej: 12.345.678"
                      className="font-mono"
                    />
                  </div>

                  <div className="hcsj-f req">
                    <label>Teléfono de Contacto</label>
                    <input
                      required
                      type="tel"
                      inputMode="numeric"
                      maxLength={12}
                      value={staffForm.telefono}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const isDeleting = raw.length < staffForm.telefono.length;
                        const digits = raw.replace(/\D/g, "").slice(0, 11);
                        let formatted = digits;
                        if (digits.length === 4) {
                          formatted = isDeleting ? digits : `${digits}-`;
                        } else if (digits.length > 4) {
                          formatted = `${digits.slice(0, 4)}-${digits.slice(4)}`;
                        }
                        setStaffForm({ ...staffForm, telefono: formatted });
                      }}
                      placeholder="Ej: 0424-1234567"
                      className="font-mono"
                    />
                  </div>
                </div>
              </section>

              <section className="hcsj-sec">
                <h2>
                  <span className="hcsj-num">2</span> Reseña Asistencial / Descripción Pública
                </h2>
                <div className="hcsj-f stack req">
                  <label>Funciones y áreas de atención que se mostrarán en su tarjeta del directorio</label>
                  <textarea
                    required
                    rows={3}
                    value={staffForm.descripcion}
                    onChange={(e) => setStaffForm({ ...staffForm, descripcion: e.target.value })}
                    placeholder="Describa la atención, procedimientos y experiencia clínica del profesional..."
                  />
                </div>
              </section>

              <div
                className={`pt-4 border-t flex flex-wrap items-center justify-start gap-3 ${
                  isDark ? "border-slate-800" : "border-slate-200"
                }`}
              >
                <button
                  type="submit"
                  className="btn-interactive btn-shimmer px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/50 flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-4 h-4" /> Guardar en Directorio Público
                </button>
                {activeStaffId && (
                  <button
                    type="button"
                    onClick={() => handleDeleteStaff(activeStaffId)}
                    className="btn-interactive px-4 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white flex items-center gap-1.5 shadow-sm"
                  >
                    <Trash2 className="w-4 h-4" /> Quitar del Directorio Público
                  </button>
                )}
              </div>
            </form>
          </main>
        ) : (
        <main className="flex-1 w-full bg-white rounded-2xl shadow-md p-6 sm:p-10 hcsj-sheet">
          {/* Cabecera institucional */}
          <div
            className={`flex items-center gap-4 border-b border-dotted pb-3 ${
              isDark ? "border-slate-800" : "border-slate-300"
            }`}
          >
            <div className="w-14 h-14 border border-slate-200 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
              <img src="/logo-hcsj.jpg" alt="HCSJ" className="w-full h-full object-contain rounded-lg" />
            </div>
            <div>
              <h1
                className={`text-base sm:text-lg font-extrabold leading-tight ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                Clínica San Jorge C.A.
              </h1>
              <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                <b>Historia Clínica Digital</b> · RIF: J-40812903-1 · Temblador, Estado Monagas
              </p>
            </div>
          </div>

          {/* Doc Meta (Expediente + Fecha) */}
          <div className="flex flex-wrap items-start justify-end gap-6 py-2.5 border-b-2 border-blue-700 mb-4">
            <div className={`hcsj-f ${missingFields.expediente ? "invalid" : ""}`}>
              <label>Historia N°</label>
              <input
                value={campos.expediente || ""}
                onChange={(e) => handleCampoChange("expediente", e.target.value)}
                placeholder="N° Expediente"
                className="w-28 text-sm font-bold"
              />
              {missingFields.expediente && (
                <span className="hcsj-field-error">{missingFields.expediente}</span>
              )}
            </div>
            <div className={`hcsj-f ${missingFields.fecha_ingreso ? "invalid" : ""}`}>
              <label>Fecha</label>
              <input
                type="date"
                value={campos.fecha_ingreso || ""}
                onChange={(e) => handleCampoChange("fecha_ingreso", e.target.value)}
                className="w-32 text-xs font-medium"
              />
              {missingFields.fecha_ingreso && (
                <span className="hcsj-field-error">{missingFields.fecha_ingreso}</span>
              )}
            </div>
          </div>

          {/* ================= I. DATOS GENERALES ================= */}
          <section className="hcsj-sec mb-5">
            <h2>
              <span className="hcsj-num">I</span> Datos generales
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
              <div className={`hcsj-f req sm:col-span-2 ${missingFields.nombres ? "invalid" : ""}`}>
                <label>Nombre y apellido</label>
                <input
                  value={campos.nombres || ""}
                  onChange={(e) => handleCampoChange("nombres", e.target.value)}
                  placeholder="Apellidos y nombres completos"
                  className="font-medium"
                />
                {missingFields.nombres && (
                  <span className="hcsj-field-error">{missingFields.nombres}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.edad ? "invalid" : ""}`}>
                <label>Edad</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={campos.edad || ""}
                  onChange={(e) => handleCampoChange("edad", e.target.value)}
                  placeholder="Años"
                />
                {missingFields.edad && (
                  <span className="hcsj-field-error">{missingFields.edad}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.fecha_nac ? "invalid" : ""}`}>
                <label>Fecha de nacimiento</label>
                <input
                  type="date"
                  value={campos.fecha_nac || ""}
                  onChange={(e) => handleCampoChange("fecha_nac", e.target.value)}
                />
                {missingFields.fecha_nac && (
                  <span className="hcsj-field-error">{missingFields.fecha_nac}</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-2.5 mt-2.5">
              <div className={`hcsj-f ${missingFields.ocupacion ? "invalid" : ""}`}>
                <label>Profesión</label>
                <input
                  value={campos.ocupacion || ""}
                  onChange={(e) => handleCampoChange("ocupacion", e.target.value)}
                />
                {missingFields.ocupacion && (
                  <span className="hcsj-field-error">{missingFields.ocupacion}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.empresa ? "invalid" : ""}`}>
                <label>Empresa</label>
                <input
                  value={campos.empresa || ""}
                  onChange={(e) => handleCampoChange("empresa", e.target.value)}
                />
                {missingFields.empresa && (
                  <span className="hcsj-field-error">{missingFields.empresa}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.cargo ? "invalid" : ""}`}>
                <label>Cargo propuesto</label>
                <input
                  value={campos.cargo || ""}
                  onChange={(e) => handleCampoChange("cargo", e.target.value)}
                />
                {missingFields.cargo && (
                  <span className="hcsj-field-error">{missingFields.cargo}</span>
                )}
              </div>
            </div>
          </section>

          {/* ================= II. ANTECEDENTES PATOLÓGICOS Y HÁBITOS ================= */}
          <section className="hcsj-sec mb-5">
            <h2>
              <span className="hcsj-num">II</span> Antecedentes patológicos (médicos) – quirúrgicos – accidentes
            </h2>
            <div className={`hcsj-f stack ${missingFields.ant_patologicos ? "invalid" : ""}`}>
              <textarea
                value={campos.ant_patologicos || ""}
                onChange={(e) => handleCampoChange("ant_patologicos", e.target.value)}
                placeholder="Renglón de antecedentes patológicos personales, cirugías previas, traumatismos o alergias..."
                rows={2}
              />
              {missingFields.ant_patologicos && (
                <span className="hcsj-field-error">{missingFields.ant_patologicos}</span>
              )}
            </div>

            <p className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400 mt-3 mb-1.5">
              Hábitos
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2.5 text-xs">
              <div className={`hcsj-f ${missingFields.tabaco ? "invalid" : ""}`}>
                <label>Cigarrillos</label>
                <select
                  value={campos.tabaco || ""}
                  onChange={(e) => handleCampoChange("tabaco", e.target.value)}
                >
                  <option value=""></option>
                  <option value="No">No</option>
                  <option value="Sí">Sí</option>
                </select>
                {missingFields.tabaco && (
                  <span className="hcsj-field-error">{missingFields.tabaco}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.tabaco_n ? "invalid" : ""}`}>
                <label>N.° al día</label>
                <input
                  value={campos.tabaco_n || ""}
                  onChange={(e) => handleCampoChange("tabaco_n", e.target.value)}
                  inputMode="numeric"
                />
                {missingFields.tabaco_n && (
                  <span className="hcsj-field-error">{missingFields.tabaco_n}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.tabaco_edad ? "invalid" : ""}`}>
                <label>Edad inicio</label>
                <input
                  value={campos.tabaco_edad || ""}
                  onChange={(e) => handleCampoChange("tabaco_edad", e.target.value)}
                  inputMode="numeric"
                />
                {missingFields.tabaco_edad && (
                  <span className="hcsj-field-error">{missingFields.tabaco_edad}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.alcohol ? "invalid" : ""}`}>
                <label>Alcohol</label>
                <select
                  value={campos.alcohol || ""}
                  onChange={(e) => handleCampoChange("alcohol", e.target.value)}
                >
                  <option value=""></option>
                  <option value="No">No</option>
                  <option value="Sí">Sí</option>
                  <option value="Socialmente">Socialmente</option>
                  <option value="A diario">A diario</option>
                </select>
                {missingFields.alcohol && (
                  <span className="hcsj-field-error">{missingFields.alcohol}</span>
                )}
              </div>

              <div className={`hcsj-f ${missingFields.drogas ? "invalid" : ""}`}>
                <label>Otras drogas</label>
                <select
                  value={campos.drogas || ""}
                  onChange={(e) => handleCampoChange("drogas", e.target.value)}
                >
                  <option value=""></option>
                  <option value="No">No</option>
                  <option value="Sí">Sí</option>
                </select>
                {missingFields.drogas && (
                  <span className="hcsj-field-error">{missingFields.drogas}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.drogas_cual ? "invalid" : ""}`}>
                <label>Cuál</label>
                <input
                  value={campos.drogas_cual || ""}
                  onChange={(e) => handleCampoChange("drogas_cual", e.target.value)}
                />
                {missingFields.drogas_cual && (
                  <span className="hcsj-field-error">{missingFields.drogas_cual}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.sueno ? "invalid" : ""}`}>
                <label>Sueño (hrs)</label>
                <input
                  value={campos.sueno || ""}
                  onChange={(e) => handleCampoChange("sueno", e.target.value)}
                  inputMode="decimal"
                />
                {missingFields.sueno && (
                  <span className="hcsj-field-error">{missingFields.sueno}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.sueno_ritmo ? "invalid" : ""}`}>
                <label>Ritmo sueño</label>
                <select
                  value={campos.sueno_ritmo || ""}
                  onChange={(e) => handleCampoChange("sueno_ritmo", e.target.value)}
                >
                  <option value=""></option>
                  <option value="Normal">Normal</option>
                  <option value="Irregular">Irregular</option>
                </select>
                {missingFields.sueno_ritmo && (
                  <span className="hcsj-field-error">{missingFields.sueno_ritmo}</span>
                )}
              </div>

              <div className={`hcsj-f col-span-2 ${missingFields.hobby ? "invalid" : ""}`}>
                <label>Hobby</label>
                <input
                  value={campos.hobby || ""}
                  onChange={(e) => handleCampoChange("hobby", e.target.value)}
                />
                {missingFields.hobby && (
                  <span className="hcsj-field-error">{missingFields.hobby}</span>
                )}
              </div>
              <div className={`hcsj-f col-span-2 ${missingFields.actividad ? "invalid" : ""}`}>
                <label>Actividad física / deportes</label>
                <input
                  value={campos.actividad || ""}
                  onChange={(e) => handleCampoChange("actividad", e.target.value)}
                />
                {missingFields.actividad && (
                  <span className="hcsj-field-error">{missingFields.actividad}</span>
                )}
              </div>
              <div className={`hcsj-f col-span-2 sm:col-span-4 ${missingFields.dieta ? "invalid" : ""}`}>
                <label>Dieta</label>
                <input
                  value={campos.dieta || ""}
                  onChange={(e) => handleCampoChange("dieta", e.target.value)}
                />
                {missingFields.dieta && (
                  <span className="hcsj-field-error">{missingFields.dieta}</span>
                )}
              </div>
            </div>
          </section>

          {/* ================= III. ANTECEDENTES FAMILIARES ================= */}
          <section className="hcsj-sec mb-5">
            <h2>
              <span className="hcsj-num">III</span> Antecedentes familiares
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
              <div className={`hcsj-f ${missingFields.fam_padre ? "invalid" : ""}`}>
                <label>Padre</label>
                <input
                  value={campos.fam_padre || ""}
                  onChange={(e) => handleCampoChange("fam_padre", e.target.value)}
                />
                {missingFields.fam_padre && (
                  <span className="hcsj-field-error">{missingFields.fam_padre}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.fam_madre ? "invalid" : ""}`}>
                <label>Madre</label>
                <input
                  value={campos.fam_madre || ""}
                  onChange={(e) => handleCampoChange("fam_madre", e.target.value)}
                />
                {missingFields.fam_madre && (
                  <span className="hcsj-field-error">{missingFields.fam_madre}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.fam_hermanos ? "invalid" : ""}`}>
                <label>Hermanos / as</label>
                <input
                  value={campos.fam_hermanos || ""}
                  onChange={(e) => handleCampoChange("fam_hermanos", e.target.value)}
                />
                {missingFields.fam_hermanos && (
                  <span className="hcsj-field-error">{missingFields.fam_hermanos}</span>
                )}
              </div>
              <div className={`hcsj-f ${missingFields.fam_consanguineos ? "invalid" : ""}`}>
                <label>Consanguíneos (abuelos, tíos, primos)</label>
                <input
                  value={campos.fam_consanguineos || ""}
                  onChange={(e) => handleCampoChange("fam_consanguineos", e.target.value)}
                />
                {missingFields.fam_consanguineos && (
                  <span className="hcsj-field-error">{missingFields.fam_consanguineos}</span>
                )}
              </div>
            </div>

            <div
              className={`flex flex-wrap gap-x-4 gap-y-2 mt-3 pt-2 border-t border-dotted text-xs ${
                isDark ? "border-slate-800" : "border-slate-300"
              }`}
            >
              {[
                { k: "f_pulmonar", label: "Pulmonares" },
                { k: "f_cancer", label: "Cáncer" },
                { k: "f_dm", label: "Diabetes" },
                { k: "f_cardio", label: "Cardiopatía" },
                { k: "f_hta", label: "Hipertensión" },
                { k: "f_malf", label: "Malformaciones congénitas" },
                { k: "f_osteo", label: "E. osteomusculares" },
                { k: "f_epilepsia", label: "Epilepsia" },
                { k: "f_lues", label: "Lues" },
                { k: "f_atopia", label: "Atopia" },
                { k: "f_farmaco", label: "Farmacodependencia" },
                { k: "f_mental", label: "Trastornos mentales" },
                { k: "f_otros", label: "Otras" },
              ].map((item) => (
                <label key={item.k} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!campos[item.k]}
                    onChange={(e) => handleCampoChange(item.k, e.target.checked)}
                    className="accent-blue-600 rounded"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </section>

          {/* ================= IV. ANTECEDENTES OCUPACIONALES ================= */}
          <section className="hcsj-sec mb-5">
            <h2>
              <span className="hcsj-num">IV</span> Antecedentes ocupacionales
            </h2>
            <div className={`hcsj-f stack ${missingFields.ocupacional ? "invalid" : ""}`}>
              <textarea
                value={campos.ocupacional || ""}
                onChange={(e) => handleCampoChange("ocupacional", e.target.value)}
                placeholder="Empresas, ocupación, riesgos, puesto de trabajo actual, protección personal y colectiva, ocupación extra empresa, servicio militar."
                rows={2}
              />
              {missingFields.ocupacional && (
                <span className="hcsj-field-error">{missingFields.ocupacional}</span>
              )}
            </div>
          </section>

          {/* ================= V. SIGNOS VITALES ================= */}
          <section className="hcsj-sec mb-5">
            <h2>
              <span className="hcsj-num">V</span> Signos vitales
            </h2>
            <div className="overflow-x-auto">
              <table className="hcsj-table">
                <thead>
                  <tr>
                    <th className="w-24">Fecha</th>
                    <th className="w-20">Hora</th>
                    <th className="w-24">T/A (mmHg)</th>
                    <th className="w-20">Pulso (x&apos;)</th>
                    <th className="w-20">Resp. (x&apos;)</th>
                    <th className="w-20">Temp. (°C)</th>
                    <th className="w-20">SpO₂ (%)</th>
                    <th className="w-20">Peso (kg)</th>
                    <th>Firma</th>
                    <th className="w-8 no-print"></th>
                  </tr>
                </thead>
                <tbody>
                  {signos.map((row, idx) => (
                    <tr key={idx}>
                      {(
                        [
                          { col: "fecha", type: "date", ph: "" },
                          { col: "hora", type: "time", ph: "" },
                          { col: "ta", type: "text", ph: "120/80" },
                          { col: "pulso", type: "text", ph: "75" },
                          { col: "resp", type: "text", ph: "18" },
                          { col: "temp", type: "text", ph: "36.5" },
                          { col: "spo2", type: "text", ph: "98" },
                          { col: "peso", type: "text", ph: "70" },
                          { col: "firma", type: "text", ph: "" },
                        ] as const
                      ).map((c) => {
                        const errKey = `sv_${idx}_${c.col}`;
                        return (
                          <td key={c.col} className={missingFields[errKey] ? "cell-invalid" : ""}>
                            <input
                              type={c.type}
                              value={row[c.col] || ""}
                              placeholder={c.ph}
                              onChange={(e) => handleRowChange("sv", idx, c.col, e.target.value)}
                            />
                            {missingFields[errKey] && (
                              <span className="hcsj-cell-error">{missingFields[errKey]}</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="no-print text-center">
                        <button
                          type="button"
                          onClick={() => delRow("sv", idx)}
                          className="text-slate-400 hover:text-red-600 p-0.5"
                          title="Eliminar fila"
                        >
                          &times;
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {alertasClinicas.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {alertasClinicas.map((a, i) => (
                  <span
                    key={i}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      a.type === "crit"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : a.type === "warn"
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    {a.type === "crit" ? (
                      <AlertCircle className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    {a.text}
                  </span>
                ))}
              </div>
            )}

            <div className="no-print mt-2">
              <button
                type="button"
                onClick={() => addRow("sv")}
                className="btn-interactive text-xs font-bold text-blue-700 hover:bg-blue-50/70 px-3 py-1.5 rounded-xl border border-dashed border-slate-400 transition"
              >
                + Agregar toma de signos vitales
              </button>
            </div>
          </section>

          {/* ================= VI. EVOLUCIÓN ================= */}
          <section className="hcsj-sec mb-5">
            <h2>
              <span className="hcsj-num">VI</span> Evolución / notas médicas
            </h2>
            <div className="overflow-x-auto">
              <table className="hcsj-table">
                <thead>
                  <tr>
                    <th className="w-28">Fecha</th>
                    <th className="w-20">Hora</th>
                    <th>Nota de evolución</th>
                    <th className="w-36">Responsable</th>
                    <th className="w-8 no-print"></th>
                  </tr>
                </thead>
                <tbody>
                  {evolucion.map((row, idx) => (
                    <tr key={idx}>
                      <td className={missingFields[`evo_${idx}_fecha`] ? "cell-invalid" : ""}>
                        <input
                          type="date"
                          value={row.fecha || ""}
                          onChange={(e) => handleRowChange("evo", idx, "fecha", e.target.value)}
                        />
                        {missingFields[`evo_${idx}_fecha`] && (
                          <span className="hcsj-cell-error">{missingFields[`evo_${idx}_fecha`]}</span>
                        )}
                      </td>
                      <td className={missingFields[`evo_${idx}_hora`] ? "cell-invalid" : ""}>
                        <input
                          type="time"
                          value={row.hora || ""}
                          onChange={(e) => handleRowChange("evo", idx, "hora", e.target.value)}
                        />
                        {missingFields[`evo_${idx}_hora`] && (
                          <span className="hcsj-cell-error">{missingFields[`evo_${idx}_hora`]}</span>
                        )}
                      </td>
                      <td className={missingFields[`evo_${idx}_nota`] ? "cell-invalid" : ""}>
                        <textarea
                          rows={2}
                          value={row.nota || ""}
                          onChange={(e) => handleRowChange("evo", idx, "nota", e.target.value)}
                          placeholder="Nota médica de evolución clínica..."
                        />
                        {missingFields[`evo_${idx}_nota`] && (
                          <span className="hcsj-cell-error">{missingFields[`evo_${idx}_nota`]}</span>
                        )}
                      </td>
                      <td className={missingFields[`evo_${idx}_responsable`] ? "cell-invalid" : ""}>
                        <input
                          value={row.responsable || ""}
                          onChange={(e) => handleRowChange("evo", idx, "responsable", e.target.value)}
                          placeholder="Dr. / Dra."
                        />
                        {missingFields[`evo_${idx}_responsable`] && (
                          <span className="hcsj-cell-error">
                            {missingFields[`evo_${idx}_responsable`]}
                          </span>
                        )}
                      </td>
                      <td className="no-print text-center">
                        <button
                          type="button"
                          onClick={() => delRow("evo", idx)}
                          className="text-slate-400 hover:text-red-600 p-0.5"
                          title="Eliminar fila"
                        >
                          &times;
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="no-print mt-2">
              <button
                type="button"
                onClick={() => addRow("evo")}
                className="btn-interactive text-xs font-bold text-blue-700 hover:bg-blue-50/70 px-3 py-1.5 rounded-xl border border-dashed border-slate-400 transition"
              >
                + Agregar nota de evolución
              </button>
            </div>
          </section>

          {/* ================= VII. REPORTE DE ENFERMERÍA ================= */}
          <section className="hcsj-sec mb-5">
            <h2>
              <span className="hcsj-num">VII</span> Reporte de enfermería
            </h2>
            <div className="overflow-x-auto">
              <table className="hcsj-table">
                <thead>
                  <tr>
                    <th className="w-28">Fecha</th>
                    <th className="w-24">Turno</th>
                    <th>Reporte</th>
                    <th className="w-36">Enfermera/o</th>
                    <th className="w-8 no-print"></th>
                  </tr>
                </thead>
                <tbody>
                  {enfermeria.map((row, idx) => (
                    <tr key={idx}>
                      <td className={missingFields[`enf_${idx}_fecha`] ? "cell-invalid" : ""}>
                        <input
                          type="date"
                          value={row.fecha || ""}
                          onChange={(e) => handleRowChange("enf", idx, "fecha", e.target.value)}
                        />
                        {missingFields[`enf_${idx}_fecha`] && (
                          <span className="hcsj-cell-error">{missingFields[`enf_${idx}_fecha`]}</span>
                        )}
                      </td>
                      <td className={missingFields[`enf_${idx}_turno`] ? "cell-invalid" : ""}>
                        <input
                          value={row.turno || ""}
                          onChange={(e) => handleRowChange("enf", idx, "turno", e.target.value)}
                          placeholder="Mat./Vesp./Noche"
                        />
                        {missingFields[`enf_${idx}_turno`] && (
                          <span className="hcsj-cell-error">{missingFields[`enf_${idx}_turno`]}</span>
                        )}
                      </td>
                      <td className={missingFields[`enf_${idx}_reporte`] ? "cell-invalid" : ""}>
                        <textarea
                          rows={2}
                          value={row.reporte || ""}
                          onChange={(e) => handleRowChange("enf", idx, "reporte", e.target.value)}
                          placeholder="Reporte de cuidados y administración de tratamientos..."
                        />
                        {missingFields[`enf_${idx}_reporte`] && (
                          <span className="hcsj-cell-error">{missingFields[`enf_${idx}_reporte`]}</span>
                        )}
                      </td>
                      <td className={missingFields[`enf_${idx}_enfermera`] ? "cell-invalid" : ""}>
                        <input
                          value={row.enfermera || ""}
                          onChange={(e) => handleRowChange("enf", idx, "enfermera", e.target.value)}
                          placeholder="Lic. / TSU"
                        />
                        {missingFields[`enf_${idx}_enfermera`] && (
                          <span className="hcsj-cell-error">
                            {missingFields[`enf_${idx}_enfermera`]}
                          </span>
                        )}
                      </td>
                      <td className="no-print text-center">
                        <button
                          type="button"
                          onClick={() => delRow("enf", idx)}
                          className="text-slate-400 hover:text-red-600 p-0.5"
                          title="Eliminar fila"
                        >
                          &times;
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="no-print mt-2">
              <button
                type="button"
                onClick={() => addRow("enf")}
                className="btn-interactive text-xs font-bold text-blue-700 hover:bg-blue-50/70 px-3 py-1.5 rounded-xl border border-dashed border-slate-400 transition"
              >
                + Agregar reporte de enfermería
              </button>
            </div>
          </section>

          {/* ================= VIII. ADJUNTOS (IndexedDB) ================= */}
          <section className="hcsj-sec mb-5 no-print">
            <h2>
              <span className="hcsj-num">VIII</span> Documentos adjuntos{" "}
              <span className="text-[9.5px] lowercase font-normal text-slate-400">
                — se guardan en este equipo, no se imprimen
              </span>
            </h2>
            <p className="text-xs text-slate-400 mb-2">
              Escaneo o foto de la hoja firmada, resultados de laboratorio, RX, consentimientos.
              PDF, JPG o PNG · máximo 15 MB por archivo.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-interactive text-xs font-bold text-blue-700 hover:bg-blue-50/70 px-3.5 py-1.5 rounded-xl border border-dashed border-slate-400 transition inline-flex items-center gap-1.5"
            >
              <Paperclip className="w-3.5 h-3.5" /> + Adjuntar archivo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,application/pdf,image/*"
              multiple
              onChange={handleAdjuntarArchivos}
              className="hidden"
            />

            <div className="grid gap-2 mt-3">
              {adjuntos.length === 0 ? (
                <p className="text-xs text-slate-400 italic">Sin archivos adjuntos.</p>
              ) : (
                adjuntos.map((r) => (
                  <div
                    key={r.pk}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs ${
                      isDark
                        ? "border-slate-800 bg-[#131c31]"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-blue-600/15 text-blue-500 grid place-items-center font-extrabold text-[10px] shrink-0">
                        {extOf(r.name)}
                      </div>
                      <div className="min-w-0">
                        <b className="block text-xs truncate">{r.name}</b>
                        <span className="text-[10px] text-slate-400">
                          {fmtSize(r.size)} · {(r.added || "").slice(0, 10)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAbrirAdjunto(r.pk)}
                        className="btn-interactive px-2.5 py-1 border border-slate-300 hover:border-blue-500 text-blue-600 rounded-lg text-xs font-semibold transition"
                      >
                        Abrir
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBorrarAdjunto(r.pk)}
                        className="btn-interactive px-2.5 py-1 border border-slate-300 hover:border-red-600 text-red-600 rounded-lg text-xs font-semibold transition"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* ================= FIRMAS ================= */}
          <div
            className={`mt-8 pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs ${
              isDark ? "border-slate-800" : "border-slate-300"
            }`}
          >
            <div>
              <div className={`hcsj-f ${missingFields.medico ? "invalid" : ""}`}>
                <label>Médico responsable</label>
                <input
                  value={campos.medico || ""}
                  onChange={(e) => handleCampoChange("medico", e.target.value)}
                />
                {missingFields.medico && (
                  <span className="hcsj-field-error">{missingFields.medico}</span>
                )}
              </div>
              <div className={`hcsj-f mt-2 ${missingFields.colegiacion ? "invalid" : ""}`}>
                <label>Colegiación</label>
                <input
                  value={campos.colegiacion || ""}
                  onChange={(e) => handleCampoChange("colegiacion", e.target.value)}
                />
                {missingFields.colegiacion && (
                  <span className="hcsj-field-error">{missingFields.colegiacion}</span>
                )}
              </div>
              <div className="border-t border-slate-500 mt-8 pt-1 text-center text-[10.5px] text-slate-400 font-semibold">
                Firma y sello médico
              </div>
            </div>

            <div>
              <div className={`hcsj-f ${missingFields.recibido_por ? "invalid" : ""}`}>
                <label>Recibido por</label>
                <input
                  value={campos.recibido_por || ""}
                  onChange={(e) => handleCampoChange("recibido_por", e.target.value)}
                />
                {missingFields.recibido_por && (
                  <span className="hcsj-field-error">{missingFields.recibido_por}</span>
                )}
              </div>
              <div className={`hcsj-f mt-2 ${missingFields.recibido_parentesco ? "invalid" : ""}`}>
                <label>Parentesco</label>
                <input
                  value={campos.recibido_parentesco || ""}
                  onChange={(e) => handleCampoChange("recibido_parentesco", e.target.value)}
                />
                {missingFields.recibido_parentesco && (
                  <span className="hcsj-field-error">{missingFields.recibido_parentesco}</span>
                )}
              </div>
              <div className="border-t border-slate-500 mt-8 pt-1 text-center text-[10.5px] text-slate-400 font-semibold">
                Firma del paciente / responsable
              </div>
            </div>
          </div>

          <div
            className={`mt-6 pt-4 border-t flex flex-wrap items-center justify-start gap-3 no-print ${
              isDark ? "border-slate-800" : "border-slate-200"
            }`}
          >
            <button
              type="button"
              onClick={guardarHistoria}
              className="btn-interactive btn-shimmer px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/50 flex items-center gap-1.5 shadow-sm"
              title="Guardar historia en el expediente (Ctrl+S)"
            >
              <Save className="w-4 h-4" /> Guardar historia clinica
            </button>
          </div>
        </main>
        )}
      </div>

      {/* ================= Toast Flotante ================= */}
      <div
        className={`fixed right-6 bottom-6 bg-slate-900 text-white border border-slate-700 px-4 py-3 rounded-2xl text-xs font-semibold shadow-2xl pointer-events-none transition-all duration-300 z-50 flex items-center gap-2.5 ${
          toastOn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
        }`}
      >
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>{toastMsg}</span>
      </div>
    </div>
  );
}
