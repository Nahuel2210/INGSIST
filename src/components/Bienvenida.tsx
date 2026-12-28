import { useEffect, useRef } from 'react';

const PASOS = [
  ['Marcá lo que ya aprobaste', 'Tocá la franja de abajo de cada materia, o usá “Marcar varias” para cargar un año entero.'],
  ['Armá tus cursadas', 'Elegí cuántas materias querés por cuatrimestre, tocá “Sugerir plan” y ajustalo a tu gusto.'],
  ['Repartí tus finales', 'Tocá “Sugerir finales” y vas a ver cuándo terminarías y cuándo podés empezar PPS y PI.'],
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
      className="m-auto w-[min(34rem,calc(100vw-1.5rem))] rounded-lg border border-linea bg-panel p-5 text-texto max-sm:p-4 sm:p-6"
    >
      <h2 id="bienvenida-titulo" className="font-cond text-2xl leading-tight font-semibold text-balance">
        Planificá tu carrera en tres pasos
      </h2>
      <p className="mt-1 text-suave">Ingeniería de Sistemas, Plan 2023, UNICEN.</p>
      <ol className="mt-3 space-y-2.5">
        {PASOS.map(([titulo, texto], i) => (
          <li key={titulo} className="grid grid-cols-[2rem_1fr] gap-x-3">
            <span aria-hidden className="flex size-8 items-center justify-center rounded-md bg-alto font-cond text-lg font-semibold">
              {i + 1}
            </span>
            <div>
              <h3 className="font-semibold">{titulo}</h3>
              <p className="text-[0.9375rem] text-suave">{texto}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-3 border-t border-linea pt-3 text-sm text-suave">
        No es oficial: confirmá lo importante en Alumnos. Tu progreso queda solo en este navegador; para tener una copia,
        exportá el JSON.
      </p>
      <button
        type="button"
        autoFocus
        onClick={cerrar}
        className="boton mt-4 w-full border-texto! bg-texto! font-semibold text-fondo hover:brightness-90"
      >
        Empezar
      </button>
    </dialog>
  );
}
