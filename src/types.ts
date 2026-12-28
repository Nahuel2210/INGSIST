export type { Materia, Cuatrimestre } from './data/plan2023';

export type EstadoMateria = 'pendiente' | 'cursando' | 'cursada_aprobada' | 'final_aprobado';
export type Estados = Record<string, EstadoMateria>;

export interface Periodo {
  anio: number;
  cuatrimestre: 1 | 2;
}

export interface TurnoFinal {
  id: string;
  nombre: string;
  /** Cuatrimestre de cursada al que precede. */
  antesDe: Periodo;
  materias: string[];
}

export interface DatosGuardados {
  version: 1;
  estados: Estados;
  inicio: Periodo;
  periodos: Periodo[];
  /** Clave "2027-1" -> ids de materias. */
  planCursadas: Record<string, string[]>;
  turnosFinales: TurnoFinal[];
  /** Máximos que usan las sugerencias. */
  maxCursadas?: number;
  maxFinales?: number;
  electivasAudesOk?: boolean;
  electivasIngenieriaOk?: boolean;
  libreEleccionOk?: boolean;
}
