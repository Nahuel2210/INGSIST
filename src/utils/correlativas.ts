import { MATERIAS_POR_ID, PLAN_2023, REGLA_PPS_PI } from '../data/plan2023';
import type { Estados, EstadoMateria, Materia, Periodo, TurnoFinal } from '../types';
import {
  MAXIMO_PERIODOS,
  clavePeriodo,
  compararPeriodos,
  completarTurnos,
  nombrePeriodo,
  ordenarTurnos,
  siguientePeriodo,
} from './periodos';

export const tieneCursada = (e: EstadoMateria | undefined): boolean =>
  e === 'cursada_aprobada' || e === 'final_aprobado';


export const nombreMateria = (id: string): string => MATERIAS_POR_ID[id]?.nombre ?? id;

function materiaOError(id: string): Materia {
  const materia = MATERIAS_POR_ID[id];
  if (!materia) throw new Error(`Materia desconocida: ${id}`);
  return materia;
}

/** Correlativas directas que todavía no tienen el final acreditado. */
export const finalesQueFaltan = (id: string, estados: Estados): string[] =>
  materiaOError(id).correlativas.filter((c) => !tieneFinal(c, estados));

/**
 * Final acreditado: está marcado y sus correlativas también lo tienen acreditado.
 * Si falta alguno, la materia queda como promoción en espera y no cuenta como final.
 */
export function tieneFinal(id: string, estados: Estados): boolean {
  return estados[id] === 'final_aprobado' && finalesQueFaltan(id, estados).length === 0;
}

export const enEspera = (id: string, estados: Estados): boolean =>
  estados[id] === 'final_aprobado' && !tieneFinal(id, estados);

// ---------- Avance ----------

export function contarAvance(estados: Estados, materias: Materia[] = PLAN_2023) {
  return {
    total: materias.length,
    cursadas: materias.filter((m) => tieneCursada(estados[m.id])).length,
    finales: materias.filter((m) => tieneFinal(m.id, estados)).length,
    enEspera: materias.filter((m) => enEspera(m.id, estados)).length,
  };
}

const BASE_PPS = PLAN_2023.filter((m) => m.id !== REGLA_PPS_PI.materiaId);

/** Avance hacia el requisito porcentual de PPS y PI (RCA 391/22), sobre las otras 37 unidades. */
export function avancePps(estados: Estados) {
  const { cursadas, finales } = contarAvance(estados, BASE_PPS);
  return {
    cursadas,
    finales,
    porcentajeCursadas: (cursadas / REGLA_PPS_PI.baseUnidades) * 100,
    porcentajeFinales: (finales / REGLA_PPS_PI.baseUnidades) * 100,
    cumple:
      cursadas >= REGLA_PPS_PI.minimoCursadasAprobadas && finales >= REGLA_PPS_PI.minimoFinalesAprobados,
  };
}

// ---------- Reglas ----------

/** Qué falta para poder cursar. Vacío si cumple los requisitos. */
export function motivosBloqueo(materiaId: string, estados: Estados): string[] {
  const materia = materiaOError(materiaId);
  if (materia.tipo === 'pps_pi') {
    const a = avancePps(estados);
    const motivos: string[] = [];
    const faltanCursadas = REGLA_PPS_PI.minimoCursadasAprobadas - a.cursadas;
    const faltanFinales = REGLA_PPS_PI.minimoFinalesAprobados - a.finales;
    if (faltanCursadas > 0)
      motivos.push(`Cursadas aprobadas: ${a.cursadas} de ${REGLA_PPS_PI.minimoCursadasAprobadas} necesarias`);
    if (faltanFinales > 0)
      motivos.push(`Finales aprobados: ${a.finales} de ${REGLA_PPS_PI.minimoFinalesAprobados} necesarios`);
    return motivos;
  }
  return materia.correlativas
    .filter((id) => !tieneCursada(estados[id]))
    .map((id) => `Falta la cursada de ${nombreMateria(id)}`);
}

/** Qué falta para poder rendir el final. Vacío si cumple los requisitos. */
export function motivosBloqueoFinal(materiaId: string, estados: Estados): string[] {
  const materia = materiaOError(materiaId);
  const propia = tieneCursada(estados[materiaId]) ? [] : ['Falta aprobar la cursada de esta materia'];
  // PPS y PI no tiene correlativas por código: para su final alcanza con su propia cursada aprobada.
  return [
    ...propia,
    ...materia.correlativas
      .filter((id) => !tieneFinal(id, estados))
      .map((id) => `Falta el final de ${nombreMateria(id)}`),
  ];
}

