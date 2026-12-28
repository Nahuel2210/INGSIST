import { describe, expect, it } from 'vitest';
import { MATERIAS_POR_ID, PLAN_2023 } from '../data/plan2023';
import type { Estados, Periodo, TurnoFinal } from '../types';
import {
  completarPlan,
  contarAvance,
  estimarHitos,
  marcarVarias,
  primerPeriodoPps,
  sugerirFinales,
  enEspera,
  finalesQueFaltan,
  getDestrabadas,
  getImpacto,
  getRequisitos,
  habilitadaParaCursar,
  motivosBloqueo,
  puedeCursar,
  puedeRendirFinal,
  simularPlan,
  sugerirPlan,
} from './correlativas';

const P = (anio: number, cuatrimestre: 1 | 2): Periodo => ({ anio, cuatrimestre });
const con = (estado: Estados[string], ...ids: string[]): Estados => Object.fromEntries(ids.map((id) => [id, estado]));
const turno = (id: string, antesDe: Periodo, materias: string[]): TurnoFinal => ({ id, nombre: id, antesDe, materias });

describe('dataset Plan 2023', () => {
  it('tiene 38 unidades, 16 AUDeS y los totales de horas oficiales', () => {
    expect(PLAN_2023).toHaveLength(38);
    expect(new Set(PLAN_2023.map((m) => m.id)).size).toBe(38);
    expect(PLAN_2023.filter((m) => m.esAudes)).toHaveLength(16);
    const horas = (ms: typeof PLAN_2023) => ms.reduce((s, m) => s + m.horasTotales, 0);
    expect(horas(PLAN_2023)).toBe(3360);
    expect(horas(PLAN_2023.filter((m) => m.esAudes))).toBe(1380);
  });

  it('las horas semanales y totales son coherentes (15 semanas)', () => {
    for (const m of PLAN_2023) {
      expect((m.horasTeoria + m.horasPractica) * 15, m.id).toBe(m.horasTotales);
      if (m.horasSemanales !== null) expect(m.horasTeoria + m.horasPractica, m.id).toBe(m.horasSemanales);
    }
  });

  it('cada correlativa existe y es de un cuatrimestre anterior (por lo tanto, sin ciclos)', () => {
    const orden = (id: string) => {
      const m = MATERIAS_POR_ID[id];
      if (!m) throw new Error(`no existe ${id}`);
      return m.anio * 2 + (m.cuatrimestre ?? 2);
    };
    for (const m of PLAN_2023) for (const c of m.correlativas) expect(orden(c), `${m.id}->${c}`).toBeLessThan(orden(m.id));
    for (const m of PLAN_2023) expect(getRequisitos(m.id).transitivos).not.toContain(m.id);
  });
});

describe('grafo, contra el plan interactivo oficial', () => {
  it('6122', () => {
    expect(getRequisitos('6122').transitivos).toEqual(['6111']);
    expect(getDestrabadas('6122').transitivas).toEqual(
      '6212 6213 6221 6222 6223 6311 6312 6321 6322 6324 6411 6413 6421 6423 6511 6512 6513 6521 6522'.split(' '),
    );
  });
  it('6223', () => {
    expect(getRequisitos('6223').transitivos).toEqual(['6111', '6112', '6122', '6124', '6212']);
    expect(getDestrabadas('6223').directas).toEqual(['6311', '6322', '6512', '6513']);
    expect(getDestrabadas('6223').transitivas).toEqual('6311 6321 6322 6324 6421 6511 6512 6513'.split(' '));
    expect(getImpacto('6223')).toEqual({ totalDestrabadas: 8, finalesDependientesDirectos: 4 });
  });
  it('6324 y 6321', () => {
    expect(getRequisitos('6324').directos).toEqual(['6222', '6311', '6312']);
    expect(getRequisitos('6321').directos).toEqual(['6222', '6311', '6312']);
  });
  it('6114 está aislada', () => {
    expect(getRequisitos('6114').transitivos).toEqual([]);
    expect(getDestrabadas('6114').transitivas).toEqual([]);
  });
});

