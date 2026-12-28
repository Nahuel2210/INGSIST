import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { MATERIAS_POR_ID } from '../data/plan2023';
import { nombreMateria, type Invalida } from '../utils/correlativas';

function Panel({ titulo, cerrar, children }: { titulo: string; cerrar: () => void; children: ReactNode }) {
  return (
    <section aria-label={titulo} className="relative mt-4 rounded-lg border border-linea bg-panel p-4 text-[0.9375rem]">
      <h2 className="pr-10 font-cond text-xl font-semibold">{titulo}</h2>
      <button type="button" className="icono absolute top-2.5 right-2.5" aria-label="Cerrar" onClick={cerrar}>
        <X size={18} aria-hidden />
      </button>
      {children}
    </section>
  );
}

export function CriterioSugerencia({ cerrar }: { cerrar: () => void }) {
  return (
    <Panel titulo="Cómo se arma la sugerencia" cerrar={cerrar}>
      <div className="mt-2 grid gap-x-10 gap-y-4 lg:grid-cols-3">
        <div>
          <h3 className="font-semibold">Qué hace</h3>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-suave">
            <li>Recorre los cuatrimestres en orden y mira qué podrías cursar en cada uno: se dicta ahí y ya tenés sus correlativas.</li>
            <li>Elige primero las que más materias destraban, contando las directas y las indirectas. Si empatan, la que más destraba directamente.</li>
            <li>Completa hasta tu máximo por cuatrimestre, sin mover lo que ya ubicaste.</li>
          </ol>
        </div>
        <div>
          <h3 className="font-semibold">Por qué ese criterio</h3>
          <p className="mt-1 text-suave">
            En este plan cada materia figura en un solo cuatrimestre del año. Si postergás una que destraba muchas, todas
            las que dependen de ella pueden correrse un año. Las que no destraban nada, como Inglés, pueden esperar.
          </p>
        </div>
        <div>
          <h3 className="font-semibold">Qué no tiene en cuenta</h3>
          <p className="mt-1 text-suave">
            La dificultad, tus horarios, las horas por semana ni los finales que tengas que preparar. Es un buen punto de
            partida, pero no garantiza el plan más corto posible: ajustalo a tu situación. PPS y PI aparece recién cuando
            asignás los finales que pide.
          </p>
        </div>
      </div>
    </Panel>
  );
}

export function SinUbicar({ faltantes, cerrar }: { faltantes: Invalida[]; cerrar: () => void }) {
  return (
    <Panel titulo="Por qué quedan sin ubicar" cerrar={cerrar}>
      <p className="mt-1 text-suave">Con todo lo que hay en tu plan de cursadas y de finales:</p>
      <ul className="mt-2 space-y-2.5">
        {faltantes.map(({ id, motivos }) => {
          const materia = MATERIAS_POR_ID[id];
          return (
            <li key={id}>
              <span className="font-semibold">{nombreMateria(id)}</span>
              <span className="block text-suave">
                {motivos.length
                  ? `${motivos.join('. ')}.`
                  : `Ya cumple los requisitos. Ubicala en un ${
                      materia?.cuatrimestre ? `${materia.cuatrimestre}° cuatrimestre` : 'cuatrimestre'
                    } con lugar, o agregá uno más.`}
              </span>
              {materia?.tipo === 'pps_pi' && motivos.length > 0 && (
                <span className="block">
                  Agregar cuatrimestres no alcanza si faltan finales.{' '}
                  Andá al{' '}
                  <a href="#finales" className="font-medium underline underline-offset-3">
                    Planificador de Finales
                  </a>{' '}
                  y tocá “Sugerir finales”: ahí mismo vas a poder ubicarla.
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