/** Cumple los requisitos para cursar, sin mirar si ya la cursó. */
export const puedeCursar = (materiaId: string, estados: Estados): boolean =>
  motivosBloqueo(materiaId, estados).length === 0;

/** Cumple los requisitos para rendir, sin mirar si ya la rindió. */
export const puedeRendirFinal = (materiaId: string, estados: Estados): boolean =>
  motivosBloqueoFinal(materiaId, estados).length === 0;

/** Pendiente y con requisitos cumplidos: la acción siguiente es cursarla. */
export const habilitadaParaCursar = (id: string, estados: Estados): boolean =>
  (estados[id] ?? 'pendiente') === 'pendiente' && puedeCursar(id, estados);

/** Con cursada aprobada, sin final ni promoción, y con requisitos cumplidos. */
export const habilitadaParaFinal = (id: string, estados: Estados): boolean =>
  estados[id] === 'cursada_aprobada' && puedeRendirFinal(id, estados);

// ---------- Grafo ----------

const DEPENDIENTES: Record<string, string[]> = Object.fromEntries(
  PLAN_2023.map((m) => [m.id, PLAN_2023.filter((o) => o.correlativas.includes(m.id)).map((o) => o.id)]),
);

function alcanzables(inicio: string, vecinos: (id: string) => string[]): string[] {
  const vistos = new Set<string>();
  const pila = [...vecinos(inicio)];
  for (let id = pila.pop(); id !== undefined; id = pila.pop()) {
    if (vistos.has(id)) continue;
    vistos.add(id);
    pila.push(...vecinos(id));
  }
  return [...vistos].sort();
}

/** `transitivos` incluye también a los directos. */
export function getRequisitos(materiaId: string): { directos: string[]; transitivos: string[] } {
  return {
    directos: [...materiaOError(materiaId).correlativas].sort(),
    transitivos: alcanzables(materiaId, (id) => materiaOError(id).correlativas),
  };
}

/** `transitivas` incluye también a las directas. */
export function getDestrabadas(materiaId: string): { directas: string[]; transitivas: string[] } {
  materiaOError(materiaId);
  return {
    directas: [...(DEPENDIENTES[materiaId] ?? [])].sort(),
    transitivas: alcanzables(materiaId, (id) => DEPENDIENTES[id] ?? []),
  };
}

export function getImpacto(materiaId: string) {
  const { directas, transitivas } = getDestrabadas(materiaId);
  return { totalDestrabadas: transitivas.length, finalesDependientesDirectos: directas.length };
}

export function compararPorImpacto(a: string, b: string): number {
  const ia = getImpacto(a);
  const ib = getImpacto(b);
  return (
    ib.totalDestrabadas - ia.totalDestrabadas ||
    ib.finalesDependientesDirectos - ia.finalesDependientesDirectos ||
    a.localeCompare(b)
  );
}

// ---------- Simulación ----------

export interface Invalida {
  id: string;
  motivos: string[];
}

export interface ResultadoPeriodo {
  /** Se dictan en ese cuatrimestre, no están aprobadas y cumplen los requisitos al empezarlo. */
  habilitadasParaCursar: string[];
  planificadasInvalidas: Invalida[];
  horasSemanales: number;
  /** Materias que cumplen los requisitos recién al terminar este cuatrimestre. */
  nuevasAlTerminar: string[];
  estadosAntes: Estados;
}

export interface ResultadoTurno {
  finalesInvalidos: Invalida[];
  estadosAntes: Estados;
  estadosDespues: Estados;
}

export interface Simulacion {
  porPeriodo: Record<string, ResultadoPeriodo>;
  porTurno: Record<string, ResultadoTurno>;
  estadoFinalSimulado: Estados;
  /** Cada turno y cuatrimestre en orden, con el estado al terminarlo. */
  linea: { nombre: string; estados: Estados }[];
}

const seDictaEn = (m: Materia, p: Periodo): boolean =>
  m.cuatrimestre === null || m.cuatrimestre === p.cuatrimestre;

