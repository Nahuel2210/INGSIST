import { WandSparkles } from 'lucide-react';
import { useMemo } from 'react';
import { PLAN_2023 } from '../data/plan2023';
import type { DatosGuardados } from '../types';
import { maximosDe } from '../utils/backup';
import {
  completarPlan,
  estimarHitos,
  nombreMateria,
  simularPlan,
  type Hito,
  type Plan,
  type Simulacion,
} from '../utils/correlativas';

const AUDES = PLAN_2023.filter((m) => m.esAudes);
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

function Dato({ nombre, hito, estimado, unidad }: {
  nombre: string;
  hito: Hito;
  estimado: Hito;
  unidad: [string, string];
}) {
  const fecha = 'font-cond text-lg leading-snug font-semibold';
  if (hito.tipo !== 'faltan')
    return (
      <div>
        <dt className="text-sm text-suave">{nombre}</dt>
        <dd className={fecha}>{hito.tipo === 'listo' ? 'Ya completas' : hito.nombre}</dd>
      </div>
    );
  const [unica] = hito.ids;
  const falta =
    hito.ids.length === 1 && unica
      ? unica === '6523'
        ? 'PPS y PI'
        : nombreMateria(unica)
      : plural(hito.ids.length, ...unidad);
  return (
    <div>
      <dt className="text-sm text-suave">{nombre}</dt>
      {estimado.tipo === 'momento' ? (
        <>
          <dd className={fecha}>
            {estimado.nombre} <span className="font-sans text-sm font-medium text-cursada">estimado</span>
          </dd>
          <dd className="text-sm text-suave">
            {unidad[0] === 'final' && hito.ids.length === 1 ? 'Falta ubicar el final de ' : 'Falta ubicar '}
            {falta}
          </dd>
        </>
      ) : (
        <dd className="text-[0.9375rem]">Sin fecha: falta resolver {falta}. Revisá lo marcado en rojo.</dd>
      )}
    </div>
  );
}

const contar = (p: Plan) => ({
  cursadas: Object.values(p.planCursadas).flat().length,
  finales: p.turnosFinales.flatMap((t) => t.materias).length,
});

interface Props {
  datos: DatosGuardados;
  sim: Simulacion;
  reemplazar: (datos: DatosGuardados, mensaje: string) => void;
}

/** Cuándo terminaría cada título. Si al plan le falta algo, lo estima completándolo sin guardar los cambios. */
export function Estimacion({ datos, sim, reemplazar }: Props) {
  const { completo, simCompleta } = useMemo(() => {
    const plan = completarPlan(datos.estados, datos, maximosDe(datos));
    return {
      completo: plan,
      simCompleta: simularPlan(datos.estados, plan.planCursadas, plan.turnosFinales, plan.periodos),
    };
  }, [datos]);
  const titulos = [
    { nombre: 'Ingeniería de Sistemas', materias: PLAN_2023 },
    { nombre: 'AUDeS', materias: AUDES },
  ].map((t) => ({
    nombre: t.nombre,
    plan: estimarHitos(sim, datos.estados, t.materias),
    estimado: estimarHitos(simCompleta, datos.estados, t.materias),
  }));

  const antes = contar(datos);
  const despues = contar(completo);
  const cursadas = despues.cursadas - antes.cursadas;
  const finales = despues.finales - antes.finales;
  const incompleto = cursadas + finales > 0;
  const maximos = maximosDe(datos);

  return (
    <section
      aria-label="Cuándo terminás con este plan"
      className="grid gap-x-10 gap-y-3 rounded-lg border border-linea bg-panel px-4 py-3 lg:grid-cols-[19rem_1fr_1fr]"
    >
      <div>
        <h2 className="font-cond text-lg leading-tight font-semibold">Cuándo terminás con este plan</h2>
        <p className="mt-1 text-sm text-suave">
          Si aprobás todo en fecha. No incluye electivas ni libre elección.
          {incompleto &&
            ` Lo estimado completa lo que falta con hasta ${plural(maximos.cursadas, 'materia', 'materias')} por cuatrimestre y ${plural(maximos.finales, 'final', 'finales')} por turno.`}
        </p>
        {incompleto && (
          <button
            type="button"
            className="boton mt-2"
            onClick={() =>
              reemplazar(
                { ...datos, ...completo },
                `Plan completado: se agregaron ${[
                  cursadas > 0 && plural(cursadas, 'cursada', 'cursadas'),
                  finales > 0 && plural(finales, 'final', 'finales'),
                ]
                  .filter(Boolean)
                  .join(' y ')}.`,
              )
            }
          >
            <WandSparkles size={16} aria-hidden /> Completar plan
          </button>
        )}
      </div>
      {titulos.map((t) => (
        <div key={t.nombre}>
          <h3 className="font-medium">{t.nombre}</h3>
          <dl className="mt-0.5 grid grid-cols-2 gap-x-4">
            <Dato
              nombre="Última cursada"
              hito={t.plan.cursadas}
              estimado={t.estimado.cursadas}
              unidad={['materia', 'materias']}
            />
            <Dato
              nombre="Último final"
              hito={t.plan.finales}
              estimado={t.estimado.finales}
              unidad={['final', 'finales']}
            />
          </dl>
        </div>
      ))}
    </section>
  );
}
