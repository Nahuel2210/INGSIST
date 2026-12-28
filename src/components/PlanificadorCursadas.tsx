import { Info, Plus, RotateCcw, Sparkles, TriangleAlert, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MATERIAS_POR_ID } from '../data/plan2023';
import type { Cambiar } from '../hooks/useProgreso';
import type { DatosGuardados, Periodo } from '../types';
import { maximosDe } from '../utils/backup';
import { compararPorImpacto, motivosBloqueo, nombreMateria, simularPlan, sugerirPlan, tieneCursada } from '../utils/correlativas';
import { MAXIMO_PERIODOS, cambiarInicio, clavePeriodo, nombrePeriodo, siguientePeriodo } from '../utils/periodos';
import { CriterioSugerencia, SinUbicar } from './InfoPlan';
import type { Pregunta } from './Dialogo';
import { Estimacion } from './Estimacion';

const TIPO_ARRASTRE = 'application/x-ingsist-cursada';

interface Props {
  datos: DatosGuardados;
  cambiar: Cambiar;
  reemplazar: (datos: DatosGuardados, mensaje: string) => void;
  avisar: (mensaje: string) => void;
  preguntar: (p: Pregunta) => void;
}

const sinMateria = (plan: Record<string, string[]>, id: string) =>
  Object.fromEntries(Object.entries(plan).map(([k, ids]) => [k, ids.filter((x) => x !== id)]));

const simular = (d: DatosGuardados, plan = d.planCursadas) =>
  simularPlan(d.estados, plan, d.turnosFinales, d.periodos);

