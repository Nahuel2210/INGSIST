import { Download, RotateCcw, Upload } from 'lucide-react';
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

export function BackupButtons({ datos, reemplazar, avisar, preguntar }: Props) {
  const archivo = useRef<HTMLInputElement>(null);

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
    <div className="flex gap-1.5">
      <button type="button" className="boton" title="Exportar JSON" onClick={() => descargarJson(datos)}>
        <Download size={16} aria-hidden /> <span className="max-md:sr-only">Exportar JSON</span>
      </button>
      <button type="button" className="boton" title="Importar JSON" onClick={() => archivo.current?.click()}>
        <Upload size={16} aria-hidden /> <span className="max-md:sr-only">Importar JSON</span>
      </button>
      <button
        type="button"
        className="boton"
        title="Reiniciar progreso"
        onClick={() =>
          preguntar({
            titulo: '¿Reiniciar todo el progreso?',
            texto: 'Se borran los estados de las materias, el plan de cursadas y el de finales. Si querés guardarlos, exportá el JSON antes.',
            accion: 'Reiniciar',
            alConfirmar: () => reemplazar(datosIniciales(), 'Progreso reiniciado.'),
          })
        }
      >
        <RotateCcw size={16} aria-hidden /> <span className="max-md:sr-only">Reiniciar</span>
      </button>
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
    </div>
  );
}
