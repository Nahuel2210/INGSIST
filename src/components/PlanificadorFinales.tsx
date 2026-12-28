import { Plus, RotateCcw, Sparkles, Trash2, TriangleAlert, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PLAN_2023, REGLA_PPS_PI } from '../data/plan2023';
import type { Cambiar } from '../hooks/useProgreso';
import type { DatosGuardados, Estados, Periodo, TurnoFinal } from '../types';
import { maximosDe } from '../utils/backup';
import {
  avancePps,
  compararPorImpacto,
  enEspera,
  finalesQueFaltan,
  getImpacto,
  motivosCursadaEnPeriodo,
  motivosFinalEnTurno,
  nombreMateria,
  primerPeriodoPps,
  simularPlan,
  sugerirFinales,
  tieneCursada,
  habilitadaParaFinal,
} from '../utils/correlativas';
import { clavePeriodo, nombrePeriodo, nombreTurnoSugerido, ordenarTurnos, siguientePeriodo } from '../utils/periodos';
import type { Pregunta } from './Dialogo';
import { Estimacion } from './Estimacion';
import { ASPECTO } from './estados';

const TIPO_ARRASTRE = 'application/x-ingsist-final';

interface Props {
  datos: DatosGuardados;
  cambiar: Cambiar;
  reemplazar: (datos: DatosGuardados, mensaje: string) => void;
  avisar: (mensaje: string) => void;
  preguntar: (p: Pregunta) => void;
}

const sinFinal = (turnos: TurnoFinal[], id: string) =>
  turnos.map((t) => ({ ...t, materias: t.materias.filter((x) => x !== id) }));

const pct = (n: number) => `${n.toLocaleString('es-AR', { maximumFractionDigits: 1 })}%`;

const cursablesEn = (periodo: Periodo, estados: Estados) =>
  PLAN_2023.filter((m) => motivosCursadaEnPeriodo(m.id, periodo, estados).length === 0).map((m) => m.id);

function MetaPps({ nombre, color, hoy, plan, minimo, exigido }: {
  color: string;
  nombre: string;
  hoy: number;
  plan: number;
  minimo: number;
  exigido: number;
}) {
  const faltan = minimo - hoy;
  const ancho = (n: number) => `${(n / REGLA_PPS_PI.baseUnidades) * 100}%`;
  return (
    <div>
      <p className="flex flex-wrap justify-between gap-x-3 text-sm">
        <span className="font-medium">{nombre}</span>
        <span className="text-suave tabular-nums">
          Hoy {hoy} ({pct((hoy / REGLA_PPS_PI.baseUnidades) * 100)}), con el plan {plan} (
          {pct((plan / REGLA_PPS_PI.baseUnidades) * 100)})
        </span>
      </p>
      <div className="relative mt-1 h-3 rounded-sm bg-alto" aria-hidden>
        <div className={`absolute inset-y-0 left-0 rounded-sm opacity-45 ${color}`} style={{ width: ancho(plan) }} />
        <div className={`absolute inset-y-0 left-0 rounded-sm ${color}`} style={{ width: ancho(hoy) }} />
        <div className="absolute -inset-y-1 w-0.5 bg-texto" style={{ left: ancho(minimo) }} />
      </div>
      <p className="mt-1 text-sm text-suave">
        Mínimo: {minimo} de {REGLA_PPS_PI.baseUnidades} ({exigido * 100}%).{' '}
        <span className="font-semibold text-texto">
          {faltan <= 0 ? 'Ya lo alcanzaste.' : faltan === 1 ? 'Te falta 1.' : `Te faltan ${faltan}.`}
        </span>
      </p>
    </div>
  );
}

