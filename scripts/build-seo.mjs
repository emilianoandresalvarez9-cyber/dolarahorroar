import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

async function fetchLiveDollarRates() {
  const fallbackRates = {
    oficial: { compra: 1050, venta: 1090 },
    blue: { compra: 1180, venta: 1200 },
    bolsa: { compra: 1155, venta: 1165 }, // MEP
    contadoconliqui: { compra: 1185, venta: 1195 }, // CCL
    cripto: { compra: 1190, venta: 1205 },
    tarjeta: { compra: 1744, venta: 1744 },
    updatedAt: new Date().toISOString()
  };

  try {
    const res = await fetch('https://dolarapi.com/v1/dolares', {
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(6000)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const map = { ...fallbackRates };
    for (const item of data) {
      if (item.casa && item.venta) {
        map[item.casa] = {
          compra: Number(item.compra || item.venta),
          venta: Number(item.venta)
        };
      }
    }
    map.updatedAt = new Date().toISOString();
    console.log('✅ Cotizaciones en vivo obtenidas desde DolarApi.com');
    return map;
  } catch (err) {
    console.log('⚠️ Usando cotizaciones base de respaldo (se actualizarán en vivo en el navegador):', err.message);
    return fallbackRates;
  }
}

function formatArs(num) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  }).format(num);
}

function formatUsd(num) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}

function getSharedStyles() {
  return `
    :root {
      --bg-light: #f8fafc;
      --bg-dark: #0b1120;
      --surface-light: #ffffff;
      --surface-dark: #151f32;
      --surface-alt-light: #f1f5f9;
      --surface-alt-dark: #1e293b;
      --text-light: #0f172a;
      --text-dark: #f8fafc;
      --muted-light: #475569;
      --muted-dark: #94a3b8;
      --border-light: #e2e8f0;
      --border-dark: #334155;
      --brand-light: #0284c7;
      --brand-dark: #38bdf8;
      --success-light: #059669;
      --success-dark: #34d399;
      --accent-cta-light: #047857;
      --accent-cta-dark: #10b981;

      --bg-canvas: var(--bg-light);
      --surface-card: var(--surface-light);
      --surface-alt: var(--surface-alt-light);
      --text-primary: var(--text-light);
      --text-muted: var(--muted-light);
      --border-color: var(--border-light);
      --brand-color: var(--brand-light);
      --success-color: var(--success-light);
      --cta-bg: var(--accent-cta-light);

      @media (prefers-color-scheme: dark) {
        --bg-canvas: var(--bg-dark);
        --surface-card: var(--surface-dark);
        --surface-alt: var(--surface-alt-dark);
        --text-primary: var(--text-dark);
        --text-muted: var(--muted-dark);
        --border-color: var(--border-dark);
        --brand-color: var(--brand-dark);
        --success-color: var(--success-dark);
        --cta-bg: var(--accent-cta-dark);
      }

      @supports (color: light-dark(white, black)) {
        --bg-canvas: light-dark(var(--bg-light), var(--bg-dark));
        --surface-card: light-dark(var(--surface-light), var(--surface-dark));
        --surface-alt: light-dark(var(--surface-alt-light), var(--surface-alt-dark));
        --text-primary: light-dark(var(--text-light), var(--text-dark));
        --text-muted: light-dark(var(--muted-light), var(--muted-dark));
        --border-color: light-dark(var(--border-light), var(--border-dark));
        --brand-color: light-dark(var(--brand-light), var(--brand-dark));
        --success-color: light-dark(var(--success-light), var(--success-dark));
        --cta-bg: light-dark(var(--accent-cta-light), var(--accent-cta-dark));
      }

      color-scheme: light dark;
      accent-color: var(--brand-color);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
      background-color: var(--bg-canvas);
      color: var(--text-primary);
      line-height: 1.6;
      accent-color: var(--brand-color);
      padding-block-end: 4rem;
    }

    a {
      color: var(--brand-color);
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }

    .container {
      max-inline-size: 1120px;
      margin-inline: auto;
      padding-inline: 1.25rem;
    }

    /* Top Header & Ticker */
    .site-header {
      background: var(--surface-card);
      border-block-end: 1px solid var(--border-color);
      position: sticky;
      inset-block-start: 0;
      z-index: 20;
    }

    .header-inner {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      padding-block: 0.85rem;
      gap: 1rem;
    }

    .brand-logo {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--text-primary);
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .brand-badge {
      font-size: 0.75rem;
      padding: 0.15rem 0.55rem;
      border-radius: 999px;
      background: var(--surface-alt);
      color: var(--success-color);
      font-weight: 700;
      border: 1px solid var(--border-color);
    }

    .nav-links {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      font-size: 0.92rem;
      font-weight: 600;
    }

    .ticker-bar {
      background: var(--surface-alt);
      border-block-end: 1px solid var(--border-color);
      padding-block: 0.55rem;
      font-size: 0.85rem;
    }

    .ticker-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      justify-content: space-between;
      align-items: center;
    }

    .ticker-item {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }

    .ticker-value {
      font-weight: 800;
      color: var(--success-color);
    }

    /* Hero & Cards */
    .hero {
      padding-block: 2.25rem 1.5rem;
    }

    .hero h1 {
      font-size: clamp(1.75rem, 3.5vw, 2.5rem);
      line-height: 1.2;
      margin-block-end: 0.75rem;
      letter-spacing: -0.02em;
    }

    .hero p {
      font-size: 1.08rem;
      color: var(--text-muted);
      max-inline-size: 760px;
    }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
      gap: 1.5rem;
      margin-block: 1.5rem;
    }

    .grid-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: 1rem;
      margin-block: 1.25rem;
    }

    .card {
      background: var(--surface-card);
      border: 1px solid var(--border-color);
      border-radius: 14px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    }

    .card-highlight {
      border: 2px solid var(--success-color);
      position: relative;
    }

    .card h2, .card h3 {
      margin-block-end: 0.65rem;
      line-height: 1.3;
    }

    /* Forms & Calculator Controls */
    .calc-group {
      margin-block-end: 1.25rem;
    }

    .calc-label {
      display: block;
      font-weight: 700;
      margin-block-end: 0.45rem;
      font-size: 0.95rem;
    }

    .calc-input {
      inline-size: 100%;
      padding: 0.8rem 1rem;
      font-size: 1.2rem;
      font-weight: 700;
      border-radius: 10px;
      border: 1px solid var(--border-color);
      background: var(--surface-alt);
      color: var(--text-primary);
    }

    .range-slider {
      inline-size: 100%;
      margin-block-start: 0.6rem;
      cursor: pointer;
    }

    .preset-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-block-start: 0.75rem;
    }

    .pill-btn {
      padding: 0.4rem 0.75rem;
      border-radius: 8px;
      border: 1px solid var(--border-color);
      background: var(--surface-alt);
      color: var(--text-primary);
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
    }

    .pill-btn:hover {
      border-color: var(--brand-color);
    }

    /* Fallback for older browsers without accent-color */
    @supports not (accent-color: var(--brand-color)) {
      form input[type="checkbox"].visually-hidden {
        position: absolute !important;
        clip-path: inset(50%) !important;
        overflow: hidden !important;
        width: 1px !important;
        height: 1px !important;
        margin: -1px !important;
        padding: 0 !important;
        border: 0 !important;
        white-space: nowrap !important;
      }

      input[type="range"] {
        -webkit-appearance: none;
        appearance: none;
        background: transparent;
      }

      input[type="range"]::-webkit-slider-runnable-track {
        width: 100%;
        height: 8px;
        background: linear-gradient(to right, var(--brand-color) var(--progress, 50%), #ccc var(--progress, 50%));
        border-radius: 4px;
      }

      input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        height: 16px;
        width: 16px;
        border-radius: 50%;
        background: var(--brand-color);
        cursor: pointer;
        margin-top: -4px;
      }
    }

    /* Result Box & Affiliate CTA */
    .result-banner {
      background: var(--surface-alt);
      border-radius: 12px;
      padding: 1.25rem;
      margin-block: 1rem;
      border-inline-start: 4px solid var(--success-color);
    }

    .result-big {
      font-size: clamp(1.6rem, 3vw, 2.2rem);
      font-weight: 800;
      color: var(--success-color);
    }

    .savings-pill {
      display: inline-block;
      margin-block-start: 0.4rem;
      padding: 0.25rem 0.65rem;
      border-radius: 6px;
      background: rgba(16, 185, 129, 0.15);
      color: var(--success-color);
      font-weight: 700;
      font-size: 0.9rem;
    }

    .cta-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 100%;
      padding: 0.95rem 1.25rem;
      border-radius: 10px;
      background: var(--cta-bg);
      color: #ffffff;
      font-weight: 800;
      font-size: 1rem;
      text-align: center;
      border: none;
      cursor: pointer;
      margin-block-start: 0.85rem;
      transition: transform 0.15s ease, opacity 0.15s ease;
    }

    .cta-button:hover {
      opacity: 0.94;
      text-decoration: none;
      transform: translateY(-1px);
    }

    .cta-secondary {
      background: var(--brand-color);
      color: #ffffff;
    }

    /* Modern Responsive Table (following modern-web-guidance responsive-table) */
    .table-wrapper {
      overflow: auto;
      max-inline-size: 100%;
      max-block-size: min(520px, 80vh);
      container-type: inline-size;
      border: 1px solid var(--border-color);
      border-radius: 12px;
      margin-block: 1.25rem;
    }

    table {
      inline-size: 100%;
      border-collapse: separate;
      border-spacing: 0;
      background: var(--surface-card);
    }

    caption {
      text-align: start;
      padding: 0.85rem 1rem;
      font-weight: 700;
      background: var(--surface-alt);
      border-block-end: 1px solid var(--border-color);
    }

    thead {
      position: sticky;
      inset-block-start: 0;
      z-index: 1;
      background: var(--surface-alt);
    }

    th, td {
      padding: 0.85rem 1rem;
      text-align: start;
      border-block-end: 1px solid var(--border-color);
    }

    tbody th {
      position: sticky;
      inset-inline-start: 0;
      background: var(--surface-card);
      font-weight: 700;
    }

    @container (width < 600px) {
      table, thead, tbody, tr, th, td {
        display: block;
      }

      thead {
        /* MANDATORY: Hide column header from layout and screen readers. */
        display: none;
      }

      tr {
        margin-block-end: 1rem;
        border: 1px solid var(--border-color);
        border-radius: 8px;
      }

      tbody th {
        position: sticky;
        inset-block-start: 0;
        z-index: 2;
        background: var(--surface-alt);
      }

      table {
        --label-2: "Cotización";
        --label-3: "Total a Pagar";
        --label-4: "Diferencia / Acción";
      }

      td:nth-child(2)::before {
        content: var(--label-2) ": ";
        font-weight: 700;
      }

      td:nth-child(3)::before {
        content: var(--label-3) ": ";
        font-weight: 700;
      }

      td:nth-child(4)::before {
        content: var(--label-4) ": ";
        font-weight: 700;
      }
    }

    .link-chip-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      margin-block: 1rem;
    }

    .link-chip {
      padding: 0.5rem 0.9rem;
      background: var(--surface-card);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 600;
    }

    .faq-item {
      padding-block: 1rem;
      border-block-end: 1px solid var(--border-color);
    }

    .faq-item h3 {
      font-size: 1.05rem;
      margin-block-end: 0.35rem;
    }

    .ad-slot {
      background: var(--surface-alt);
      border: 1px dashed var(--border-color);
      border-radius: 10px;
      padding: 0.9rem 1.2rem;
      margin-block: 1.5rem;
      font-size: 0.92rem;
    }

    .site-footer {
      margin-block-start: 3rem;
      padding-block-start: 2rem;
      border-block-start: 1px solid var(--border-color);
      font-size: 0.88rem;
      color: var(--text-muted);
    }
  `;
}