describe('reglas', () => {
  it('cursando y pendiente no satisfacen; cursada y final sí', () => {
    expect(puedeCursar('6122', {})).toBe(false);
    expect(puedeCursar('6122', con('cursando', '6111'))).toBe(false);
    expect(puedeCursar('6122', con('cursada_aprobada', '6111'))).toBe(true);
    expect(puedeCursar('6122', con('final_aprobado', '6111'))).toBe(true);
    expect(motivosBloqueo('6122', {})).toEqual(['Falta la cursada de Introducción a la Programación I']);
    expect(habilitadaParaCursar('6111', con('cursando', '6111'))).toBe(false);
  });

  it('el final pide la cursada propia y el final de las correlativas', () => {
    expect(puedeRendirFinal('6122', con('cursada_aprobada', '6111'))).toBe(false);
    expect(puedeRendirFinal('6122', con('cursada_aprobada', '6122'))).toBe(false);
    expect(puedeRendirFinal('6122', con('cursada_aprobada', '6111', '6122'))).toBe(false);
    expect(puedeRendirFinal('6122', { 6111: 'final_aprobado', 6122: 'cursada_aprobada' })).toBe(true);
  });

  it('un final sin los finales anteriores es promoción en espera, en cadena, y no suma como final', () => {
    const e: Estados = { 6111: 'cursada_aprobada', 6122: 'final_aprobado', 6213: 'final_aprobado' };
    expect(enEspera('6122', e)).toBe(true);
    expect(enEspera('6213', e)).toBe(true);
    expect(finalesQueFaltan('6213', e)).toEqual(['6122']);
    expect(contarAvance(e)).toMatchObject({ cursadas: 3, finales: 0, enEspera: 2 });
    expect(puedeCursar('6222', e)).toBe(true); // la cursada sí vale
    expect(contarAvance({ ...e, 6111: 'final_aprobado' })).toMatchObject({ finales: 3, enEspera: 0 });
  });

  it('PPS y PI: 30 cursadas y 26 finales', () => {
    const ids = PLAN_2023.filter((m) => m.id !== '6523').map((m) => m.id);
    const avance = (cursadas: number, finales: number): Estados => ({
      ...con('cursada_aprobada', ...ids.slice(0, cursadas)),
      ...con('final_aprobado', ...ids.slice(0, finales)),
    });
    expect(puedeCursar('6523', avance(29, 29))).toBe(false);
    expect(puedeCursar('6523', avance(30, 26))).toBe(true);
    expect(puedeCursar('6523', avance(30, 25))).toBe(false);
    // La propia PPS no suma para su requisito.
    expect(puedeCursar('6523', { ...avance(29, 29), 6523: 'final_aprobado' })).toBe(false);
    expect(puedeRendirFinal('6523', con('cursada_aprobada', '6523'))).toBe(true);
  });
});