export function PlanificadorFinales({ datos, cambiar, reemplazar, avisar, preguntar }: Props) {
  const maximo = maximosDe(datos).finales;
  const [futuras, setFuturas] = useState(false);
  const [sobre, setSobre] = useState<string | null>(null);
  const { estados, planCursadas, turnosFinales, periodos } = datos;
  const sim = useMemo(() => simularPlan(estados, planCursadas, turnosFinales, periodos), [
    estados,
    planCursadas,
    turnosFinales,
    periodos,
  ]);
  const turnos = ordenarTurnos(turnosFinales);
  const asignados = new Set(turnosFinales.flatMap((t) => t.materias));
  const planificadas = new Set(Object.values(planCursadas).flat());

  const esFutura = (id: string) => estados[id] !== 'cursada_aprobada';
  const lista = PLAN_2023.map((m) => m.id)
    .filter(
      (id) =>
        estados[id] !== 'final_aprobado' &&
        (!esFutura(id) || (futuras && (estados[id] === 'cursando' || planificadas.has(id)))),
    )
    .sort(compararPorImpacto);

  /** Cuándo se cursa una materia que todavía no está aprobada, o null si ya lo está. */
  const cuandoSeCursa = (id: string): string | null => {
    if (tieneCursada(estados[id])) return null;
    const periodo = periodos.find((p) => planCursadas[clavePeriodo(p)]?.includes(id));
    return periodo ? `Futura, la cursás en ${nombrePeriodo(periodo)}` : 'Futura, sin cursada en el plan';
  };

  const promociones = PLAN_2023.map((m) => m.id).filter((id) => enEspera(id, estados));

  /** Motivos con el plan vigente, sin contar una asignación previa del mismo final. */
  const motivosEn = (id: string, turnoId: string) => {
    const base = asignados.has(id)
      ? simularPlan(estados, planCursadas, sinFinal(turnosFinales, id), periodos)
      : sim;
    return motivosFinalEnTurno(id, base.porTurno[turnoId]?.estadosDespues ?? estados);
  };

  const asignar = (id: string, turno: TurnoFinal) => {
    const motivos = motivosEn(id, turno.id);
    if (motivos.length) {
      avisar(`${nombreMateria(id)} no se puede rendir en ${turno.nombre}. ${motivos.join('. ')}.`);
      return;
    }
    cambiar((d) => ({
      ...d,
      turnosFinales: sinFinal(d.turnosFinales, id).map((t) =>
        t.id === turno.id ? { ...t, materias: [...t.materias, id] } : t,
      ),
    }));
  };
  const quitar = (id: string) => cambiar((d) => ({ ...d, turnosFinales: sinFinal(d.turnosFinales, id) }));
  const editar = (id: string, cambio: Partial<TurnoFinal>) =>
    cambiar((d) => ({ ...d, turnosFinales: d.turnosFinales.map((t) => (t.id === id ? { ...t, ...cambio } : t)) }));
  const borrar = (id: string) =>
    cambiar((d) => ({ ...d, turnosFinales: d.turnosFinales.filter((t) => t.id !== id) }));

  const agregarTurno = () => {
    const ultimo = turnos.at(-1);
    const antesDe = ultimo ? siguientePeriodo(ultimo.antesDe) : datos.inicio;
    const nuevo: TurnoFinal = {
      id: `t-${Date.now().toString(36)}`,
      nombre: nombreTurnoSugerido(antesDe),
      antesDe,
      materias: [],
    };
    cambiar((d) => ({ ...d, turnosFinales: [...d.turnosFinales, nuevo] }));
  };

  const sugerir = () => {
    const nuevos = sugerirFinales(estados, planCursadas, turnosFinales, periodos, maximo);
    const agregados = nuevos.flatMap((t) => t.materias).length - asignados.size;
    if (!agregados) {
      avisar(
        planificadas.size
          ? 'No hay más finales para repartir con ese máximo y las cursadas del plan.'
          : 'No hay finales para repartir. Marcá cursadas aprobadas en el mapa o armá primero el plan de cursadas.',
      );
      return;
    }
    // Los turnos nuevos que quedaron vacíos no aportan nada.
    const previos = new Set(turnosFinales.map((t) => t.id));
    reemplazar(
      { ...datos, turnosFinales: nuevos.filter((t) => previos.has(t.id) || t.materias.length > 0) },
      `Se ${agregados === 1 ? 'repartió 1 final' : `repartieron ${agregados} finales`}.`,
    );
  };

  const PPS = REGLA_PPS_PI.materiaId;
  const periodoPps =
    tieneCursada(estados[PPS]) || planificadas.has(PPS)
      ? null
      : primerPeriodoPps(estados, planCursadas, turnosFinales, periodos);
  const ubicarPps = (periodo: Periodo) => {
    const clave = clavePeriodo(periodo);
    const existe = periodos.some((p) => clavePeriodo(p) === clave);
    reemplazar(
      {
        ...datos,
        periodos: existe ? periodos : [...periodos, periodo],
        planCursadas: { ...planCursadas, [clave]: [...(planCursadas[clave] ?? []), PPS] },
      },
      `PPS y PI quedó en ${nombrePeriodo(periodo)}.`,
    );
  };

  const hoy = avancePps(estados);
  const conPlan = avancePps(sim.estadoFinalSimulado);

  return (
    <>
      <section aria-labelledby="pps" className="rounded-lg border border-linea bg-panel p-4">
        <h2 id="pps" className="font-cond text-xl font-semibold">
          Requisito para PPS y PI{conPlan.cumple && (hoy.cumple ? ': ya lo cumplís' : ': lo cumplís con este plan')}
        </h2>
        <div className="mt-3 grid gap-x-10 gap-y-4 md:grid-cols-2">
          <MetaPps
            nombre="Cursadas aprobadas"
            color="bg-cursada"
            hoy={hoy.cursadas}
            plan={conPlan.cursadas}
            minimo={REGLA_PPS_PI.minimoCursadasAprobadas}
            exigido={REGLA_PPS_PI.porcentajeCursadasAprobadas}
          />
          <MetaPps
            nombre="Finales aprobados"
            color="bg-final"
            hoy={hoy.finales}
            plan={conPlan.finales}
            minimo={REGLA_PPS_PI.minimoFinalesAprobados}
            exigido={REGLA_PPS_PI.porcentajeFinalesAprobados}
          />
        </div>
        {periodoPps && (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-linea pt-3">
            <p>Con este plan podés cursar PPS y PI desde {nombrePeriodo(periodoPps)}.</p>
            <button type="button" className="boton" onClick={() => ubicarPps(periodoPps)}>
              <Plus size={16} aria-hidden /> Agregarla al plan de cursadas
            </button>
          </div>
        )}
      </section>

      <div className="mt-4">
        <Estimacion datos={datos} sim={sim} reemplazar={reemplazar} />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[24rem_1fr]">
        <section aria-labelledby="pendientes">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="pendientes" className="font-cond text-xl font-semibold">
              Finales pendientes ({lista.length})
            </h2>
            <label className="flex min-h-9 items-center gap-2 text-sm">
              <input type="checkbox" checked={futuras} onChange={(e) => setFuturas(e.target.checked)} />
              Incluir futuras
            </label>
          </div>
          <p className="mt-1 text-sm text-suave">
            Ordenados por impacto: cuántas materias dependen de esta. Para rendir un final necesitás los finales de sus
            correlativas.
          </p>
          {promociones.length > 0 && (
            <div className="mt-3 rounded-md border border-espera/60 bg-[#2b3a2c] px-3 py-2.5">
              <h3 className="font-cond text-[1.0625rem] font-semibold text-espera">
                Promociones en espera ({promociones.length})
              </h3>
              <ul className="mt-1 space-y-1.5 text-sm">
                {promociones.map((id) => (
                  <li key={id}>
                    <span className="font-semibold">{nombreMateria(id)}</span>
                    <span className="block text-suave">
                      Espera el final de {finalesQueFaltan(id, estados).map(nombreMateria).join(', ')}.
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {lista.length === 0 && (
            <p className="mt-4 rounded-md border border-dashed border-linea p-4 text-suave">
              No hay finales pendientes. Marcá cursadas aprobadas en el mapa, o incluí las futuras para planificar las que
              estás cursando.
            </p>
          )}
          <ul className="mt-3 space-y-2">
            {lista.map((id) => {
              const impacto = getImpacto(id);
              const turno = turnosFinales.find((t) => t.materias.includes(id));
              const { Icono } = ASPECTO[estados[id] ?? 'pendiente'];
              return (
                <li
                  key={id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData(TIPO_ARRASTRE, id)}
                  className={`cursor-grab rounded-md border px-3 py-2.5 ${
                    esFutura(id) ? 'border-dashed border-linea bg-fondo' : 'border-linea bg-panel'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-cond text-[1.0625rem] leading-tight font-semibold text-balance">{nombreMateria(id)}</p>
                    {esFutura(id) && (
                      <span className="flex shrink-0 items-center gap-1 text-sm text-cursando">
                        <Icono size={14} aria-hidden /> Futura
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-suave">
                    Destraba {impacto.totalDestrabadas} {impacto.totalDestrabadas === 1 ? 'materia' : 'materias'}. Finales
                    que habilita: {impacto.finalesDependientesDirectos}.
                  </p>
                  <select
                    aria-label={`Turno para ${nombreMateria(id)}`}
                    className="campo mt-2 w-full max-md:min-h-11"
                    value={turno?.id ?? ''}
                    onChange={(e) => {
                      const destino = turnosFinales.find((t) => t.id === e.target.value);
                      if (destino) asignar(id, destino);
                      else quitar(id);
                    }}
                  >
                    <option value="">Sin turno</option>
                    {turnos.map((t) => {
                      const bloqueado = t.id !== turno?.id && motivosEn(id, t.id).length > 0;
                      return (
                        <option key={t.id} value={t.id} disabled={bloqueado}>
                          {t.nombre}
                          {bloqueado ? ' (falta un requisito)' : ''}
                        </option>
                      );
                    })}
                  </select>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="turnos">
          <h2 id="turnos" className="font-cond text-xl font-semibold">
            Turnos de finales
          </h2>
          <p className="mt-1 max-w-prose text-sm text-suave">
            La sugerencia rinde primero los finales de los que dependen más materias, respeta tu máximo y crea los turnos
            que falten. No mira la dificultad ni cuánto te lleva preparar cada uno.
          </p>
          <div className="mt-2 flex flex-wrap items-end gap-1.5">
            <label className="text-sm text-suave">
              <span className="mb-1 block">Máximo por turno</span>
              <select className="campo w-full" value={maximo} onChange={(e) => {
                  const maxFinales = Number(e.target.value);
                  cambiar((d) => ({ ...d, maxFinales }));
                }}>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'final' : 'finales'}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="boton" onClick={sugerir}>
              <Sparkles size={16} aria-hidden /> Sugerir finales
            </button>
            <button
              type="button"
              className="boton"
              disabled={asignados.size === 0}
              onClick={() =>
                reemplazar(
                  { ...datos, turnosFinales: turnosFinales.map((t) => ({ ...t, materias: [] })) },
                  'Turnos vacíos. Tus finales aprobados no cambiaron.',
                )
              }
            >
              <RotateCcw size={16} aria-hidden /> Resetear finales
            </button>
            <button type="button" className="boton" onClick={agregarTurno}>
              <Plus size={16} aria-hidden /> Agregar turno
            </button>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(19rem,1fr))]">
            {turnos.map((t) => {
              const r = sim.porTurno[t.id]!;
              const invalidos = new Map(r.finalesInvalidos.map((x) => [x.id, x.motivos]));
              const antes = avancePps(r.estadosAntes);
              const despues = avancePps(r.estadosDespues);
              const yaHabilitadas = new Set(cursablesEn(t.antesDe, r.estadosAntes));
              const cursables = cursablesEn(t.antesDe, r.estadosDespues);
              const nuevas = cursables.filter((id) => !yaHabilitadas.has(id));
              const rendibles = PLAN_2023.map((m) => m.id).filter(
                (id) => habilitadaParaFinal(id, r.estadosDespues) && !habilitadaParaFinal(id, r.estadosAntes),
              );
              const acreditadas = PLAN_2023.map((m) => m.id).filter(
                (id) => enEspera(id, r.estadosAntes) && !enEspera(id, r.estadosDespues),
              );
              const opciones = new Map(
                [t.antesDe, ...periodos, siguientePeriodo(periodos.at(-1)!)].map((p) => [clavePeriodo(p), p]),
              );
              return (
                <article
                  key={t.id}
                  aria-label={t.nombre}
                  onDragOver={(e) => {
                    if (!e.dataTransfer.types.includes(TIPO_ARRASTRE)) return;
                    e.preventDefault();
                    setSobre(t.id);
                  }}
                  onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setSobre(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setSobre(null);
                    const id = e.dataTransfer.getData(TIPO_ARRASTRE);
                    if (id && !t.materias.includes(id)) asignar(id, t);
                  }}
                  className={`flex flex-col rounded-lg border bg-panel ${sobre === t.id ? 'border-texto' : 'border-linea'}`}
                >
                  <header className="p-3 pb-0">
                    <div className="flex gap-1">
                      <input
                        aria-label="Nombre del turno"
                        value={t.nombre}
                        maxLength={60}
                        onChange={(e) => editar(t.id, { nombre: e.target.value })}
                        className="min-w-0 grow rounded-md border border-transparent bg-transparent font-cond text-xl font-semibold hover:border-linea"
                      />
                      <button
                        type="button"
                        className="icono"
                        aria-label={`Borrar turno ${t.nombre}`}
                        onClick={() =>
                          t.materias.length
                            ? preguntar({
                                titulo: `¿Borrar ${t.nombre || 'este turno'}?`,
                                texto: `Tiene finales asignados (${t.materias.length}), que vuelven a quedar sin turno.`,
                                accion: 'Borrar turno',
                                alConfirmar: () => borrar(t.id),
                              })
                            : borrar(t.id)
                        }
                      >
                        <Trash2 size={16} aria-hidden />
                      </button>
                    </div>
                    <label className="mt-1 flex items-center gap-2 text-sm text-suave">
                      Antes de
                      <select
                        className="campo grow"
                        value={clavePeriodo(t.antesDe)}
                        onChange={(e) => {
                          const p = opciones.get(e.target.value);
                          if (p) editar(t.id, { antesDe: p });
                        }}
                      >
                        {[...opciones].map(([clave, p]) => (
                          <option key={clave} value={clave}>
                            {nombrePeriodo(p)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </header>

                  <ul className="space-y-2 p-3">
                    {t.materias.length === 0 && (
                      <li className="rounded-md border border-dashed border-linea px-3 py-4 text-sm text-suave">
                        Arrastrá un final hasta acá o elegí este turno en la lista.
                      </li>
                    )}
                    {t.materias.map((id) => {
                      const motivos = invalidos.get(id);
                      const futura = cuandoSeCursa(id);
                      return (
                        <li
                          key={id}
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData(TIPO_ARRASTRE, id)}
                          className={`flex cursor-grab items-start rounded-md border py-1.5 pl-2.5 ${
                            motivos
                              ? 'border-error bg-[#472b38]'
                              : futura
                                ? 'border-dashed border-cursando/70 bg-fondo'
                                : 'border-linea bg-alto'
                          }`}
                        >
                          <div className="min-w-0 grow self-center">
                            <p className="font-cond text-[1.0625rem] leading-tight font-semibold text-balance">{nombreMateria(id)}</p>
                            {futura && <p className="text-[0.8125rem] text-cursando">{futura}</p>}
                            {motivos && (
                              <p className="mt-1 flex gap-1.5 text-sm font-medium text-error">
                                <TriangleAlert size={15} className="mt-0.5 shrink-0" aria-hidden /> {motivos.join('. ')}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            className="icono"
                            aria-label={`Quitar ${nombreMateria(id)} de ${t.nombre}`}
                            onClick={() => quitar(id)}
                          >
                            <X size={16} aria-hidden />
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-auto space-y-1.5 border-t border-linea p-3 text-sm">
                    <p>
                      Finales para PPS y PI:{' '}
                      <strong className="font-semibold tabular-nums">
                        {pct(antes.porcentajeFinales)}
                        {despues.finales !== antes.finales && ` a ${pct(despues.porcentajeFinales)}`}
                      </strong>{' '}
                      <span className="text-suave">(mínimo 70%)</span>
                    </p>
                    {acreditadas.length > 0 && (
                      <p className="font-medium text-espera">
                        Se acreditan las promociones: {acreditadas.map(nombreMateria).join(', ')}.
                      </p>
                    )}
                    <p className={rendibles.length ? 'font-medium text-destraba' : 'text-suave'}>
                      {rendibles.length
                        ? `Después podés rendir: ${rendibles.map(nombreMateria).join(', ')}.`
                        : 'No habilita otros finales de materias ya cursadas.'}
                    </p>
                    {nuevas.length > 0 && (
                      <p className="font-medium text-destraba">
                        Destraba la cursada de: {nuevas.map(nombreMateria).join(', ')}.
                      </p>
                    )}
                    <details>
                      <summary className="text-suave">
                        Podés cursar en {nombrePeriodo(t.antesDe)}: {cursables.length}
                      </summary>
                      <p className="mt-1 text-suave">{cursables.map(nombreMateria).join(', ') || 'Ninguna.'}</p>
                    </details>
                  </div>
                </article>
              );
            })}
          </div>
          {turnos.length === 0 && <p className="mt-2 text-suave">Agregá un turno para empezar a repartir finales.</p>}
        </section>
      </div>
    </>
  );
}
