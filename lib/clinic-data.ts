/**
 * Datos institucionales, catálogos y utilidades compartidas
 * Clínica San Jorge C.A. — Portal Institucional y Sistema Clínico
 */

export const SESSION_KEY = "csj_session_v1";
export const USERS_STORE_KEY = "csj_usuarios_v1";
export const STAFF_STORE_KEY = "csj_personal_salud_v1";
export const THEME_KEY = "csj_theme_v1";

export const DRAFT = "hcsj.borrador.v1";
export const STORE = "hcsj.historias.v1";
export const PACI = "hcsj.pacientes.v1";
export const DB_NAME = "hcsj-adjuntos";
export const DB_STORE = "archivos";

export interface PersonalSaludItem {
  id: string;
  nombre: string;
  cargo: string;
  especialidad: string;
  cedula: string;
  telefono: string;
  descripcion: string;
}

export const ADMIN_ACCOUNTS = [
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

export const DEFAULT_USER_ACCOUNT = {
  usuario: "usuario",
  correo: "usuario@clinicasanjorge.com",
  cedula: "V-20.123.456",
  password: "usuario123",
  nombre: "Carlos Rodríguez",
  telefono: "0414-1234567",
};

export const DEFAULT_PERSONAL_SALUD: PersonalSaludItem[] = [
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

export const FIELD_LABELS: Record<string, string> = {
  expediente: "Historia N°",
  fecha_ingreso: "Fecha de ingreso",
  nombres: "Nombre y apellido",
  edad: "Edad",
  fecha_nac: "Fecha de nacimiento",
  ocupacion: "Profesión",
  empresa: "Empresa",
  cargo: "Cargo propuesto",
  ant_patologicos: "Antecedentes patológicos",
  tabaco: "Cigarrillos",
  tabaco_n: "N.° al día",
  tabaco_edad: "Edad inicio",
  alcohol: "Alcohol",
  drogas: "Otras drogas",
  drogas_cual: "Cuál droga",
  sueno: "Sueño (hrs)",
  sueno_ritmo: "Ritmo sueño",
  hobby: "Hobby",
  actividad: "Actividad física / deportes",
  dieta: "Dieta",
  fam_padre: "Padre",
  fam_madre: "Madre",
  fam_hermanos: "Hermanos / as",
  fam_consanguineos: "Consanguíneos",
  ocupacional: "Antecedentes ocupacionales",
  medico: "Médico responsable",
  colegiacion: "Colegiación",
  recibido_por: "Recibido por",
  recibido_parentesco: "Parentesco",
};

export const COL_LABELS: Record<string, string> = {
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
  enfermera: "Enfermera/o",
};

export const DEFAULT_CAMPOS: Record<string, any> = {
  _id: "",
  _paciente: "",
  expediente: "",
  fecha_ingreso: new Date().toISOString().slice(0, 10),
  nombres: "",
  edad: "",
  fecha_nac: "",
  ocupacion: "",
  empresa: "",
  cargo: "",
  ant_patologicos: "",
  tabaco: "",
  tabaco_n: "",
  tabaco_edad: "",
  alcohol: "",
  drogas: "",
  drogas_cual: "",
  sueno: "",
  sueno_ritmo: "",
  hobby: "",
  actividad: "",
  dieta: "",
  fam_padre: "",
  fam_madre: "",
  fam_hermanos: "",
  fam_consanguineos: "",
  f_pulmonar: false,
  f_cancer: false,
  f_dm: false,
  f_cardio: false,
  f_hta: false,
  f_malf: false,
  f_osteo: false,
  f_epilepsia: false,
  f_lues: false,
  f_atopia: false,
  f_farmaco: false,
  f_mental: false,
  f_otros: false,
  ocupacional: "",
  medico: "",
  colegiacion: "",
  recibido_por: "",
  recibido_parentesco: "",
};

export function uid() {
  if (typeof window !== "undefined" && window.crypto && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

export function uidPac() {
  return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function num(v: any) {
  const n = parseFloat(String(v == null ? "" : v).replace(",", "."));
  return isFinite(n) ? n : null;
}

export function fechaCorta(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  return m ? m[3] + "/" + m[2] + "/" + m[1] : iso || "";
}

export function normNombre(s: string) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function nombreArchivo(c: Record<string, any>) {
  return (
    (c.expediente || c.nombres || "historia")
      .toString()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40)
      .toLowerCase() || "historia"
  );
}

export function fmtSize(b: number) {
  if (b < 1024) return b + " B";
  if (b < 1048576) return (b / 1024).toFixed(0) + " KB";
  return (b / 1048576).toFixed(1) + " MB";
}

export function extOf(name: string) {
  const m = /\.([a-z0-9]+)$/i.exec(name || "");
  return m ? m[1].toUpperCase().slice(0, 4) : "FILE";
}

export function nextStaffId(list: Array<{ id?: string }>) {
  let maxNum = 0;
  list.forEach((p) => {
    const m = /^PER-(\d+)$/i.exec(p.id || "");
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  });
  return "PER-" + String(maxNum + 1).padStart(3, "0");
}
