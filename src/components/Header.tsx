import type { ReactNode } from 'react';
import { PLAN_2023 } from '../data/plan2023';
import type { DatosGuardados } from '../types';
import { contarAvance } from '../utils/correlativas';
import { Tabs, type Vista } from './Tabs';

const AUDES = PLAN_2023.filter((m) => m.esAudes);

function Barra({ nombre, valor, total, color, espera = 0 }: {
  nombre: string;
  valor: number;
  total: number;
  color: string;
  espera?: number;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-2 text-sm md:grid-cols-[4.2rem_1fr_3rem]">
      <span className="text-suave">{nombre}</span>
      <div
        role="progressbar"
        aria-label={`${nombre} aprobados`}
        aria-valuenow={valor}
        aria-valuemin={0}
        aria-valuemax={total}
        className="flex h-1 overflow-hidden rounded-full bg-alto max-md:order-last max-md:col-span-2 md:h-2"
      >
        <div className={`h-full ${color}`} style={{ width: `${(valor / total) * 100}%` }} />
        <div className="h-full bg-espera/70" style={{ width: `${(espera / total) * 100}%` }} />
      </div>
      <span className="text-right font-semibold tabular-nums">
        {valor}/{total}
      </span>
    </div>
  );
}

function Titulo({ nombre, corto, children, avance }: {
  nombre: string;
  corto: string;
  children?: ReactNode;
  avance: ReturnType<typeof contarAvance>;
}) {
  return (
    <section aria-label={`Progreso ${nombre}`} className="min-w-0">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <h2 className="font-cond font-semibold">
          <span className="md:hidden">{corto}</span>
          <span className="max-md:hidden">{nombre}</span>
        </h2>
        {children}
      </div>
      <Barra nombre="Cursadas" valor={avance.cursadas} total={avance.total} color="bg-cursada" />
      <Barra nombre="Finales" valor={avance.finales} total={avance.total} color="bg-final" espera={avance.enEspera} />
    </section>
  );
}

interface Props {
  datos: DatosGuardados;
  vista: Vista;
  botones: ReactNode;
  alCambiarElectivas: (ok: boolean) => void;
}

export function Header({ datos, vista, botones, alCambiarElectivas }: Props) {
  const avance = contarAvance(datos.estados);
  return (
    <header className="sticky top-0 z-30 border-b border-linea bg-fondo">
      <div className="mx-auto max-w-[100rem] px-3 pt-2.5 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-cond text-[0.9375rem] leading-tight font-semibold text-balance sm:text-xl">
            INGSIST, Planificador Ingeniería de Sistemas (Plan 2023)
          </h1>
          {botones}
        </div>
        <div className="mt-1.5 grid grid-cols-2 gap-x-5 md:gap-x-10">
          <Titulo nombre="Ingeniería de Sistemas" corto="Ingeniería" avance={avance}>
            {avance.enEspera > 0 && (
              <span className="text-sm whitespace-nowrap text-espera">
                {avance.enEspera} <span className="max-md:hidden">{avance.enEspera === 1 ? 'promoción' : 'promociones'} </span>
                en espera
              </span>
            )}
          </Titulo>
          <Titulo nombre="AUDeS (título intermedio)" corto="AUDeS" avance={contarAvance(datos.estados, AUDES)}>
            <label className="flex items-center gap-1.5 text-sm text-suave">
              <input
                type="checkbox"
                checked={datos.electivasAudesOk ?? false}
                onChange={(e) => alCambiarElectivas(e.target.checked)}
              />
              <span className="max-md:hidden">60 hs electivas</span>
              <span className="md:hidden">Electivas</span>
            </label>
          </Titulo>
        </div>
        <div className="mt-1.5">
          <Tabs vista={vista} />
        </div>
      </div>
    </header>
  );
}
