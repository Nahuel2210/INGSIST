import { CalendarRange, GraduationCap, Map } from 'lucide-react';

export const VISTAS = [
  { id: 'mapa', nombre: 'Mapa', Icono: Map },
  { id: 'cursadas', nombre: 'Cursadas', Icono: CalendarRange },
  { id: 'finales', nombre: 'Finales', Icono: GraduationCap },
] as const;

export type Vista = (typeof VISTAS)[number]['id'];

/** En escritorio va en el encabezado. */
export function Tabs({ vista }: { vista: Vista }) {
  return (
    <nav aria-label="Vistas" className="flex self-stretch max-md:hidden">
      {VISTAS.map(({ id, nombre }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={vista === id ? 'page' : undefined}
          className={`flex items-center border-b-2 px-4 pt-0.5 font-medium transition-colors duration-200 ${
            vista === id ? 'border-ambar text-crema' : 'border-transparent text-ceniza hover:text-crema'
          }`}
        >
          {nombre}
        </a>
      ))}
    </nav>
  );
}

/** En el celular queda abajo, al alcance del pulgar. */
export function BarraInferior({ vista }: { vista: Vista }) {
  return (
    <nav
      aria-label="Vistas"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-linea-suave bg-noche pb-(--borde-seguro) md:hidden"
    >
      {VISTAS.map(({ id, nombre, Icono }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={vista === id ? 'page' : undefined}
          className={`relative flex h-(--barra) flex-col items-center justify-center gap-1 text-rotulo font-medium -outline-offset-4 ${
            vista === id ? 'text-ambar' : 'text-ceniza'
          }`}
        >
          {vista === id && <span aria-hidden className="absolute inset-x-8 -top-px h-0.5 rounded-full bg-ambar" />}
          <Icono size={20} strokeWidth={1.75} aria-hidden />
          {nombre}
        </a>
      ))}
    </nav>
  );
}