/** Por qué una materia no puede cursarse en un período, dado el estado al empezarlo. */
export function motivosCursadaEnPeriodo(id: string, periodo: Periodo, estadosAntes: Estados): string[] {
  const materia = materiaOError(id);
  if (tieneCursada(estadosAntes[id])) return ['Ya tiene la cursada aprobada'];
  const motivos = motivosBloqueo(id, estadosAntes);
  if (!seDictaEn(materia, periodo)) motivos.unshift(`Se dicta en el ${materia.cuatrimestre}° cuatrimestre`);
  return motivos;
}

export function motivosFinalEnTurno(id: string, estadosAntes: Estados): string[] {
  if (tieneFinal(id, estadosAntes)) return ['Ya tiene el final aprobado'];
  if (enEspera(id, estadosAntes)) return ['Ya está promocionada: se acredita sola al aprobar los finales que faltan'];
  return motivosBloqueoFinal(id, estadosAntes);
}

/**
 * Recorre la línea de tiempo: primero los turnos de final que preceden a cada cuatrimestre
 * y después sus cursadas. Lo inválido se informa y no se da por aprobado.
 */
export function simularPlan(
  estadoActual: Estados,
  planCursadas: Record<string, string[]>,
  planFinales: TurnoFinal[],
  periodos: Periodo[],
): Simulacion {
  const porPeriodo: Simulacion['porPeriodo'] = {};
  const porTurno: Simulacion['porTurno'] = {};
  const linea: Simulacion['linea'] = [];
  let estados: Estados = { ...estadoActual };
  const turnos = ordenarTurnos(planFinales);

  const rendir = (turno: TurnoFinal) => {
    const antes = estados;
    const despues = { ...antes };
    // Un turno tiene varias fechas: un final puede habilitar a otro del mismo turno, en cualquier orden.
    let quedan = turno.materias;
    for (let avanzo = true; avanzo; ) {
      const rendibles = quedan.filter((id) => motivosFinalEnTurno(id, despues).length === 0);
      for (const id of rendibles) despues[id] = 'final_aprobado';
      quedan = quedan.filter((id) => !rendibles.includes(id));
      avanzo = rendibles.length > 0;
    }
    const finalesInvalidos = quedan.map((id) => ({ id, motivos: motivosFinalEnTurno(id, despues) }));
    porTurno[turno.id] = { finalesInvalidos, estadosAntes: antes, estadosDespues: despues };
    estados = despues;
    linea.push({ nombre: turno.nombre, estados });
  };

  for (const periodo of [...periodos].sort(compararPeriodos)) {
    while (turnos[0] && compararPeriodos(turnos[0].antesDe, periodo) <= 0) rendir(turnos.shift()!);

    const antes = estados;
    const despues = { ...antes };
    const planificadasInvalidas: Invalida[] = [];
    let horasSemanales = 0;
    for (const id of planCursadas[clavePeriodo(periodo)] ?? []) {
      horasSemanales += materiaOError(id).horasSemanales ?? 0;
      const motivos = motivosCursadaEnPeriodo(id, periodo, antes);
      if (motivos.length) planificadasInvalidas.push({ id, motivos });
      else despues[id] = 'cursada_aprobada';
    }
    porPeriodo[clavePeriodo(periodo)] = {
      habilitadasParaCursar: PLAN_2023.filter(
        (m) => motivosCursadaEnPeriodo(m.id, periodo, antes).length === 0,
      ).map((m) => m.id),
      planificadasInvalidas,
      horasSemanales,
      nuevasAlTerminar: PLAN_2023.filter(
        (m) => !tieneCursada(despues[m.id]) && !puedeCursar(m.id, antes) && puedeCursar(m.id, despues),
      ).map((m) => m.id),
      estadosAntes: antes,
    };
    estados = despues;
    linea.push({ nombre: nombrePeriodo(periodo), estados });
  }
  turnos.forEach(rendir);

  return { porPeriodo, porTurno, estadoFinalSimulado: estados, linea };
}

/**
 * Completa cada cuatrimestre con las habilitadas de mayor impacto, sin tocar lo ya planificado.
 * Las que están en `cursando` no se sugieren: ya están en marcha.
 */
