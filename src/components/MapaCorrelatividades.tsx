import { ArrowRight, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MATERIAS_POR_ID, PLAN_2023 } from '../data/plan2023';
import type { Cambiar } from '../hooks/useProgreso';
import type { DatosGuardados, EstadoMateria, Estados, Materia } from '../types';
import { ESTADOS } from '../utils/backup';
import {
  enEspera,
  finalesQueFaltan,
  getDestrabadas,
  getRequisitos,
  habilitadaParaCursar,
  habilitadaParaFinal,
  marcarVarias,
  motivosBloqueo,
  nombreMateria,
  tieneFinal,
} from '../utils/correlativas';
import { AvanceAudes } from './Header';
import { Alerta, Portada, Punto } from './Piezas';
import { aspectoAlPasar } from './estados';
import { MateriaCard, type Relacion } from './MateriaCard';

const FILTROS: { id: string; nombre: string; pasa: (m: Materia, e: Estados) => boolean }[] = [
  { id: 'todas', nombre: 'Todas', pasa: () => true },
  { id: 'cursar', nombre: 'Podés cursar', pasa: (m, e) => habilitadaParaCursar(m.id, e) },
  { id: 'final', nombre: 'Podés rendir', pasa: (m, e) => habilitadaParaFinal(m.id, e) },
  { id: 'pendientes', nombre: 'Finales pendientes', pasa: (m, e) => e[m.id] === 'cursada_aprobada' },
  { id: 'espera', nombre: 'En espera', pasa: (m, e) => enEspera(m.id, e) },
  { id: 'audes', nombre: 'AUDeS', pasa: (m) => m.esAudes },
];

const ANIOS = [1, 2, 3, 4, 5] as const;
const columna = (m: Materia) => m.cuatrimestre ?? 2;

function relacionCon(activa: string | null, id: string): Relacion {
  if (!activa) return null;
  if (activa === id) return 'activa';
  const req = getRequisitos(activa);
  if (req.directos.includes(id)) return 'req-directo';
  if (req.transitivos.includes(id)) return 'req-indirecto';
  const des = getDestrabadas(activa);
  if (des.directas.includes(id)) return 'des-directa';
  if (des.transitivas.includes(id)) return 'des-indirecta';
  return 'ajena';
}

interface Trazo {
  clave: string;
  d: string;
  color: string;
}

/** Une la materia activa con sus relaciones directas. Los trazos pasan por detrás de las tarjetas. */
function Conexiones({ activa, contenedor, version }: {
  activa: string | null;
  contenedor: React.RefObject<HTMLDivElement | null>;
  version: string;
}) {
  const [trazos, setTrazos] = useState<Trazo[]>([]);

  useLayoutEffect(() => {
    const raiz = contenedor.current;
    if (!raiz || !activa) {
      setTrazos([]);
      return;
    }
    const medir = () => {
      const base = raiz.getBoundingClientRect();
      const caja = (id: string) => raiz.querySelector(`[data-materia="${id}"]`)?.getBoundingClientRect();
      const trazo = (desde: string, hasta: string, color: string): Trazo[] => {
        const a = caja(desde);
        const b = caja(hasta);
        if (!a || !b) return [];
        const x1 = a.left + a.width / 2 - base.left;
        const x2 = b.left + b.width / 2 - base.left;
        const y1 = a.bottom - base.top;
        const mismaFila = Math.abs(a.top - b.top) < 8;
        const y2 = (mismaFila ? b.bottom : b.top) - base.top;
        const d = mismaFila
          ? `M${x1} ${y1} C${x1} ${y1 + 26} ${x2} ${y2 + 26} ${x2} ${y2}`
          : `M${x1} ${y1} C${x1} ${y1 + 44} ${x2} ${y2 - 44} ${x2} ${y2}`;
        return [{ clave: `${desde}-${hasta}`, d, color }];
      };
      setTrazos([
        ...getRequisitos(activa).directos.flatMap((id) => trazo(id, activa, 'var(--color-lila)')),
        ...getDestrabadas(activa).directas.flatMap((id) => trazo(activa, id, 'var(--color-ambar)')),
      ]);
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(raiz);
    return () => observador.disconnect();
  }, [activa, contenedor, version]);

  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible max-lg:hidden">
      {trazos.map((t) => (
        <path key={t.clave} d={t.d} fill="none" stroke={t.color} strokeWidth={2} />
      ))}
    </svg>
  );
}

