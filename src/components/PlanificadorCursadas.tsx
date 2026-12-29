import { Info, Plus, RotateCcw, Sparkles, X } from 'lucide-react';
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
import { Alerta, Portada, Punto, vars } from './Piezas';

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
  const cursando = Object.entries(datos.estados).filter(([id, e]) => e === 'cursando' && !planificadas.has(id)).length;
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
      <Portada titulo="Qué cursás y cuándo">
        Repartí las materias por cuatrimestre. Solo te ofrecemos las que podés cursar en cada momento.
      </Portada>

      <div>
      <div className="contenedor pb-12">
      <Estimacion datos={datos} sim={sim} reemplazar={reemplazar} />

      <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
        <h2 className="text-sub font-bold">Tus cuatrimestres</h2>
        {sinUbicar.length === 0 ? (
          <p className="text-chico text-papel">Todas las materias están aprobadas o en el plan.</p>
        ) : (
          <button
            type="button"
            className="enlace min-h-11 text-left text-chico"
            aria-expanded={panel === 'faltan'}
            aria-controls="info-plan"
            onClick={() => alternar('faltan')}
          >
            {sinUbicar.length === 1 ? 'Queda 1 materia' : `Quedan ${sinUbicar.length} materias`} sin ubicar: ver por qué
          </button>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-4">
        <fieldset className="flex items-center gap-1.5">
          <legend className="mb-1.5 text-rotulo text-ceniza">Cuatrimestre de inicio</legend>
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
        <div className="flex flex-wrap items-end gap-2">
          <label className="shrink-0 text-rotulo text-ceniza">
            <span className="mb-1.5 block">Máximo por cuatrimestre</span>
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
      </div>

      <div id="info-plan">
        {panel === 'criterio' && <CriterioSugerencia cerrar={() => setPanel(null)} />}
        {panel === 'faltan' && faltantes.length > 0 && (
          <SinUbicar faltantes={faltantes} cerrar={() => setPanel(null)} />
        )}
      </div>

      {cursando > 0 && (
        <p className="mt-5 rounded-interior border border-lila bg-placa px-4 py-3 text-chico">
          Tenés {cursando} {cursando === 1 ? 'materia' : 'materias'} en “Cursando”. No cuentan como requisito hasta que
          las marques con cursada aprobada o las agregues a un cuatrimestre del plan.
        </p>
      )}

      <div className="mt-6 flex gap-4 max-md:flex-col md:corredor md:snap-x md:pb-4">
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
              className={`relative flex shrink-0 snap-start flex-col overflow-hidden rounded-tarjeta border bg-placa transition-[border-color,box-shadow] duration-200 md:w-76 ${
                sobre === clave ? 'encendida' : 'border-linea-suave'
              }`}
            >
              <span
                aria-hidden
                className="tramo absolute inset-x-0 top-0 h-[3px]"
                style={vars({ '--total': datos.periodos.length, '--lugar': i / Math.max(1, datos.periodos.length - 1) })}
              />
              <header className="flex items-start justify-between gap-2 pt-5 pr-2.5 pl-4">
                <div>
                  <h2 className="text-[1.375rem] leading-tight font-bold tracking-[-0.03em]">{nombrePeriodo(periodo)}</h2>
                  <p className="mt-1 text-rotulo text-ceniza tabular-nums">
                    {ids.length} {ids.length === 1 ? 'materia' : 'materias'}, {r.horasSemanales} hs por semana
                  </p>
                </div>
                {ultimo && datos.periodos.length > 1 && (
                  <button type="button" className="icono" aria-label={`Quitar ${nombrePeriodo(periodo)}`} onClick={quitarUltimo}>
                    <X size={18} aria-hidden />
                  </button>
                )}
              </header>

              <ul className="mt-4 space-y-2 px-3">
                {ids.map((id) => {
                  const motivos = invalidas.get(id);
                  const horas = MATERIAS_POR_ID[id]?.horasSemanales;
                  return (
                    <li
                      key={id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData(TIPO_ARRASTRE, id)}
                      className={`flex cursor-grab items-start rounded-interior border bg-campo py-2 pr-1 pl-3 active:cursor-grabbing ${
                        motivos ? 'border-terracota' : 'border-linea-suave'
                      }`}
                    >
                      <div className="min-w-0 grow self-center">
                        <p className="leading-[1.2] font-semibold tracking-[-0.015em] text-balance text-crema">{nombreMateria(id)}</p>
                        <p className="text-rotulo text-ceniza">
                          {id}, {horas ? `${horas} hs/sem` : '225 hs en total'}
                        </p>
                        {motivos && (
                          <Alerta className="mt-1.5 text-rotulo">{motivos.join('. ')}</Alerta>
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
                  className="campo w-full"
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

              <div className="mt-auto border-t border-linea-suave px-4 py-3.5 text-rotulo">
                <p className="font-medium text-crema">
                  <Punto tipo="destraba" />
                  Al terminar se habilitan
                </p>
                <p className="mt-1 text-ceniza">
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
          className="flex min-h-14 shrink-0 items-center justify-center gap-2 rounded-tarjeta border border-dashed border-linea-fuerte px-4 font-medium text-papel transition-colors duration-200 hover:border-ambar hover:text-ambar md:w-48"
        >
          <Plus size={18} aria-hidden /> Agregar cuatrimestre
        </button>
      </div>
      </div>
      </div>
    </>
  );
}
