import { ChevronDown, Download, RotateCcw, Upload } from 'lucide-react';
import { useRef } from 'react';
import type { DatosGuardados } from '../types';
import { datosIniciales, descargarJson, validarJson } from '../utils/backup';
import { contarAvance } from '../utils/correlativas';
import type { Pregunta } from './Dialogo';

interface Props {
  datos: DatosGuardados;
  reemplazar: (datos: DatosGuardados, mensaje: string) => void;
  avisar: (mensaje: string) => void;
  preguntar: (p: Pregunta) => void;
}

const OPCION =
  'flex min-h-12 w-full items-center gap-3 rounded-interior px-3 text-left font-medium text-crema transition-colors duration-200 hover:bg-campo';

/** Menú "Mi progreso": exportar, importar y reiniciar. */
export function BackupButtons({ datos, reemplazar, avisar, preguntar }: Props) {
  const archivo = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const cerrar = () => menu.current?.hidePopover();

  const importar = async (file: File) => {
    let texto: string;
    try {
      texto = await file.text();
    } catch {
      avisar('No se pudo leer el archivo. Tu progreso no cambió.');
      return;
    }
    const r = validarJson(texto);
    if (!r.ok) {
      avisar(`No se importó. ${r.error} Tu progreso no cambió.`);
      return;
    }
    const a = contarAvance(r.datos.estados);
    preguntar({
      titulo: '¿Importar este progreso?',
      texto: `El archivo tiene ${a.cursadas} cursadas y ${a.finales} finales aprobados. Reemplaza tu progreso y tus planes actuales.`,
      accion: 'Importar',
      alConfirmar: () => reemplazar(r.datos, 'Progreso importado.'),
    });
  };

  return (
    <>
      <button type="button" className="boton whitespace-nowrap max-md:px-4" popoverTarget="menu-progreso">
        Mi progreso <ChevronDown size={16} aria-hidden />
      </button>
      <div
        ref={menu}
        id="menu-progreso"
        popover="auto"
        className="menu flota w-[min(21rem,calc(100vw-2rem))] rounded-formulario border border-linea bg-placa p-2.5 text-papel"
      >
        <p className="px-3 pt-1.5 pb-2.5 text-rotulo text-ceniza">
          Se guarda solo en este navegador. Exportalo para tener una copia o pasarlo a otro dispositivo.
        </p>
        <button
          type="button"
          className={OPCION}
          onClick={() => {
            descargarJson(datos);
            cerrar();
          }}
        >
          <Download size={18} className="text-ceniza" aria-hidden /> Exportar JSON
        </button>
        <button
          type="button"
          className={OPCION}
          onClick={() => {
            archivo.current?.click();
            cerrar();
          }}
        >
          <Upload size={18} className="text-ceniza" aria-hidden /> Importar JSON
        </button>
        <div className="mx-3 my-1.5 h-px bg-linea-suave" />
        <button
          type="button"
          className={OPCION}
          onClick={() => {
            cerrar();
            preguntar({
              titulo: '¿Reiniciar todo el progreso?',
              texto:
                'Se borran los estados de las materias, el plan de cursadas y el de finales. Si querés guardarlos, exportá el JSON antes.',
              accion: 'Reiniciar',
              alConfirmar: () => reemplazar(datosIniciales(), 'Progreso reiniciado.'),
            });
          }}
        >
          <RotateCcw size={18} className="text-terracota" aria-hidden /> Reiniciar
        </button>
      </div>
      <input
        ref={archivo}
        type="file"
        accept=".json,application/json"
        aria-label="Archivo JSON para importar"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void importar(file);
        }}
      />
    </>
  );
}
