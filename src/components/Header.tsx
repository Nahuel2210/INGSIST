import type { ReactNode } from 'react';
import isotipo from '../assets/isotipo.svg';
import logo from '../assets/logo.svg';
import { PLAN_2023 } from '../data/plan2023';
import { NOMBRE } from '../marca';
import type { DatosGuardados } from '../types';
import { contarAvance } from '../utils/correlativas';
import { Numero, vars } from './Piezas';
import { Tabs, type Vista } from './Tabs';

const AUDES = PLAN_2023.filter((m) => m.esAudes);

function Barra({ nombre, titulo, valor, total, espera = 0 }: {
  nombre: string;
  titulo: string;
  valor: number;
  total: number;
  espera?: number;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 text-rotulo whitespace-nowrap">
      <span className="text-ceniza">{nombre}</span>
      <div
        role="progressbar"
        aria-label={`${nombre} de ${titulo} con aprobación`}
        aria-valuenow={valor}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuetext={`${valor} de ${total}${espera ? `, ${espera} en espera` : ''}`}
        className="relative h-1.5 min-w-6 flex-1 rounded-full bg-campo"
      >
        {espera > 0 && (
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-violeta"
            style={{ width: `${((valor + espera) / total) * 100}%` }}
          />
        )}
        <div className="calor absolute inset-0" style={vars({ '--valor': valor / total })} />
      </div>
      <span className="font-medium text-crema tabular-nums">
        <Numero valor={valor} />
        <span className="text-ceniza">/{total}</span>
      </span>
    </div>
  );
}

function Avance({ nombre, avance, className = '', children }: {
  nombre: string;
  avance: ReturnType<typeof contarAvance>;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section aria-label={`Progreso de ${nombre}`} className={`min-w-0 flex-1 items-center gap-x-4 ${className}`}>
      <h2 className="text-rotulo font-medium max-md:sr-only">{nombre}</h2>
      <Barra nombre="Cursadas" titulo={nombre} valor={avance.cursadas} total={avance.total} />
      <Barra nombre="Finales" titulo={nombre} valor={avance.finales} total={avance.total} espera={avance.enEspera} />
      {children}
    </section>
  );
}

interface Props {
  datos: DatosGuardados;
  vista: Vista;
  menu: ReactNode;
}

export function Header({ datos, vista, menu }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-linea-suave bg-noche">
      <div className="contenedor flex h-15 items-center justify-between gap-3 md:h-16 md:gap-5">
        <a href="#mapa" className="flex shrink-0 items-center gap-3.5 rounded-campo" aria-label={`${NOMBRE}, de INNA. Ir al mapa`}>
          <img src={isotipo} alt="" width={28} height={28} className="size-7 min-[24rem]:hidden" />
          <img src={logo} alt="" width={88} height={28} className="hidden h-7 w-auto min-[24rem]:block" />
          <span aria-hidden className="h-6 w-px bg-linea" />
          <span className="text-xl font-medium tracking-[-0.03em] text-crema">{NOMBRE}</span>
        </a>
        <Tabs vista={vista} />
        <div className="ml-auto">{menu}</div>
      </div>
      <div className="border-t border-linea-suave">
        <div className="contenedor flex h-10 items-center gap-x-10">
          <Avance nombre="Ingeniería" avance={contarAvance(datos.estados)} className="flex" />
          <Avance nombre="AUDeS" avance={contarAvance(datos.estados, AUDES)} className="hidden md:flex" />
        </div>
      </div>
    </header>
  );
}

/** En el celular el encabezado solo muestra Ingeniería: el título intermedio va en la portada del mapa. */
export function AvanceAudes({ datos }: { datos: DatosGuardados }) {
  return (
    <div className="md:hidden">
      <p className="mb-2 text-rotulo font-medium text-crema">Título intermedio (AUDeS)</p>
      <Avance nombre="AUDeS" avance={contarAvance(datos.estados, AUDES)} className="flex" />
    </div>
  );
}
