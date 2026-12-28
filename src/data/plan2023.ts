export type Cuatrimestre = 1 | 2 | null;

export interface Materia {
  id: string;
  nombre: string;
  anio: 1 | 2 | 3 | 4 | 5;
  cuatrimestre: Cuatrimestre;
  horasTeoria: number;
  horasPractica: number;
  horasSemanales: number | null;
  horasTotales: number;
  esAudes: boolean;
  /** Correlativas DIRECTAS. Requisito: cursada aprobada de cada una. */
  correlativas: string[];
  tipo: 'asignatura' | 'pps_pi';
}

export const PLAN_2023: Materia[] = [
  // ---------- PRIMER AÑO ----------
  { id: '6111', nombre: 'Introducción a la Programación I', anio: 1, cuatrimestre: 1, horasTeoria: 2.5, horasPractica: 3.5, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: [], tipo: 'asignatura' },
  { id: '6112', nombre: 'Introducción al Álgebra', anio: 1, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: [], tipo: 'asignatura' },
  { id: '6113', nombre: 'Introducción a los Sistemas Informáticos', anio: 1, cuatrimestre: 1, horasTeoria: 2, horasPractica: 3, horasSemanales: 5, horasTotales: 75, esAudes: true, correlativas: [], tipo: 'asignatura' },
  { id: '6114', nombre: 'Inglés', anio: 1, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: [], tipo: 'asignatura' },
  { id: '6121', nombre: 'Diseño Lógico', anio: 1, cuatrimestre: 2, horasTeoria: 2, horasPractica: 2, horasSemanales: 4, horasTotales: 60, esAudes: true, correlativas: ['6112', '6113'], tipo: 'asignatura' },
  { id: '6122', nombre: 'Introducción a la Programación II', anio: 1, cuatrimestre: 2, horasTeoria: 2.5, horasPractica: 3.5, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: ['6111'], tipo: 'asignatura' },
  { id: '6123', nombre: 'Lenguajes Formales y Autómatas', anio: 1, cuatrimestre: 2, horasTeoria: 2, horasPractica: 3, horasSemanales: 5, horasTotales: 75, esAudes: false, correlativas: ['6112'], tipo: 'asignatura' },
  { id: '6124', nombre: 'Cálculo I', anio: 1, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: [], tipo: 'asignatura' },

  // ---------- SEGUNDO AÑO ----------
  { id: '6211', nombre: 'Arquitectura de Computadoras I', anio: 2, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: ['6121'], tipo: 'asignatura' },
  { id: '6212', nombre: 'Análisis y Diseño de Algoritmos I', anio: 2, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: ['6112', '6122', '6124'], tipo: 'asignatura' },
  { id: '6213', nombre: 'Programación Orientada a Objetos', anio: 2, cuatrimestre: 1, horasTeoria: 2, horasPractica: 3, horasSemanales: 5, horasTotales: 75, esAudes: true, correlativas: ['6122'], tipo: 'asignatura' },
  { id: '6214', nombre: 'Álgebra Lineal', anio: 2, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6112'], tipo: 'asignatura' },
  { id: '6221', nombre: 'Redes de Computadoras I', anio: 2, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: ['6113', '6122'], tipo: 'asignatura' },
  { id: '6222', nombre: 'Metodologías de Desarrollo de Software', anio: 2, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: ['6213'], tipo: 'asignatura' },
  { id: '6223', nombre: 'Análisis y Diseño de Algoritmos II', anio: 2, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: ['6212'], tipo: 'asignatura' },
  { id: '6224', nombre: 'Cálculo II', anio: 2, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6124'], tipo: 'asignatura' },

  // ---------- TERCER AÑO ----------
  { id: '6311', nombre: 'Sistemas Operativos', anio: 3, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: ['6211', '6223'], tipo: 'asignatura' },
  { id: '6312', nombre: 'Base de Datos I', anio: 3, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: ['6212'], tipo: 'asignatura' },
  { id: '6313', nombre: 'Física I', anio: 3, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6124', '6214'], tipo: 'asignatura' },
  { id: '6314', nombre: 'Lenguajes y Paradigmas', anio: 3, cuatrimestre: 1, horasTeoria: 2, horasPractica: 3, horasSemanales: 5, horasTotales: 75, esAudes: false, correlativas: ['6123', '6211'], tipo: 'asignatura' },
  // Aviso: el plan interactivo web agrega '6213' a Programación Web; la RCA 318/25 vigente no lo incluye.
  { id: '6321', nombre: 'Programación Web', anio: 3, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: true, correlativas: ['6222', '6312', '6311'], tipo: 'asignatura' },
  { id: '6322', nombre: 'Base de Datos II', anio: 3, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6223', '6312'], tipo: 'asignatura' },
  { id: '6323', nombre: 'Probabilidad y Estadística', anio: 3, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6124'], tipo: 'asignatura' },
  { id: '6324', nombre: 'Ingeniería de Software I', anio: 3, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6222', '6311', '6312'], tipo: 'asignatura' },

  // ---------- CUARTO AÑO ----------
  { id: '6411', nombre: 'Organización y Gestión Empresarial', anio: 4, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6222', '6323'], tipo: 'asignatura' },
  { id: '6412', nombre: 'Teoría de la Información', anio: 4, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6214', '6323'], tipo: 'asignatura' },
  { id: '6413', nombre: 'Redes de Computadoras II', anio: 4, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6221'], tipo: 'asignatura' },
  { id: '6414', nombre: 'Física II', anio: 4, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6224', '6313'], tipo: 'asignatura' },
  { id: '6421', nombre: 'Calidad de Software', anio: 4, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6324'], tipo: 'asignatura' },
  { id: '6422', nombre: 'Arquitectura de Computadoras II', anio: 4, cuatrimestre: 2, horasTeoria: 2, horasPractica: 2, horasSemanales: 4, horasTotales: 60, esAudes: false, correlativas: ['6211'], tipo: 'asignatura' },
  { id: '6423', nombre: 'Fundamentos de la Ciencia de Datos', anio: 4, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6214', '6312', '6323'], tipo: 'asignatura' },
  { id: '6424', nombre: 'Compiladores e Intérpretes', anio: 4, cuatrimestre: 2, horasTeoria: 2, horasPractica: 3, horasSemanales: 5, horasTotales: 75, esAudes: false, correlativas: ['6314'], tipo: 'asignatura' },

  // ---------- QUINTO AÑO ----------
  { id: '6511', nombre: 'Ingeniería de Software II', anio: 5, cuatrimestre: 1, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6421'], tipo: 'asignatura' },
  { id: '6512', nombre: 'Ciberseguridad', anio: 5, cuatrimestre: 1, horasTeoria: 2, horasPractica: 2, horasSemanales: 4, horasTotales: 60, esAudes: false, correlativas: ['6223', '6221', '6323'], tipo: 'asignatura' },
  { id: '6513', nombre: 'Inteligencia Artificial', anio: 5, cuatrimestre: 1, horasTeoria: 2, horasPractica: 3, horasSemanales: 5, horasTotales: 75, esAudes: false, correlativas: ['6423', '6223'], tipo: 'asignatura' },
  { id: '6521', nombre: 'Formulación y Evaluación de Proyectos TICs', anio: 5, cuatrimestre: 2, horasTeoria: 3, horasPractica: 3, horasSemanales: 6, horasTotales: 90, esAudes: false, correlativas: ['6411'], tipo: 'asignatura' },
  { id: '6522', nombre: 'Ética y Legislación de la Práctica Profesional', anio: 5, cuatrimestre: 2, horasTeoria: 2, horasPractica: 3, horasSemanales: 5, horasTotales: 75, esAudes: false, correlativas: ['6411'], tipo: 'asignatura' },
  // PPS y PI: la tabla 8.3 no indica cuatrimestre (acá null); la sección 8.1 la ubica en 5° año, 2C.
  // Sin correlativas por código: requisito porcentual de RCA 391/22 (ver REGLA_PPS_PI).
  { id: '6523', nombre: 'Práctica Profesional Supervisada y Proyecto Integrador', anio: 5, cuatrimestre: null, horasTeoria: 5, horasPractica: 10, horasSemanales: null, horasTotales: 225, esAudes: false, correlativas: [], tipo: 'pps_pi' },
];

/** RCA 391/22, punto 2: para iniciar PPS y PI. Calculado sobre las otras 37 unidades curriculares. */
export const REGLA_PPS_PI = {
  materiaId: '6523',
  porcentajeCursadasAprobadas: 0.8,
  porcentajeFinalesAprobados: 0.7,
  baseUnidades: 37,
  minimoCursadasAprobadas: 30,
  minimoFinalesAprobados: 26,
} as const;

/** Horas que no son materias: solo informativas, con casilla manual opcional. */
export const REQUISITOS_HORAS = {
  audes: { electivas: 60 },
  ingenieria: { electivas: 180, libreEleccion: 60 },
} as const;

export const MATERIAS_POR_ID: Record<string, Materia> = Object.fromEntries(
  PLAN_2023.map((m) => [m.id, m]),
);
