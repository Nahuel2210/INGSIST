import { X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { BackupButtons } from './components/BackupButtons';
import { Bienvenida } from './components/Bienvenida';
import { Dialogo, type Pregunta } from './components/Dialogo';
import { Header } from './components/Header';
import { MapaCorrelatividades } from './components/MapaCorrelatividades';
import { Pie } from './components/Pie';
import { PlanificadorCursadas } from './components/PlanificadorCursadas';
import { PlanificadorFinales } from './components/PlanificadorFinales';
import { VISTAS, type Vista } from './components/Tabs';
import { convieneBienvenida, recordarBienvenida, useProgreso } from './hooks/useProgreso';
import type { DatosGuardados } from './types';

const vistaDelHash = (): Vista => VISTAS.find((v) => `#${v.id}` === window.location.hash)?.id ?? 'mapa';

interface Aviso {
  texto: string;
  /** Datos previos, para poder deshacer. */
  previo?: DatosGuardados;
  /** Datos que dejó la acción: si después hubo otro cambio, ya no se ofrece deshacer. */
  nuevos?: DatosGuardados;
}

export default function App() {
  const { datos, cambiar, avisoInicial, falloGuardado } = useProgreso();
  const [vista, setVista] = useState<Vista>(vistaDelHash);
  const [aviso, setAviso] = useState<Aviso | null>(avisoInicial ? { texto: avisoInicial } : null);
  const [ayuda, setAyuda] = useState(() => convieneBienvenida(datos));
  const [pregunta, setPregunta] = useState<Pregunta | null>(null);

  useEffect(() => {
    const alNavegar = () => {
      setVista(vistaDelHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', alNavegar);
    return () => window.removeEventListener('hashchange', alNavegar);
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 9000);
    return () => clearTimeout(t);
  }, [aviso]);

  const avisar = useCallback((texto: string) => setAviso({ texto }), []);
  const cerrarAyuda = useCallback(() => {
    recordarBienvenida();
    setAyuda(false);
  }, []);
  const cerrarPregunta = useCallback(() => setPregunta(null), []);
  const reemplazar = (nuevos: DatosGuardados, texto: string) => {
    setAviso({ texto, previo: datos, nuevos });
    cambiar(() => nuevos);
  };

  return (
    <>
      <Header
        datos={datos}
        vista={vista}
        alCambiarElectivas={(ok) => cambiar((d) => ({ ...d, electivasAudesOk: ok }))}
        botones={
          <BackupButtons datos={datos} reemplazar={reemplazar} avisar={avisar} preguntar={setPregunta} />
        }
      />
      {falloGuardado && (
        <p role="alert" className="bg-error px-4 py-2 text-center font-medium text-fondo">
          El navegador no deja guardar los cambios. Exportá el JSON antes de cerrar esta página.
        </p>
      )}
      <main className="mx-auto max-w-[100rem] px-3 pt-4 sm:px-5">
        {vista === 'mapa' && <MapaCorrelatividades datos={datos} cambiar={cambiar} reemplazar={reemplazar} avisar={avisar} />}
        {vista === 'cursadas' && (
          <PlanificadorCursadas
            datos={datos}
            cambiar={cambiar}
            reemplazar={reemplazar}
            avisar={avisar}
            preguntar={setPregunta}
          />
        )}
        {vista === 'finales' && (
          <PlanificadorFinales
            datos={datos}
            cambiar={cambiar}
            reemplazar={reemplazar}
            avisar={avisar}
            preguntar={setPregunta}
          />
        )}
      </main>
      <Pie abrirAyuda={() => setAyuda(true)} />

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3">
        {aviso && (
          <div className="pointer-events-auto flex max-w-xl items-center gap-2 rounded-lg bg-texto py-1.5 pr-1.5 pl-4 text-[0.9375rem] font-medium text-fondo">
            <span>{aviso.texto}</span>
            {aviso.previo && aviso.nuevos === datos && (
              <button
                type="button"
                className="min-h-9 rounded-md px-3 font-semibold underline underline-offset-2"
                onClick={() => {
                  const { previo } = aviso;
                  if (previo) cambiar(() => previo);
                  setAviso(null);
                }}
              >
                Deshacer
              </button>
            )}
            <button
              type="button"
              aria-label="Cerrar aviso"
              className="flex size-9 shrink-0 items-center justify-center"
              onClick={() => setAviso(null)}
            >
              <X size={16} aria-hidden />
            </button>
          </div>
        )}
      </div>
      <Bienvenida abierta={ayuda} cerrar={cerrarAyuda} />
      <Dialogo pregunta={pregunta} cerrar={cerrarPregunta} />
    </>
  );
}
