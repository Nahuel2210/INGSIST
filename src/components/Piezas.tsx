import { TriangleAlert } from 'lucide-react';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/** Variables de CSS en `style`, sin perder el tipado. */
export const vars = (v: Record<`--${string}`, string | number>): CSSProperties => v as CSSProperties;

/** Portada de cada vista. El rótulo y el punto naranja van una sola vez por página. */
export function Portada({ titulo, children, accion }: { titulo: string; children: ReactNode; accion?: ReactNode }) {
  return (
    <div className="contenedor pt-9 pb-7 md:pt-14 md:pb-10">
      <p className="flex items-center gap-2.5 text-rotulo font-medium text-papel">
        <span aria-hidden className="size-2 shrink-0 rounded-full bg-naranja shadow-[0_0_10px_2px_rgb(255_182_83/0.5)]" />
        Ingeniería de Sistemas, Plan 2023, UNICEN
      </p>
      <h1 className="mt-3 max-w-[14ch] text-titulo font-bold text-balance sm:max-w-none">
        {titulo}
        <span className="text-naranja">.</span>
      </h1>
      <div className="mt-4 flex flex-wrap items-center gap-x-12 gap-y-5">
        <p className="max-w-[46ch] text-lg leading-[1.4] text-pretty text-papel md:text-xl">{children}</p>
        {accion}
      </div>
    </div>
  );
}

/** Problema a resolver: el calor va en el ícono y el texto queda legible. */
export function Alerta({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`flex gap-2 font-medium text-crema ${className}`}>
      <TriangleAlert size={16} className="mt-[0.2em] shrink-0 text-terracota" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/** Marca de color para las relaciones: lila lo que pide, ámbar lo que destraba. */
export function Punto({ tipo }: { tipo: 'requisito' | 'destraba' }) {
  return (
    <span
      aria-hidden
      className={`mr-2 inline-block size-2.5 rounded-full align-baseline ${tipo === 'requisito' ? 'bg-lila' : 'bg-ambar'}`}
    />
  );
}

/** Número que se enciende al cambiar y se enfría solo. */
export function Numero({ valor }: { valor: number }) {
  const montado = useRef(false);
  useEffect(() => {
    montado.current = true;
  }, []);
  return (
    <span key={valor} className={montado.current ? 'animate-enfria' : ''}>
      {valor}
    </span>
  );
}
