"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Activity,
  Stethoscope,
  Scissors,
  Scan,
  HeartPulse,
  Bed,
  Phone,
  Check,
  Calendar,
  Clock,
  User,
  ShieldCheck,
  LogOut,
  X,
  Eye,
  EyeOff,
  Menu,
  Sun,
  Moon,
} from "lucide-react";

const SESSION_KEY = "csj_session_v1";
const USERS_STORE_KEY = "csj_usuarios_v1";

const ADMIN_ACCOUNTS = [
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

const DEFAULT_USER_ACCOUNT = {
  usuario: "usuario",
  correo: "usuario@clinicasanjorge.com",
  cedula: "V-20.123.456",
  password: "usuario123",
  nombre: "Carlos Rodríguez",
  telefono: "0414-1234567",
};

// Catálogo Homogéneo de Servicios Hospitalarios
const SERVICIOS_DATA = [
  {
    id: "SRV-001",
    nombre: "Área de Emergencia y Triaje Médico",
    icon: Activity,
    descripcion:
      "Atención médica inmediata para la estabilización de cuadros agudos, crisis hipertensivas, fiebre elevada y soporte inicial de urgencia.",
    items: [
      "Triaje y valoración clínica de urgencias",
      "Manejo inicial de dolor agudo y traumatismos",
      "Nebulizaciones y oxigenoterapia continua",
      "Monitoreo hemodinámico y estabilización",
    ],
    horario: "Guardias diurnas y fines de semana",
  },
  {
    id: "SRV-002",
    nombre: "Quirófano y Cirugía Ambulatoria",
    icon: Scissors,
    descripcion:
      "Pabellón quirúrgico acondicionado para procedimientos electivos menores y cirugías ambulatorias programadas con estrictas normas de asepsia.",
    items: [
      "Cirugía menor y de partes blandas",
      "Extirpación de lipomas, quistes y biopsias",
      "Cirugía de hernias no complicadas",
      "Sala de recuperación post-quirúrgica",
    ],
    horario: "Procedimientos programados",
  },
  {
    id: "SRV-003",
    nombre: "Servicio de Radiología (Rayos X)",
    icon: Scan,
    descripcion:
      "Diagnóstico por imágenes con tecnología digitalizada para la evaluación ósea, torácica y articular con entrega rápida de informes.",
    items: [
      "Rayos X digitalizados de tórax y extremidades",
      "Evaluación de fracturas, luxaciones y traumatismos",
      "Estudios radiológicos preoperatorios",
      "Informes médicos especializados",
    ],
    horario: "Lunes a Viernes: 8:00 AM - 4:00 PM",
  },
  {
    id: "SRV-004",
    nombre: "Consulta de Medicina General",
    icon: Stethoscope,
    descripcion:
      "Evaluación clínica integral para adultos y niños, control periódico de patologías crónicas y chequeos médicos preventivos.",
    items: [
      "Control y seguimiento de hipertensión y diabetes",
      "Evaluaciones médicas preoperatorias",
      "Diagnóstico de patologías infecciosas",
      "Chequeos preventivos integrales",
    ],
    horario: "Lunes a Sábado: 7:00 AM - 5:00 PM",
  },
  {
    id: "SRV-005",
    nombre: "Enfermería y Cuidados Clínicos",
    icon: HeartPulse,
    descripcion:
      "Personal de enfermería profesional para la administración de tratamientos médicos, toma de signos vitales y cuidados asistenciales.",
    items: [
      "Administración de tratamientos parenterales",
      "Curaciones quirúrgicas simples y complejas",
      "Control de tensión arterial y glicemia capilar",
      "Atención directa al paciente en sala",
    ],
    horario: "Atención diurna continua",
  },
  {
    id: "SRV-006",
    nombre: "Sala de Observación y Recuperación",
    icon: Bed,
    descripcion:
      "Camas clínicas acondicionadas para reposo asistido, restitución de líquidos y vigilancia continua bajo indicación facultativa.",
    items: [
      "Monitoreo de signos vitales periódicos",
      "Terapia de hidratación parenteral endovenosa",
      "Recuperación post-anestésica inmediata",
      "Vigilancia clínica previa al alta médica",
    ],
    horario: "Según prescripción médica",
  },
];

// Directorio del Personal Médico y de Enfermería
const PERSONAL_SALUD = [
  {
    id: "PER-001",
    nombre: "Dr. Luis Arquímedes Márquez",
    cargo: "Médico - Gerente",
    especialidad: "Médico cirujano (Medicina General)",
    cedula: "V-9.283.220",
    telefono: "0414-8546053",
    descripcion:
      "Dirección médica de la institución, procedimientos ambulatorios y consulta general integral de adultos y niños.",
  },
  {
    id: "PER-002",
    nombre: "Dra. Elisbeth Malavé",
    cargo: "Médico Especialista",
    especialidad: "Radióloga",
    cedula: "V-11.422.746",
    telefono: "0412-1160875",
    descripcion:
      "Interpretación especializada de estudios radiológicos digitales, placas de tórax, óseas y valoraciones prequirúrgicas.",
  },
  {
    id: "PER-003",
    nombre: "Dra. Mireya Surita",
    cargo: "Médico Especialista",
    especialidad: "Pediatra",
    cedula: "V-4.022.565",
    telefono: "0416-6871614",
    descripcion:
      "Atención médica integral pediátrica, control de niño sano, evaluación del desarrollo y manejo de patologías infantiles.",
  },
  {
    id: "PER-004",
    nombre: "Dr. Rinaldi Delgado",
    cargo: "Médico Especialista",
    especialidad: "Intensivista",
    cedula: "E-84.603.527",
    telefono: "0424-9157656",
    descripcion:
      "Manejo clínico de pacientes en estado crítico, soporte vital avanzado, monitoreo hemodinámico y estabilización de urgencias.",
  },
  {
    id: "PER-005",
    nombre: "Dra. Marin La Rosa",
    cargo: "Médico Especialista",
    especialidad: "Ginecoobstetra",
    cedula: "V-5.395.223",
    telefono: "0414-8790088",
    descripcion:
      "Control prenatal integral, atención ginecológica especializada, planificación familiar y seguimiento obstétrico.",
  },
  {
    id: "PER-006",
    nombre: "Dr. Paul Vallenilla",
    cargo: "Médico Especialista",
    especialidad: "Traumatólogo",
    cedula: "V-8.928.474",
    telefono: "0412-1900466",
    descripcion:
      "Diagnóstico y tratamiento de lesiones del sistema musculoesquelético, fracturas, luxaciones y rehabilitación articular.",
  },
  {
    id: "PER-007",
    nombre: "Dr. Diógenes Gilarte",
    cargo: "Médico Especialista",
    especialidad: "Ginecoobstetra",
    cedula: "V-20.359.793",
    telefono: "0424-8526530",
    descripcion:
      "Evaluación ginecológica y obstétrica, control de gestación y procedimientos quirúrgicos de la especialidad.",
  },
  {
    id: "PER-008",
    nombre: "Dr. Carlos Peña Albert",
    cargo: "Médico Especialista",
    especialidad: "Ginecoobstetra",
    cedula: "V-8.366.790",
    telefono: "0426-9872379",
    descripcion:
      "Atención especializada en salud femenina, control prenatal, ecografía obstétrica y asistencia gineco-quirúrgica.",
  },
  {
    id: "PER-009",
    nombre: "Dra. Nirda Márquez",
    cargo: "Médico Especialista",
    especialidad: "Anestesióloga",
    cedula: "V-8.022.854",
    telefono: "0414-8796326",
    descripcion:
      "Valoración preanestésica, administración de anestesia segura en quirófano y monitoreo en recuperación post-quirúrgica.",
  },
  {
    id: "PER-010",
    nombre: "Dra. Magali García",
    cargo: "Médico Especialista",
    especialidad: "Anestesióloga",
    cedula: "V-8.975.465",
    telefono: "0424-9303065",
    descripcion:
      "Manejo anestésico integral para cirugías electivas y ambulatorias, control del dolor y vigilancia hemodinámica.",
  },
  {
    id: "PER-011",
    nombre: "Dr. Herman Acosta",
    cargo: "Médico Cirujano",
    especialidad: "Médico cirujano (Medicina general)",
    cedula: "V-5.582.998",
    telefono: "0416-7899987",
    descripcion:
      "Consulta de medicina general, valoración clínica integral, control de patologías crónicas y atención primaria.",
  },
  {
    id: "PER-012",
    nombre: "Dr. Alfredo Muñoz Martinez",
    cargo: "Médico Cirujano",
    especialidad: "Médico Cirujano (Medicina general)",
    cedula: "V-8.509.892",
    telefono: "0424-9158199",
    descripcion:
      "Atención médica general, diagnóstico clínico oportuno, evaluaciones preoperatorias y seguimiento ambulatorio.",
  },
  {
    id: "PER-013",
    nombre: "Dr. Elio Larez",
    cargo: "Médico Especialista",
    especialidad: "Ginecoobstetra",
    cedula: "V-5.335.950",
    telefono: "0416-6911835",
    descripcion:
      "Consulta ginecoobstétrica, prevención de patologías ginecológicas y atención integral durante el embarazo.",
  },
  {
    id: "PER-014",
    nombre: "Dr. María Peña Albert",
    cargo: "Médico Especialista",
    especialidad: "Ginecoobstetra",
    cedula: "V-19.415.391",
    telefono: "0414-8718114",
    descripcion:
      "Cuidado integral de la salud materna y reproductiva, control prenatal y procedimientos ginecoobstétricos.",
  },
  {
    id: "PER-015",
    nombre: "Dra. Deliagnis Gonzáles",
    cargo: "Médico Cirujano",
    especialidad: "Médico Cirujano (Medicina general)",
    cedula: "V-19.092.768",
    telefono: "0416-0343937",
    descripcion:
      "Evaluación médica general para adultos y niños, triaje clínico, atención de urgencias menores y chequeos preventivos.",
  },
  {
    id: "PER-016",
    nombre: "Dra. Jhenifer Marcano",
    cargo: "Médico Especialista",
    especialidad: "Anestesióloga",
    cedula: "V-20.916.886",
    telefono: "0424-9550836",
    descripcion:
      "Asistencia anestesiológica en pabellón quirúrgico, sedación controlada y cuidado post-anestésico inmediato.",
  },
  {
    id: "PER-017",
    nombre: "Dr. Yosmar Marval",
    cargo: "Médico Especialista",
    especialidad: "Especialista en cirugía general",
    cedula: "V-9.304.215",
    telefono: "0412-9449033",
    descripcion:
      "Intervenciones quirúrgicas programadas y ambulatorias, cirugía de partes blandas, hernias y valoración quirúrgica.",
  },
  {
    id: "PER-018",
    nombre: "Lic. María Rondón",
    cargo: "Enfermera Coordinadora Asistencial",
    especialidad: "Instrumentación Quirúrgica y Cuidados Críticos",
    cedula: "V-20.312.445",
    telefono: "0416-8901234",
    descripcion:
      "Supervisión de procedimientos asistenciales, bioseguridad en área quirúrgica y monitoreo continuo en recuperación.",
  },
  {
    id: "PER-019",
    nombre: "Lic. Danny Díaz",
    cargo: "Enfermera de Procedimientos Clínicos",
    especialidad: "Curas Quirúrgicas y Cuidados Ambulatorios",
    cedula: "V-22.109.876",
    telefono: "0414-5544332",
    descripcion:
      "Atención en curas post-quirúrgicas, administración parenteral de analgésicos y control directo de vías de infusión.",
  },
  {
    id: "PER-020",
    nombre: "Lic. Betzabeth Medina",
    cargo: "Enfermera Asistencial de Triaje",
    especialidad: "Control de Signos Vitales y Triaje",
    cedula: "V-23.778.654",
    telefono: "0426-1122334",
    descripcion:
      "Toma sistemática de constantes vitales, glicemia capilar y orientación inicial al paciente que ingresa a consulta.",
  },
];

const FILTER_TABS = [
  { id: "TODOS", label: `Todos (${PERSONAL_SALUD.length})` },
  { id: "MEDICINA_GENERAL", label: "Medicina General" },
  { id: "GINECOOBSTETRA", label: "Ginecoobstetra" },
  { id: "ANESTESIOLOGIA", label: "Anestesiología" },
  { id: "PEDIATRIA", label: "Pediatría" },
  { id: "RADIOLOGIA", label: "Radiología" },
  { id: "TRAUMATOLOGIA", label: "Traumatología" },
  { id: "INTENSIVISTA", label: "Intensivista" },
  { id: "CIRUGIA_GENERAL", label: "Cirugía General" },
  { id: "ENFERMERIA", label: "Enfermería" },
];

export default function PortalPage() {
  const [filtroPersonal, setFiltroPersonal] = useState("TODOS");

  const [session, setSession] = useState<any>(null);
  const [activeLoginModal, setActiveLoginModal] = useState<"usuario" | "admin" | null>(null);
  const [userAuthMode, setUserAuthMode] = useState<"login" | "registro">("login");

  const [userLoginForm, setUserLoginForm] = useState({ identificador: "", correo: "", password: "" });
  const [userRegForm, setUserRegForm] = useState({
    nombre: "",
    correo: "",
    cedula: "",
    telefono: "",
    usuario: "",
    password: "",
  });
  const [adminLoginForm, setAdminLoginForm] = useState({ identificador: "", correo: "", password: "" });
  const [authError, setAuthError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastNotice, setToastNotice] = useState<{ title: string; message: string } | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("csj_theme_v1");
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
      }
    } catch {}
  }, []);

  const handleSetTheme = (newTheme: "light" | "dark") => {
    setTheme(newTheme);
    try {
      localStorage.setItem("csj_theme_v1", newTheme);
    } catch {}
  };

  const triggerToast = (title: string, message: string) => {
    setToastNotice({ title, message });
    setTimeout(() => setToastNotice(null), 4000);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeLoginModal) {
        setActiveLoginModal(null);
        setAuthError("");
        setShowPassword(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeLoginModal]);

  const [citaForm, setCitaForm] = useState({
    nombre: "",
    cedula: "",
    telefono: "",
    servicioRequerido: "Área de Emergencia y Triaje",
    fechaDeseada: "",
    motivo: "",
  });

  const [citaConfirmada, setCitaConfirmada] = useState<any>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && (parsed.role === "usuario" || parsed.role === "admin")) {
          setSession(parsed);
          if (parsed.role === "usuario") {
            setCitaForm((prev) => ({
              ...prev,
              nombre: prev.nombre || parsed.nombre || "",
              cedula: prev.cedula || parsed.cedula || "",
              telefono: prev.telefono || parsed.telefono || "",
            }));
          }
        }
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const abrirModuloUsuario = () => {
    setAuthError("");
    setShowPassword(false);
    setMobileMenuOpen(false);
    setUserAuthMode("login");
    setActiveLoginModal("usuario");
  };

  const abrirModuloAdmin = () => {
    setAuthError("");
    setShowPassword(false);
    setMobileMenuOpen(false);
    setActiveLoginModal("admin");
  };

  const cerrarModal = () => {
    setActiveLoginModal(null);
    setAuthError("");
    setShowPassword(false);
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    triggerToast("Sesión finalizada", "Ha cerrado su sesión de forma segura.");
  };

  const handleUserLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const idInput = userLoginForm.identificador.trim().toLowerCase();
    const emailInput = userLoginForm.correo.trim().toLowerCase();
    const passInput = userLoginForm.password;

    let usuariosGuardados: any[] = [];
    try {
      usuariosGuardados = JSON.parse(localStorage.getItem(USERS_STORE_KEY) || "[]");
    } catch {
      usuariosGuardados = [];
    }

    const todosUsuarios = [DEFAULT_USER_ACCOUNT, ...usuariosGuardados];
    const encontrado = todosUsuarios.find(
      (u) =>
        (u.usuario.toLowerCase() === idInput || u.cedula.toLowerCase() === idInput) &&
        (!u.correo || u.correo.toLowerCase() === emailInput) &&
        u.password === passInput
    );

    if (!encontrado) {
      setAuthError("Credenciales de usuario incorrectas. Verifique su usuario/cédula, correo electrónico y contraseña.");
      return;
    }

    const nuevaSesion = {
      role: "usuario",
      usuario: encontrado.usuario,
      correo: encontrado.correo || emailInput,
      nombre: encontrado.nombre,
      cedula: encontrado.cedula,
      telefono: encontrado.telefono || "",
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(nuevaSesion));
    setSession(nuevaSesion);
    setCitaForm((prev) => ({
      ...prev,
      nombre: encontrado.nombre,
      cedula: encontrado.cedula,
      telefono: encontrado.telefono || prev.telefono,
    }));
    setUserLoginForm({ identificador: "", correo: "", password: "" });
    cerrarModal();
    triggerToast("Bienvenido(a), " + encontrado.nombre, "Sesión de usuario activa.");
  };

  const handleUserRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    let usuariosGuardados: any[] = [];
    try {
      usuariosGuardados = JSON.parse(localStorage.getItem(USERS_STORE_KEY) || "[]");
    } catch {
      usuariosGuardados = [];
    }

    const existe = [DEFAULT_USER_ACCOUNT, ...usuariosGuardados].some(
      (u) =>
        u.usuario.toLowerCase() === userRegForm.usuario.trim().toLowerCase() ||
        u.cedula.toLowerCase() === userRegForm.cedula.trim().toLowerCase() ||
        (u.correo && u.correo.toLowerCase() === userRegForm.correo.trim().toLowerCase())
    );
    if (existe) {
      setAuthError("Ya existe un usuario registrado con esa cédula, correo o nombre de usuario.");
      return;
    }

    const nuevoUsuario = {
      nombre: userRegForm.nombre.trim(),
      correo: userRegForm.correo.trim().toLowerCase(),
      cedula: userRegForm.cedula.trim().toUpperCase(),
      telefono: userRegForm.telefono.trim(),
      usuario: userRegForm.usuario.trim(),
      password: userRegForm.password,
    };

    const actualizados = [...usuariosGuardados, nuevoUsuario];
    localStorage.setItem(USERS_STORE_KEY, JSON.stringify(actualizados));

    const nuevaSesion = {
      role: "usuario",
      usuario: nuevoUsuario.usuario,
      correo: nuevoUsuario.correo,
      nombre: nuevoUsuario.nombre,
      cedula: nuevoUsuario.cedula,
      telefono: nuevoUsuario.telefono,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(nuevaSesion));
    setSession(nuevaSesion);
    setCitaForm((prev) => ({
      ...prev,
      nombre: nuevoUsuario.nombre,
      cedula: nuevoUsuario.cedula,
      telefono: nuevoUsuario.telefono,
    }));
    setUserRegForm({ nombre: "", correo: "", cedula: "", telefono: "", usuario: "", password: "" });
    cerrarModal();
    triggerToast("Cuenta creada con éxito", "Bienvenido(a), " + nuevoUsuario.nombre + ".");
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const idInput = adminLoginForm.identificador.trim().toLowerCase();
    const emailInput = adminLoginForm.correo.trim().toLowerCase();
    const passInput = adminLoginForm.password;

    const adminEncontrado = ADMIN_ACCOUNTS.find(
      (a) =>
        (a.usuario.toLowerCase() === idInput || a.cedula.toLowerCase() === idInput) &&
        a.correo.toLowerCase() === emailInput &&
        a.password === passInput
    );

    if (!adminEncontrado) {
      setAuthError("Acceso denegado. Verifique su usuario/cédula, correo electrónico y contraseña administrativa.");
      return;
    }

    const nuevaSesion = {
      role: "admin",
      usuario: adminEncontrado.usuario,
      correo: adminEncontrado.correo,
      nombre: adminEncontrado.nombre,
      cedula: adminEncontrado.cedula,
      cargo: adminEncontrado.cargo,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(nuevaSesion));
    setSession(nuevaSesion);
    setAdminLoginForm({ identificador: "", correo: "", password: "" });
    cerrarModal();
    triggerToast("Acceso Administrativo Autorizado", "Botón de Sistema Clínico habilitado.");
  };

  const handleEnviarCita = (e: React.FormEvent) => {
    e.preventDefault();
    const codigoCita = `CITA-CSJ-${Date.now().toString().slice(-5)}`;
    setCitaConfirmada({
      codigo: codigoCita,
      ...citaForm,
    });
    setCitaForm({
      nombre: session?.role === "usuario" ? session.nombre : "",
      cedula: session?.role === "usuario" ? session.cedula : "",
      telefono: session?.role === "usuario" ? session.telefono : "",
      servicioRequerido: "Área de Emergencia y Triaje",
      fechaDeseada: "",
      motivo: "",
    });
  };

  const personalFiltrado = PERSONAL_SALUD.filter((persona) => {
    const esp = (persona.especialidad || "").toLowerCase();
    if (filtroPersonal === "MEDICINA_GENERAL") return esp.includes("medicina general");
    if (filtroPersonal === "GINECOOBSTETRA") return esp.includes("ginecoobstetra");
    if (filtroPersonal === "ANESTESIOLOGIA") return esp.includes("anestesi");
    if (filtroPersonal === "PEDIATRIA") return esp.includes("pediatra");
    if (filtroPersonal === "RADIOLOGIA") return esp.includes("radi");
    if (filtroPersonal === "TRAUMATOLOGIA") return esp.includes("traumat");
    if (filtroPersonal === "INTENSIVISTA") return esp.includes("intensivista");
    if (filtroPersonal === "CIRUGIA_GENERAL")
      return esp.includes("cirugía general") || esp.includes("cirugia general");
    if (filtroPersonal === "ENFERMERIA") return persona.cargo.includes("Enfermera");
    return true;
  });

  const isDark = theme === "dark";

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${isDark ? "theme-dark bg-[#070b14] text-slate-100" : "bg-[#f4f7fb] text-slate-800"}`}>
      {/* Barra Exclusiva de Comando Administrativo */}
      {session?.role === "admin" && (
        <div className="bg-slate-950 text-amber-200 text-xs py-2.5 px-4 sm:px-8 border-b border-amber-500/30">
          <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-semibold text-amber-300">Modo Dirección Médica Activo</span>
              <span className="text-slate-400 hidden sm:inline">• Acceso autorizado a Historias Clínicas</span>
            </div>
            <Link
              href={`/historias?admin=1&usuario=${encodeURIComponent(session.usuario || "admin")}&nombre=${encodeURIComponent(session.nombre || "Dr. Arquímedes Márquez")}`}
              onClick={() => {
                try {
                  window.name = JSON.stringify(session);
                } catch {}
              }}
              className="btn-interactive btn-shimmer bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-1.5 rounded-xl text-[11px] border border-emerald-400/50 shadow-sm flex items-center gap-1.5"
            >
              Acceso al Sistema Clínico (Expedientes) →
            </Link>
          </div>
        </div>
      )}

      {/* Header Flotante Glassmórfico */}
      <header className="sticky top-0 z-30 px-3 sm:px-6 lg:px-8 pt-3 pb-2">
        <nav
          aria-label="Navegación principal"
          className="max-w-7xl mx-auto bg-white/90 backdrop-blur-xl border border-slate-200/90 rounded-2xl shadow-lg shadow-slate-900/5 px-4 sm:px-6 h-20 flex justify-between items-center"
        >
          <a href="#inicio" className="flex items-center gap-3.5 group">
            <div className="p-1 rounded-xl bg-slate-50 border border-slate-200/80 shadow-2xs">
              <img
                src="/logo-hcsj.jpg"
                alt="Logotipo Clínica San Jorge (HCSJ)"
                className="h-11 w-auto object-contain rounded-lg transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-700 block">
                Portal Institucional
              </span>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-tight">
                CLÍNICA SAN JORGE C.A.
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">
                Servicios Médicos Hospitalarios • Temblador
              </p>
            </div>
          </a>

          <div className="hidden lg:flex items-center gap-2 text-xs font-semibold text-slate-700">
            {/* 2 Botones de Modo Claro (Sol) y Modo Oscuro (Luna) al comienzo */}
            <div className="flex items-center gap-1.5 mr-1">
              <button
                type="button"
                onClick={() => handleSetTheme("light")}
                aria-pressed={theme === "light"}
                aria-label="Activar modo claro"
                title="Modo Claro"
                className={`btn-interactive p-2 rounded-xl border flex items-center justify-center ${
                  theme === "light"
                    ? "bg-amber-400 text-slate-950 border-amber-500 shadow-xs"
                    : "bg-slate-800 text-slate-300 border-slate-700 hover:text-amber-300"
                }`}
              >
                <Sun className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleSetTheme("dark")}
                aria-pressed={theme === "dark"}
                aria-label="Activar modo oscuro"
                title="Modo Oscuro"
                className={`btn-interactive p-2 rounded-xl border flex items-center justify-center ${
                  theme === "dark"
                    ? "bg-blue-600 text-white border-blue-500 shadow-xs"
                    : "bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200"
                }`}
              >
                <Moon className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/70 mr-1">
              <a href="#inicio" className="nav-link-animated hover:text-blue-900 hover:bg-white rounded-lg px-3 py-1.5">
                Inicio
              </a>
              <a href="#servicios" className="nav-link-animated hover:text-blue-900 hover:bg-white rounded-lg px-3 py-1.5">
                Servicios
              </a>
              <a href="#equipo" className="nav-link-animated hover:text-blue-900 hover:bg-white rounded-lg px-3 py-1.5">
                Directorio Médico
              </a>
            </div>

            {!session ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={abrirModuloUsuario}
                  className="btn-interactive btn-shimmer group bg-blue-900/95 hover:bg-blue-800 text-blue-100 font-medium px-3.5 py-2 rounded-xl text-[11px] border border-blue-700/60 flex items-center gap-1.5 shadow-xs"
                >
                  <User className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
                  Iniciar Sesión (Usuarios)
                </button>
                <button
                  onClick={abrirModuloAdmin}
                  className="btn-interactive btn-shimmer group bg-slate-900 hover:bg-slate-800 text-amber-300 font-medium px-3.5 py-2 rounded-xl text-[11px] border border-amber-500/40 flex items-center gap-1.5 shadow-xs"
                >
                  <ShieldCheck className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
                  Acceso Administradores
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {session.role === "admin" ? (
                  <span className="bg-slate-900 text-amber-300 border border-amber-500/40 px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Admin: {session.nombre}
                  </span>
                ) : (
                  <span className="bg-blue-50 text-blue-950 border border-blue-200 px-3 py-1.5 rounded-xl text-[11px] font-medium flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    Usuario: {session.nombre}
                  </span>
                )}

                <button
                  onClick={handleLogout}
                  className="btn-interactive bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1.5 rounded-xl text-[11px] border border-red-200 flex items-center gap-1"
                  title="Cerrar sesión activa"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Salir
                </button>
              </div>
            )}

            <a
              href="#citas"
              className="btn-interactive btn-shimmer bg-gradient-to-r from-blue-950 to-blue-800 hover:from-blue-900 hover:to-blue-700 text-white px-4 py-2 rounded-xl font-bold shadow-sm flex items-center gap-1.5 ml-1"
            >
              <Calendar className="w-3.5 h-3.5" />
              Solicitar Turno
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
            className="lg:hidden btn-interactive p-2.5 rounded-xl text-slate-700 bg-slate-100 hover:bg-slate-200/80"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>

        {mobileMenuOpen && (
          <div className="lg:hidden max-w-7xl mx-auto mt-2 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-2xl p-4 shadow-xl space-y-2 text-xs font-semibold text-slate-700">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-[11px] text-slate-500">Tema de interfaz:</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSetTheme("light")}
                  className={`btn-interactive p-1.5 rounded-lg border ${
                    theme === "light" ? "bg-amber-400 text-slate-950 border-amber-500" : "bg-slate-800 text-slate-300 border-slate-700"
                  }`}
                >
                  <Sun className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSetTheme("dark")}
                  className={`btn-interactive p-1.5 rounded-lg border ${
                    theme === "dark" ? "bg-blue-600 text-white border-blue-500" : "bg-slate-100 text-slate-700 border-slate-300"
                  }`}
                >
                  <Moon className="w-4 h-4" />
                </button>
              </div>
            </div>
            <a href="#inicio" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-xl hover:bg-slate-100">Inicio</a>
            <a href="#servicios" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-xl hover:bg-slate-100">Servicios</a>
            <a href="#equipo" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-xl hover:bg-slate-100">Directorio Médico</a>
            {!session ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <button
                  onClick={abrirModuloUsuario}
                  className="btn-interactive w-full bg-blue-900/95 hover:bg-blue-800 text-blue-100 font-medium px-3 py-2.5 rounded-xl text-xs border border-blue-700/60 flex items-center justify-center gap-1.5"
                >
                  <User className="w-4 h-4" />
                  Iniciar Sesión (Usuarios)
                </button>
                <button
                  onClick={abrirModuloAdmin}
                  className="btn-interactive w-full bg-slate-900 hover:bg-slate-800 text-amber-300 font-medium px-3 py-2.5 rounded-xl text-xs border border-amber-500/40 flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Acceso Administradores
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between pt-1 px-2">
                <span className="text-xs font-bold text-slate-800">{session.nombre}</span>
                <button onClick={handleLogout} className="text-xs text-red-700 font-semibold">Salir</button>
              </div>
            )}
            <a href="#citas" onClick={() => setMobileMenuOpen(false)} className="btn-interactive block py-2.5 px-3 rounded-xl bg-blue-950 text-white text-center font-bold">Solicitar Turno</a>
          </div>
        )}
      </header>

      {toastNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 max-w-sm bg-slate-900/95 backdrop-blur-md text-white border border-slate-700/80 rounded-2xl p-4 shadow-2xl flex items-start gap-3"
        >
          <div className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0 text-xs font-bold">
            ✓
          </div>
          <div className="text-xs flex-1">
            <p className="font-bold text-white">{toastNotice.title}</p>
            <p className="text-slate-300 mt-0.5 leading-relaxed">{toastNotice.message}</p>
          </div>
          <button
            type="button"
            onClick={() => setToastNotice(null)}
            aria-label="Cerrar notificación"
            className="text-slate-400 hover:text-white p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* HERO ARQUITECTÓNICO ENMARCADO CON FONDO ESTÁTICO DE LA CLÍNICA */}
      <section id="inicio" className="px-3 sm:px-6 lg:px-8 pt-2 pb-10">
        <div
          className="max-w-7xl mx-auto relative rounded-3xl overflow-hidden bg-slate-950 bg-cover bg-center bg-no-repeat shadow-2xl border border-slate-800/80"
          style={{ backgroundImage: "url('/clinica-fondo.jpg')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-blue-950/60" aria-hidden="true"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/30" aria-hidden="true"></div>

          <div className="relative z-10 px-6 sm:px-12 lg:px-16 py-16 sm:py-24 lg:py-28">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md text-blue-100 text-xs font-semibold px-4 py-1.5 rounded-full border border-white/20">
                <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                Centro Asistencial Privado • Temblador, Estado Monagas
              </div>

              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12] drop-shadow-sm">
                Atención médica organizada, oportuna y con vocación profesional
              </h2>

              <p className="text-slate-200 text-sm sm:text-base max-w-2xl leading-relaxed">
                Brindamos servicios clínicos integrales que abarcan atención médica general,
                radiología digital, sala de observación, triaje de emergencia y procedimientos quirúrgicos ambulatorios.
              </p>
            </div>

            <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4">
                <span className="text-2xl font-extrabold text-white block">{SERVICIOS_DATA.length}</span>
                <span className="text-[11px] text-blue-200 font-medium">Unidades Clínicas Operativas</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4">
                <span className="text-2xl font-extrabold text-white block">{PERSONAL_SALUD.length}</span>
                <span className="text-[11px] text-blue-200 font-medium">Profesionales Médicos y Enfermería</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4">
                <span className="text-2xl font-extrabold text-sky-300 block">8 Áreas</span>
                <span className="text-[11px] text-blue-200 font-medium">Especialidades Médicas Activas</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4">
                <span className="text-xs font-mono font-bold text-amber-300 block mt-1">RIF: J-40812903-1</span>
                <span className="text-[11px] text-blue-200 font-medium block mt-1">Clínica San Jorge C.A.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 1: SERVICIOS HOSPITALARIOS */}
      <section id="servicios" className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div
              className={`inline-flex items-center gap-2 font-bold text-xs uppercase tracking-widest px-3 py-1 rounded-full mb-3 border ${
                isDark
                  ? "bg-blue-950/60 text-blue-300 border-blue-800/70"
                  : "text-blue-800 bg-blue-50 border-blue-200/80"
              }`}
            >
              <span>Áreas de Atención</span>
            </div>
            <h2
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                isDark ? "text-slate-50" : "text-slate-900"
              }`}
            >
              Servicios Médicos Disponibles
            </h2>
          </div>
          <p className={`text-xs sm:text-sm max-w-md ${isDark ? "text-slate-300" : "text-slate-600"}`}>
            Estructura de atención ambulatoria, diagnóstica y asistencial en la localidad de Temblador.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICIOS_DATA.map((srv, idx) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.id}
                style={{ animationDelay: `${idx * 45}ms` }}
                className={`card-animate group rounded-3xl border shadow-sm hover:border-blue-600/60 flex flex-col justify-between p-6 sm:p-7 relative overflow-hidden ${
                  isDark
                    ? "bg-[#0f172a] border-slate-800 text-slate-100"
                    : "bg-white border-slate-200/90 text-slate-800"
                }`}
              >
                <div
                  className={`absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl to-transparent rounded-bl-full pointer-events-none ${
                    isDark ? "from-blue-900/20" : "from-blue-50/80"
                  }`}
                  aria-hidden="true"
                ></div>
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-2 ${
                        isDark
                          ? "bg-slate-800/90 border-blue-800/60 text-blue-400"
                          : "bg-gradient-to-br from-blue-50 to-slate-100 border-blue-200/70 text-blue-800"
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[11px] font-extrabold font-mono ${
                          isDark ? "text-blue-400/60" : "text-blue-900/40"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span className="text-[10px] font-mono font-bold bg-slate-900 text-white px-2.5 py-1 rounded-lg border border-slate-700/60">
                        {srv.id}
                      </span>
                    </div>
                  </div>

                  <h3
                    className={`text-base sm:text-lg font-extrabold mb-2 transition-colors ${
                      isDark
                        ? "text-white group-hover:text-blue-400"
                        : "text-slate-900 group-hover:text-blue-900"
                    }`}
                  >
                    {srv.nombre}
                  </h3>
                  <p className={`text-xs leading-relaxed mb-5 ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                    {srv.descripcion}
                  </p>

                  <div
                    className={`rounded-2xl p-4 border mb-5 ${
                      isDark ? "bg-[#162036] border-slate-700/80" : "bg-slate-50/90 border-slate-100"
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
                      Prestaciones Incluidas
                    </span>
                    <ul className={`space-y-2 text-xs ${isDark ? "text-slate-200" : "text-slate-700"}`}>
                      {srv.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                          <span className="font-medium">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div
                  className={`pt-3 border-t flex items-center justify-between text-[11px] ${
                    isDark ? "border-slate-800" : "border-slate-100"
                  }`}
                >
                  <span className="text-slate-400 font-semibold uppercase tracking-wider">Horario</span>
                  <span
                    className={`font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                      isDark
                        ? "bg-blue-950/60 text-blue-200 border-blue-800/60"
                        : "text-slate-800 bg-blue-50/80 border-blue-100"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-blue-500" /> {srv.horario}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECCIÓN 2: DIRECTORIO MÉDICO Y ASISTENCIAL */}
      <section id="equipo" className="py-16 px-4 sm:px-6 lg:px-8">
        <div
          className={`max-w-7xl mx-auto rounded-3xl border shadow-sm p-6 sm:p-10 transition-colors duration-300 ${
            isDark ? "bg-[#0b1120] border-slate-800" : "bg-white border-slate-200/90"
          }`}
        >
          <div
            className={`flex flex-col lg:flex-row lg:items-end justify-between pb-8 mb-8 border-b gap-4 ${
              isDark ? "border-slate-800" : "border-slate-200"
            }`}
          >
            <div>
              <span
                className={`inline-block font-bold text-xs uppercase tracking-widest px-3 py-1 rounded-full mb-2.5 border ${
                  isDark
                    ? "bg-blue-950/60 text-blue-300 border-blue-800/70"
                    : "text-blue-800 bg-blue-50 border-blue-200"
                }`}
              >
                Talento Humano
              </span>
              <h2
                className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                Directorio del Personal Médico y Asistencial
              </h2>
              <p className={`text-xs sm:text-sm mt-1 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                Equipo profesional matriculado ante el Ministerio del Poder Popular para la Salud (MPPS).
              </p>
            </div>

            <div
              className={`flex items-center gap-2 text-xs px-3.5 py-2 rounded-xl border self-start lg:self-auto ${
                isDark
                  ? "bg-[#162036] border-slate-700 text-slate-300"
                  : "bg-slate-100 border-slate-200 text-slate-600"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span className="font-medium">Mostrando:</span>
              <strong className={`font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                {personalFiltrado.length} profesionales
              </strong>
            </div>
          </div>

          <div className="mb-8">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-3">
              Filtrar por Especialidad Clínica
            </span>
            <div className="flex flex-wrap gap-2 text-xs">
              {FILTER_TABS.map((tab) => {
                const active = filtroPersonal === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setFiltroPersonal(tab.id)}
                    aria-pressed={active}
                    className={`btn-filter-pill btn-interactive px-3.5 py-2 rounded-xl font-semibold ${
                      active
                        ? isDark
                          ? "bg-blue-600 text-white border border-blue-400 btn-filter-active"
                          : "bg-blue-950 text-white btn-filter-active"
                        : isDark
                        ? "bg-[#162036] border border-slate-700 text-slate-200 hover:bg-[#233354] hover:border-blue-500 hover:text-white"
                        : "bg-slate-50 border border-slate-200/90 text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-950"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {personalFiltrado.map((persona, idx) => {
              const esEnfermeria = persona.cargo.includes("Enfermera");
              return (
                <div
                  key={`${filtroPersonal}-${persona.id}`}
                  style={{ animationDelay: `${idx * 35}ms` }}
                  className={`card-animate group rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors ${
                    isDark
                      ? "bg-[#131c31] hover:bg-[#17233d] border-slate-800 hover:border-blue-500/70"
                      : "bg-slate-50/70 hover:bg-white border-slate-200/90 hover:border-blue-700/50"
                  }`}
                >
                  <div>
                    <div className={`h-1.5 w-full ${esEnfermeria ? "bg-teal-600" : "bg-blue-900"}`}></div>
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3 mb-3.5">
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-14 h-14 rounded-2xl border shadow-2xs flex items-center justify-center shrink-0 ${
                              isDark ? "bg-[#19253e] border-slate-700" : "bg-white border-slate-200"
                            }`}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 80 80"
                              className="w-10 h-10 text-slate-400"
                              fill="none"
                            >
                              <circle cx="40" cy="40" r="40" fill={isDark ? "#1e293b" : "#e2e8f0"} />
                              <circle cx="40" cy="30" r="13" fill={isDark ? "#94a3b8" : "#64748b"} />
                              <ellipse cx="40" cy="68" rx="22" ry="14" fill={isDark ? "#94a3b8" : "#64748b"} />
                            </svg>
                          </div>
                          <div>
                            <span
                              className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md mb-1 border ${
                                esEnfermeria
                                  ? isDark
                                    ? "bg-teal-950/70 text-teal-300 border-teal-700/60"
                                    : "bg-teal-50 text-teal-800 border-teal-200"
                                  : isDark
                                  ? "bg-blue-950/70 text-blue-300 border-blue-700/60"
                                  : "bg-blue-50 text-blue-900 border-blue-200"
                              }`}
                            >
                              {persona.cargo}
                            </span>
                            <h3
                              className={`font-extrabold text-sm leading-snug ${
                                isDark ? "text-white" : "text-slate-900"
                              }`}
                            >
                              {persona.nombre}
                            </h3>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border shrink-0 ${
                            isDark
                              ? "bg-[#19253e] text-slate-300 border-slate-700"
                              : "text-slate-400 bg-white border-slate-200"
                          }`}
                        >
                          {persona.id}
                        </span>
                      </div>

                      <div className="mb-3">
                        <span
                          className={`text-xs font-bold border px-3 py-1.5 rounded-xl block ${
                            isDark
                              ? "bg-[#19253e] text-slate-200 border-slate-700/90"
                              : "text-slate-800 bg-white border-slate-200/80"
                          }`}
                        >
                          Especialidad:{" "}
                          <span className={isDark ? "text-blue-400" : "text-blue-900"}>
                            {persona.especialidad}
                          </span>
                        </span>
                      </div>

                      <p className={`text-xs leading-relaxed ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                        {persona.descripcion}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`px-5 py-3.5 border-t flex justify-between items-center text-xs ${
                      isDark
                        ? "bg-[#162036] border-slate-800"
                        : "bg-white border-slate-200/80"
                    }`}
                  >
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-semibold">
                        Cédula
                      </span>
                      <span
                        className={`font-mono font-bold text-[11px] ${
                          isDark ? "text-slate-200" : "text-slate-700"
                        }`}
                      >
                        {persona.cedula}
                      </span>
                    </div>
                    <a
                      href={`tel:${persona.telefono}`}
                      className={`btn-interactive font-semibold px-3 py-1.5 rounded-xl text-[11px] flex items-center gap-1 shadow-2xs text-white ${
                        isDark ? "bg-blue-600 hover:bg-blue-500" : "bg-blue-950 hover:bg-blue-800"
                      }`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{persona.telefono}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECCIÓN 3: SOLICITUD DE TURNO / CITA (DISEÑO SPLIT-SCREEN) */}
      <section id="citas" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-8 sm:p-10 bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 text-white flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
            <div className="space-y-6">
              <span className="inline-block text-[11px] font-bold uppercase tracking-widest bg-blue-500/20 text-blue-200 px-3 py-1 rounded-full border border-blue-400/30">
                Atención al Usuario
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                Solicitud de Turno o Consulta Médica
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Complete los datos requeridos. Secretaría confirmará la disponibilidad de su consulta o estudio.
              </p>

              <div className="space-y-4 pt-4 border-t border-white/10 text-xs">
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-blue-900 border border-blue-700 text-blue-200 font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <p className="font-bold text-white">Registro de Datos del Paciente</p>
                    <p className="text-slate-400 mt-0.5">
                      Ingrese su identificación, teléfono de contacto y unidad médica requerida.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-blue-900 border border-blue-700 text-blue-200 font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <p className="font-bold text-white">Generación de Código Único</p>
                    <p className="text-slate-400 mt-0.5">
                      El sistema emite un comprobante institucional para recepción.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-blue-900 border border-blue-700 text-blue-200 font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <p className="font-bold text-white">Confirmación Telefónica</p>
                    <p className="text-slate-400 mt-0.5">
                      Admisión coordina el turno según la agenda del especialista.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10">
              {session ? (
                <div className="bg-white/10 rounded-2xl p-4 border border-white/15 text-xs">
                  <span className="text-blue-200 font-semibold block">Sesión vinculada al formulario:</span>
                  <span className="text-white font-bold block mt-0.5">
                    {session.nombre} ({session.cedula})
                  </span>
                </div>
              ) : (
                <div className="bg-white/5 rounded-2xl p-4 border border-white/10 text-xs flex items-center justify-between gap-3">
                  <span className="text-slate-300">
                    ¿Tiene cuenta de paciente? Autocomplete sus datos iniciando sesión.
                  </span>
                  <button
                    type="button"
                    onClick={abrirModuloUsuario}
                    className="btn-interactive bg-blue-800 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-xl shrink-0"
                  >
                    Ingresar
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white p-6 sm:p-10">
            {citaConfirmada ? (
              <div className="bg-blue-50/80 border-2 border-dashed border-blue-300 rounded-2xl p-8 text-center space-y-4">
                <div className="w-12 h-12 bg-blue-950 text-white rounded-2xl flex items-center justify-center mx-auto shadow-md">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-slate-900 text-lg">Solicitud Recibida</h4>
                <p className="text-xs text-slate-600">
                  Código de turno:{" "}
                  <strong className="font-mono text-blue-950 text-sm bg-white px-3 py-1 rounded-lg border border-blue-200">
                    {citaConfirmada.codigo}
                  </strong>
                </p>
                <p className="text-xs text-slate-600 font-medium">
                  Paciente: {citaConfirmada.nombre} ({citaConfirmada.cedula}) • {citaConfirmada.servicioRequerido}
                </p>
                <button
                  onClick={() => setCitaConfirmada(null)}
                  className="btn-interactive text-xs bg-blue-950 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-900"
                >
                  Nueva Solicitud
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnviarCita} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">Nombre Completo *</label>
                    <input
                      type="text"
                      required
                      placeholder="Nombres y Apellidos"
                      value={citaForm.nombre}
                      onChange={(e) => setCitaForm({ ...citaForm, nombre: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900 transition"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">Cédula de Identidad *</label>
                    <input
                      type="text"
                      required
                      placeholder="V-XX.XXX.XXX"
                      value={citaForm.cedula}
                      onChange={(e) => setCitaForm({ ...citaForm, cedula: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900 uppercase font-mono transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">Teléfono de Contacto *</label>
                    <input
                      type="tel"
                      required
                      placeholder="0414-XXXXXXX"
                      value={citaForm.telefono}
                      onChange={(e) => setCitaForm({ ...citaForm, telefono: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900 transition"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">Área o Servicio Requerido *</label>
                    <select
                      value={citaForm.servicioRequerido}
                      onChange={(e) => setCitaForm({ ...citaForm, servicioRequerido: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900 font-semibold transition"
                    >
                      <option value="Área de Emergencia y Triaje">Área de Emergencia y Triaje</option>
                      <option value="Servicio de Radiología (Rayos X)">Servicio de Radiología (Rayos X)</option>
                      <option value="Quirófano / Cirugía Ambulatoria">Quirófano / Cirugía Ambulatoria</option>
                      <option value="Medicina General y Consulta">Consulta de Medicina General</option>
                      <option value="Enfermería y Curaciones">Enfermería y Curaciones</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Fecha Deseada *</label>
                  <input
                    type="date"
                    required
                    value={citaForm.fechaDeseada}
                    onChange={(e) => setCitaForm({ ...citaForm, fechaDeseada: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900 font-medium transition"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Motivo o Breve Descripción</label>
                  <textarea
                    rows={3}
                    placeholder="Indique brevemente el motivo de su consulta o estudio..."
                    value={citaForm.motivo}
                    onChange={(e) => setCitaForm({ ...citaForm, motivo: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900 transition"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="btn-interactive btn-shimmer w-full bg-blue-950 hover:bg-blue-900 text-white font-bold py-3 rounded-xl text-xs tracking-wider uppercase shadow-md"
                >
                  Enviar Solicitud
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* MODAL 1: MÓDULO DE INICIO DE SESIÓN PARA USUARIOS */}
      {activeLoginModal === "usuario" && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) cerrarModal();
          }}
          className="modal-backdrop-animate fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
        >
          <div className="modal-panel-animate bg-white rounded-2xl border border-slate-200 max-w-md w-full overflow-hidden shadow-2xl">
            <div className="bg-blue-950 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-900 border border-blue-700 flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Módulo de Usuarios</h4>
                  <p className="text-[11px] text-blue-200">Portal de Pacientes • Clínica San Jorge</p>
                </div>
              </div>
              <button onClick={cerrarModal} className="text-blue-200 hover:text-white p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setUserAuthMode("login");
                  setAuthError("");
                }}
                className={`flex-1 py-2.5 text-center transition ${
                  userAuthMode === "login"
                    ? "bg-white text-blue-950 border-b-2 border-blue-900"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserAuthMode("registro");
                  setAuthError("");
                }}
                className={`flex-1 py-2.5 text-center transition ${
                  userAuthMode === "registro"
                    ? "bg-white text-blue-950 border-b-2 border-blue-900"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Registrarse
              </button>
            </div>

            <div className="p-6 text-xs text-slate-800">
              {authError && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                  {authError}
                </div>
              )}

              {userAuthMode === "login" ? (
                <form onSubmit={handleUserLogin} className="space-y-4">
                  <div>
                    <label htmlFor="user-login-id" className="block font-semibold text-slate-700 mb-1">
                      Usuario o Cédula de Identidad *
                    </label>
                    <input
                      id="user-login-id"
                      type="text"
                      required
                      placeholder="Ej: usuario o V-20.123.456"
                      value={userLoginForm.identificador}
                      onChange={(e) => setUserLoginForm({ ...userLoginForm, identificador: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>

                  <div>
                    <label htmlFor="user-login-correo" className="block font-semibold text-slate-700 mb-1">
                      Correo Electrónico *
                    </label>
                    <input
                      id="user-login-correo"
                      type="email"
                      required
                      placeholder="Ej: usuario@clinicasanjorge.com"
                      value={userLoginForm.correo}
                      onChange={(e) => setUserLoginForm({ ...userLoginForm, correo: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>

                  <div>
                    <label htmlFor="user-login-pass" className="block font-semibold text-slate-700 mb-1">
                      Contraseña *
                    </label>
                    <div className="relative">
                      <input
                        id="user-login-pass"
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="••••••••"
                        value={userLoginForm.password}
                        onChange={(e) => setUserLoginForm({ ...userLoginForm, password: e.target.value })}
                        className="w-full px-3 py-2 pr-9 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 p-0.5 rounded"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="bg-blue-50/80 border border-blue-200 rounded-lg p-3 text-[11px] text-slate-600 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-blue-950 block">Cuenta de prueba (Usuario):</span>
                      <span>
                        Usuario: <b className="font-mono">usuario</b> • Correo:{" "}
                        <b className="font-mono">usuario@clinicasanjorge.com</b> • Clave:{" "}
                        <b className="font-mono">usuario123</b>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setUserLoginForm({
                          identificador: "usuario",
                          correo: "usuario@clinicasanjorge.com",
                          password: "usuario123",
                        })
                      }
                      className="btn-interactive bg-white hover:bg-blue-100 text-blue-900 border border-blue-300 px-2.5 py-1 rounded font-semibold shrink-0"
                    >
                      Usar Demo
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="btn-interactive btn-shimmer w-full bg-blue-950 hover:bg-blue-900 text-white font-semibold py-2.5 rounded-lg uppercase tracking-wider"
                  >
                    Iniciar Sesión como Usuario
                  </button>
                </form>
              ) : (
                <form onSubmit={handleUserRegister} className="space-y-3">
                  <div>
                    <label htmlFor="reg-nombre" className="block font-semibold text-slate-700 mb-1">
                      Nombre y Apellido *
                    </label>
                    <input
                      id="reg-nombre"
                      type="text"
                      required
                      placeholder="Ej: María Pérez"
                      value={userRegForm.nombre}
                      onChange={(e) => setUserRegForm({ ...userRegForm, nombre: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-correo" className="block font-semibold text-slate-700 mb-1">
                      Correo Electrónico *
                    </label>
                    <input
                      id="reg-correo"
                      type="email"
                      required
                      placeholder="Ej: mariaperez@correo.com"
                      value={userRegForm.correo}
                      onChange={(e) => setUserRegForm({ ...userRegForm, correo: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reg-cedula" className="block font-semibold text-slate-700 mb-1">
                        Cédula *
                      </label>
                      <input
                        id="reg-cedula"
                        type="text"
                        required
                        placeholder="V-XX.XXX.XXX"
                        value={userRegForm.cedula}
                        onChange={(e) => setUserRegForm({ ...userRegForm, cedula: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 uppercase font-mono"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-telefono" className="block font-semibold text-slate-700 mb-1">
                        Teléfono *
                      </label>
                      <input
                        id="reg-telefono"
                        type="tel"
                        required
                        placeholder="0414-XXXXXXX"
                        value={userRegForm.telefono}
                        onChange={(e) => setUserRegForm({ ...userRegForm, telefono: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reg-usuario" className="block font-semibold text-slate-700 mb-1">
                        Usuario *
                      </label>
                      <input
                        id="reg-usuario"
                        type="text"
                        required
                        placeholder="mariaperez"
                        value={userRegForm.usuario}
                        onChange={(e) => setUserRegForm({ ...userRegForm, usuario: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-password" className="block font-semibold text-slate-700 mb-1">
                        Contraseña *
                      </label>
                      <input
                        id="reg-password"
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="••••••••"
                        value={userRegForm.password}
                        onChange={(e) => setUserRegForm({ ...userRegForm, password: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="btn-interactive btn-shimmer w-full bg-blue-950 hover:bg-blue-900 text-white font-semibold py-2.5 rounded-lg uppercase tracking-wider mt-2"
                  >
                    Crear Cuenta e Ingresar
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: MÓDULO DE INICIO DE SESIÓN EXCLUSIVO PARA ADMINISTRADORES */}
      {activeLoginModal === "admin" && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) cerrarModal();
          }}
          className="modal-backdrop-animate fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4"
        >
          <div className="modal-panel-animate bg-slate-900 text-white rounded-2xl border border-slate-700 max-w-md w-full overflow-hidden shadow-2xl">
            <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Módulo de Administradores</h4>
                  <p className="text-[11px] text-amber-300">Acceso al Sistema Clínico y Expedientes</p>
                </div>
              </div>
              <button onClick={cerrarModal} className="text-slate-400 hover:text-white p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 text-xs">
              <p className="text-slate-300 mb-4 leading-relaxed">
                Ingrese sus credenciales administrativas para habilitar el botón de{" "}
                <b className="text-white">Acceso al Sistema Clínico (Expedientes)</b>.
              </p>

              {authError && (
                <div className="mb-4 p-3 rounded-lg bg-red-950/90 border border-red-700 text-red-200 font-medium">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label htmlFor="admin-login-id" className="block font-semibold text-slate-300 mb-1">
                    Usuario Administrativo o Cédula *
                  </label>
                  <input
                    id="admin-login-id"
                    type="text"
                    required
                    placeholder="Ej: admin o V-14.238.901"
                    value={adminLoginForm.identificador}
                    onChange={(e) => setAdminLoginForm({ ...adminLoginForm, identificador: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div>
                  <label htmlFor="admin-login-correo" className="block font-semibold text-slate-300 mb-1">
                    Correo Electrónico *
                  </label>
                  <input
                    id="admin-login-correo"
                    type="email"
                    required
                    placeholder="Ej: admin@clinicasanjorge.com"
                    value={adminLoginForm.correo}
                    onChange={(e) => setAdminLoginForm({ ...adminLoginForm, correo: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div>
                  <label htmlFor="admin-login-pass" className="block font-semibold text-slate-300 mb-1">
                    Contraseña Administrativa *
                  </label>
                  <div className="relative">
                    <input
                      id="admin-login-pass"
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="••••••••"
                      value={adminLoginForm.password}
                      onChange={(e) => setAdminLoginForm({ ...adminLoginForm, password: e.target.value })}
                      className="w-full px-3 py-2 pr-9 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-white p-0.5 rounded"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="bg-slate-800/90 border border-slate-700 rounded-lg p-3 text-[11px] text-slate-300 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-amber-300 block">Credenciales de Administrador:</span>
                    <span>
                      Usuario: <b className="font-mono text-white">admin</b> • Correo:{" "}
                      <b className="font-mono text-white">admin@clinicasanjorge.com</b> • Clave:{" "}
                      <b className="font-mono text-white">admin123</b>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAdminLoginForm({
                        identificador: "admin",
                        correo: "admin@clinicasanjorge.com",
                        password: "admin123",
                      })
                    }
                    className="btn-interactive bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 px-2.5 py-1 rounded font-semibold shrink-0"
                  >
                    Autocompletar
                  </button>
                </div>

                <button
                  type="submit"
                  className="btn-interactive btn-shimmer w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-lg uppercase tracking-wider shadow-sm"
                >
                  Verificar y Desbloquear Sistema Clínico
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Footer Formal Rediseñado */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 py-10 px-4 sm:px-6 lg:px-8 text-xs mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3.5">
            <img src="/logo-hcsj.jpg" alt="HCSJ" className="h-10 w-auto rounded-lg bg-white p-1" />
            <div>
              <p className="font-extrabold text-white">
                CLÍNICA SAN JORGE C.A. • RIF: J-40812903-1
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Avenida Principal de Temblador, Municipio Libertador, Estado Monagas, Venezuela.
              </p>
            </div>
          </div>
          <div className="text-center sm:text-right">
            <p className="text-slate-300 font-medium">
              © 2026 Clínica San Jorge C.A. Todos los derechos reservados.
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Proyecto Socio-Tecnológico UTDFT • PNF en Informática
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
