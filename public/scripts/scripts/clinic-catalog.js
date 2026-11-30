/**
 * Catálogo Institucional Compartido (Administradores y Directorio de Personal Médico y Asistencial)
 * Clínica San Jorge C.A. — Portal Institucional y Sistema Clínico
 */
(function(global){
  "use strict";

  global.CSJ_CONFIG = {
    SESSION_KEY: "csj_session_v1",
    USERS_STORE_KEY: "csj_usuarios_v1",
    STAFF_STORE_KEY: "csj_personal_salud_v1",
    THEME_KEY: "csj_theme_v1",
    DRAFT: "hcsj.borrador.v1",
    STORE: "hcsj.historias.v1",
    PACI: "hcsj.pacientes.v1"
  };

  global.CSJ_ADMIN_ACCOUNTS = [
    {
      usuario: "admin",
      correo: "admin@clinicasanjorge.com",
      cedula: "V-14.238.901",
      password: "admin123",
      nombre: "Dr. Arquímedes Márquez",
      cargo: "Médico - Gerente / Director"
    },
    {
      usuario: "marielis",
      correo: "marielis@clinicasanjorge.com",
      cedula: "V-17.892.400",
      password: "admin123",
      nombre: "Sra. Marielis Mendoza",
      cargo: "Administradora General"
    }
  ];

  global.CSJ_DEFAULT_USER_ACCOUNT = {
    usuario: "usuario",
    correo: "usuario@clinicasanjorge.com",
    cedula: "V-20.123.456",
    password: "usuario123",
    nombre: "Carlos Rodríguez",
    telefono: "0414-1234567"
  };

  global.CSJ_DEFAULT_PERSONAL_SALUD = [
    {
      id: "PER-001",
      nombre: "Dr. Luis Arquímedes Márquez",
      cargo: "Médico - Gerente",
      especialidad: "Médico cirujano (Medicina General)",
      cedula: "V-9.283.220",
      telefono: "0414-8546053",
      descripcion: "Dirección médica de la institución, procedimientos ambulatorios y consulta general integral de adultos y niños."
    },
    {
      id: "PER-002",
      nombre: "Dra. Elisbeth Malavé",
      cargo: "Médico Especialista",
      especialidad: "Radióloga",
      cedula: "V-11.422.746",
      telefono: "0412-1160875",
      descripcion: "Interpretación especializada de estudios radiológicos digitales, placas de tórax, óseas y valoraciones prequirúrgicas."
    },
    {
      id: "PER-003",
      nombre: "Dra. Mireya Surita",
      cargo: "Médico Especialista",
      especialidad: "Pediatra",
      cedula: "V-4.022.565",
      telefono: "0416-6871614",
      descripcion: "Atención médica integral pediátrica, control de niño sano, evaluación del desarrollo y manejo de patologías infantiles."
    },
    {
      id: "PER-004",
      nombre: "Dr. Rinaldi Delgado",
      cargo: "Médico Especialista",
      especialidad: "Intensivista",
      cedula: "E-84.603.527",
      telefono: "0424-9157656",
      descripcion: "Manejo clínico de pacientes en estado crítico, soporte vital avanzado, monitoreo hemodinámico y estabilización de urgencias."
    },
    {
      id: "PER-005",
      nombre: "Dra. Marin La Rosa",
      cargo: "Médico Especialista",
      especialidad: "Ginecoobstetra",
      cedula: "V-5.395.223",
      telefono: "0414-8790088",
      descripcion: "Control prenatal integral, atención ginecológica especializada, planificación familiar y seguimiento obstétrico."
    },
    {
      id: "PER-006",
      nombre: "Dr. Paul Vallenilla",
      cargo: "Médico Especialista",
      especialidad: "Traumatólogo",
      cedula: "V-8.928.474",
      telefono: "0412-1900466",
      descripcion: "Diagnóstico y tratamiento de lesiones del sistema musculoesquelético, fracturas, luxaciones y rehabilitación articular."
    },
    {
      id: "PER-007",
      nombre: "Dr. Diógenes Gilarte",
      cargo: "Médico Especialista",
      especialidad: "Ginecoobstetra",
      cedula: "V-20.359.793",
      telefono: "0424-8526530",
      descripcion: "Evaluación ginecológica y obstétrica, control de gestación y procedimientos quirúrgicos de la especialidad."
    },
    {
      id: "PER-008",
      nombre: "Dr. Carlos Peña Albert",
      cargo: "Médico Especialista",
      especialidad: "Ginecoobstetra",
      cedula: "V-8.366.790",
      telefono: "0426-9872379",
      descripcion: "Atención especializada en salud femenina, control prenatal, ecografía obstétrica y asistencia gineco-quirúrgica."
    },
    {
      id: "PER-009",
      nombre: "Dra. Nirda Márquez",
      cargo: "Médico Especialista",
      especialidad: "Anestesióloga",
      cedula: "V-8.022.854",
      telefono: "0414-8796326",
      descripcion: "Valoración preanestésica, administración de anestesia segura en quirófano y monitoreo en recuperación post-quirúrgica."
    },
    {
      id: "PER-010",
      nombre: "Dra. Magali García",
      cargo: "Médico Especialista",
      especialidad: "Anestesióloga",
      cedula: "V-8.975.465",
      telefono: "0424-9303065",
      descripcion: "Manejo anestésico integral para cirugías electivas y ambulatorias, control del dolor y vigilancia hemodinámica."
    },
    {
      id: "PER-011",
      nombre: "Dr. Herman Acosta",
      cargo: "Médico Cirujano",
      especialidad: "Médico cirujano (Medicina general)",
      cedula: "V-5.582.998",
      telefono: "0416-7899987",
      descripcion: "Consulta de medicina general, valoración clínica integral, control de patologías crónicas y atención primaria."
    },
    {
      id: "PER-012",
      nombre: "Dr. Alfredo Muñoz Martinez",
      cargo: "Médico Cirujano",
      especialidad: "Médico Cirujano (Medicina general)",
      cedula: "V-8.509.892",
      telefono: "0424-9158199",
      descripcion: "Atención médica general, diagnóstico clínico oportuno, evaluaciones preoperatorias y seguimiento ambulatorio."
    },
    {
      id: "PER-013",
      nombre: "Dr. Elio Larez",
      cargo: "Médico Especialista",
      especialidad: "Ginecoobstetra",
      cedula: "V-5.335.950",
      telefono: "0416-6911835",
      descripcion: "Consulta ginecoobstétrica, prevención de patologías ginecológicas y atención integral durante el embarazo."
    },
    {
      id: "PER-014",
      nombre: "Dr. María Peña Albert",
      cargo: "Médico Especialista",
      especialidad: "Ginecoobstetra",
      cedula: "V-19.415.391",
      telefono: "0414-8718114",
      descripcion: "Cuidado integral de la salud materna y reproductiva, control prenatal y procedimientos ginecoobstétricos."
    },
    {
      id: "PER-015",
      nombre: "Dra. Deliagnis Gonzáles",
      cargo: "Médico Cirujano",
      especialidad: "Médico Cirujano (Medicina general)",
      cedula: "V-19.092.768",
      telefono: "0416-0343937",
      descripcion: "Evaluación médica general para adultos y niños, triaje clínico, atención de urgencias menores y chequeos preventivos."
    },
    {
      id: "PER-016",
      nombre: "Dra. Jhenifer Marcano",
      cargo: "Médico Especialista",
      especialidad: "Anestesióloga",
      cedula: "V-20.916.886",
      telefono: "0424-9550836",
      descripcion: "Asistencia anestesiológica en pabellón quirúrgico, sedación controlada y cuidado post-anestésico inmediato."
    },
    {
      id: "PER-017",
      nombre: "Dr. Yosmar Marval",
      cargo: "Médico Especialista",
      especialidad: "Especialista en cirugía general",
      cedula: "V-9.304.215",
      telefono: "0412-9449033",
      descripcion: "Intervenciones quirúrgicas programadas y ambulatorias, cirugía de partes blandas, hernias y valoración quirúrgica."
    },
    {
      id: "PER-018",
      nombre: "Lic. María Rondón",
      cargo: "Enfermera Coordinadora Asistencial",
      especialidad: "Instrumentación Quirúrgica y Cuidados Críticos",
      cedula: "V-20.312.445",
      telefono: "0416-8901234",
      descripcion: "Supervisión de procedimientos asistenciales, bioseguridad en área quirúrgica y monitoreo continuo en recuperación."
    },
    {
      id: "PER-019",
      nombre: "Lic. Danny Díaz",
      cargo: "Enfermera de Procedimientos Clínicos",
      especialidad: "Curas Quirúrgicas y Cuidados Ambulatorios",
      cedula: "V-22.109.876",
      telefono: "0414-5544332",
      descripcion: "Atención en curas post-quirúrgicas, administración parenteral de analgésicos y control directo de vías de infusión."
    },
    {
      id: "PER-020",
      nombre: "Lic. Betzabeth Medina",
      cargo: "Enfermera Asistencial de Triaje",
      especialidad: "Control de Signos Vitales y Triaje",
      cedula: "V-23.778.654",
      telefono: "0426-1122334",
      descripcion: "Toma sistemática de constantes vitales, glicemia capilar y orientación inicial al paciente que ingresa a consulta."
    }
  ];
})(window);
