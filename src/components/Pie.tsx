import { version } from '../../package.json';

export function Pie({ abrirAyuda }: { abrirAyuda: () => void }) {
  return (
    <footer className="mt-8 border-t border-linea">
      <div className="mx-auto grid max-w-[100rem] gap-x-10 gap-y-4 px-3 py-6 text-sm text-suave sm:px-5 md:grid-cols-[1fr_1fr_auto]">
        <div>
          <h2 className="font-semibold text-texto">No es un sitio oficial</h2>
          <p className="mt-1 max-w-prose">
            Lo hizo un estudiante y no representa a la UNICEN. Antes de inscribirte o rendir, confirmá en Alumnos. Tu
            progreso se guarda solo en este navegador: nadie más lo ve, y se pierde si borrás los datos del sitio.
          </p>
        </div>
        <div>
          <h2 className="font-semibold text-texto">De dónde salen las reglas</h2>
          <p className="mt-1 max-w-prose">
            Plan: RCA 382/22 y 362/23. Correlativas: RCA 392/22, 074/25 y 318/25. PPS y PI: RCA 391/22. La exigencia de
            finales previos para rendir un final y la promoción en espera se basan en la experiencia de estudiantes, no
            en esas resoluciones.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2">
          <button type="button" className="boton" onClick={abrirAyuda}>
            Cómo se usa
          </button>
          <p>Versión {version.replace(/\.0$/, '')}</p>
        </div>
      </div>
    </footer>
  );
}
