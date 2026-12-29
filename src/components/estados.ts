import { BookOpen, Check, CheckCheck, Circle, Hourglass, type LucideIcon } from 'lucide-react';
import type { EstadoMateria, Estados } from '../types';
import { enEspera } from '../utils/correlativas';

interface Aspecto {
  nombre: string;
  /** Para tarjetas angostas. */
  corto: string;
  Icono: LucideIcon;
  /** Botón de estado. */
  estado: string;
  /** Borde y fondo de la tarjeta. Ninguno usa ámbar: ese calor es solo para lo que se puede hacer ahora. */
  tarjeta: string;
  /** Color del nombre de la materia. */
  titulo: string;
}

export const ASPECTO: Record<EstadoMateria, Aspecto> = {
  pendiente: {
    nombre: 'Pendiente',
    corto: 'Pendiente',
    Icono: Circle,
    estado: 'border-linea text-ceniza',
    tarjeta: 'border-linea-suave bg-placa',
    titulo: 'text-papel',
  },
  cursando: {
    nombre: 'Cursando',
    corto: 'Cursando',
    Icono: BookOpen,
    estado: 'border-lila bg-violeta/55 text-papel',
    tarjeta: 'border-lila bg-placa tibia',
    titulo: 'text-crema',
  },
  cursada_aprobada: {
    nombre: 'Cursada aprobada',
    corto: 'Cursada',
    Icono: Check,
    estado: 'border-linea-fuerte bg-campo text-crema',
    tarjeta: 'border-linea-fuerte bg-placa',
    titulo: 'text-crema',
  },
  final_aprobado: {
    nombre: 'Final aprobado',
    corto: 'Final',
    Icono: CheckCheck,
    estado: 'border-crema/80 bg-crema/14 text-crema',
    tarjeta: 'border-linea-suave bg-noche',
    titulo: 'text-crema',
  },
};

export const ASPECTO_ESPERA: Aspecto = {
  nombre: 'Promoción en espera',
  corto: 'En espera',
  Icono: Hourglass,
  estado: 'border-dashed border-linea-fuerte text-papel',
  tarjeta: 'border-dashed border-linea-fuerte bg-noche',
  titulo: 'text-papel',
};

/** Aspecto real de una materia: un final sin los finales anteriores es una promoción en espera. */
export const aspectoDe = (id: string, estados: Estados): Aspecto =>
  enEspera(id, estados) ? ASPECTO_ESPERA : ASPECTO[estados[id] ?? 'pendiente'];

/** Cómo quedaría la materia al pasarla a ese estado. */
export const aspectoAlPasar = (id: string, estado: EstadoMateria, estados: Estados): Aspecto =>
  aspectoDe(id, { ...estados, [id]: estado });