function renderLayout({ title, description, canonicalPath, rates, monetization, bodyHtml, schemaJson }) {
  const dateStr = new Date().toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${monetization.siteUrl}${canonicalPath}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${monetization.siteUrl}${canonicalPath}">
  <style>${getSharedStyles()}</style>
  ${schemaJson ? `<script type="application/ld+json">${JSON.stringify(schemaJson)}</script>` : ''}
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a href="/index.html" class="brand-logo">
        <span>⚡ ${monetization.siteName}</span>
        <span class="brand-badge">Actualizado: ${dateStr}</span>
      </a>
      <nav class="nav-links" aria-label="Navegación principal">
        <a href="/index.html">Inicio</a>
        <a href="/calculadora/dolar-steam.html">Dólar Steam</a>
        <a href="/freelance/cobrar-payoneer-argentina.html">Freelancers</a>
        <a href="/calculadora-aguinaldo-sac.html">Aguinaldo</a>
        <a href="/calculadora-monotributo-categorias.html">Monotributo</a>
        <a href="/kit-financiero-pro.html">Kit Pro</a>
        <a href="/latam/index.html">🌎 LATAM</a>
        <a href="/panel-ingresos.html">📊 Panel $100k-$5M</a>
      </nav>
    </div>
    <div class="ticker-bar">
      <div class="container ticker-grid" id="live-ticker">
        <span class="ticker-item">🟢 <strong>Dólar Cripto (USDT):</strong> <span class="ticker-value" data-rate="cripto">${formatArs(rates.cripto.venta)}</span></span>
        <span class="ticker-item">📈 <strong>Dólar MEP:</strong> <span class="ticker-value" data-rate="bolsa">${formatArs(rates.bolsa.venta)}</span></span>
        <span class="ticker-item">💵 <strong>Dólar Blue:</strong> <span class="ticker-value" data-rate="blue">${formatArs(rates.blue.venta)}</span></span>
        <span class="ticker-item">💳 <strong>Dólar Tarjeta (+60%):</strong> <span class="ticker-value" data-rate="tarjeta">${formatArs(rates.tarjeta.venta)}</span></span>
      </div>
    </div>
  </header>

  <main class="container">
    <div class="ad-slot" role="complementary" aria-label="Consejo de ahorro financiero">
      ${monetization.adNetwork.sponsorBannerHtml}
    </div>
    ${bodyHtml}
  </main>

  <footer class="container site-footer">
    <p><strong>${monetization.siteName}</strong> — ${monetization.brandTagline}. Cotizaciones actualizadas automáticamente vía API pública y cálculo impositivo vigente en Argentina.</p>
    <p style="margin-top:0.5rem;">
      <a href="/index.html">Todas las Calculadoras</a> · 
      <a href="/billeteras-virtuales-hoy.html">Ranking Billeteras</a> · 
      <a href="/calculadora-aguinaldo-sac.html">Aguinaldo SAC</a> · 
      <a href="/calculadora-alquiler-icl-ipc.html">Alquileres ICL/IPC</a> · 
      <a href="/calculadora-monotributo-categorias.html">Monotributo</a> · 
      <a href="/calculadora-plazo-fijo-vs-dolar.html">Plazo Fijo vs Dólar</a> · 
      <a href="/kit-financiero-pro.html">Kit Financiero Pro</a> · 
      <a href="/marketing/centro-distribucion.html">Centro Viral & RSS</a> · 
      <a href="/latam/index.html">Expansión LATAM</a> · 
      <a href="/panel-ingresos.html">Panel de Ingresos</a> · 
      <a href="/widget.html">Widget Gratis</a> · 
      <a href="/feed.xml">RSS Feed</a> · 
      <a href="/api/cotizaciones.json">API JSON</a> · 
      <a href="/sitemap.xml">Sitemap SEO</a>
    </p>
  </footer>

  <script>
    window.__RATES__ = ${JSON.stringify(rates)};
    async function refreshLiveRates() {
      try {
        const res = await fetch('https://dolarapi.com/v1/dolares');
        if (!res.ok) return;
        const list = await res.json();
        for (const item of list) {
          if (item.casa && item.venta) {
            window.__RATES__[item.casa] = { compra: Number(item.compra || item.venta), venta: Number(item.venta) };
            const el = document.querySelector('[data-rate="' + item.casa + '"]');
            if (el) {
              el.textContent = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(item.venta);
            }
          }
        }
        if (typeof window.recalculateCurrentPage === 'function') {
          window.recalculateCurrentPage();
        }
      } catch (e) {}
    }
    refreshLiveRates();
    if (!CSS.supports('accent-color', '#000')) {
      document.querySelectorAll('input[type="range"]').forEach((slider) => {
        const updateProgress = () => {
          const min = Number(slider.min || 0);
          const max = Number(slider.max || 100);
          const val = Number(slider.value || 0);
          const pct = Math.round(((val - min) / (max - min)) * 100);
          slider.style.setProperty('--progress', pct + '%');
        };
        slider.addEventListener('input', updateProgress);
        updateProgress();
      });
    }
  </script>
</body>
</html>`;
}

function buildServicePage(service, rates, monetization, allServices) {
  const usd = service.defaultUsd;
  const costTarjeta = Math.round(usd * rates.tarjeta.venta);
  const costMep = Math.round(usd * rates.bolsa.venta * 1.21); // con IVA digital si aplica
  const costCripto = Math.round(usd * rates.cripto.venta);
  const savings = Math.max(0, costTarjeta - costCripto);
  const affPrimary = monetization.affiliates.cryptoCardPrimary;
  const affSecondary = monetization.affiliates.cryptoCardSecondary;

  const plansButtons = service.plans
    .map(
      (p) =>
        `<button type="button" class="pill-btn" onclick="setUsdAmount(${p.usd})">${p.name} ($${p.usd} USD)</button>`
    )
    .join('');

  const relatedLinks = allServices
    .filter((s) => s.slug !== service.slug)
    .slice(0, 8)
    .map((s) => `<a class="link-chip" href="/calculadora/${s.slug}.html">Calculadora ${s.name}</a>`)
    .join('');

  const schemaJson = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `¿Cuánto sale ${service.name} en pesos argentinos hoy con impuestos?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Hoy un consumo de $${usd} USD en ${service.name} cuesta ${formatArs(costTarjeta)} pagando con Dólar Tarjeta bancario, o ${formatArs(costCripto)} pagando con Dólar Cripto (ahorrando ${formatArs(savings)}).`
        }
      },
      {
        '@type': 'Question',
        name: `¿Cómo pagar ${service.name} más barato sin impuestos en Argentina?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: service.tip
        }
      }
    ]
  };

  const bodyHtml = `
    <section class="hero">
      <span class="brand-badge">Categoría: ${service.category} · Cotización en Vivo</span>
      <h1>Calculadora Dólar ${service.name} en Argentina Hoy (Con Impuestos vs. Cripto)</h1>
      <p>Calculá al instante cuánto cuesta pagar <strong>${service.name}</strong> en pesos argentinos hoy y descubrí cómo ahorrar hasta un 25% evitando recargos del Dólar Tarjeta.</p>
    </section>

    <div class="grid-2">
      <div class="card">
        <h2>Simulador de Precio de ${service.name}</h2>
        <div class="calc-group">
          <label class="calc-label" for="usd-input">Monto en Dólares (USD) a pagar en ${service.name}:</label>
          <input type="number" id="usd-input" class="calc-input" value="${usd}" min="0.5" max="5000" step="0.01" oninput="recalculateCurrentPage()">
          <input type="range" id="usd-slider" class="range-slider" value="${usd}" min="1" max="200" step="1" aria-label="Deslizador de monto en dólares" oninput="document.getElementById('usd-input').value = this.value; recalculateCurrentPage()">
          <div class="preset-pills" aria-label="Planes populares de ${service.name}">
            ${plansButtons}
          </div>
        </div>

        <div class="result-banner">
          <div>Precio pagando con <strong>Dólar Cripto (Recomendado)</strong>:</div>
          <div class="result-big" id="res-cripto">${formatArs(costCripto)}</div>
          <div class="savings-pill" id="res-ahorro">🔥 Ahorrás ${formatArs(savings)} frente a Dólar Tarjeta (${formatArs(costTarjeta)})</div>
        </div>

        <p style="font-size:0.92rem; color:var(--text-muted); margin-block: 0.75rem;">
          💡 <strong>Cómo aplicar este ahorro hoy:</strong> ${service.tip}
        </p>

        <a class="cta-button" href="${affPrimary.url}" target="_blank" rel="noopener sponsored">
          🚀 ${affPrimary.ctaText}
        </a>
        <a class="cta-button cta-secondary" href="${affSecondary.url}" target="_blank" rel="noopener sponsored">
          ⚡ ${affSecondary.ctaText}
        </a>
      </div>

      <div class="card card-highlight">
        <h2>Comparativa de Métodos de Pago para ${service.name}</h2>
        <p style="font-size:0.92rem; color:var(--text-muted);">Tabla actualizada automáticamente con las cotizaciones del día:</p>

        <div tabindex="0" role="region" aria-labelledby="caption-${service.slug}" class="table-wrapper">
          <table>
            <caption id="caption-${service.slug}">Costo final de ${service.name} según medio de pago</caption>
            <thead>
              <tr>
                <th>Método de Pago</th>
                <th>Cotización Aplicada</th>
                <th>Total en Pesos</th>
                <th>Ahorro / Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>🟢 Tarjeta Cripto / Gift Card (${affPrimary.slug.toUpperCase()})</th>
                <td id="tbl-rate-cripto">${formatArs(rates.cripto.venta)} / USD</td>
                <td><strong id="tbl-total-cripto" style="color:var(--success-color);">${formatArs(costCripto)}</strong></td>
                <td><a href="${affPrimary.url}" target="_blank" rel="noopener sponsored"><strong>Mejor Precio (Ir a App →)</strong></a></td>
              </tr>
              <tr>
                <th>📈 Débito en USD con Dólar MEP</th>
                <td id="tbl-rate-mep">${formatArs(rates.bolsa.venta)} / USD</td>
                <td id="tbl-total-mep">${formatArs(Math.round(usd * rates.bolsa.venta))}</td>
                <td>Requiere Stop Debit bancario</td>
              </tr>
              <tr>
                <th>💳 Tarjeta de Crédito / Débito en Pesos (Dólar Tarjeta)</th>
                <td id="tbl-rate-tarjeta">${formatArs(rates.tarjeta.venta)} / USD</td>
                <td id="tbl-total-tarjeta" style="text-decoration:line-through; color:var(--text-muted);">${formatArs(costTarjeta)}</td>
                <td>Pagás +60% de recargo impositivo</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="card" style="background:var(--surface-alt); padding:1rem; margin-top:1rem;">
          <h3>📊 ${monetization.digitalProduct.title}</h3>
          <p style="font-size:0.88rem; margin-block:0.35rem 0.75rem;">${monetization.digitalProduct.description}</p>
          <a class="cta-button" style="margin-top:0;" href="${monetization.digitalProduct.checkoutUrl}" target="_blank" rel="noopener">
            📥 ${monetization.digitalProduct.ctaText}
          </a>
        </div>
      </div>
    </div>

    <section class="card" style="margin-block: 1.5rem;">
      <h2>Preguntas Frecuentes sobre Dólar ${service.name} en Argentina</h2>
      <div class="faq-item">
        <h3>¿Cuánto cuesta ${service.name} con impuestos en Argentina hoy?</h3>
        <p>Si pagás ${service.name} en pesos con tarjeta bancaria tradicional, se aplica la cotización del <strong>Dólar Tarjeta (${formatArs(rates.tarjeta.venta)})</strong>. Para un consumo base de ${formatUsd(usd)}, el monto final es de <strong>${formatArs(costTarjeta)}</strong>.</p>
      </div>
      <div class="faq-item">
        <h3>¿Cómo evitar los impuestos del Dólar Tarjeta al pagar ${service.name}?</h3>
        <p>${service.tip} De esa forma el consumo de ${formatUsd(usd)} te cuesta <strong>${formatArs(costCripto)}</strong> en lugar de ${formatArs(costTarjeta)}.</p>
      </div>
    </section>

    <section style="margin-block: 2rem;">
      <h2>Otras Calculadoras de Dólar y Servicios Digitales</h2>
      <div class="link-chip-grid">
        ${relatedLinks}
      </div>
    </section>

    <script>
      function setUsdAmount(val) {
        document.getElementById('usd-input').value = val;
        document.getElementById('usd-slider').value = Math.min(200, val);
        recalculateCurrentPage();
      }
      window.recalculateCurrentPage = function() {
        const usdVal = Math.max(0, Number(document.getElementById('usd-input').value || 0));
        const rCripto = window.__RATES__?.cripto?.venta || ${rates.cripto.venta};
        const rMep = window.__RATES__?.bolsa?.venta || ${rates.bolsa.venta};
        const rTarjeta = window.__RATES__?.tarjeta?.venta || ${rates.tarjeta.venta};

        const fmt = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
        const totalCripto = Math.round(usdVal * rCripto);
        const totalMep = Math.round(usdVal * rMep);
        const totalTarjeta = Math.round(usdVal * rTarjeta);
        const diff = Math.max(0, totalTarjeta - totalCripto);

        document.getElementById('res-cripto').textContent = fmt(totalCripto);
        document.getElementById('res-ahorro').textContent = '🔥 Ahorrás ' + fmt(diff) + ' frente a Dólar Tarjeta (' + fmt(totalTarjeta) + ')';
        document.getElementById('tbl-total-cripto').textContent = fmt(totalCripto);
        document.getElementById('tbl-total-mep').textContent = fmt(totalMep);
        document.getElementById('tbl-total-tarjeta').textContent = fmt(totalTarjeta);
      };
    </script>
  `;

  return renderLayout({
    title: `Calculadora Dólar ${service.name} Argentina Hoy: Precio en Pesos con Impuestos`,
    description: `Calculá cuánto sale ${service.name} en pesos argentinos hoy (${formatArs(costCripto)} con Dólar Cripto vs ${formatArs(costTarjeta)} con Dólar Tarjeta). Ahorrá hasta 25% sin impuestos.`,
    canonicalPath: `/calculadora/${service.slug}.html`,
    rates,
    monetization,
    bodyHtml,
    schemaJson
  });
}

