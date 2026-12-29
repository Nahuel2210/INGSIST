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
import { Alerta } from './Piezas';

const AUDES = PLAN_2023.filter((m) => m.esAudes);
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

function Dato({ nombre, hito, estimado, unidad }: {
  nombre: string;
  hito: Hito;
  estimado: Hito;
  unidad: [string, string];
}) {
  const fecha = 'text-lg leading-tight font-bold md:text-[1.375rem] tracking-[-0.035em] text-balance text-crema 2xl:text-[1.625rem]';
  const rotulo = 'mb-1 text-rotulo text-ceniza';
  if (hito.tipo !== 'faltan')
    return (
      <div>
        <dt className={rotulo}>{nombre}</dt>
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
  if (estimado.tipo !== 'momento')
    return (
      <div>
        <dt className={rotulo}>{nombre}</dt>
        <dd>
          <Alerta className="text-chico">Sin fecha: falta resolver {falta}. Revisá lo que tiene este aviso.</Alerta>
        </dd>
      </div>
    );
  return (
    <div>
      <dt className={rotulo}>{nombre}, estimado</dt>
      <dd className={fecha}>{estimado.nombre}</dd>
      <dd className="mt-1 text-rotulo text-ceniza">
        {unidad[0] === 'final' && hito.ids.length === 1 ? 'Falta ubicar el final de ' : 'Falta ubicar '}
        {falta}
      </dd>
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
      className="placa grid gap-x-12 gap-y-6 p-5 md:p-7 lg:grid-cols-[0.78fr_1fr_1fr]"
    >
      <div>
        <h2 className="text-sub font-bold text-balance">Cuándo terminás con este plan</h2>
        <p className="mt-2 max-w-[48ch] text-chico text-papel">
          Si aprobás todo en fecha. No incluye electivas ni libre elección.
          {incompleto &&
            ` Lo estimado completa lo que falta con hasta ${plural(maximos.cursadas, 'materia', 'materias')} por cuatrimestre y ${plural(maximos.finales, 'final', 'finales')} por turno.`}
        </p>
        {incompleto && (
          <button
            type="button"
            className="boton boton-sol mt-4"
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
            <WandSparkles size={18} aria-hidden /> Completar plan
          </button>
        )}
      </div>
      {titulos.map((t) => (
        <div key={t.nombre}>
          <h3 className="border-t border-linea-suave pt-4 font-semibold lg:border-0 lg:pt-1">{t.nombre}</h3>
          <dl className="mt-3 grid grid-cols-[4fr_5fr] gap-x-5">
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
