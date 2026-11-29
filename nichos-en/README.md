# MeasureTwice: calculadoras de materiales en inglés

Sitio estático con 35 calculadoras (31 de materiales y 4 de deducciones fiscales 2025–2028) para proyectos de casa y hobbies, pensado para público de EE.UU. Ahí los anuncios pagan entre 10 y 20 veces más que en Argentina.

- `calculators.mjs`: cada calculadora con sus campos, la fórmula y el texto explicativo.
- `build.mjs`: genera `dist/` (páginas, sitemap, robots, ads.txt y páginas legales).
- `site.json`: nombre, URL, código de AdSense y email de contacto.

## Probar local

```bash
node build.mjs
python3 -m http.server 4400 -d dist
```

## Publicar en Cloudflare Pages (una sola vez)

1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → elegí este repositorio.
2. Configuración del build:
   - Production branch: `main`
   - Root directory: `nichos-en`
   - Build command: `node build.mjs`
   - Build output directory: `dist`
3. Nombre del proyecto: `measuretwice` (queda en `measuretwice.pages.dev`; si está tomado, usá otro y actualizá `url` en `site.json`).
4. Activá Web Analytics en el proyecto nuevo.
5. Cuando tengas dominio propio y AdSense: poné `url` y `adsenseClient` en `site.json` y hacé push.

## Agregar una calculadora

Sumá un objeto a `CALCS` en `calculators.mjs`: `slug`, `short`, `group`, `name`, `title`, `desc`, `inputs`, `compute`, `body` y `faqs`. El sitemap y la portada se actualizan solos. Conviene escribir un texto propio y útil para cada una, nunca páginas de plantilla.
