# ⚡ DólarAhorro AR (`finanzas-ar-autopilot`)

Plataforma Micro-SaaS de calculadoras financieras con **Motor de SEO Programático** y **Robot Diario Desatendido** (`GitHub Actions`), diseñada para generar desde un **piso de 100,000 ARS/mes** hasta un escalado sin techo con **$0 de costo de infraestructura**.

---

## 🚀 Qué incluye este proyecto (Ya ejecutado y compilado)

- **`config/monetization.json`**: Archivo único donde configuras tus enlaces de referido (**Belo, Lemon, Takenos, Wallbit, Binance, Cafecito/Gumroad**).
- **`data/seo-database.json`**: Base de datos estructurada de calculadoras de servicios digitales en USD, plataformas de cobro freelance, montos exactos en dólares y tasas TNA de billeteras virtuales.
- **`scripts/build-seo.mjs`**: Motor generador estático que consulta `https://dolarapi.com/v1/dolares` en tiempo real y genera todas las calculadoras HTML, Schema.org FAQ, widget embebible y `sitemap.xml` en `/dist`.
- **`scripts/expand-keywords.mjs`**: Motor de **Escalado Sin Techo (Drip SEO)** que añade automáticamente nuevas calculadoras y combinaciones long-tail en cada corrida para que Google indexe páginas nuevas todas las semanas sin intervención humana.
- **`.github/workflows/autopilot.yml`**: Robot programado para ejecutarse todos los días a las **08:00 AM (Argentina)** en GitHub Actions, actualizando precios y desplegando gratis en GitHub Pages.

---

## 💼 Captación de clientes del estudio (leadGen)

El sitio funciona como imán de clientes para servicios contables:

- **`/servicios.html`**: servicios con precio "desde", cómo trabajamos, preguntas frecuentes y formulario que abre WhatsApp (o el mail) con el mensaje listo.
- **`/calculadora-monotributo-categorias.html`**: diagnóstico de categoría con la escala ARCA vigente (agosto 2026 a enero 2027), alertas de tope y exclusión, y botón para enviar el resultado al estudio.
- Bloque "Pedir presupuesto" en la portada, las calculadoras de freelancers y la de aguinaldo.

Para activarlo completá `leadGen` en `config/monetization.json`: `whatsapp` (solo números, con código de país, ej. `5491122334455`), `email`, `studioName`, `matricula` y los precios de `services`. La escala de monotributo está en `scripts/worker-leads.js` (`MONO_SCALE`) y hay que actualizarla cada febrero y agosto.

---

## 🛠️ Activación en 3 Pasos (Una sola vez, 10 minutos)

### Paso 1: Poné tus propios links de referido
Abrí `config/monetization.json` y reemplazá los textos `TU_CODIGO_BELO`, `TU_CODIGO_LEMON`, `TU_CODIGO_TAKENOS`, `TU_CODIGO_WALLBIT`, `TU_ID_BINANCE` y `tu_usuario_cafecito` por tus enlaces reales de invitación (los sacás directamente desde el botón *"Invitar amigos"* de cada app).

### Paso 2: Subilo gratis a GitHub y activá el Autopilot
Ejecutá estos comandos en la carpeta del proyecto para subirlo a un repositorio de tu cuenta de GitHub:
```bash
git init
git add .
git commit -m "feat: lanzamiento plataforma SEO programatico autopilot"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/dolarahorro-ar.git
git push -u origin main
```
Luego, en tu repositorio de GitHub:
1. Entrá a **Settings → Pages**.
2. En **Build and deployment (Source)** elegí **GitHub Actions**.
3. ¡Listo! El robot `.github/workflows/autopilot.yml` publicará tu web gratis y la actualizará todos los días a las 08:00 AM automáticamente.

### Paso 3: Indexación automática en Google
Entrá a [Google Search Console](https://search.google.com/search-console), agregá la URL de tu sitio y en la sección **Sitemaps** pegá `sitemap.xml`.
