import { useCallback, useEffect, useState } from 'react';
import type { DatosGuardados } from '../types';
import { datosIniciales, validarJson } from '../utils/backup';

const CLAVE = 'ingsist:v1';
const CLAVE_RESCATE = 'ingsist:v1:invalido';

function cargar(): { datos: DatosGuardados; aviso: string | null } {
  try {
    const texto = localStorage.getItem(CLAVE);
    if (texto === null) return { datos: datosIniciales(), aviso: null };
    const r = validarJson(texto);
    if (r.ok) return { datos: r.datos, aviso: null };
    // No se pisa lo que había: queda una copia por si se puede recuperar a mano.
    localStorage.setItem(CLAVE_RESCATE, texto);
    return {
      datos: datosIniciales(),
      aviso: `No se pudo leer el progreso guardado. ${r.error} Empezás de cero; quedó una copia en "${CLAVE_RESCATE}".`,
    };
  } catch {
    return { datos: datosIniciales(), aviso: 'El navegador bloquea el guardado local. Exportá el JSON antes de salir.' };
  }
}

const CLAVE_BIENVENIDA = 'ingsist:bienvenida';

/** La bienvenida se muestra una vez, y solo si todavía no hay progreso cargado. */
export function convieneBienvenida(datos: DatosGuardados): boolean {
  try {
    if (localStorage.getItem(CLAVE_BIENVENIDA) !== null) return false;
  } catch {
    // Sin localStorage no hay forma de recordarlo: se muestra.
  }
  return Object.values(datos.estados).every((e) => e === 'pendiente');
}

export function recordarBienvenida(): void {
  try {
    localStorage.setItem(CLAVE_BIENVENIDA, '1');
  } catch {
    // Se volverá a mostrar en la próxima visita.
  }
}

export type Cambiar = (cambio: (d: DatosGuardados) => DatosGuardados) => void;

/** Estado de la app, guardado en localStorage en cada cambio. */
export function useProgreso() {
  const [inicial] = useState(cargar);
  const [datos, setDatos] = useState(inicial.datos);
  const [falloGuardado, setFalloGuardado] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(datos));
      setFalloGuardado(false);
    } catch {
      setFalloGuardado(true);
    }
  }, [datos]);

  // Si la app está abierta en otra pestaña, toma sus cambios en vez de pisarlos.
  useEffect(() => {
    const alCambiar = (e: StorageEvent) => {
      if (e.key !== CLAVE || e.newValue === null) return;
      const r = validarJson(e.newValue);
      if (r.ok) setDatos(r.datos);
    };
    window.addEventListener('storage', alCambiar);
    return () => window.removeEventListener('storage', alCambiar);
  }, []);

  const cambiar: Cambiar = useCallback((cambio) => setDatos(cambio), []);
  return { datos, cambiar, avisoInicial: inicial.aviso, falloGuardado };
}
