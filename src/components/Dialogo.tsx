import { useEffect, useRef } from 'react';

export interface Pregunta {
  titulo: string;
  texto: string;
  accion: string;
  alConfirmar: () => void;
}

export function Dialogo({ pregunta, cerrar }: { pregunta: Pregunta | null; cerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (pregunta) ref.current?.showModal();
    else ref.current?.close();
  }, [pregunta]);

  return (
    <dialog
      ref={ref}
      onClose={cerrar}
      aria-labelledby="dialogo-titulo"
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg border border-linea bg-panel p-5 text-texto"
    >
      <h2 id="dialogo-titulo" className="font-cond text-xl font-semibold">
        {pregunta?.titulo}
      </h2>
      <p className="mt-2 text-suave">{pregunta?.texto}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="boton" onClick={cerrar}>
          Cancelar
        </button>
        <button
          type="button"
          className="boton border-error! bg-error! font-semibold text-fondo hover:brightness-110"
          onClick={() => {
            pregunta?.alConfirmar();
            cerrar();
          }}
        >
          {pregunta?.accion}
        </button>
      </div>
    </dialog>
  );
}