function buildFreelancePage(platform, rates, monetization, allPlatforms) {
  const usd = platform.defaultUsd;
  const rateCripto = rates.cripto.compra;
  const netTakenos = Math.round(usd * (1 - (platform.feePercent + 1.0) / 100) * rateCripto);
  const netWallbit = Math.round(usd * (1 - (platform.feePercent + 1.2) / 100) * rates.contadoconliqui.compra);
  const netBelo = Math.round(usd * (1 - (platform.feePercent + 1.5) / 100) * rateCripto);
  const netExchange = Math.round(usd * 0.88 * rates.oficial.compra);
  const extraGain = Math.max(0, netTakenos - netExchange);

  const partner = monetization.affiliates[platform.bestPartner] || monetization.affiliates.freelancePrimary;
  const secondaryPartner = monetization.affiliates.exchangePrimary;

  const relatedLinks = allPlatforms
    .filter((p) => p.slug !== platform.slug)
    .map((p) => `<a class="link-chip" href="/freelance/${p.slug}.html">Cobrar ${p.name} en Argentina</a>`)
    .join('');

  const bodyHtml = `
    <section class="hero">
      <span class="brand-badge">Simulador Freelancers & Contractors · Actualizado Hoy</span>
      <h1>Cómo Cobrar de ${platform.name} en Argentina Hoy: Calculadora de Comisiones y Dólar Cripto</h1>
      <p>${platform.summary}</p>
    </section>

    <div class="grid-2">
      <div class="card">
        <h2>Simulador: ¿Cuánto recibís en mano desde ${platform.name}?</h2>
        <div class="calc-group">
          <label class="calc-label" for="free-usd">Monto a retirar desde ${platform.name} (USD):</label>
          <input type="number" id="free-usd" class="calc-input" value="${usd}" min="10" max="50000" step="10" oninput="recalculateCurrentPage()">
          <div class="preset-pills">
            <button type="button" class="pill-btn" onclick="document.getElementById('free-usd').value=500;recalculateCurrentPage()">$500 USD</button>
            <button type="button" class="pill-btn" onclick="document.getElementById('free-usd').value=1000;recalculateCurrentPage()">$1.000 USD</button>
            <button type="button" class="pill-btn" onclick="document.getElementById('free-usd').value=2000;recalculateCurrentPage()">$2.000 USD</button>
            <button type="button" class="pill-btn" onclick="document.getElementById('free-usd').value=3500;recalculateCurrentPage()">$3.500 USD</button>
          </div>
        </div>

        <div class="result-banner">
          <div>Recibís limpio en mano por la <strong>Mejor Ruta (${partner.name})</strong>:</div>
          <div class="result-big" id="free-best-ars">${formatArs(netTakenos)}</div>
          <div class="savings-pill" id="free-diff-ars">💰 Ganás +${formatArs(extraGain)} extra frente a retiro tradicional</div>
        </div>

        <a class="cta-button" href="${partner.url}" target="_blank" rel="noopener sponsored">
          🚀 ${partner.ctaText}
        </a>
        <a class="cta-button cta-secondary" href="${secondaryPartner.url}" target="_blank" rel="noopener sponsored">
          💎 ${secondaryPartner.ctaText}
        </a>
      </div>

      <div class="card card-highlight">
        <h2>Ranking de Rutas para Retirar de ${platform.name}</h2>
        <div tabindex="0" role="region" aria-labelledby="caption-${platform.slug}" class="table-wrapper">
          <table>
            <caption id="caption-${platform.slug}">Comparativa de comisiones y pesos netos al retirar de ${platform.name}</caption>
            <thead>
              <tr>
                <th>Plataforma / Ruta</th>
                <th>Comisión Total</th>
                <th>Recibís en Mano (ARS)</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>🥇 Takenos (Cuenta ACH EE.UU. → ARS/USDT)</th>
                <td>~${(platform.feePercent + 1.0).toFixed(1)}%</td>
                <td><strong id="free-row-takenos" style="color:var(--success-color);">${formatArs(netTakenos)}</strong></td>
                <td><a href="${monetization.affiliates.freelancePrimary.url}" target="_blank" rel="noopener sponsored"><strong>Abrir Cuenta →</strong></a></td>
              </tr>
              <tr>
                <th>🥈 Wallbit (Banco EE.UU. → MEP/ARS)</th>
                <td>~${(platform.feePercent + 1.2).toFixed(1)}%</td>
                <td id="free-row-wallbit">${formatArs(netWallbit)}</td>
                <td><a href="${monetization.affiliates.freelanceSecondary.url}" target="_blank" rel="noopener sponsored">Abrir Cuenta →</a></td>
              </tr>
              <tr>
                <th>🥉 Belo App (Integración Directa / USDC)</th>
                <td>~${(platform.feePercent + 1.5).toFixed(1)}%</td>
                <td id="free-row-belo">${formatArs(netBelo)}</td>
                <td><a href="${monetization.affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored">Abrir Belo →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style="font-size:0.88rem; color:var(--text-muted);">
          ✅ <strong>Tip para Freelancers:</strong> Si mantenés una parte de tus ingresos en USDT usando <strong>Binance Simple Earn</strong>, generás hasta un 10% anual extra en dólares con liquidez inmediata 24/7.
        </p>
      </div>
    </div>

    <section style="margin-block: 2rem;">
      <h2>Otras Calculadoras para Cobrar del Exterior en Argentina</h2>
      <div class="link-chip-grid">
        ${relatedLinks}
      </div>
    </section>

    <script>
      window.recalculateCurrentPage = function() {
        const val = Math.max(0, Number(document.getElementById('free-usd').value || 0));
        const rCripto = window.__RATES__?.cripto?.compra || ${rateCripto};
        const rCcl = window.__RATES__?.contadoconliqui?.compra || ${rates.contadoconliqui.compra};
        const rOficial = window.__RATES__?.oficial?.compra || ${rates.oficial.compra};
        const fmt = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);

        const t1 = Math.round(val * (1 - ${(platform.feePercent + 1.0) / 100}) * rCripto);
        const t2 = Math.round(val * (1 - ${(platform.feePercent + 1.2) / 100}) * rCcl);
        const t3 = Math.round(val * (1 - ${(platform.feePercent + 1.5) / 100}) * rCripto);
        const trad = Math.round(val * 0.88 * rOficial);

        document.getElementById('free-best-ars').textContent = fmt(t1);
        document.getElementById('free-diff-ars').textContent = '💰 Ganás +' + fmt(Math.max(0, t1 - trad)) + ' extra frente a retiro tradicional';
        document.getElementById('free-row-takenos').textContent = fmt(t1);
        document.getElementById('free-row-wallbit').textContent = fmt(t2);
        document.getElementById('free-row-belo').textContent = fmt(t3);
      };
    </script>
  `;

  return renderLayout({
    title: `Cómo Cobrar ${platform.name} en Argentina Hoy: Calculadora de Comisiones a Pesos`,
    description: `Calculá cuánto recibís en pesos argentinos al retirar ${formatUsd(usd)} de ${platform.name} hoy (${formatArs(netTakenos)}). Comparativa Takenos, Wallbit, Belo y Binance.`,
    canonicalPath: `/freelance/${platform.slug}.html`,
    rates,
    monetization,
    bodyHtml
  });
}

