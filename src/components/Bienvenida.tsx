import { useEffect, useRef } from 'react';
import isotermas from '../assets/fondos/isotermas.webp';
import { NOMBRE } from '../marca';
import { vars } from './Piezas';

const PASOS = [
  ['Marcá tu avance', 'Tocá el estado de cada materia que aprobaste. Con “Marcar varias” cargás un año entero.'],
  ['Armá tus cursadas', 'Elegí cuántas materias querés por cuatrimestre y pedí una sugerencia. Después la ajustás.'],
  ['Repartí tus finales', 'Vas a ver cuándo terminarías y desde cuándo podés empezar PPS y PI.'],
] as const;

export function Bienvenida({ abierta, cerrar }: { abierta: boolean; cerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (abierta) ref.current?.showModal();
    else ref.current?.close();
  }, [abierta]);

  return (
    <dialog
      ref={ref}
      onClose={cerrar}
      aria-labelledby="bienvenida-titulo"
      className="flota m-auto w-[min(40rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)] flex-col overflow-hidden rounded-formulario border border-linea bg-placa text-papel open:flex"
    >
      <div className="overflow-y-auto overscroll-contain">
      <div
        className="relative bg-noche bg-cover px-5 pt-5 pb-4 sm:px-8 sm:pt-9 sm:pb-7"
        style={{
          backgroundImage: `linear-gradient(0deg, var(--color-placa), transparent 55%), linear-gradient(90deg, var(--color-placa), rgb(36 43 55 / .82) 46%, rgb(36 43 55 / .06)), url(${isotermas})`,
          backgroundPosition: '100% 42%',
        }}
      >
        <h2 id="bienvenida-titulo" className="text-[2.125rem] leading-[1.04] font-bold tracking-[-0.045em] sm:text-[2.75rem]">
          {NOMBRE}
          <span className="text-naranja">.</span>
        </h2>
        <p className="mt-2 max-w-[24ch] text-lg leading-snug text-papel sm:max-w-[30ch]">
          Tu plan de carrera de Ingeniería de Sistemas, en tres pasos.
        </p>
      </div>
      <div className="px-5 pb-4 sm:px-8 sm:pb-6">
        <ol className="grid gap-x-5 gap-y-3 sm:grid-cols-3">
          {PASOS.map(([titulo, texto], i) => (
            <li key={titulo}>
              <span aria-hidden className="tramo mb-2 block h-0.5 rounded-full" style={vars({ '--total': 3, '--lugar': i / 2 })} />
              <h3 className="font-semibold">{titulo}</h3>
              <p className="mt-0.5 text-chico text-papel">{texto}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-rotulo text-ceniza">
          No es un sitio oficial de la UNICEN: confirmá lo importante en Alumnos. Tu progreso queda solo en este navegador.
        </p>
      </div>
      </div>
      <div className="border-t border-linea-suave px-5 py-4 sm:px-8">
        <button type="button" autoFocus onClick={cerrar} className="boton boton-sol w-full sm:w-auto">
          Empezar
        </button>
      </div>
    </dialog>
  );
}
