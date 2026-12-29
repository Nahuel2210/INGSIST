import { TriangleAlert } from 'lucide-react';
import type { EstadoMateria, Estados, Materia } from '../types';
import {
  avancePps,
  enEspera,
  finalesQueFaltan,
  habilitadaParaCursar,
  habilitadaParaFinal,
  motivosBloqueo,
  tieneCursada,
} from '../utils/correlativas';
import { ESTADOS } from '../utils/backup';
import { Punto } from './Piezas';
import { aspectoAlPasar, aspectoDe } from './estados';

export type Relacion = 'activa' | 'req-directo' | 'req-indirecto' | 'des-directa' | 'des-indirecta' | 'ajena' | null;

/** Directas con línea llena, indirectas con línea cortada: no depende solo del color. */
const MARCO: Record<Exclude<Relacion, null>, string> = {
  activa: 'outline-2 outline-crema',
  'req-directo': 'outline-2 outline-lila',
  'req-indirecto': 'outline-2 outline-dashed outline-lila/75',
  'des-directa': 'outline-2 outline-ambar',
  'des-indirecta': 'outline-2 outline-dashed outline-ambar/75',
  ajena: '*:opacity-55',
};

const ROTULO: Partial<Record<Exclude<Relacion, null>, ['requisito' | 'destraba', string]>> = {
  'req-directo': ['requisito', 'Requisito'],
  'req-indirecto': ['requisito', 'Indirecto'],
  'des-directa': ['destraba', 'La destraba'],
  'des-indirecta': ['destraba', 'Más adelante'],
};

export const siguienteEstado = (e: EstadoMateria): EstadoMateria =>
  ESTADOS[(ESTADOS.indexOf(e) + 1) % ESTADOS.length] ?? 'pendiente';

interface Props {
  materia: Materia;
  estados: Estados;
  relacion: Relacion;
  seleccionada: boolean;
  alSeleccionar: () => void;
  alApuntar: (dentro: boolean) => void;
  alCambiarEstado: (e: EstadoMateria) => void;
}

export function MateriaCard({ materia: m, estados, relacion, seleccionada, alSeleccionar, alApuntar, alCambiarEstado }: Props) {
  const estado = estados[m.id] ?? 'pendiente';
  const aspecto = aspectoDe(m.id, estados);
  const siguiente = siguienteEstado(estado);
  const proximo = aspectoAlPasar(m.id, siguiente, estados).nombre;
  const rotulo = relacion && ROTULO[relacion];
  const pps = m.tipo === 'pps_pi' ? avancePps(estados) : null;
  const incoherente = tieneCursada(estado) && m.tipo !== 'pps_pi' && motivosBloqueo(m.id, estados).length > 0;

  const faltan = finalesQueFaltan(m.id, estados);

  const accion = habilitadaParaCursar(m.id, estados)
    ? 'Podés cursarla'
    : habilitadaParaFinal(m.id, estados)
      ? 'Podés rendir'
      : null;
  // Al mirar relaciones, el ámbar pasa a señalar lo que destraba la materia elegida.
  const encendida = accion !== null && (relacion === null || relacion === 'activa');

  return (
    <article
      data-materia={m.id}
      data-encendida={encendida || undefined}
      className={`@container relative flex min-h-41 flex-col rounded-interior border transition-[border-color,box-shadow] duration-240 ${aspecto.tarjeta} ${
        encendida ? 'encendida' : ''
      } ${relacion ? MARCO[relacion] : ''}`}
    >
      <button
        type="button"
        aria-pressed={seleccionada}
        onClick={alSeleccionar}
        // Solo el cuerpo muestra relaciones: al cambiar el estado se tiene que ver qué se enciende.
        onPointerEnter={(e) => e.pointerType === 'mouse' && alApuntar(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && alApuntar(false)}
        className="flex grow flex-col items-start rounded-t-interior px-3 pt-2.5 pb-2 text-left -outline-offset-2"
      >
        <span className="flex w-full items-center justify-between gap-2 text-rotulo text-ceniza">
          <span className="tabular-nums">{m.id}</span>
          {m.esAudes && <span title="Cuenta para el título intermedio">AUDeS</span>}
        </span>
        <span
          className={`mt-1 text-[1.0625rem] leading-[1.18] font-semibold tracking-[-0.02em] text-balance wrap-break-word @max-[9.5rem]:text-base ${aspecto.titulo}`}
        >
          {m.nombre.replace(/ (I+)$/, '\u00a0$1')}
        </span>
        <span className="mt-1 text-rotulo text-ceniza">
          {m.horasSemanales ? `${m.horasSemanales} hs por semana` : `${m.horasTotales} hs`}
        </span>
        {pps && (
          <span className="mt-1 text-rotulo text-ceniza tabular-nums">
            <span className="block">Cursadas: {Math.floor(pps.porcentajeCursadas)} de 80%</span>
            <span className="block">Finales: {Math.floor(pps.porcentajeFinales)} de 70%</span>
          </span>
        )}
        <span className="mt-auto flex min-h-6 flex-wrap items-end gap-x-2 pt-1.5 text-rotulo leading-tight font-semibold">
          {rotulo ? (
            <span className="text-papel">
              <Punto tipo={rotulo[0]} />
              {rotulo[1]}
            </span>
          ) : accion ? (
            <span className="text-ambar">{accion}</span>
          ) : (
            enEspera(m.id, estados) && (
              <span className="font-medium text-papel">
                {faltan.length === 1 ? `Falta final ${faltan[0]}` : `Faltan ${faltan.length} finales`}
              </span>
            )
          )}
          {incoherente && !rotulo && (
            <span className="flex gap-1.5 text-crema">
              <TriangleAlert size={15} className="shrink-0 text-terracota" aria-hidden /> Falta una correlativa
            </span>
          )}
        </span>
      </button>
      <div className="p-1.5 pt-0">
        <button
          type="button"
          onClick={() => alCambiarEstado(siguiente)}
          title={`Pasar a ${proximo}`}
          aria-label={`${m.nombre}: ${aspecto.nombre}. Pasar a ${proximo}`}
          className={`estado ${aspecto.estado}`}
        >
          <aspecto.Icono size={16} className="shrink-0" aria-hidden />
          <span className="@max-[12rem]:hidden">{aspecto.nombre}</span>
          <span className="@min-[12rem]:hidden">{aspecto.corto}</span>
        </button>
      </div>
    </article>
  );
}
