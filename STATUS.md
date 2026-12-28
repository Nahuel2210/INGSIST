# Estado del proyecto

Última actualización: 28/12/2026

## Estado actual

App completa: las tres vistas, el motor de reglas y el respaldo funcionan.

## Tareas

- [x] `SPEC.md`, `STATUS.md` y `README.md`
- [x] Dataset oficial (38 unidades, 16 AUDeS, 3360 hs)
- [x] Motor de reglas y simulación, con tests
- [x] Mapa con estados, resaltado, conexiones y cinco filtros
- [x] Planificador de cursadas, con sugerencia automática
- [x] Planificador de finales, con turnos y simulación
- [x] Guardado local, exportar, importar y reiniciar
- [x] Escritorio y celular
- [x] Deploy en Vercel: https://ingsist.vercel.app (cada push a `main` publica)
- [ ] Activar GitHub Pages (Settings > Pages > Source: GitHub Actions)

## Decisiones

- **Un final no destraba cursadas ni otros finales**, salvo PPS y PI: el régimen solo exige cursadas aprobadas. Los dos números de impacto se muestran como pide la especificación, con una aclaración en pantalla. La lista mide cuántas materias dependen de cada una.
- **El mapa no bloquea cambios de estado.** Si marcás una cursada sin sus correlativas, avisa "Falta una correlativa".
- **"Cursando" no cuenta como requisito.** Para simular que la aprobás, agregala a un cuatrimestre del plan. La sugerencia automática no la incluye.
- **PPS y PI** se calcula sobre 37 materias, sin horas electivas: el reglamento no aclara si cuentan.
- **Cambiar el inicio** conserva el final de la línea de tiempo y pide confirmación si alguna cursada queda afuera.
- Un guardado ilegible no se pisa: queda una copia en `ingsist:v1:invalido`.
- El workflow de Pages se saltea mientras Pages no esté activado, para no fallar en cada push.

## Problemas conocidos

- El progreso no se sincroniza entre dispositivos: hay que exportar e importar.
- El arrastre es solo para mouse. En celular se usan los selectores.

## Próximos pasos

- Cargar el estado real de las materias.
