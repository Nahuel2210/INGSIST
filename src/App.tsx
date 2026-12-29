import { X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { BackupButtons } from './components/BackupButtons';
import { Bienvenida } from './components/Bienvenida';
import { Dialogo, type Pregunta } from './components/Dialogo';
import { Header } from './components/Header';
import { MapaCorrelatividades } from './components/MapaCorrelatividades';
import { Pie } from './components/Pie';
import { Alerta } from './components/Piezas';
import { PlanificadorCursadas } from './components/PlanificadorCursadas';
import { PlanificadorFinales } from './components/PlanificadorFinales';
import { BarraInferior, VISTAS, type Vista } from './components/Tabs';
import { convieneBienvenida, recordarBienvenida, useProgreso } from './hooks/useProgreso';
import { NOMBRE } from './marca';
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
    const nombre = VISTAS.find((v) => v.id === vista)?.nombre;
    document.title = vista === 'mapa' ? `${NOMBRE}: plan de carrera de Ingeniería de Sistemas` : `${nombre} | ${NOMBRE}`;
  }, [vista]);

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

  const comunes = { datos, cambiar, reemplazar, avisar, preguntar: setPregunta };

  return (
    <>
      <a
        href="#contenido"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('contenido')?.focus();
        }}
        className="boton boton-sol fixed top-2 left-4 z-50 not-focus:sr-only"
      >
        Saltar al contenido
      </a>
      <div key={`fondo-${vista}`} aria-hidden className={`fondo fondo-${vista} animate-entra`} />
      <Header
        datos={datos}
        vista={vista}
        menu={<BackupButtons datos={datos} reemplazar={reemplazar} avisar={avisar} preguntar={setPregunta} />}
      />
      {falloGuardado && (
        <div role="alert" className="border-b border-terracota bg-placa">
          <div className="contenedor py-3">
            <Alerta>El navegador no deja guardar los cambios. Exportá el JSON antes de cerrar esta página.</Alerta>
          </div>
        </div>
      )}
      <main id="contenido" tabIndex={-1} key={vista} className="animate-entra outline-none">
        {vista === 'mapa' && <MapaCorrelatividades {...comunes} />}
        {vista === 'cursadas' && <PlanificadorCursadas {...comunes} />}
        {vista === 'finales' && <PlanificadorFinales {...comunes} />}
      </main>
      <Pie abrirAyuda={() => setAyuda(true)} />
      <BarraInferior vista={vista} />

      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3 max-md:bottom-[calc(var(--barra)+var(--borde-seguro)+0.75rem)] md:bottom-6"
      >
        {aviso && (
          <div className="flota pointer-events-auto flex max-w-xl animate-entra items-center gap-1 rounded-tarjeta border border-linea bg-campo py-1.5 pr-1.5 pl-5 text-chico font-medium text-crema">
            <span className="py-1.5">{aviso.texto}</span>
            {aviso.previo && aviso.nuevos === datos && (
              <button
                type="button"
                className="min-h-11 rounded-full px-4 font-semibold text-ambar transition-colors duration-200 hover:text-naranja"
                onClick={() => {
                  const { previo } = aviso;
                  if (previo) cambiar(() => previo);
                  setAviso(null);
                }}
              >
                Deshacer
              </button>
            )}
            <button type="button" aria-label="Cerrar aviso" className="icono" onClick={() => setAviso(null)}>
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