function buildUsdAmountPage(amount, rates, monetization, allAmounts) {
  const valBlue = Math.round(amount * rates.blue.venta);
  const valMep = Math.round(amount * rates.bolsa.venta);
  const valCripto = Math.round(amount * rates.cripto.venta);
  const valTarjeta = Math.round(amount * rates.tarjeta.venta);
  const valOficial = Math.round(amount * rates.oficial.venta);

  const otherLinks = allAmounts
    .filter((a) => a !== amount)
    .map((a) => `<a class="link-chip" href="/cuanto-es/${a}-dolares-a-pesos.html">Cuánto son $${a} USD a Pesos</a>`)
    .join('');

  const bodyHtml = `
    <section class="hero">
      <span class="brand-badge">Conversor Exacto USD → ARS en Tiempo Real</span>
      <h1>¿Cuánto son ${amount} Dólares a Pesos Argentinos Hoy? (Blue, MEP, Cripto y Tarjeta)</h1>
      <p>Conversión exacta de <strong>$${amount} USD a Pesos Argentinos (ARS)</strong> actualizada al minuto según cada tipo de cambio vigente en Argentina.</p>
    </section>

    <div class="grid-3">
      <div class="card card-highlight">
        <h3>🟢 ${amount} USD a Dólar Cripto</h3>
        <div class="result-big">${formatArs(valCripto)}</div>
        <p style="font-size:0.88rem; color:var(--text-muted);">Cotización: ${formatArs(rates.cripto.venta)} / USD (Operable 24/7 sin límites)</p>
        <a class="cta-button" href="${monetization.affiliates.exchangePrimary.url}" target="_blank" rel="noopener sponsored">
          Cambiar ${amount} USD en Binance →
        </a>
      </div>
      <div class="card">
        <h3>💵 ${amount} USD a Dólar Blue</h3>
        <div class="result-big">${formatArs(valBlue)}</div>
        <p style="font-size:0.88rem; color:var(--text-muted);">Cotización Venta: ${formatArs(rates.blue.venta)} | Compra: ${formatArs(rates.blue.compra)}</p>
        <a class="cta-button cta-secondary" href="${monetization.affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored">
          Operar Digital sin Efectivo en Belo →
        </a>
      </div>
      <div class="card">
        <h3>💳 ${amount} USD a Dólar Tarjeta</h3>
        <div class="result-big" style="color:var(--text-muted);">${formatArs(valTarjeta)}</div>
        <p style="font-size:0.88rem; color:var(--text-muted);">Ahorrás <strong>${formatArs(Math.max(0, valTarjeta - valCripto))}</strong> pagando con Dólar Cripto o MEP.</p>
        <a class="cta-button" href="${monetization.affiliates.cryptoCardSecondary.url}" target="_blank" rel="noopener sponsored">
          Evitar Impuestos con Lemon →
        </a>
      </div>
    </div>

    <div class="card" style="margin-block: 1.5rem;">
      <h2>Tabla Completa: ${amount} Dólares en Todos los Tipos de Cambio</h2>
      <div tabindex="0" role="region" aria-labelledby="caption-usd-${amount}" class="table-wrapper">
        <table>
          <caption id="caption-usd-${amount}">Equivalencia de ${amount} USD en Pesos Argentinos hoy</caption>
          <thead>
            <tr>
              <th>Tipo de Dólar</th>
              <th>Valor por 1 USD</th>
              <th>Total por ${amount} USD</th>
              <th>Dónde Operar</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Dólar Cripto (USDT / USDC)</th>
              <td>${formatArs(rates.cripto.venta)}</td>
              <td><strong>${formatArs(valCripto)}</strong></td>
              <td><a href="${monetization.affiliates.exchangePrimary.url}" target="_blank" rel="noopener sponsored">Binance / Belo (24 hs) →</a></td>
            </tr>
            <tr>
              <th>Dólar MEP (Bolsa)</th>
              <td>${formatArs(rates.bolsa.venta)}</td>
              <td><strong>${formatArs(valMep)}</strong></td>
              <td>Billeteras y Brokers locales</td>
            </tr>
            <tr>
              <th>Dólar Blue (Informal)</th>
              <td>${formatArs(rates.blue.venta)}</td>
              <td><strong>${formatArs(valBlue)}</strong></td>
              <td>Referencia mercado informal</td>
            </tr>
            <tr>
              <th>Dólar Oficial Banco Nación</th>
              <td>${formatArs(rates.oficial.venta)}</td>
              <td>${formatArs(valOficial)}</td>
              <td>Base sin impuestos</td>
            </tr>
            <tr>
              <th>Dólar Tarjeta / Turista</th>
              <td>${formatArs(rates.tarjeta.venta)}</td>
              <td>${formatArs(valTarjeta)}</td>
              <td>Tarjetas bancarias en pesos</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <section style="margin-block: 2rem;">
      <h2>Otras Conversiones Rápidas de Dólares a Pesos</h2>
      <div class="link-chip-grid">
        ${otherLinks}
      </div>
    </section>
  `;

  return renderLayout({
    title: `Cuánto son ${amount} Dólares a Pesos Argentinos Hoy (${formatArs(valBlue)} Blue / ${formatArs(valCripto)} Cripto)`,
    description: `Convertí ${amount} dólares a pesos argentinos hoy: Dólar Blue ${formatArs(valBlue)}, Dólar MEP ${formatArs(valMep)}, Dólar Cripto ${formatArs(valCripto)} y Dólar Tarjeta ${formatArs(valTarjeta)}.`,
    canonicalPath: `/cuanto-es/${amount}-dolares-a-pesos.html`,
    rates,
    monetization,
    bodyHtml
  });
}

