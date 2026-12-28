import { MATERIAS_POR_ID, PLAN_2023 } from '../data/plan2023';
import type { DatosGuardados, EstadoMateria, Estados, Periodo, TurnoFinal } from '../types';
import {
  INICIO_POR_DEFECTO,
  MAXIMO_PERIODOS,
  MINIMO_PERIODOS,
  clavePeriodo,
  generarPeriodos,
  siguientePeriodo,
} from './periodos';

export const ESTADOS: EstadoMateria[] = ['pendiente', 'cursando', 'cursada_aprobada', 'final_aprobado'];

const estadosVacios = (): Estados => Object.fromEntries(PLAN_2023.map((m) => [m.id, 'pendiente' as const]));

export function datosIniciales(): DatosGuardados {
  return {
    version: 1,
    estados: estadosVacios(),
    inicio: INICIO_POR_DEFECTO,
    periodos: generarPeriodos(INICIO_POR_DEFECTO, MINIMO_PERIODOS),
    planCursadas: {},
    turnosFinales: [
      { id: 't-2027-1', nombre: 'Febrero/Marzo 2027', antesDe: { anio: 2027, cuatrimestre: 1 }, materias: [] },
      { id: 't-2027-2', nombre: 'Julio/Agosto 2027', antesDe: { anio: 2027, cuatrimestre: 2 }, materias: [] },
      { id: 't-2028-1', nombre: 'Diciembre 2027', antesDe: { anio: 2028, cuatrimestre: 1 }, materias: [] },
    ],
  };
}

export const maximosDe = (d: DatosGuardados) => ({ cursadas: d.maxCursadas ?? 5, finales: d.maxFinales ?? 3 });

export type ResultadoValidacion = { ok: true; datos: DatosGuardados } | { ok: false; error: string };

class Invalido extends Error {}

function exigir(condicion: boolean, mensaje: string): asserts condicion {
  if (!condicion) throw new Invalido(mensaje);
}

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function leerPeriodo(v: unknown, donde: string): Periodo {
  exigir(esObjeto(v), `${donde} no es un cuatrimestre válido.`);
  const { anio, cuatrimestre } = v;
  exigir(
    typeof anio === 'number' && Number.isInteger(anio) && anio >= 2000 && anio <= 2100,
    `${donde} tiene un año inválido.`,
  );
  exigir(cuatrimestre === 1 || cuatrimestre === 2, `${donde} tiene un cuatrimestre inválido.`);
  return { anio, cuatrimestre };
}

function leerMaximo(v: unknown, tope: number): number | undefined {
  if (v === undefined) return undefined;
  exigir(typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= tope, 'Un máximo de sugerencia es inválido.');
  return v;
}

/** Lee ids del plan. `usadas` evita que una materia figure dos veces. */
function leerMaterias(v: unknown, donde: string, usadas: Set<string>): string[] {
  exigir(Array.isArray(v), `${donde} no tiene una lista de materias.`);
  return v.map((id: unknown) => {
    exigir(typeof id === 'string' && Object.hasOwn(MATERIAS_POR_ID, id), `${donde} tiene una materia desconocida.`);
    exigir(!usadas.has(id), `La materia ${id} está repetida en el plan.`);
    usadas.add(id);
    return id;
  });
}

function leerDatos(v: unknown): DatosGuardados {
  exigir(esObjeto(v), 'El archivo no tiene el formato de INGSIST.');
  exigir(v.version === 1, 'El archivo es de otra versión o no es de INGSIST.');

  exigir(esObjeto(v.estados), 'Faltan los estados de las materias.');
  const estados = estadosVacios();
  for (const [id, estado] of Object.entries(v.estados)) {
    exigir(Object.hasOwn(MATERIAS_POR_ID, id), `Hay una materia desconocida: ${id}.`);
    const valido = ESTADOS.find((e) => e === estado);
    exigir(valido !== undefined, `La materia ${id} tiene un estado inválido.`);
    estados[id] = valido;
  }

  const inicio = leerPeriodo(v.inicio, 'El inicio');
  exigir(
    Array.isArray(v.periodos) && v.periodos.length > 0 && v.periodos.length <= MAXIMO_PERIODOS,
    'La lista de cuatrimestres es inválida.',
  );
  let esperado = inicio;
  const periodos = v.periodos.map((p: unknown) => {
    const periodo = leerPeriodo(p, 'Un cuatrimestre');
    exigir(clavePeriodo(periodo) === clavePeriodo(esperado), 'Los cuatrimestres no son consecutivos.');
    esperado = siguientePeriodo(periodo);
    return periodo;
  });

  exigir(esObjeto(v.planCursadas), 'Falta el plan de cursadas.');
  const claves = new Set(periodos.map(clavePeriodo));
  const cursadas = new Set<string>();
  const planCursadas: Record<string, string[]> = {};
  for (const [clave, ids] of Object.entries(v.planCursadas)) {
    exigir(claves.has(clave), `El plan usa un cuatrimestre que no está en la lista: ${clave}.`);
    planCursadas[clave] = leerMaterias(ids, `El cuatrimestre ${clave}`, cursadas);
  }

  exigir(Array.isArray(v.turnosFinales), 'Faltan los turnos de finales.');
  const finales = new Set<string>();
  const idsTurno = new Set<string>();
  const turnosFinales = v.turnosFinales.map((t: unknown): TurnoFinal => {
    exigir(esObjeto(t) && typeof t.id === 'string' && typeof t.nombre === 'string', 'Hay un turno de finales inválido.');
    exigir(!idsTurno.has(t.id), 'Hay turnos de finales repetidos.');
    idsTurno.add(t.id);
    return {
      id: t.id,
      nombre: t.nombre,
      antesDe: leerPeriodo(t.antesDe, `El turno ${t.nombre}`),
      materias: leerMaterias(t.materias, `El turno ${t.nombre}`, finales),
    };
  });

  return {
    version: 1,
    estados,
    inicio,
    periodos,
    planCursadas,
    turnosFinales,
    maxCursadas: leerMaximo(v.maxCursadas, 8),
    maxFinales: leerMaximo(v.maxFinales, 6),
    electivasAudesOk: v.electivasAudesOk === true,
    electivasIngenieriaOk: v.electivasIngenieriaOk === true,
    libreEleccionOk: v.libreEleccionOk === true,
  };
}

export function validarJson(texto: string): ResultadoValidacion {
  try {
    return { ok: true, datos: leerDatos(JSON.parse(texto)) };
  } catch (e) {
    return { ok: false, error: e instanceof Invalido ? e.message : 'El archivo no es un JSON válido.' };
  }
}

export function nombreArchivo(fecha: Date): string {
  const dos = (n: number) => String(n).padStart(2, '0');
  return `ingsist-progreso-${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}.json`;
}

export function descargarJson(datos: DatosGuardados): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo(new Date());
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