function Leyenda() {
  const items = [
    ['border-lila', 'Requisito'],
    ['border-dashed border-lila', 'Requisito indirecto'],
    ['border-ambar', 'La destraba'],
    ['border-dashed border-ambar', 'La destraba más adelante'],
  ];
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-rotulo text-ceniza">
      {items.map(([linea, texto]) => (
        <li key={texto} className="flex items-center gap-2">
          <span className={`h-3.5 w-5 rounded-[4px] border-2 ${linea}`} /> {texto}
        </li>
      ))}
    </ul>
  );
}

const enumerar = (ids: string[]) => ids.map(nombreMateria).join(', ');

function Detalle({ id, estados, alCambiarEstado }: {
  id: string;
  estados: Estados;
  alCambiarEstado: (e: EstadoMateria) => void;
}) {
  const req = getRequisitos(id);
  const des = getDestrabadas(id);
  const esPps = MATERIAS_POR_ID[id]?.tipo === 'pps_pi';
  const indirectos = req.transitivos.filter((r) => !req.directos.includes(r));
  const motivos = motivosBloqueo(id, estados);

  return (
    <div className="grid gap-x-8 gap-y-3 lg:grid-cols-[19rem_1fr_1fr]">
      <div>
        <h2 className="text-sub font-bold text-balance max-lg:pr-12">{nombreMateria(id)}</h2>
        <label className="mt-2 flex items-center gap-2 text-rotulo text-ceniza">
          Estado
          <select
            className="campo grow"
            value={estados[id] ?? 'pendiente'}
            onChange={(e) => {
              const nuevo = ESTADOS.find((x) => x === e.target.value);
              if (nuevo) alCambiarEstado(nuevo);
            }}
          >
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {aspectoAlPasar(id, e, estados).nombre}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="text-chico">
        <p>
          <Punto tipo="requisito" />
          <span className="font-semibold text-crema">Para cursar necesitás </span>
          {esPps
            ? '30 cursadas aprobadas (80%) y 26 finales aprobados (70%) de las otras 37 materias.'
            : req.directos.length
              ? `la cursada de: ${enumerar(req.directos)}. Para el final, el final de ${req.directos.length === 1 ? 'la misma' : 'las mismas'}.`
              : 'nada: no tiene correlativas.'}
        </p>
        {indirectos.length > 0 && <p className="mt-1 text-ceniza">Antes, indirectamente: {enumerar(indirectos)}.</p>}
        {enEspera(id, estados) && (
          <p className="mt-1 font-medium text-crema">
            Promoción en espera. Se acredita cuando apruebes el final de: {enumerar(finalesQueFaltan(id, estados))}.
          </p>
        )}
        {motivos.length > 0 && <Alerta className="mt-1.5">{motivos.join('. ')}.</Alerta>}
      </div>
      <div className="text-chico">
        {des.directas.length ? (
          <>
            <p>
              <Punto tipo="destraba" />
              <span className="font-semibold text-crema">Destraba directamente: </span>
              {enumerar(des.directas)}.
            </p>
            <p className="mt-1 text-ceniza">
              Destraba en total: {des.transitivas.length} {des.transitivas.length === 1 ? 'materia' : 'materias'}.
            </p>
          </>
        ) : (
          <p className="text-ceniza">
            No destraba otras materias{esPps ? '.' : '. Suma para el requisito de PPS y PI.'}
          </p>
        )}
      </div>
    </div>
  );
}

const ACCIONES: [EstadoMateria, string][] = [
  ['final_aprobado', 'final aprobado'],
  ['cursada_aprobada', 'cursada aprobada'],
  ['cursando', 'cursando'],
  ['pendiente', 'volver a pendiente'],
];