function buildWalletsPage(db, rates, monetization) {
  const defaultCapital = 500000;
  const rows = db.wallets
    .map((w) => {
      const monthlyRate = w.tna / 12;
      const monthlyGain = Math.round(defaultCapital * (monthlyRate / 100));
      return `
        <tr>
          <th>${w.name}</th>
          <td><strong>${w.tna}% TNA</strong> (${monthlyRate.toFixed(2)}% mensual)</td>
          <td class="wallet-gain" data-tna="${w.tna}">+${formatArs(monthlyGain)} / mes</td>
          <td>${w.limit} · ${w.type}</td>
        </tr>
      `;
    })
    .join('');

  const bodyHtml = `
    <section class="hero">
      <span class="brand-badge">Ranking TNA Actualizado · Billeteras Remuneradas vs. Dólar Cripto</span>
      <h1>Comparador de Billeteras Virtuales Argentina Hoy: ¿Cuál Paga Más Interés?</h1>
      <p>Simulá cuánto rinde tu dinero por día y por mes en <strong>Naranja X, Ualá, Mercado Pago, Personal Pay, Prex</strong> y comparalo contra rendimientos en dólares digitales (USDT).</p>
    </section>

    <div class="grid-2">
      <div class="card">
        <h2>Simulador de Rendimiento Mensual</h2>
        <div class="calc-group">
          <label class="calc-label" for="cap-ars">Capital a invertir en Pesos Argentinos (ARS):</label>
          <input type="number" id="cap-ars" class="calc-input" value="${defaultCapital}" min="10000" max="50000000" step="10000" oninput="recalculateCurrentPage()">
        </div>
        <div class="result-banner">
          <div>Ganancia estimada a 30 días en la billetera #1 (${db.wallets[0].name}):</div>
          <div class="result-big" id="top-wallet-gain">+${formatArs(Math.round(defaultCapital * (db.wallets[0].tna / 12 / 100)))}</div>
          <div class="savings-pill">Equivale a ${formatUsd(Math.round(defaultCapital / rates.cripto.venta))} invertidos al ${db.wallets[0].tna}% TNA</div>
        </div>
        <a class="cta-button" href="${monetization.affiliates.exchangePrimary.url}" target="_blank" rel="noopener sponsored">
          🛡️ Dolarizar Ahorros en Binance Simple Earn (Hasta 12% en USDT)
        </a>
      </div>

      <div class="card card-highlight">
        <h2>Tabla Comparativa de Tasas (TNA) Hoy</h2>
        <div tabindex="0" role="region" aria-labelledby="caption-wallets" class="table-wrapper">
          <table>
            <caption id="caption-wallets">Rendimiento de Billeteras Virtuales en Argentina</caption>
            <thead>
              <tr>
                <th>Billetera Virtual</th>
                <th>Tasa (TNA / TEM)</th>
                <th>Ganancia en 30 Días</th>
                <th>Tope y Modalidad</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <script>
      window.recalculateCurrentPage = function() {
        const cap = Math.max(0, Number(document.getElementById('cap-ars').value || 0));
        const fmt = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
        const topGain = Math.round(cap * (${db.wallets[0].tna} / 12 / 100));
        document.getElementById('top-wallet-gain').textContent = '+' + fmt(topGain);
        document.querySelectorAll('.wallet-gain').forEach((cell) => {
          const tna = Number(cell.getAttribute('data-tna'));
          const gain = Math.round(cap * (tna / 12 / 100));
          cell.textContent = '+' + fmt(gain) + ' / mes';
        });
      };
    </script>
  `;

  return renderLayout({
    title: `Qué Billetera Virtual Paga Más Hoy en Argentina: Ranking TNA y Calculadora`,
    description: `Compará las tasas TNA de Naranja X, Ualá, Mercado Pago, Personal Pay y Prex hoy. Calculá cuánto ganás por mes y comparalo con rendimientos en USDT.`,
    canonicalPath: `/billeteras-virtuales-hoy.html`,
    rates,
    monetization,
    bodyHtml
  });
}