export function PlanificadorCursadas({ datos, cambiar, reemplazar, avisar, preguntar }: Props) {
  const maximo = maximosDe(datos).cursadas;
  const [panel, setPanel] = useState<'criterio' | 'faltan' | null>(null);
  const alternar = (p: 'criterio' | 'faltan') => setPanel((actual) => (actual === p ? null : p));
  const [sobre, setSobre] = useState<string | null>(null);
  const sim = useMemo(() => simular(datos), [datos]);
  const planificadas = new Set(Object.values(datos.planCursadas).flat());
  const cursando = Object.values(datos.estados).filter((e) => e === 'cursando').length;
  const sinUbicar = Object.keys(MATERIAS_POR_ID).filter(
    (id) => !tieneCursada(datos.estados[id]) && !planificadas.has(id),
  );
  const faltantes = sinUbicar.map((id) => ({ id, motivos: motivosBloqueo(id, sim.estadoFinalSimulado) }));

  const ubicar = (id: string, periodo: Periodo) => {
    const clave = clavePeriodo(periodo);
    const base = sinMateria(datos.planCursadas, id);
    if (!simular(datos, base).porPeriodo[clave]?.habilitadasParaCursar.includes(id)) {
      avisar(`${nombreMateria(id)} no se puede cursar en ${nombrePeriodo(periodo)}: no se dicta o le faltan requisitos.`);
      return;
    }
    cambiar((d) => {
      const plan = sinMateria(d.planCursadas, id);
      return { ...d, planCursadas: { ...plan, [clave]: [...(plan[clave] ?? []), id] } };
    });
  };

  const elegirInicio = (inicio: Periodo) => {
    const nuevo = cambiarInicio(datos, inicio);
    const pierde = planificadas.size - Object.values(nuevo.planCursadas).flat().length;
    const aplicar = () => reemplazar(nuevo, `El plan empieza en ${nombrePeriodo(inicio)}.`);
    if (pierde > 0)
      preguntar({
        titulo: '¿Cambiar el inicio?',
        texto: `Hay cursadas planificadas fuera del nuevo rango. Salen del plan: ${pierde}.`,
        accion: 'Cambiar inicio',
        alConfirmar: aplicar,
      });
    else aplicar();
  };

  const quitarUltimo = () => {
    const clave = clavePeriodo(datos.periodos.at(-1)!);
    const { [clave]: _, ...planCursadas } = datos.planCursadas;
    reemplazar({ ...datos, periodos: datos.periodos.slice(0, -1), planCursadas }, 'Cuatrimestre quitado.');
  };

  const sugerir = () => {
    const plan = sugerirPlan(datos.estados, datos.planCursadas, datos.turnosFinales, datos.periodos, maximo);
    const agregadas = Object.values(plan).flat().length - planificadas.size;
    if (!agregadas) {
      const bloqueadas = faltantes.length > 0 && faltantes.every((f) => f.motivos.length > 0);
      if (bloqueadas) setPanel('faltan');
      avisar(
        !faltantes.length
          ? 'No queda ninguna materia por ubicar.'
          : bloqueadas
            ? 'Lo que falta ubicar está bloqueado por requisitos. Arriba te mostramos cuáles.'
            : 'No hay materias habilitadas para agregar con ese máximo. Probá sumando un cuatrimestre.',
      );
      return;
    }
    reemplazar(
      { ...datos, planCursadas: plan },
      `Se agregaron ${agregadas} ${agregadas === 1 ? 'materia' : 'materias'} al plan.`,
    );
  };

  const anios = Array.from({ length: 16 }, (_, i) => 2023 + i);
  if (!anios.includes(datos.inicio.anio)) anios.push(datos.inicio.anio);

  return (
    <>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <fieldset className="flex items-center gap-1.5">
          <legend className="mb-1 text-sm text-suave">Cuatrimestre de inicio</legend>
          <select
            aria-label="Cuatrimestre"
            className="campo"
            value={datos.inicio.cuatrimestre}
            onChange={(e) => elegirInicio({ ...datos.inicio, cuatrimestre: e.target.value === '1' ? 1 : 2 })}
          >
            <option value={1}>1° Cuat.</option>
            <option value={2}>2° Cuat.</option>
          </select>
          <select
            aria-label="Año"
            className="campo"
            value={datos.inicio.anio}
            onChange={(e) => elegirInicio({ ...datos.inicio, anio: Number(e.target.value) })}
          >
            {anios.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </fieldset>
        <div className="flex flex-wrap items-end gap-1.5">
          <label className="shrink-0 text-sm text-suave">
            <span className="mb-1 block">Máximo por cuatrimestre</span>
            <select className="campo w-full" value={maximo} onChange={(e) => {
                const maxCursadas = Number(e.target.value);
                cambiar((d) => ({ ...d, maxCursadas }));
              }}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'materia' : 'materias'}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="boton" onClick={sugerir}>
            <Sparkles size={16} className="shrink-0" aria-hidden />
            <span>
              Sugerir plan <span className="max-sm:sr-only">automático</span>
            </span>
          </button>
          <button
            type="button"
            className="boton"
            aria-expanded={panel === 'criterio'}
            aria-controls="info-plan"
            onClick={() => alternar('criterio')}
          >
            <Info size={16} className="shrink-0" aria-hidden /> ¿Cómo recomienda?
          </button>
          <button
            type="button"
            className="boton"
            disabled={planificadas.size === 0}
            onClick={() =>
              reemplazar({ ...datos, planCursadas: {} }, 'Plan de cursadas vacío. Tus materias aprobadas no cambiaron.')
            }
          >
            <RotateCcw size={16} className="shrink-0" aria-hidden /> Resetear plan
          </button>
        </div>
        {sinUbicar.length === 0 ? (
          <p className="text-sm text-suave sm:ml-auto">Todas las materias están aprobadas o en el plan.</p>
        ) : (
          <button
            type="button"
            className="min-h-9 text-left text-sm underline underline-offset-3 sm:ml-auto"
            aria-expanded={panel === 'faltan'}
            aria-controls="info-plan"
            onClick={() => alternar('faltan')}
          >
            {sinUbicar.length === 1 ? 'Queda 1 materia' : `Quedan ${sinUbicar.length} materias`} sin ubicar: ver por qué
          </button>
        )}
      </div>

      <div id="info-plan">
        {panel === 'criterio' && <CriterioSugerencia cerrar={() => setPanel(null)} />}
        {panel === 'faltan' && faltantes.length > 0 && (
          <SinUbicar faltantes={faltantes} cerrar={() => setPanel(null)} />
        )}
      </div>

      <div className="mt-4">
        <Estimacion datos={datos} sim={sim} reemplazar={reemplazar} />
      </div>

      {cursando > 0 && (
        <p className="mt-4 border-l-4 border-cursando bg-panel px-3 py-2 text-[0.9375rem]">
          Tenés {cursando} {cursando === 1 ? 'materia' : 'materias'} en “Cursando”. No cuentan como requisito hasta que
          las marques con cursada aprobada o las agregues a un cuatrimestre del plan.
        </p>
      )}

      <div className="mt-5 flex gap-3 pb-4 max-md:flex-col md:-mx-5 md:snap-x md:scroll-px-5 md:overflow-x-auto md:px-5">
        {datos.periodos.map((periodo, i) => {
          const clave = clavePeriodo(periodo);
          const r = sim.porPeriodo[clave]!;
          const ids = datos.planCursadas[clave] ?? [];
          const invalidas = new Map(r.planificadasInvalidas.map((x) => [x.id, x.motivos]));
          const opciones = r.habilitadasParaCursar.filter((id) => !planificadas.has(id)).sort(compararPorImpacto);
          const ultimo = i === datos.periodos.length - 1;
          return (
            <section
              key={clave}
              aria-label={nombrePeriodo(periodo)}
              onDragOver={(e) => {
                if (!e.dataTransfer.types.includes(TIPO_ARRASTRE)) return;
                e.preventDefault();
                setSobre(clave);
              }}
              onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setSobre(null)}
              onDrop={(e) => {
                e.preventDefault();
                setSobre(null);
                const id = e.dataTransfer.getData(TIPO_ARRASTRE);
                if (id && !ids.includes(id)) ubicar(id, periodo);
              }}
              className={`flex shrink-0 snap-start flex-col rounded-lg border bg-panel md:w-72 ${
                sobre === clave ? 'border-texto' : 'border-linea'
              }`}
            >
              <header className="flex items-start justify-between gap-2 px-3 pt-3">
                <div>
                  <h2 className="font-cond text-xl leading-tight font-semibold">{nombrePeriodo(periodo)}</h2>
                  <p className="text-sm text-suave tabular-nums">
                    {ids.length} {ids.length === 1 ? 'materia' : 'materias'}, {r.horasSemanales} hs por semana
                  </p>
                </div>
                {ultimo && datos.periodos.length > 1 && (
                  <button type="button" className="icono" aria-label={`Quitar ${nombrePeriodo(periodo)}`} onClick={quitarUltimo}>
                    <X size={18} aria-hidden />
                  </button>
                )}
              </header>

              <ul className="mt-3 space-y-2 px-3">
                {ids.map((id) => {
                  const motivos = invalidas.get(id);
                  const horas = MATERIAS_POR_ID[id]?.horasSemanales;
                  return (
                    <li
                      key={id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData(TIPO_ARRASTRE, id)}
                      className={`flex cursor-grab items-start rounded-md border py-1.5 pl-2.5 ${
                        motivos ? 'border-error bg-[#472b38]' : 'border-linea bg-alto'
                      }`}
                    >
                      <div className="min-w-0 grow">
                        <p className="font-cond text-[1.0625rem] leading-tight font-semibold text-balance">{nombreMateria(id)}</p>
                        <p className="text-[0.8125rem] text-suave">
                          {id}, {horas ? `${horas} hs/sem` : '225 hs en total'}
                        </p>
                        {motivos && (
                          <p className="mt-1 flex gap-1.5 text-sm font-medium text-error">
                            <TriangleAlert size={15} className="mt-0.5 shrink-0" aria-hidden /> {motivos.join('. ')}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        className="icono"
                        aria-label={`Quitar ${nombreMateria(id)}`}
                        onClick={() => cambiar((d) => ({ ...d, planCursadas: sinMateria(d.planCursadas, id) }))}
                      >
                        <X size={16} aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="p-3">
                <select
                  aria-label={`Agregar materia a ${nombrePeriodo(periodo)}`}
                  className="campo w-full max-md:min-h-11"
                  value=""
                  disabled={!opciones.length}
                  onChange={(e) => e.target.value && ubicar(e.target.value, periodo)}
                >
                  <option value="">
                    {opciones.length ? `Agregar materia (${opciones.length} ${opciones.length === 1 ? 'habilitada' : 'habilitadas'})` : 'No hay más materias habilitadas'}
                  </option>
                  {opciones.map((id) => (
                    <option key={id} value={id}>
                      {nombreMateria(id)} ({MATERIAS_POR_ID[id]?.horasSemanales ?? 225} hs)
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-auto border-t border-linea px-3 py-2.5 text-sm">
                <p className="font-medium text-destraba">Al terminar se habilitan</p>
                <p className="mt-0.5 text-suave">
                  {r.nuevasAlTerminar.length ? `${r.nuevasAlTerminar.map(nombreMateria).join(', ')}.` : 'Ninguna nueva.'}
                </p>
              </div>
            </section>
          );
        })}
        <button
          type="button"
          disabled={datos.periodos.length >= MAXIMO_PERIODOS}
          onClick={() => cambiar((d) => ({ ...d, periodos: [...d.periodos, siguientePeriodo(d.periodos.at(-1)!)] }))}
          className="flex min-h-14 shrink-0 items-center justify-center gap-2 rounded-lg border-2 border-dashed border-linea px-4 font-medium text-suave hover:border-suave hover:text-texto md:w-44"
        >
          <Plus size={18} aria-hidden /> Agregar cuatrimestre
        </button>
      </div>
    </>
  );
}