/** Marca de una vez las materias visibles de un año o de un cuatrimestre. */
function MarcarVarias({ anio, materias, marcar }: {
  anio: number;
  materias: Materia[];
  marcar: (ids: string[], estado: EstadoMateria, donde: string) => void;
}) {
  const grupos = [
    { clave: 'a', nombre: `Todo ${anio}° año`, lista: materias },
    { clave: '1', nombre: '1° cuatrimestre', lista: materias.filter((m) => columna(m) === 1) },
    { clave: '2', nombre: '2° cuatrimestre', lista: materias.filter((m) => columna(m) === 2) },
  ].filter((g) => g.lista.length > 0);
  return (
    <select
      aria-label={`Marcar varias materias de ${anio}° año`}
      className="campo ml-auto w-36 sm:w-40"
      value=""
      onChange={(e) => {
        const [clave, estado] = e.target.value.split(':');
        const grupo = grupos.find((g) => g.clave === clave);
        const accion = ACCIONES.find(([id]) => id === estado);
        if (grupo && accion) marcar(grupo.lista.map((m) => m.id), accion[0], grupo.nombre);
      }}
    >
      <option value="">Marcar varias</option>
      {grupos.map((g) => (
        <optgroup key={g.clave} label={g.nombre}>
          {ACCIONES.map(([estado, texto]) => (
            <option key={estado} value={`${g.clave}:${estado}`}>
              {g.nombre}: {texto}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

interface Props {
  datos: DatosGuardados;
  cambiar: Cambiar;
  reemplazar: (datos: DatosGuardados, mensaje: string) => void;
  avisar: (mensaje: string) => void;
}

export function MapaCorrelatividades({ datos, cambiar, reemplazar, avisar }: Props) {
  const [filtro, setFiltro] = useState('todas');
  const [seleccionada, setSeleccionada] = useState<string | null>(null);
  const [apuntada, setApuntada] = useState<string | null>(null);
  const espera = useRef(0);
  /** Espera un instante antes de mostrar relaciones, para que cruzar la grilla no la haga parpadear. */
  const apuntar = (id: string | null) => {
    clearTimeout(espera.current);
    espera.current = window.setTimeout(() => setApuntada(id), id && !apuntada ? 160 : 90);
  };
  useEffect(() => () => clearTimeout(espera.current), []);
  const grilla = useRef<HTMLDivElement>(null);
  const { estados } = datos;

  const pasa = FILTROS.find((f) => f.id === filtro)?.pasa ?? (() => true);
  const visibles = PLAN_2023.filter((m) => pasa(m, estados));
  const esVisible = (id: string | null) => visibles.some((m) => m.id === id);
  const activa = esVisible(apuntada) ? apuntada : esVisible(seleccionada) ? seleccionada : null;

  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => e.key === 'Escape' && setSeleccionada(null);
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, []);

  const cambiarEstado = (id: string, estado: EstadoMateria) =>
    cambiar((d) => ({ ...d, estados: { ...d.estados, [id]: estado } }));

  const marcar = (ids: string[], estado: EstadoMateria, donde: string) => {
    const nuevos = marcarVarias(estados, ids, estado);
    const cantidad = ids.filter((id) => nuevos[id] !== estados[id]).length;
    if (!cantidad) avisar(`${donde}: no había nada para cambiar.`);
    else
      reemplazar(
        { ...datos, estados: nuevos },
        `${donde}: ${cantidad === 1 ? 'cambió 1 materia' : `cambiaron ${cantidad} materias`}.`,
      );
  };

  const contar = (id: string) => {
    const f = FILTROS.find((x) => x.id === id);
    return f ? PLAN_2023.filter((m) => f.pasa(m, estados)).length : 0;
  };
  const paraCursar = contar('cursar');
  const paraRendir = contar('final');
  const sinCargar = PLAN_2023.every((m) => (estados[m.id] ?? 'pendiente') === 'pendiente');
  const ahora = [
    paraCursar > 0 && `cursar ${paraCursar} ${paraCursar === 1 ? 'materia' : 'materias'}`,
    paraRendir > 0 && `rendir ${paraRendir} ${paraRendir === 1 ? 'final' : 'finales'}`,
  ]
    .filter(Boolean)
    .join(' y ');

  return (
    <>
      <Portada
        titulo="De acá a la cumbre"
        accion={
          <a href="#cursadas" className="boton boton-sol">
            Armar mi plan <ArrowRight size={18} aria-hidden />
          </a>
        }
      >
        {sinCargar
          ? 'Marcá lo que ya aprobaste y se enciende lo que podés cursar o rendir ahora.'
          : ahora
            ? `Hoy podés ${ahora}. Es lo que ves encendido.`
            : 'Marcá lo que vayas aprobando y se enciende lo que sigue.'}
      </Portada>

      <div>
      <div className="contenedor pt-2">
      <AvanceAudes datos={datos} />
      <div className="corredor sin-barra flex gap-2 py-2 max-md:mt-3" role="group" aria-label="Filtros">
        {FILTROS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filtro === f.id}
            onClick={() => setFiltro(f.id)}
            className="boton shrink-0"
          >
            {f.nombre}
            <span className="tabular-nums opacity-75">{contar(f.id)}</span>
          </button>
        ))}
      </div>

      {visibles.length === 0 && (
        <p className="placa mt-6 px-5 py-6 text-papel">
          Ninguna materia cumple este filtro. Marcá en el mapa las cursadas que ya aprobaste y volvé a mirar.
        </p>
      )}

      <div ref={grilla} className="relative mt-5 space-y-10">
        <Conexiones activa={activa} contenedor={grilla} version={`${filtro}|${visibles.length}`} />
        {ANIOS.map((anio) => {
          const delAnio = visibles.filter((m) => m.anio === anio);
          if (!delAnio.length) return null;
          return (
            <section key={anio} aria-label={`${anio}° año`} className="relative">
              <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4">
                <h2 className="shrink-0 text-sub font-bold">{anio}° año</h2>
                <p className="text-rotulo text-ceniza tabular-nums">
                  {delAnio.filter((m) => tieneFinal(m.id, estados)).length} de {delAnio.length} con final
                </p>
                <MarcarVarias anio={anio} materias={delAnio} marcar={marcar} />
              </div>
              <div className="grid gap-x-7 gap-y-5 lg:grid-cols-2">
                {([1, 2] as const).map((c) => {
                  const materias = delAnio.filter((m) => columna(m) === c);
                  return (
                    <div key={c} className={materias.length ? '' : 'max-lg:hidden'}>
                      <h3 className="mb-2 text-rotulo font-medium text-ceniza">{c}° cuatrimestre</h3>
                      <div className="grid gap-2.5 min-[26rem]:grid-cols-2 min-[84rem]:grid-cols-4">
                        {materias.map((m) => (
                          <MateriaCard
                            key={m.id}
                            materia={m}
                            estados={estados}
                            relacion={relacionCon(activa, m.id)}
                            seleccionada={seleccionada === m.id}
                            alSeleccionar={() => setSeleccionada((s) => (s === m.id ? null : m.id))}
                            alApuntar={(dentro) => apuntar(dentro ? m.id : null)}
                            alCambiarEstado={(e) => cambiarEstado(m.id, e)}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-12 pb-8" aria-labelledby="horas">
        <h2 id="horas" className="text-sub font-bold">
          Horas que no son materias
        </h2>
        <div className="mt-3 flex flex-wrap gap-x-8 gap-y-1">
          {(
            [
              ['electivasAudesOk', '60 hs electivas para AUDeS'],
              ['electivasIngenieriaOk', '180 hs electivas para Ingeniería'],
              ['libreEleccionOk', '60 hs de libre elección para Ingeniería'],
            ] as const
          ).map(([campo, texto]) => (
            <label key={campo} className="flex min-h-11 items-center gap-2.5">
              <input
                type="checkbox"
                checked={datos[campo] ?? false}
                onChange={(e) => {
                  const ok = e.target.checked;
                  cambiar((d) => ({ ...d, [campo]: ok }));
                }}
              />
              {texto}
            </label>
          ))}
        </div>
      </section>

      <aside
        aria-label="Detalle de la materia"
        className={`corredor sticky z-20 border-t border-linea bg-placa py-4 max-md:bottom-[calc(var(--barra)+var(--borde-seguro))] md:bottom-0 ${
          activa ? 'max-lg:max-h-[46vh] max-lg:overflow-y-auto lg:h-43 lg:overflow-y-auto' : 'max-lg:hidden'
        }`}
      >
        {activa ? (
          <>
            {seleccionada && (
              <button
                type="button"
                className="icono absolute top-2.5 right-[calc(var(--margen)-0.5rem)]"
                aria-label="Cerrar detalle"
                onClick={() => setSeleccionada(null)}
              >
                <X size={18} aria-hidden />
              </button>
            )}
            <div className="lg:pr-12">
              <Detalle id={activa} estados={estados} alCambiarEstado={(e) => cambiarEstado(activa, e)} />
            </div>
            <div className="mt-4 lg:hidden">
              <Leyenda />
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1.5">
            <p className="text-chico font-medium text-crema">Elegí una materia para ver qué pide y qué destraba.</p>
            <Leyenda />
          </div>
        )}
      </aside>
      </div>
      </div>
    </>
  );
}