function buildHomePage(db, rates, monetization) {
  const serviceCards = db.services
    .map((s) => {
      const criptoArs = Math.round(s.defaultUsd * rates.cripto.venta);
      const tarjetaArs = Math.round(s.defaultUsd * rates.tarjeta.venta);
      return `
        <a href="/calculadora/${s.slug}.html" class="card" style="display:block; text-decoration:none; color:inherit;">
          <span class="brand-badge">${s.category}</span>
          <h3 style="margin-top:0.5rem;">Calculadora Dólar ${s.name}</h3>
          <p style="font-size:0.9rem; color:var(--text-muted);">Base $${s.defaultUsd} USD → <strong style="color:var(--success-color);">${formatArs(criptoArs)}</strong> con Cripto (vs. ${formatArs(tarjetaArs)} Tarjeta)</p>
        </a>
      `;
    })
    .join('');

  const freelanceChips = db.freelancePlatforms
    .map((p) => `<a class="link-chip" href="/freelance/${p.slug}.html">💸 Cobrar ${p.name} en Argentina</a>`)
    .join('');

  const amountChips = db.usdAmounts
    .map((a) => `<a class="link-chip" href="/cuanto-es/${a}-dolares-a-pesos.html">💵 ${a} USD a Pesos Hoy</a>`)
    .join('');

  const bodyHtml = `
    <section class="hero">
      <span class="brand-badge">Actualización Automática en Tiempo Real · +50 Calculadoras Financieras</span>
      <h1>Calculadoras de Dólar Tarjeta, Dólar Cripto, Streaming, Gaming y Freelancers en Argentina</h1>
      <p>Evitá pagar impuestos de más en tus suscripciones en dólares, compará billeteras virtuales y descubrí la ruta más rentable para cobrar del exterior.</p>
    </section>

    <div class="grid-2">
      <div class="card card-highlight">
        <h2>⚡ Calculadora Universal Dólar Tarjeta vs. Dólar Cripto</h2>
        <div class="calc-group">
          <label class="calc-label" for="home-usd">Ingresá cualquier monto en Dólares (USD):</label>
          <input type="number" id="home-usd" class="calc-input" value="20" min="1" max="50000" step="1" oninput="recalculateCurrentPage()">
        </div>
        <div class="result-banner">
          <div>Total pagando con <strong>Dólar Cripto (Sin recargo impositivo)</strong>:</div>
          <div class="result-big" id="home-cripto">${formatArs(Math.round(20 * rates.cripto.venta))}</div>
          <div class="savings-pill" id="home-ahorro">🔥 Ahorrás ${formatArs(Math.round(20 * (rates.tarjeta.venta - rates.cripto.venta)))} vs. Dólar Tarjeta (${formatArs(Math.round(20 * rates.tarjeta.venta))})</div>
        </div>
        <a class="cta-button" href="${monetization.affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored">
          🚀 ${monetization.affiliates.cryptoCardPrimary.ctaText}
        </a>
      </div>

      <div class="card">
        <h2>💼 ¿Trabajás para el Exterior o Ahorrás en Pesos?</h2>
        <p style="font-size:0.95rem; color:var(--text-muted); margin-block-end:1rem;">Elegí tu perfil para usar el simulador especializado con las comisiones más bajas del día:</p>
        <a class="cta-button" href="/freelance/cobrar-payoneer-argentina.html">
          🌎 Simulador para Freelancers (Payoneer, Deel, PayPal, Wise)
        </a>
        <a class="cta-button cta-secondary" href="/billeteras-virtuales-hoy.html">
          📈 Ranking de Billeteras Virtuales (Mercado Pago vs Naranja X vs Ualá)
        </a>
        <a class="cta-button" style="background:var(--surface-alt); color:var(--text-primary); border:1px solid var(--border-color);" href="${monetization.digitalProduct.checkoutUrl}" target="_blank" rel="noopener">
          📊 ${monetization.digitalProduct.ctaText}
        </a>
      </div>
    </div>

    <section style="margin-block: 2rem;">
      <h2>🎮 Calculadoras de Servicios Digitales, Streaming, IA y Compras en USD</h2>
      <div class="grid-3">
        ${serviceCards}
      </div>
    </section>

    <section style="margin-block: 2rem;">
      <h2>🌎 Calculadoras para Cobrar Sueldos y Trabajos Freelance del Exterior</h2>
      <div class="link-chip-grid">
        ${freelanceChips}
      </div>
    </section>

    <section style="margin-block: 2rem;">
      <h2>💵 Conversor Rápido de Dólares a Pesos Argentinos Hoy</h2>
      <div class="link-chip-grid">
        ${amountChips}
      </div>
    </section>

    <script>
      window.recalculateCurrentPage = function() {
        const usd = Math.max(0, Number(document.getElementById('home-usd').value || 0));
        const rCripto = window.__RATES__?.cripto?.venta || ${rates.cripto.venta};
        const rTarjeta = window.__RATES__?.tarjeta?.venta || ${rates.tarjeta.venta};
        const fmt = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
        const c = Math.round(usd * rCripto);
        const t = Math.round(usd * rTarjeta);
        document.getElementById('home-cripto').textContent = fmt(c);
        document.getElementById('home-ahorro').textContent = '🔥 Ahorrás ' + fmt(Math.max(0, t - c)) + ' vs. Dólar Tarjeta (' + fmt(t) + ')';
      };
    </script>
  `;

  return renderLayout({
    title: `${monetization.siteName}: Calculadoras de Dólar Tarjeta, Cripto, Steam, Netflix y Freelancers`,
    description: `Calculá en tiempo real cuánto cuesta pagar Steam, Netflix, Spotify, ChatGPT o Amazon en pesos argentinos hoy y cómo ahorrar hasta 25% con Dólar Cripto y MEP.`,
    canonicalPath: `/index.html`,
    rates,
    monetization,
    bodyHtml
  });
}

