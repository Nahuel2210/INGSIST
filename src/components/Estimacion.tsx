import { PLAN_2023 } from '../data/plan2023';
import type { Estados } from '../types';
import { estimarHitos, type Hito, type Simulacion } from '../utils/correlativas';

const AUDES = PLAN_2023.filter((m) => m.esAudes);

function Dato({ nombre, hito, faltan }: { nombre: string; hito: Hito; faltan: [string, string] }) {
  return (
    <div>
      <dt className="text-sm text-suave">{nombre}</dt>
      <dd className={hito.tipo === 'faltan' ? 'text-[0.9375rem]' : 'font-cond text-lg leading-snug font-semibold'}>
        {hito.tipo === 'listo'
          ? 'Ya completas'
          : hito.tipo === 'momento'
            ? hito.nombre
            : hito.cantidad === 1
              ? `Falta planificar 1 ${faltan[0]}`
              : `Falta planificar ${hito.cantidad} ${faltan[1]}`}
      </dd>
    </div>
  );
}

/** Cuándo terminaría cada título si el plan se cumple tal cual. */
export function Estimacion({ sim, estados }: { sim: Simulacion; estados: Estados }) {
  const titulos = [
    { nombre: 'Ingeniería de Sistemas', ...estimarHitos(sim, estados, PLAN_2023) },
    { nombre: 'AUDeS', ...estimarHitos(sim, estados, AUDES) },
  ];
  return (
    <section
      aria-label="Cuándo terminás con este plan"
      className="grid gap-x-10 gap-y-3 rounded-lg border border-linea bg-panel px-4 py-3 lg:grid-cols-[17rem_1fr_1fr]"
    >
      <div>
        <h2 className="font-cond text-lg leading-tight font-semibold">Cuándo terminás con este plan</h2>
        <p className="mt-1 text-sm text-suave">Si aprobás todo en fecha. No incluye electivas ni libre elección.</p>
      </div>
      {titulos.map((t) => (
        <div key={t.nombre}>
          <h3 className="font-medium">{t.nombre}</h3>
          <dl className="mt-0.5 grid grid-cols-2 gap-x-4">
            <Dato nombre="Última cursada" hito={t.cursadas} faltan={['materia', 'materias']} />
            <Dato nombre="Último final" hito={t.finales} faltan={['final', 'finales']} />
          </dl>
        </div>
      ))}
    </section>
  );
}
