import type { DatosGuardados, Periodo, TurnoFinal } from '../types';

export const clavePeriodo = (p: Periodo): string => `${p.anio}-${p.cuatrimestre}`;

export const compararPeriodos = (a: Periodo, b: Periodo): number =>
  a.anio - b.anio || a.cuatrimestre - b.cuatrimestre;

export const siguientePeriodo = (p: Periodo): Periodo =>
  p.cuatrimestre === 1 ? { anio: p.anio, cuatrimestre: 2 } : { anio: p.anio + 1, cuatrimestre: 1 };

export const nombrePeriodo = (p: Periodo): string => `${p.cuatrimestre}° Cuat. ${p.anio}`;

export function generarPeriodos(inicio: Periodo, cantidad: number): Periodo[] {
  const lista: Periodo[] = [];
  let actual = inicio;
  for (let i = 0; i < cantidad; i++) {
    lista.push(actual);
    actual = siguientePeriodo(actual);
  }
  return lista;
}

/** Turnos ordenados por el cuatrimestre al que preceden; a igualdad, en el orden en que se cargaron. */
export const ordenarTurnos = (turnos: TurnoFinal[]): TurnoFinal[] =>
  [...turnos].sort((a, b) => compararPeriodos(a.antesDe, b.antesDe));

export const nombreTurnoSugerido = (antesDe: Periodo): string =>
  antesDe.cuatrimestre === 1 ? `Febrero/Marzo ${antesDe.anio}` : `Julio/Agosto ${antesDe.anio}`;

/** Agrega un turno antes de cada cuatrimestre del plan, y otro después del último, donde no haya. */
export function completarTurnos(turnos: TurnoFinal[], periodos: Periodo[]): TurnoFinal[] {
  const ultimo = periodos.at(-1);
  if (!ultimo) return turnos;
  const cubiertos = new Set(turnos.map((t) => clavePeriodo(t.antesDe)));
  const usados = new Set(turnos.map((t) => t.id));
  const nuevos = [...periodos, siguientePeriodo(ultimo)]
    .filter((p) => !cubiertos.has(clavePeriodo(p)))
    .map((p): TurnoFinal => {
      let id = `t-${clavePeriodo(p)}`;
      while (usados.has(id)) id += '-b';
      usados.add(id);
      return { id, nombre: nombreTurnoSugerido(p), antesDe: p, materias: [] };
    });
  return [...turnos, ...nuevos];
}

export const INICIO_POR_DEFECTO: Periodo = { anio: 2027, cuatrimestre: 1 };
export const MINIMO_PERIODOS = 4;
export const MAXIMO_PERIODOS = 40;

/**
 * Cambia el cuatrimestre de inicio conservando el final de la línea de tiempo.
 * Las cursadas planificadas antes del nuevo inicio salen del plan.
 */
export function cambiarInicio(datos: DatosGuardados, inicio: Periodo): DatosGuardados {
  const ultimo = datos.periodos.at(-1) ?? inicio;
  const largo = (ultimo.anio - inicio.anio) * 2 + (ultimo.cuatrimestre - inicio.cuatrimestre) + 1;
  const periodos = generarPeriodos(inicio, Math.min(MAXIMO_PERIODOS, Math.max(MINIMO_PERIODOS, largo)));
  const validas = new Set(periodos.map(clavePeriodo));
  const planCursadas = Object.fromEntries(
    Object.entries(datos.planCursadas).filter(([clave]) => validas.has(clave)),
  );
  return { ...datos, inicio, periodos, planCursadas };
}
