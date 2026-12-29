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
      aria-describedby="dialogo-texto"
      className="flota m-auto w-[min(28rem,calc(100vw-2rem))] rounded-formulario border border-linea bg-placa p-6 text-papel"
    >
      <h2 id="dialogo-titulo" className="text-sub font-bold text-balance">
        {pregunta?.titulo}
      </h2>
      <p id="dialogo-texto" className="mt-2.5 text-papel">
        {pregunta?.texto}
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button type="button" className="boton" onClick={cerrar}>
          Cancelar
        </button>
        <button
          type="button"
          className="boton boton-peligro"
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