function buildEmbedWidgetPage(rates, monetization) {
  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>Widget de Cotizaciones en Vivo — ${monetization.siteName}</title>
  <style>${getSharedStyles()}</style>
</head>
<body>
  <div class="container" style="padding-top:1.25rem;">
    <div class="card">
      <h2>Cotización del Dólar Hoy en Argentina</h2>
      <div class="grid-3">
        <div><strong>Dólar Cripto:</strong> ${formatArs(rates.cripto.venta)}</div>
        <div><strong>Dólar MEP:</strong> ${formatArs(rates.bolsa.venta)}</div>
        <div><strong>Dólar Blue:</strong> ${formatArs(rates.blue.venta)}</div>
        <div><strong>Dólar Tarjeta:</strong> ${formatArs(rates.tarjeta.venta)}</div>
      </div>
      <p style="font-size:0.82rem; margin-top:0.75rem;">
        Fuente: <a href="${monetization.siteUrl}/index.html" target="_blank" rel="noopener">${monetization.siteName} — Calculadoras de Ahorro Impositivo</a>
      </p>
    </div>

    <div class="card" style="margin-top:1.5rem;">
      <h3>Insertá este Widget Gratis en tu Blog o Sitio Web (Backlink Automático)</h3>
      <p style="font-size:0.9rem; color:var(--text-muted); margin-bottom:0.75rem;">Copiá y pegá este código HTML para mostrar las cotizaciones actualizadas en tu web:</p>
      <pre style="background:var(--surface-alt); padding:1rem; border-radius:8px; overflow-x:auto;"><code>&lt;iframe src="${monetization.siteUrl}/widget.html" width="100%" height="210" style="border:0;border-radius:12px;" loading="lazy"&gt;&lt;/iframe&gt;</code></pre>
    </div>
  </div>
</body>
</html>`;
}

async function main() {
  console.log('🚀 Iniciando motor de SEO Programático...');
  const monetization = JSON.parse(
    await fs.readFile(path.join(ROOT_DIR, 'config', 'monetization.json'), 'utf8')
  );
  const db = JSON.parse(
    await fs.readFile(path.join(ROOT_DIR, 'data', 'seo-database.json'), 'utf8')
  );

  const rates = await fetchLiveDollarRates();

  await fs.mkdir(path.join(DIST_DIR, 'calculadora'), { recursive: true });
  await fs.mkdir(path.join(DIST_DIR, 'freelance'), { recursive: true });
  await fs.mkdir(path.join(DIST_DIR, 'cuanto-es'), { recursive: true });
  await fs.mkdir(path.join(DIST_DIR, 'descargas'), { recursive: true });

  const urls = [];

  // 1. Homepage
  await fs.writeFile(path.join(DIST_DIR, 'index.html'), buildHomePage(db, rates, monetization), 'utf8');
  urls.push('/index.html');

  // 2. Service Calculators
  for (const service of db.services) {
    const html = buildServicePage(service, rates, monetization, db.services);
    const relPath = `/calculadora/${service.slug}.html`;
    await fs.writeFile(path.join(DIST_DIR, 'calculadora', `${service.slug}.html`), html, 'utf8');
    urls.push(relPath);
  }

  // 3. Freelance Payout Calculators
  for (const platform of db.freelancePlatforms) {
    const html = buildFreelancePage(platform, rates, monetization, db.freelancePlatforms);
    const relPath = `/freelance/${platform.slug}.html`;
    await fs.writeFile(path.join(DIST_DIR, 'freelance', `${platform.slug}.html`), html, 'utf8');
    urls.push(relPath);
  }

  // 4. Exact USD Amount Pages
  for (const amount of db.usdAmounts) {
    const html = buildUsdAmountPage(amount, rates, monetization, db.usdAmounts);
    const relPath = `/cuanto-es/${amount}-dolares-a-pesos.html`;
    await fs.writeFile(path.join(DIST_DIR, 'cuanto-es', `${amount}-dolares-a-pesos.html`), html, 'utf8');
    urls.push(relPath);
  }

  // 5. Wallets Ranking Page
  await fs.writeFile(
    path.join(DIST_DIR, 'billeteras-virtuales-hoy.html'),
    buildWalletsPage(db, rates, monetization),
    'utf8'
  );
  urls.push('/billeteras-virtuales-hoy.html');

  // 6. Embed Widget Page
  await fs.writeFile(path.join(DIST_DIR, 'widget.html'), buildEmbedWidgetPage(rates, monetization), 'utf8');
  urls.push('/widget.html');

  // 6.5. Añadir URLs de Calculadoras Nacionales, Kit Pro, Marketing y Expansión LATAM al Sitemap
  const extraSitemapUrls = [
    '/calculadora-aguinaldo-sac.html',
    '/calculadora-alquiler-icl-ipc.html',
    '/calculadora-monotributo-categorias.html',
    '/calculadora-plazo-fijo-vs-dolar.html',
    '/kit-financiero-pro.html',
    '/descargas/guia-ahorro-impositivo-2026.html',
    '/panel-ingresos.html',
    '/marketing/centro-distribucion.html',
    '/latam/index.html',
    '/latam/dolar-mexico-usdt.html',
    '/latam/dolar-colombia-usdt.html',
    '/latam/dolar-chile-usdt.html',
    '/latam/dolar-uruguay-usdt.html'
  ];
  for (const extraUrl of extraSitemapUrls) {
    urls.push(extraUrl);
  }

  // 7. Lead Magnet CSV Template
  const csvContent = [
    'Concepto,Categoria,Monto_USD,Cotizacion_Dolar_Tarjeta,Cotizacion_Dolar_Cripto,Ahorro_ARS',
    `Netflix Estándar,Streaming,9.99,${rates.tarjeta.venta},${rates.cripto.venta},${Math.round(9.99 * (rates.tarjeta.venta - rates.cripto.venta))}`,
    `Spotify Premium,Streaming,5.99,${rates.tarjeta.venta},${rates.cripto.venta},${Math.round(5.99 * (rates.tarjeta.venta - rates.cripto.venta))}`,
    `ChatGPT Plus,Productividad IA,20.00,${rates.tarjeta.venta},${rates.cripto.venta},${Math.round(20 * (rates.tarjeta.venta - rates.cripto.venta))}`,
    `Steam Juego,Gaming,19.99,${rates.tarjeta.venta},${rates.cripto.venta},${Math.round(19.99 * (rates.tarjeta.venta - rates.cripto.venta))}`
  ].join('\n');
  await fs.writeFile(
    path.join(DIST_DIR, 'descargas', 'planilla-control-financiero-base.csv'),
    csvContent,
    'utf8'
  );

  // 8. Sitemap.xml & Robots.txt
  const todayIso = new Date().toISOString().split('T')[0];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${monetization.siteUrl}${u}</loc>
    <lastmod>${todayIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${u === '/index.html' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  await fs.writeFile(
    path.join(DIST_DIR, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${monetization.siteUrl}/sitemap.xml\n`,
    'utf8'
  );

  console.log(`✅ Build completado con éxito: ${urls.length} páginas SEO generadas en /dist`);
}

main().catch((err) => {
  console.error('❌ Error en el build SEO:', err);
  process.exit(1);
});
