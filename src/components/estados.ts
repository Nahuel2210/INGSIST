import { BookOpen, Check, CheckCheck, Circle, type LucideIcon } from 'lucide-react';
import type { EstadoMateria } from '../types';

interface Aspecto {
  nombre: string;
  Icono: LucideIcon;
  /** Relleno sólido, para el botón de estado. */
  solido: string;
  /** Borde y fondo de la tarjeta. */
  tarjeta: string;
}

export const ASPECTO: Record<EstadoMateria, Aspecto> = {
  pendiente: {
    nombre: 'Pendiente',
    Icono: Circle,
    solido: 'bg-alto text-texto',
    tarjeta: 'border-linea bg-panel',
  },
  cursando: {
    nombre: 'Cursando',
    Icono: BookOpen,
    solido: 'bg-cursando text-fondo',
    tarjeta: 'border-cursando/60 bg-[#17304f]',
  },
  cursada_aprobada: {
    nombre: 'Cursada aprobada',
    Icono: Check,
    solido: 'bg-cursada text-fondo',
    tarjeta: 'border-cursada/60 bg-[#35301f]',
  },
  final_aprobado: {
    nombre: 'Final aprobado',
    Icono: CheckCheck,
    solido: 'bg-final text-fondo',
    tarjeta: 'border-final/60 bg-[#173a3a]',
  },
};
