# INGSIST

Planificador personal de cursadas y finales de Ingeniería de Sistemas (Plan 2023, UNICEN). Todo se guarda en tu navegador.

App publicada: https://ingsist.vercel.app

## Uso

1. En **Mapa y Mi Estado**, tocá la franja inferior de cada materia para pasar de pendiente a cursando, cursada aprobada y final aprobado. Tocá la materia para ver qué pide y qué destraba.
2. En **Planificador de Cursadas**, repartí materias por cuatrimestre o usá **Sugerir plan automático**. Ahí ves cuándo terminarías.
3. En **Planificador de Finales**, asigná finales a turnos, o usá **Sugerir finales**, y mirá cuánto te falta para PPS y PI.

El progreso queda en el navegador donde lo cargaste. Para pasarlo a otro dispositivo, o guardar una copia, usá **Exportar JSON** e **Importar JSON**.

No es una herramienta oficial de la UNICEN.

## Versiones

- `main`: versión 0.2, la que está publicada.
- `v0.1`: primera versión.

## Desarrollo

Requiere Node 20.19 o superior.

```bash
npm install
npm run dev      # servidor local
npm test         # tests
npm run build    # tipos y build en dist/
npm run preview  # ver el build
```

La especificación está en [SPEC.md](SPEC.md) y el estado del proyecto en [STATUS.md](STATUS.md).

## Publicar

### Vercel

En [vercel.com/new](https://vercel.com/new), importá este repo y tocá **Deploy**. `vercel.json` ya tiene la configuración. Con el repo conectado, cada push a `main` publica una versión nueva.

### GitHub Pages

En el repo, entrá a **Settings > Pages** y elegí **GitHub Actions** en **Source**. Después, en **Actions**, ejecutá **Publicar en GitHub Pages** con **Run workflow**. Desde ahí se publica con cada push a `main`. Mientras Pages no esté activado, el workflow se saltea.