export function sugerirPlan(
  estados: Estados,
  planCursadas: Record<string, string[]>,
  planFinales: TurnoFinal[],
  periodos: Periodo[],
  maximo: number,
  incluirCursando = false,
): Record<string, string[]> {
  let plan = { ...planCursadas };
  for (const periodo of [...periodos].sort(compararPeriodos)) {
    const clave = clavePeriodo(periodo);
    const actuales = plan[clave] ?? [];
    const lugares = maximo - actuales.length;
    if (lugares <= 0) continue;
    const ubicadas = new Set(Object.values(plan).flat());
    const { porPeriodo } = simularPlan(estados, plan, planFinales, periodos);
    const nuevas = (porPeriodo[clave]?.habilitadasParaCursar ?? [])
      .filter((id) => !ubicadas.has(id) && (incluirCursando || estados[id] !== 'cursando'))
      .sort(compararPorImpacto)
      .slice(0, lugares);
    if (nuevas.length) plan = { ...plan, [clave]: [...actuales, ...nuevas] };
  }
  return plan;
}

/**
 * Reparte finales entre los turnos, de a `maximo` por turno, empezando por los de mayor impacto.
 * Crea los turnos que falten, incluso después del último cuatrimestre, y no toca lo ya asignado.
 */
export function sugerirFinales(
  estados: Estados,
  planCursadas: Record<string, string[]>,
  planFinales: TurnoFinal[],
  periodos: Periodo[],
  maximo: number,
): TurnoFinal[] {
  let turnos = completarTurnos(planFinales, periodos);
  const llenar = (turnoId: string): number => {
    const asignados = new Set(turnos.flatMap((t) => t.materias));
    const materias = [...(turnos.find((t) => t.id === turnoId)?.materias ?? [])];
    const momento = {
      ...simularPlan(estados, planCursadas, turnos, periodos).porTurno[turnoId]?.estadosDespues,
    };
    while (materias.length < maximo) {
      const elegido = PLAN_2023.map((m) => m.id)
        .filter((id) => !asignados.has(id) && habilitadaParaFinal(id, momento))
        .sort(compararPorImpacto)[0];
      if (!elegido) break;
      materias.push(elegido);
      asignados.add(elegido);
      momento[elegido] = 'final_aprobado';
    }
    const previas = turnos.find((t) => t.id === turnoId)?.materias.length ?? 0;
    turnos = turnos.map((t) => (t.id === turnoId ? { ...t, materias } : t));
    return materias.length - previas;
  };
  for (const { id } of ordenarTurnos(turnos)) llenar(id);

  // Con las cursadas terminadas, sigue sumando turnos mientras queden finales para rendir.
  for (let extra = 0; extra < PLAN_2023.length; extra++) {
    const ultimo = ordenarTurnos(turnos).at(-1);
    if (!ultimo) break;
    const antes = turnos;
    turnos = completarTurnos(turnos, [ultimo.antesDe]);
    const nuevo = turnos.at(-1);
    if (!nuevo || llenar(nuevo.id) === 0) {
      turnos = antes;
      break;
    }
  }
  return turnos;
}

/** Primer cuatrimestre del plan, o el siguiente al último, en el que se puede cursar PPS y PI. */
export function primerPeriodoPps(
  estados: Estados,
  planCursadas: Record<string, string[]>,
  planFinales: TurnoFinal[],
  periodos: Periodo[],
): Periodo | null {
  const ultimo = periodos.at(-1);
  if (!ultimo) return null;
  const extendidos = [...periodos, siguientePeriodo(ultimo)];
  const { porPeriodo } = simularPlan(estados, planCursadas, planFinales, extendidos);
  return (
    extendidos.find((p) => porPeriodo[clavePeriodo(p)]?.habilitadasParaCursar.includes(REGLA_PPS_PI.materiaId)) ?? null
  );
}

export interface Plan {
  planCursadas: Record<string, string[]>;
  turnosFinales: TurnoFinal[];
  periodos: Periodo[];
}

/**
 * Completa todo lo que le falta al plan, sin mover lo que ya está: cursadas (sumando cuatrimestres),
 * finales y PPS y PI. Incluye las materias en `cursando`, porque sin aprobarlas no se llega al final.
 */
