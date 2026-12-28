import { BookOpen, Check, CheckCheck, Circle, Hourglass, type LucideIcon } from 'lucide-react';
import type { EstadoMateria, Estados } from '../types';
import { enEspera } from '../utils/correlativas';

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

export const ASPECTO_ESPERA: Aspecto = {
  nombre: 'Promoción en espera',
  Icono: Hourglass,
  solido: 'bg-espera text-fondo',
  tarjeta: 'border-espera/60 bg-[#2b3a2c]',
};

/** Aspecto real de una materia: un final sin los finales anteriores es una promoción en espera. */
export const aspectoDe = (id: string, estados: Estados): Aspecto =>
  enEspera(id, estados) ? ASPECTO_ESPERA : ASPECTO[estados[id] ?? 'pendiente'];

/** Cómo quedaría la materia al pasarla a ese estado. */
export const aspectoAlPasar = (id: string, estado: EstadoMateria, estados: Estados): Aspecto =>
  aspectoDe(id, { ...estados, [id]: estado });
