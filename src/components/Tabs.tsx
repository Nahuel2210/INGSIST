import { CalendarRange, GraduationCap, Map } from 'lucide-react';

export const VISTAS = [
  { id: 'mapa', nombre: 'Mapa y Mi Estado', corto: 'Mapa', Icono: Map },
  { id: 'cursadas', nombre: 'Planificador de Cursadas', corto: 'Cursadas', Icono: CalendarRange },
  { id: 'finales', nombre: 'Planificador de Finales', corto: 'Finales', Icono: GraduationCap },
] as const;

export type Vista = (typeof VISTAS)[number]['id'];

export function Tabs({ vista }: { vista: Vista }) {
  return (
    <nav aria-label="Vistas" className="-mb-px flex gap-1">
      {VISTAS.map(({ id, nombre, corto, Icono }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={vista === id ? 'page' : undefined}
          aria-label={nombre}
          className={`flex min-h-10 flex-1 items-center justify-center gap-2 border-b-3 px-3 text-sm sm:flex-none ${
            vista === id
              ? 'border-texto font-semibold text-texto'
              : 'border-transparent font-medium text-suave hover:text-texto'
          }`}
        >
          <Icono size={16} aria-hidden />
          <span className="md:hidden">{corto}</span>
          <span className="max-md:hidden">{nombre}</span>
        </a>
      ))}
    </nav>
  );
}
