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
import { aspectoAlPasar, aspectoDe } from './estados';

export type Relacion = 'activa' | 'req-directo' | 'req-indirecto' | 'des-directa' | 'des-indirecta' | 'ajena' | null;

const MARCO: Record<Exclude<Relacion, null>, string> = {
  activa: 'ring-3 ring-texto',
  'req-directo': 'ring-3 ring-requisito',
  'req-indirecto': 'ring-2 ring-requisito/45',
  'des-directa': 'ring-3 ring-destraba',
  'des-indirecta': 'ring-2 ring-destraba/45',
  ajena: '*:opacity-35',
};

const ROTULO: Partial<Record<Exclude<Relacion, null>, [string, string]>> = {
  'req-directo': ['Requisito', 'bg-requisito text-fondo'],
  'req-indirecto': ['Requisito indirecto', 'bg-[#573a52] text-texto'],
  'des-directa': ['La destraba', 'bg-destraba text-fondo'],
  'des-indirecta': ['Destraba indirecta', 'bg-[#443c6c] text-texto'],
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
  const { nombre, Icono, solido, tarjeta } = aspectoDe(m.id, estados);
  const siguiente = siguienteEstado(estado);
  const proximo = aspectoAlPasar(m.id, siguiente, estados).nombre;
  const rotulo = relacion && ROTULO[relacion];
  const pps = m.tipo === 'pps_pi' ? avancePps(estados) : null;
  const incoherente = tieneCursada(estado) && m.tipo !== 'pps_pi' && motivosBloqueo(m.id, estados).length > 0;

  let indicador: [string, string] | null = null;
  if (habilitadaParaCursar(m.id, estados)) indicador = ['Podés cursarla', 'text-cursando'];
  else if (habilitadaParaFinal(m.id, estados)) indicador = ['Podés rendir el final', 'text-cursada'];

  else if (enEspera(m.id, estados))
    indicador = [`Espera el final de ${finalesQueFaltan(m.id, estados).join(', ')}`, 'text-espera'];

  return (
    <article
      data-materia={m.id}
      onPointerEnter={(e) => e.pointerType === 'mouse' && alApuntar(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && alApuntar(false)}
      className={`relative flex min-h-36 flex-col overflow-hidden rounded-md border ${tarjeta} ${
        relacion ? MARCO[relacion] : ''
      }`}
    >
      <button
        type="button"
        aria-pressed={seleccionada}
        onClick={alSeleccionar}
        className="flex grow flex-col items-start px-2.5 pt-2 pb-1.5 text-left -outline-offset-2"
      >
        <span className="flex w-full flex-wrap items-center gap-x-2 text-[0.8125rem] text-suave">
          <span className="tabular-nums">{m.id}</span>
          <span>{m.cuatrimestre ? `${m.cuatrimestre}C` : '2C'}</span>
          {m.esAudes && <span className="ml-auto rounded-sm bg-texto/15 px-1.5 font-medium text-texto">AUDeS</span>}
        </span>
        <span className="mt-0.5 font-cond text-[1.0625rem] leading-[1.15] font-semibold text-balance">{m.nombre}</span>
        <span className="mt-1 text-[0.8125rem] text-suave">
          {m.horasSemanales ? `${m.horasSemanales} hs/sem, ${m.horasTotales} hs` : `${m.horasTotales} hs`}
        </span>
        {pps && (
          <span className="text-[0.8125rem] text-suave">
            Cursadas {Math.floor(pps.porcentajeCursadas)}% de 80%, finales {Math.floor(pps.porcentajeFinales)}% de 70%
          </span>
        )}
        <span className="mt-auto flex min-h-5 flex-wrap items-center gap-x-2 pt-1 text-[0.8125rem] font-semibold">
          {rotulo ? (
            <span className={`rounded-sm px-1.5 ${rotulo[1]}`}>{rotulo[0]}</span>
          ) : (
            indicador && <span className={indicador[1]}>{indicador[0]}</span>
          )}
          {incoherente && !rotulo && (
            <span className="flex items-center gap-1 text-error">
              <TriangleAlert size={13} aria-hidden /> Falta una correlativa
            </span>
          )}
        </span>
      </button>
      <button
        type="button"
        onClick={() => alCambiarEstado(siguiente)}
        title={`Pasar a ${proximo}`}
        aria-label={`${m.nombre}: ${nombre}. Pasar a ${proximo}`}
        className={`flex min-h-8 items-center gap-1.5 px-2.5 text-left font-cond text-[0.9375rem] font-semibold -outline-offset-2 hover:brightness-115 max-sm:min-h-11 ${solido}`}
      >
        <Icono size={15} aria-hidden /> {nombre}
      </button>
    </article>
  );
}