describe('simularPlan', () => {
  const periodos = [P(2027, 1), P(2027, 2), P(2028, 1)];

  it('encadena cursadas entre cuatrimestres y suma horas', () => {
    const r = simularPlan({}, { '2027-1': ['6111', '6112'], '2027-2': ['6122'] }, [], periodos);
    expect(r.porPeriodo['2027-1']?.horasSemanales).toBe(12);
    expect(r.porPeriodo['2027-1']?.nuevasAlTerminar).toEqual(['6122', '6123', '6214']);
    expect(r.porPeriodo['2027-2']?.planificadasInvalidas).toEqual([]);
    expect(r.porPeriodo['2028-1']?.habilitadasParaCursar).toContain('6213');
    expect(r.estadoFinalSimulado['6122']).toBe('cursada_aprobada');
  });

  it('no acepta una correlativa cursada en el mismo cuatrimestre ni la materia fuera de su cuatrimestre', () => {
    const mismo = simularPlan({}, { '2027-1': ['6111', '6122'] }, [], periodos);
    expect(mismo.porPeriodo['2027-1']?.planificadasInvalidas).toEqual([
      { id: '6122', motivos: ['Se dicta en el 2° cuatrimestre', 'Falta la cursada de Introducción a la Programación I'] },
    ]);
    expect(mismo.estadoFinalSimulado['6122']).toBeUndefined();
  });

  it('rinde los turnos antes del cuatrimestre indicado', () => {
    const plan = { '2027-1': ['6111'] };
    const r = simularPlan({}, plan, [turno('a', P(2027, 1), ['6111']), turno('b', P(2027, 2), ['6111'])], periodos);
    expect(r.porTurno['a']?.finalesInvalidos).toHaveLength(1);
    expect(r.porTurno['b']?.finalesInvalidos).toEqual([]);
    expect(r.estadoFinalSimulado['6111']).toBe('final_aprobado');
  });

  it('encadena finales dentro de un turno y acredita promociones en espera', () => {
    const estados: Estados = { 6111: 'cursada_aprobada', 6122: 'cursada_aprobada', 6213: 'final_aprobado' };
    const r = simularPlan(estados, {}, [turno('t', P(2027, 1), ['6122', '6111'])], periodos);
    expect(r.porTurno['t']?.finalesInvalidos).toEqual([]);
    expect(contarAvance(r.estadoFinalSimulado)).toMatchObject({ finales: 3, enEspera: 0 });
    const solo = simularPlan(estados, {}, [turno('t', P(2027, 1), ['6122', '6213'])], periodos);
    expect(solo.porTurno['t']?.finalesInvalidos.map((x) => x.id)).toEqual(['6122', '6213']);
  });

  it('procesa turnos anteriores y posteriores a la línea de tiempo', () => {
    const r = simularPlan(
      con('cursada_aprobada', '6111', '6112'),
      {},
      [turno('despues', P(2030, 1), ['6111']), turno('antes', P(2026, 1), ['6112'])],
      periodos,
    );
    expect(r.estadoFinalSimulado).toMatchObject({ 6111: 'final_aprobado', 6112: 'final_aprobado' });
  });

  it('un final planificado puede habilitar PPS y PI', () => {
    const ids = PLAN_2023.filter((m) => m.id !== '6523').map((m) => m.id);
    const estados = { ...con('cursada_aprobada', ...ids.slice(0, 30)), ...con('final_aprobado', ...ids.slice(0, 25)) };
    const sin = simularPlan(estados, {}, [], periodos);
    const conFinal = simularPlan(estados, {}, [turno('t', P(2027, 1), [ids[25]!])], periodos);
    expect(sin.porPeriodo['2027-1']?.habilitadasParaCursar).not.toContain('6523');
    expect(conFinal.porPeriodo['2027-1']?.habilitadasParaCursar).toContain('6523');
  });
});

describe('sugerirPlan', () => {
  it('respeta el máximo, no repite y siempre da un plan válido', () => {
    const periodos = Array.from({ length: 14 }, (_, i) => P(2027 + Math.floor(i / 2), i % 2 === 0 ? 1 : 2));
    const plan = sugerirPlan({}, { '2027-1': ['6114'] }, [], periodos, 4);
    const ids = Object.values(plan).flat();
    expect(plan['2027-1']).toContain('6114');
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(37); // todas menos PPS y PI, que necesita finales
    const r = simularPlan({}, plan, [], periodos);
    for (const [clave, p] of Object.entries(r.porPeriodo)) {
      expect(p.planificadasInvalidas, clave).toEqual([]);
      expect(plan[clave]?.length ?? 0).toBeLessThanOrEqual(4);
    }
  });
});

