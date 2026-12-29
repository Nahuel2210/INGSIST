import { ArrowUpRight } from 'lucide-react';
import { version } from '../../package.json';
import logo from '../assets/logo.svg';
import { INNA, NOMBRE } from '../marca';

const ENLACES = [
  ['Página', 'inna.com.ar', INNA.web],
  ['Instagram', '@estudio.inna', INNA.instagram],
  ['Correo', INNA.correo, `mailto:${INNA.correo}`],
] as const;

export function Pie({ abrirAyuda }: { abrirAyuda: () => void }) {
  return (
    <footer className="relative overflow-hidden max-md:pb-[calc(var(--barra)+var(--borde-seguro))]">
      <div aria-hidden className="fondo fondo-pie" />
      <div className="contenedor pt-20 pb-12 md:pt-24 md:pb-14">
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
            <a href={INNA.web} target="_blank" rel="noopener" aria-label="INNA, abre en otra pestaña" className="inline-block rounded-campo">
              <img src={logo} alt="INNA" width={132} height={42} className="h-10 w-auto" />
            </a>
            <p className="mt-4 max-w-[22ch] text-[1.75rem] leading-[1.1] font-bold tracking-[-0.04em] text-crema md:text-[2.25rem]">
              Hecho por INNA, estudio digital de Tandil<span className="text-naranja">.</span>
            </p>
          </div>
          <dl className="grid gap-x-8 gap-y-1 sm:grid-cols-3 lg:justify-self-end">
            {ENLACES.map(([rotulo, texto, href]) => (
              <div key={rotulo} className="max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-4">
                <dt className="text-rotulo text-ceniza">{rotulo}</dt>
                <dd>
                  <a
                    href={href}
                    {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}
                    className="enlace inline-flex min-h-11 items-center gap-1"
                  >
                    {texto}
                    {href.startsWith('http') && <ArrowUpRight size={16} aria-label="(abre en otra pestaña)" />}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-10 grid gap-x-16 gap-y-6 border-t border-linea-suave pt-7 text-rotulo text-papel md:grid-cols-2">
          <div>
            <h2 className="font-semibold">No es un sitio oficial</h2>
            <p className="mt-1 max-w-[68ch]">
              {NOMBRE} no representa a la UNICEN. Antes de inscribirte o rendir, confirmá en Alumnos. Tu progreso se
              guarda solo en este navegador: nadie más lo ve, y se pierde si borrás los datos del sitio.
            </p>
          </div>
          <div>
            <h2 className="font-semibold">De dónde salen las reglas</h2>
            <p className="mt-1 max-w-[68ch]">
              Plan: RCA 382/22 y 362/23. Correlativas: RCA 392/22, 074/25 y 318/25. PPS y PI: RCA 391/22. La exigencia de
              finales previos para rendir un final y la promoción en espera se basan en la experiencia de estudiantes, no
              en esas resoluciones.
            </p>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-rotulo text-ceniza">
          <button type="button" className="boton" onClick={abrirAyuda}>
            Cómo se usa
          </button>
          <p>Versión {version.replace(/\.0$/, '')}</p>
        </div>
      </div>
    </footer>
  );
}