export function completarPlan(estados: Estados, plan: Plan, maximos: { cursadas: number; finales: number }): Plan {
  let { planCursadas, turnosFinales, periodos } = plan;
  if (!periodos.length) return plan;
  const PPS = REGLA_PPS_PI.materiaId;
  const ubicadas = () => new Set(Object.values(planCursadas).flat());
  const agregarPeriodo = () => {
    periodos = [...periodos, siguientePeriodo(periodos.at(-1)!)];
  };
  const llenar = () => {
    planCursadas = sugerirPlan(estados, planCursadas, turnosFinales, periodos, maximos.cursadas, true);
  };

  llenar();
  // Dos cuatrimestres seguidos sin agregar nada (uno de cada tipo) indican que lo que resta está bloqueado.
  let base = { planCursadas, periodos };
  for (let vacios = 0; vacios < 2 && periodos.length < MAXIMO_PERIODOS; ) {
    const puestas = ubicadas();
    if (BASE_PPS.every((m) => tieneCursada(estados[m.id]) || puestas.has(m.id))) break;
    agregarPeriodo();
    llenar();
    if (ubicadas().size > puestas.size) {
      vacios = 0;
      base = { planCursadas, periodos };
    } else vacios++;
  }
  ({ planCursadas, periodos } = base);

  const repartir = () => {
    turnosFinales = sugerirFinales(estados, planCursadas, turnosFinales, periodos, maximos.finales);
  };
  repartir();

  if (!tieneCursada(estados[PPS]) && !ubicadas().has(PPS)) {
    const originales = periodos;
    const ultimoTurno = ordenarTurnos(turnosFinales).at(-1);
    while (
      periodos.length < MAXIMO_PERIODOS &&
      ultimoTurno &&
      compararPeriodos(periodos.at(-1)!, ultimoTurno.antesDe) < 0
    )
      agregarPeriodo();
    const { porPeriodo } = simularPlan(estados, planCursadas, turnosFinales, periodos);
    const i = periodos.findIndex((p) => {
      const clave = clavePeriodo(p);
      return (
        (planCursadas[clave]?.length ?? 0) < maximos.cursadas &&
        porPeriodo[clave]?.habilitadasParaCursar.includes(PPS)
      );
    });
    const destino = periodos[i];
    periodos = periodos.slice(0, Math.max(originales.length, i + 1));
    if (destino) {
      const clave = clavePeriodo(destino);
      planCursadas = { ...planCursadas, [clave]: [...(planCursadas[clave] ?? []), PPS] };
      repartir();
    }
  }

  // Los turnos nuevos que quedaron vacíos no aportan nada.
  const previos = new Set(plan.turnosFinales.map((t) => t.id));
  turnosFinales = turnosFinales.filter((t) => previos.has(t.id) || t.materias.length > 0);
  return { planCursadas, turnosFinales, periodos };
}

/** Cuándo se completa algo con el plan: ya está, en qué momento, o qué queda afuera. */
export type Hito = { tipo: 'listo' } | { tipo: 'momento'; nombre: string } | { tipo: 'faltan'; ids: string[] };

export function estimarHitos(sim: Simulacion, actuales: Estados, materias: Materia[]) {
  const hito = (cumple: (id: string, e: Estados) => boolean): Hito => {
    const faltan = (e: Estados) => materias.filter((m) => !cumple(m.id, e)).map((m) => m.id);
    if (faltan(actuales).length === 0) return { tipo: 'listo' };
    const momento = sim.linea.find((x) => faltan(x.estados).length === 0);
    return momento
      ? { tipo: 'momento', nombre: momento.nombre }
      : { tipo: 'faltan', ids: faltan(sim.estadoFinalSimulado) };
  };
  return { cursadas: hito((id, e) => tieneCursada(e[id])), finales: hito(tieneFinal) };
}

const NIVEL: Record<EstadoMateria, number> = { pendiente: 0, cursando: 1, cursada_aprobada: 2, final_aprobado: 3 };

/** Marca varias materias juntas. Nunca baja un estado, salvo al volver todo a pendiente. */
export function marcarVarias(estados: Estados, ids: string[], nuevo: EstadoMateria): Estados {
  const cambios = ids.filter((id) => nuevo === 'pendiente' || NIVEL[estados[id] ?? 'pendiente'] < NIVEL[nuevo]);
  return { ...estados, ...Object.fromEntries(cambios.map((id) => [id, nuevo])) };
}