describe('sugerirFinales y estimación', () => {
  const periodos = Array.from({ length: 16 }, (_, i) => P(2027 + Math.floor(i / 2), i % 2 === 0 ? 1 : 2));
  const plan = sugerirPlan({}, {}, [], periodos, 5);

  it('reparte sin superar el máximo, sin repetir y siempre válido', () => {
    const turnos = sugerirFinales({}, plan, [turno('mio', P(2027, 2), ['6114'])], periodos, 3);
    const ids = turnos.flatMap((t) => t.materias);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(37);
    expect(turnos.find((t) => t.id === 'mio')?.materias).toContain('6114');
    expect(turnos.every((t) => t.materias.length <= 3)).toBe(true);
    const r = simularPlan({}, plan, turnos, periodos);
    for (const t of turnos) expect(r.porTurno[t.id]?.finalesInvalidos).toEqual([]);
  });

  it('sigue después del último cuatrimestre hasta repartir todo', () => {
    const turnos = sugerirFinales(con('cursada_aprobada', '6111', '6112', '6113', '6114', '6124'), {}, [], [P(2027, 1)], 1);
    expect(turnos.map((t) => t.materias.length)).toEqual([1, 1, 1, 1, 1]);
    expect(turnos.at(-1)?.antesDe).toEqual(P(2029, 1));
  });

  it('permite ubicar PPS y PI y estima el final de la carrera', () => {
    expect(primerPeriodoPps({}, plan, [], periodos)).toBeNull();
    const sinPps = simularPlan({}, plan, [], periodos);
    expect(estimarHitos(sinPps, {}, PLAN_2023)).toEqual({
      cursadas: { tipo: 'faltan', ids: ['6523'] },
      finales: { tipo: 'faltan', ids: PLAN_2023.map((m) => m.id) },
    });
    const turnos = sugerirFinales({}, plan, [], periodos, 5);
    const p = primerPeriodoPps({}, plan, turnos, periodos)!;
    const clave = `${p.anio}-${p.cuatrimestre}`;
    const completo = { ...plan, [clave]: [...(plan[clave] ?? []), '6523'] };
    const finales = sugerirFinales({}, completo, turnos, periodos, 5);
    const h = estimarHitos(simularPlan({}, completo, finales, periodos), {}, PLAN_2023);
    expect(h.cursadas.tipo).toBe('momento');
    expect(h.finales.tipo).toBe('momento');
    const todo = con('final_aprobado', ...PLAN_2023.map((m) => m.id));
    expect(estimarHitos(simularPlan(todo, {}, [], periodos), todo, PLAN_2023).finales).toEqual({ tipo: 'listo' });
  });

  it('marcar varias no baja estados, salvo al volver a pendiente', () => {
    const e: Estados = { 6111: 'final_aprobado', 6112: 'cursando' };
    expect(marcarVarias(e, ['6111', '6112', '6113'], 'cursada_aprobada')).toEqual({
      6111: 'final_aprobado',
      6112: 'cursada_aprobada',
      6113: 'cursada_aprobada',
    });
    expect(marcarVarias(e, ['6111'], 'pendiente')['6111']).toBe('pendiente');
  });
});

describe('completarPlan', () => {
  const vacio = { planCursadas: {}, turnosFinales: [], periodos: [P(2027, 1)] };
  const verificar = (estados: Estados, plan: Parameters<typeof completarPlan>[1], cursadas: number, finales: number) => {
    const r = completarPlan(estados, plan, { cursadas, finales });
    const sim = simularPlan(estados, r.planCursadas, r.turnosFinales, r.periodos);
    expect(Object.values(sim.porPeriodo).flatMap((p) => p.planificadasInvalidas)).toEqual([]);
    expect(Object.values(sim.porTurno).flatMap((x) => x.finalesInvalidos)).toEqual([]);
    expect(contarAvance(sim.estadoFinalSimulado)).toMatchObject({ cursadas: 38, finales: 38 });
    for (const ids of Object.values(r.planCursadas)) expect(ids.length).toBeLessThanOrEqual(cursadas);
    for (const x of r.turnosFinales) expect(x.materias.length).toBeLessThanOrEqual(finales);
    return r;
  };

  it.each([[5, 3], [4, 6], [2, 1], [8, 2]])('llega al título desde cero con %i cursadas y %i finales', (c, f) => {
    verificar({}, vacio, c, f);
  });

  it('respeta lo planificado e incluye lo que se está cursando', () => {
    const plan = {
      planCursadas: { '2027-1': ['6114'] },
      turnosFinales: [turno('mio', P(2028, 1), ['6114'])],
      periodos: [P(2027, 1), P(2027, 2), P(2028, 1)],
    };
    const r = verificar({ 6111: 'cursando' }, plan, 5, 3);
    expect(r.planCursadas['2027-1']).toContain('6114');
    expect(Object.values(r.planCursadas).flat()).toContain('6111');
    expect(r.turnosFinales.find((x) => x.id === 'mio')?.materias).toContain('6114');
  });

  it('no cambia un plan ya completo', () => {
    const r = verificar({}, vacio, 5, 3);
    expect(completarPlan({}, r, { cursadas: 5, finales: 3 })).toEqual(r);
  });

  it('termina aunque algo del plan sea inválido', () => {
    const plan = { ...vacio, planCursadas: { '2027-1': ['6122'] } };
    const r = completarPlan({}, plan, { cursadas: 5, finales: 3 });
    const sim = simularPlan({}, r.planCursadas, r.turnosFinales, r.periodos);
    expect(estimarHitos(sim, {}, PLAN_2023).cursadas.tipo).toBe('faltan');
  });
});
