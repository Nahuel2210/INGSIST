# INGSIST: especificación

Planificador personal de **cursadas y finales** de Ingeniería de Sistemas, Plan 2023 (RCA 382/22, rectificada por RCA 362/23), Facultad de Ciencias Exactas, UNICEN, Tandil.

## Producto

- Solo Plan 2023. Título intermedio: AUDeS. Título final: Ingeniero/a de Sistemas.
- Solo cursadas y finales. Sin vencimientos, asistencias, notas, promoción ni otras reglas administrativas.
- Guardado 100% local en `localStorage` (`ingsist:v1`), en cada cambio. Sin login, backend ni servicios externos.
- Respaldo: exportar JSON, importar JSON validado (con confirmación) y reiniciar (con confirmación).
- React, TypeScript estricto, Vite, Tailwind CSS, lucide-react y Vitest. Arrastre nativo de HTML5, siempre con selector como alternativa.
- `base: './'` y navegación por hash (`#mapa`, `#cursadas`, `#finales`): el mismo build sirve en Vercel y en GitHub Pages.

## Vistas

1. **Mapa y Mi Estado:** grilla por año y cuatrimestre. Cambio de estado en un clic. Al señalar o elegir una materia se resaltan requisitos (directos e indirectos) y materias que destraba, con conexiones en escritorio y detalle textual. Filtros: todas, habilitadas para cursar, habilitadas para final, finales pendientes, promoción en espera, solo AUDeS.
2. **Planificador de Cursadas:** línea de tiempo desde un inicio configurable (por defecto, 1° Cuat. 2027). Cada cuatrimestre suma horas semanales, ofrece solo materias que se dictan ahí y tienen requisitos cumplidos, marca en rojo lo que dejó de ser válido y lista lo que se habilita al terminar. Incluye sugerencia automática con máximo configurable (5) y **Resetear plan**, que vacía las cursadas planificadas sin tocar estados, cuatrimestres ni finales. “¿Cómo recomienda?” explica el criterio y sus límites, y el aviso de materias sin ubicar dice cuáles son y qué les falta.
3. **Planificador de Finales:** finales pendientes por impacto, turnos configurables con el cuatrimestre al que preceden, y simulación del requisito de PPS y PI.

El encabezado, siempre visible, muestra cursadas y finales sobre 38 (Ingeniería) y sobre 16 (AUDeS).

## Agregados de la versión 0.2

- **Bienvenida** en tres pasos, una sola vez y solo si no hay progreso. Se reabre desde "Cómo se usa", en el pie.
- **Marcar varias:** cambia el estado de un año o cuatrimestre completo. Con un filtro activo, solo afecta lo visible. Nunca baja un estado, salvo al elegir "volver a pendiente".
- **Pie** con aviso de que no es oficial, fuentes y versión.
- **Sugerir finales:** reparte por turno según impacto, con máximo configurable (3). Crea los turnos que falten y no toca lo asignado. **Resetear finales** vacía los turnos.
- **Finales futuros:** en los turnos, los finales de materias aún no cursadas llevan borde punteado y dicen cuándo se cursan.
- **PPS y PI:** cuando el plan cumple el requisito, se ofrece agregarla al primer cuatrimestre posible.
- **Cuándo terminás con este plan:** última cursada y último final, para Ingeniería y AUDeS. Si falta ubicar algo, muestra una fecha **estimada** y dice qué falta: completa el plan con los máximos elegidos, sin guardarlo. **Completar plan** aplica ese mismo resultado. No incluye horas electivas.

## Versión 0.3: Cumbre, con la estética de INNA

Nombre de la app: **Cumbre**. Fuente del estilo: carpeta `estilo/` del repo `estilo-inna`. Solo cambia la interfaz: reglas, datos guardados y formato de exportación siguen iguales.

- **Idea:** cámara térmica. Frío es reposo; el ámbar queda para lo que se puede hacer ahora, la selección y la acción principal de cada vista.
- **Tarjetas:** solo se encienden las que dicen "Podés cursarla" o "Podés rendir". Los estados se distinguen por ícono, texto y borde. Los aprobados quedan en crema.
- **Relaciones:** requisitos en lila, lo que destraba en ámbar. Directas con línea llena, indirectas con línea cortada.
- **Errores:** borde o ícono terracota y texto crema. Terracota, lila y violeta no se usan en textos.
- **Escala de calor:** las barras muestran más calor cuanto más avance. Los cuatrimestres y los turnos llevan una línea que va de violeta a ámbar.
- **Fondos:** corriente en Mapa, reflejo en Cursadas, picos en Finales, isotermas en la bienvenida y remolino en el pie.
- **Letra:** Space Grotesk, servida con la app.
- **Celular:** navegación abajo, botones de 44 px y filtros en una fila.
- **Mi progreso:** menú con exportar, importar y reiniciar.
- **Contraste:** mínimo 4,5 a 1 en textos, medido sobre capturas.

## Motor de reglas (`src/utils/correlativas.ts`)

Funciones puras. Régimen: RCA 392/22, rectificada por RCA 074/25 y RCA 318/25.

- **Cursar:** cursada aprobada de cada correlativa directa.
- **Rendir el final:** cursada aprobada de la propia materia y **final** de cada correlativa directa (regla confirmada por Nahuel el 28/12/2026; reemplaza la del pedido original, que pedía solo cursadas).
- **Promoción en espera:** un final marcado sin el final de alguna correlativa. Vale como cursada, no suma como final (tampoco para PPS y PI) y se acredita solo cuando están los finales anteriores. Se calcula: en los datos guardados sigue siendo `final_aprobado`.
- `final_aprobado` implica cursada aprobada. `cursando` y `pendiente` no satisfacen nada.
- **PPS y PI (6523, RCA 391/22):** 30 cursadas (80%) y 26 finales (70%) sobre las otras 37 unidades. Para su final alcanza su propia cursada.
- Las correlativas del dataset son directas. Las transitivas se calculan recorriendo el grafo.

### Supuestos de simulación

- Una cursada planificada queda como cursada aprobada al terminar su cuatrimestre.
- Un final asignado a un turno queda aprobado antes del cuatrimestre `antesDe`.
- Un turno tiene varias fechas: un final puede habilitar a otro del mismo turno.
- Dentro de un cuatrimestre, primero se rinden los turnos que lo preceden y después se cursa.
- Una cursada o un final inválido se informa y **no** se da por aprobado, así que también invalida lo que depende de él.
- Dos turnos que preceden al mismo cuatrimestre se rinden en el orden en que se crearon.

## Datos

- `src/data/plan2023.ts`: 38 unidades (37 asignaturas y PPS y PI), 16 AUDeS, 3360 hs curriculares. Ingeniería suma 180 hs electivas y 60 hs de libre elección; AUDeS, 60 hs electivas.
- Programación Web (6321): el plan interactivo web agrega 6213 como correlativa. Ninguna resolución la incluye, así que se sigue la RCA 318/25.
- Formato guardado y exportado: `DatosGuardados` en `src/types.ts`, `version: 1`.

## Criterios de aceptación

- Dataset y correlatividades iguales a la tabla vigente, verificados por tests.
- Las tres vistas, los filtros y la regla de PPS y PI funcionan como se describe arriba.
- Un JSON inválido o de otra versión no rompe la app ni cambia el progreso actual.
- Responsive, modo oscuro de alto contraste, estados distinguibles por ícono y texto.
- `npx tsc --noEmit`, `npm test` y `npm run build` pasan sin errores, sin `any`.
