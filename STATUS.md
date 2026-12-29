# Estado del proyecto

Última actualización: 29/12/2026

## Versiones

- **0.3** (rama `main`, publicada en Vercel): Cumbre, con la estética de INNA. Aprobada por Nahuel el 29/12/2026.
- **0.2** (rama `v0.2`): bienvenida, marcar varias, aviso de no oficial, sugerencia de finales y estimación de egreso.
- **0.1** (rama `v0.1`): primera versión completa, congelada.

## Estado actual

App completa y lista para compartir.

## Tareas

- [x] `SPEC.md`, `STATUS.md` y `README.md`
- [x] Dataset oficial (38 unidades, 16 AUDeS, 3360 hs)
- [x] Motor de reglas y simulación, con tests
- [x] Mapa con estados, resaltado, conexiones y filtros
- [x] Planificador de cursadas, con sugerencia automática
- [x] Planificador de finales, con turnos y simulación
- [x] Promoción en espera y correlatividad final con final
- [x] Botón Resetear plan
- [x] Explicación del criterio de sugerencia y de las materias sin ubicar
- [x] Guardado local, exportar, importar y reiniciar
- [x] Escritorio y celular
- [x] Deploy en Vercel: https://cumbre.inna.com.ar (cada push a `main` publica)
- [ ] Activar GitHub Pages (Settings > Pages > Source: GitHub Actions)

## Decisiones

- **29/12, estética:** se enciende solo lo que se puede hacer ahora (opción A). El nombre Cumbre lo eligió Claude por pedido de Nahuel.
- **29/12, firma:** "Hecho por INNA, estudio digital de Tandil", con enlaces a la página, Instagram y correo.
- **29/12, dominio:** cumbre.inna.com.ar. El DNS de inna.com.ar no se mudó: sigue en la misma cuenta de siempre. La dirección vieja (ingsist.vercel.app) sigue andando.

- **Finales con finales, cursadas con cursadas.** Un final marcado sin los finales anteriores queda como "Promoción en espera": vale como cursada y no suma como final hasta que se acredita.
- **Resetear plan** vacía solo el plan de cursadas y se puede deshacer.
- **Completar plan** (y la fecha estimada) incluye las materias en "Cursando" como cursadas a ubicar.
- Los máximos por cuatrimestre y por turno se guardan con el progreso.
- **Un turno admite finales encadenados**, porque suele tener varias fechas.
- **El mapa no bloquea cambios de estado.** Si marcás una cursada sin sus correlativas, avisa "Falta una correlativa".
- **"Cursando" no cuenta como requisito.** Para simular que la aprobás, agregala a un cuatrimestre del plan. La sugerencia automática no la incluye.
- **PPS y PI** se calcula sobre 37 materias, sin horas electivas: el reglamento no aclara si cuentan.
- **Cambiar el inicio** conserva el final de la línea de tiempo y pide confirmación si alguna cursada queda afuera.
- Un guardado ilegible no se pisa: queda una copia en `ingsist:v1:invalido`.
- El workflow de Pages se saltea mientras Pages no esté activado, para no fallar en cada push.

## Problemas conocidos

- El progreso no se sincroniza entre dispositivos: hay que exportar e importar.
- El progreso se guarda por dirección: el de ingsist.vercel.app no pasa solo a cumbre.inna.com.ar.
- El arrastre es solo para mouse. En celular se usan los selectores.

## Próximos pasos

- Confirmar en Alumnos la regla final con final y la promoción en espera.
- Ideas: compartir el plan con un link, vista previa en WhatsApp, instalable en el celular, botón para reportar errores.
