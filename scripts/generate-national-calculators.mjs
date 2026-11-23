import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const monetization = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'config', 'monetization.json'), 'utf8')
);

const FALLBACK_RATES = {
  oficial: { compra: 1045, venta: 1085 },
  blue: { compra: 1190, venta: 1210 },
  mep: { compra: 1155, venta: 1165 },
  ccl: { compra: 1175, venta: 1185 },
  cripto: { compra: 1180, venta: 1192 },
  tarjeta: { compra: 1410, venta: 1410.5 }
};

async function fetchLiveRates() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    const res = await fetch('https://dolarapi.com/v1/dolares', {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const list = await res.json();
    const map = {};
    for (const item of list) {
      map[item.casa] = {
        compra: Number(item.compra) || 0,
        venta: Number(item.venta) || 0
      };
    }
    return {
      oficial: map.oficial || FALLBACK_RATES.oficial,
      blue: map.blue || FALLBACK_RATES.blue,
      mep: map.bolsa || FALLBACK_RATES.mep,
      ccl: map.contadoconliqui || FALLBACK_RATES.ccl,
      cripto: map.cripto || FALLBACK_RATES.cripto,
      tarjeta: map.tarjeta || FALLBACK_RATES.tarjeta
    };
  } catch {
    return FALLBACK_RATES;
  }
}

function getSharedStyles() {
  return `
    :root {
      color-scheme: light dark;
      --bg-primary: #0b0f19;
      --bg-secondary: #111827;
      --bg-card: #161f33;
      --bg-card-hover: #1e293b;
      --text-primary: #f8fafc;
      --text-secondary: #94a3b8;
      --accent-green: #10b981;
      --accent-green-hover: #059669;
      --accent-blue: #3b82f6;
      --accent-amber: #f59e0b;
      --accent-red: #ef4444;
      --border-color: #1e293b;
      --shadow-card: 0 10px 25px -5px rgba(0, 0, 0, 0.45);
      --radius-lg: 16px;
      --radius-md: 12px;
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    @media (prefers-color-scheme: light) {
      :root {
        --bg-primary: #f8fafc;
        --bg-secondary: #f1f5f9;
        --bg-card: #ffffff;
        --bg-card-hover: #f8fafc;
        --text-primary: #0f172a;
        --text-secondary: #475569;
        --border-color: #e2e8f0;
        --shadow-card: 0 10px 25px -5px rgba(15, 23, 42, 0.08);
      }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-sans);
      background-color: var(--bg-primary);
      color: var(--text-primary);
      line-height: 1.6;
      min-height: 100vh;
    }
    a { color: var(--accent-green); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .container { max-width: 1120px; margin: 0 auto; padding: 0 1.25rem; }
    .topbar {
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border-color);
      padding: 0.85rem 0;
      position: sticky;
      top: 0;
      z-index: 50;
      backdrop-filter: blur(10px);
    }
    .topbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .brand {
      font-weight: 800;
      font-size: 1.25rem;
      color: var(--text-primary);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .brand-badge {
      background: rgba(16, 185, 129, 0.15);
      color: var(--accent-green);
      font-size: 0.75rem;
      padding: 0.2rem 0.55rem;
      border-radius: 999px;
      font-weight: 700;
    }
    .nav-links {
      display: flex;
      gap: 0.85rem;
      flex-wrap: wrap;
      font-size: 0.88rem;
    }
    .nav-links a {
      color: var(--text-secondary);
      font-weight: 600;
    }
    .nav-links a:hover, .nav-links a.active {
      color: var(--accent-green);
      text-decoration: none;
    }
    .hero {
      padding: 2.5rem 0 1.5rem;
    }
    .breadcrumb {
      font-size: 0.85rem;
      color: var(--text-secondary);
      margin-bottom: 0.75rem;
    }
    h1 {
      font-size: clamp(1.75rem, 3.4vw, 2.5rem);
      line-height: 1.2;
      font-weight: 800;
      margin-bottom: 0.75rem;
    }
    .subtitle {
      font-size: 1.05rem;
      color: var(--text-secondary);
      max-width: 780px;
    }
    .grid-main {
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 1.5rem;
      margin: 1.5rem 0 2.5rem;
    }
    @media (max-width: 900px) {
      .grid-main { grid-template-columns: 1fr; }
    }
    .card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 1.5rem;
      box-shadow: var(--shadow-card);
    }
    .card-title {
      font-size: 1.2rem;
      font-weight: 700;
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .form-group {
      margin-bottom: 1.15rem;
    }
    .form-label {
      display: block;
      font-size: 0.9rem;
      font-weight: 600;
      margin-bottom: 0.45rem;
      color: var(--text-secondary);
    }
    .input-control, .select-control {
      width: 100%;
      padding: 0.85rem 1rem;
      font-size: 1.05rem;
      font-weight: 600;
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-variant-numeric: tabular-nums;
    }
    .input-control:focus, .select-control:focus {
      outline: 2px solid var(--accent-green);
      border-color: transparent;
    }
    .preset-pills {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-top: 0.55rem;
    }
    .pill-btn {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      color: var(--text-secondary);
      padding: 0.35rem 0.75rem;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .pill-btn:hover {
      border-color: var(--accent-green);
      color: var(--accent-green);
    }
    .result-highlight {
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.35);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      margin: 1.25rem 0;
    }
    .result-label {
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent-green);
      font-weight: 700;
    }
    .result-value {
      font-size: clamp(1.75rem, 3vw, 2.35rem);
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      margin: 0.25rem 0;
    }
    .result-sub {
      font-size: 0.9rem;
      color: var(--text-secondary);
      font-variant-numeric: tabular-nums;
    }
    .breakdown-list {
      list-style: none;
      margin-top: 1rem;
      border-top: 1px solid var(--border-color);
    }
    .breakdown-item {
      display: flex;
      justify-content: space-between;
      padding: 0.75rem 0;
      border-bottom: 1px solid var(--border-color);
      font-size: 0.95rem;
      font-variant-numeric: tabular-nums;
    }
    .affiliate-box {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(59, 130, 246, 0.1));
      border: 1px solid rgba(16, 185, 129, 0.4);
      border-radius: var(--radius-lg);
      padding: 1.35rem;
      margin-bottom: 1.25rem;
    }
    .affiliate-badge {
      display: inline-block;
      background: var(--accent-green);
      color: #06281e;
      font-weight: 800;
      font-size: 0.75rem;
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
      margin-bottom: 0.6rem;
      text-transform: uppercase;
    }
    .cta-btn {
      display: block;
      width: 100%;
      text-align: center;
      background: var(--accent-green);
      color: #041f17;
      font-weight: 800;
      padding: 0.9rem 1.1rem;
      border-radius: var(--radius-md);
      margin-top: 0.85rem;
      transition: background 0.15s ease, transform 0.1s ease;
    }
    .cta-btn:hover {
      background: var(--accent-green-hover);
      text-decoration: none;
      transform: translateY(-1px);
    }
    .cta-btn-secondary {
      background: var(--accent-blue);
      color: #ffffff;
    }
    .cta-btn-secondary:hover {
      background: #2563eb;
    }
    .table-wrap {
      overflow-x: auto;
      margin-top: 1rem;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
      font-variant-numeric: tabular-nums;
    }
    th, td {
      text-align: left;
      padding: 0.75rem;
      border-bottom: 1px solid var(--border-color);
    }
    th {
      color: var(--text-secondary);
      font-weight: 700;
      background: var(--bg-secondary);
    }
    .faq-section {
      margin: 2rem 0 3rem;
    }
    .faq-item {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      margin-bottom: 1rem;
    }
    .faq-item h3 {
      font-size: 1.05rem;
      margin-bottom: 0.45rem;
    }
    .faq-item p {
      color: var(--text-secondary);
      font-size: 0.95rem;
    }
    footer {
      border-top: 1px solid var(--border-color);
      padding: 2rem 0;
      margin-top: 3rem;
      color: var(--text-secondary);
      font-size: 0.85rem;
    }
  `;
}

function renderHeader(activeSlug) {
  const nav = [
    { href: '/', label: 'Inicio Dólar' },
    { href: '/calculadora-aguinaldo-sac.html', label: 'Aguinaldo (SAC)', slug: 'aguinaldo' },
    { href: '/calculadora-alquiler-icl-ipc.html', label: 'Alquileres IPC/ICL', slug: 'alquiler' },
    { href: '/calculadora-monotributo-categorias.html', label: 'Monotributo', slug: 'monotributo' },
    { href: '/calculadora-plazo-fijo-vs-dolar.html', label: 'Plazo Fijo vs Dólar', slug: 'plazofijo' },
    { href: '/billeteras-remuneradas-argentina.html', label: 'Billeteras' }
  ];
  return `
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="/" class="brand">
        <span>💵 ${monetization.siteName}</span>
        <span class="brand-badge">EN VIVO</span>
      </a>
      <nav class="nav-links" aria-label="Calculadoras principales">
        ${nav
          .map(
            (item) =>
              `<a href="${item.href}" class="${item.slug === activeSlug ? 'active' : ''}">${item.label}</a>`
          )
          .join('')}
      </nav>
    </div>
  </header>`;
}

function renderFooter() {
  return `
  <footer>
    <div class="container">
      <p><strong>${monetization.siteName}</strong> — ${monetization.brandTagline}.</p>
      <p style="margin-top:0.5rem;">
        Herramientas nacionales gratuitas:
        <a href="/calculadora-aguinaldo-sac.html">Calculadora Aguinaldo SAC</a> ·
        <a href="/calculadora-alquiler-icl-ipc.html">Calculadora Alquiler IPC e ICL</a> ·
        <a href="/calculadora-monotributo-categorias.html">Simulador Monotributo</a> ·
        <a href="/calculadora-plazo-fijo-vs-dolar.html">Plazo Fijo vs. Dólar Cripto</a>
      </p>
      <p style="margin-top:0.5rem;font-size:0.78rem;">
        Los cálculos son orientativos y se actualizan automáticamente con cotizaciones de mercado. No constituyen asesoramiento legal, impositivo ni financiero.
      </p>
    </div>
  </footer>`;
}

function buildFaqSchema(faqs) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a
      }
    }))
  });
}

function generateAguinaldoHtml(rates) {
  const { affiliates, digitalProduct, siteUrl, siteName } = monetization;
  const faqs = [
    {
      q: '¿Cómo se calcula el aguinaldo (SAC) en Argentina en Junio y Diciembre?',
      a: 'El Sueldo Anual Complementario (SAC) equivale al 50% de la mayor remuneración mensual devengada por todo concepto dentro del semestre correspondiente (enero-junio o julio-diciembre). Si trabajaste menos de 6 meses, se calcula de forma proporcional: (Mejor Sueldo / 2) × (Días o Meses trabajados / 6).'
    },
    {
      q: '¿Qué conviene hacer con el aguinaldo para no perder contra la inflación?',
      a: 'Dolarizar el aguinaldo inmediatamente al cobrarlo mediante Dólar MEP o Dólar Cripto (USDT) en plataformas como Binance o Belo permite proteger el poder adquisitivo y además generar hasta un 10% - 12% anual adicional en dólares con USDT Simple Earn.'
    },
    {
      q: '¿Cuándo se cobra el aguinaldo de junio y diciembre según la ley?',
      a: 'La primera cuota del SAC vence el 30 de junio (con hasta 4 días hábiles de gracia) y la segunda cuota vence el 18 de diciembre de cada año.'
    }
  ];

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <title>Calculadora de Aguinaldo (SAC Junio y Diciembre) Argentina 2026 | ${siteName}</title>
  <meta name="description" content="Calculá tu aguinaldo exacto (SAC Junio y Diciembre) en Argentina según tu mejor sueldo bruto o neto y meses trabajados. Simulá cuántos dólares USDT o MEP comprás hoy." />
  <link rel="canonical" href="${siteUrl}/calculadora-aguinaldo-sac.html" />
  <meta property="og:title" content="Calculadora de Aguinaldo (SAC) Argentina + Conversor a Dólar MEP/USDT" />
  <meta property="og:description" content="Calculá en segundos cuánto cobrás de aguinaldo completo o proporcional y cuántos dólares podés comprar hoy." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${siteUrl}/calculadora-aguinaldo-sac.html" />
  <script type="application/ld+json">${buildFaqSchema(faqs)}</script>
  <style>${getSharedStyles()}</style>
</head>
<body>
  ${renderHeader('aguinaldo')}
  <main class="container">
    <section class="hero">
      <div class="breadcrumb"><a href="/">Inicio</a> › Calculadoras Nacionales › Aguinaldo (SAC)</div>
      <h1>Calculadora de Aguinaldo (SAC) en Argentina</h1>
      <p class="subtitle">Calculá al instante cuánto te corresponde cobrar de Sueldo Anual Complementario (Junio y Diciembre), descuentos jubilatorios aproximados y cuántos dólares (USDT o MEP) podés dolarizar hoy mismo.</p>
    </section>

    <section class="grid-main">
      <div class="card">
        <div class="card-title">
          <span>🧮 Simulador de Aguinaldo (Completo o Proporcional)</span>
        </div>

        <div class="form-group">
          <label class="form-label" for="bestSalary">Mejor sueldo mensual del semestre ($ ARS)</label>
          <input id="bestSalary" type="number" class="input-control" value="1400000" min="10000" step="10000" />
          <div class="preset-pills">
            <button type="button" class="pill-btn" data-salary="900000">$900.000</button>
            <button type="button" class="pill-btn" data-salary="1400000">$1.400.000</button>
            <button type="button" class="pill-btn" data-salary="2200000">$2.200.000</button>
            <button type="button" class="pill-btn" data-salary="3500000">$3.500.000</button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="salaryType">Tipo de sueldo ingresado</label>
          <select id="salaryType" class="select-control">
            <option value="neto" selected>Sueldo Neto (En mano / de bolsillo)</option>
            <option value="bruto">Sueldo Bruto (Aplicar ~17% de descuentos de ley)</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="monthsWorked">Meses trabajados en el semestre (1 a 6 meses)</label>
          <input id="monthsWorked" type="number" class="input-control" value="6" min="1" max="6" step="0.5" />
        </div>

        <div class="result-highlight">
          <div class="result-label">Aguinaldo Estimado en Mano (SAC Neto)</div>
          <div class="result-value" id="sacNetoOut">$700.000 ARS</div>
          <div class="result-sub" id="sacUsdOut">Equivale a <strong>587,25 USD (USDT)</strong> o <strong>600,86 USD (Dólar MEP)</strong></div>
        </div>

        <ul class="breakdown-list">
          <li class="breakdown-item">
            <span>Aguinaldo Bruto (50% proporcional)</span>
            <strong id="sacBrutoOut">$700.000 ARS</strong>
          </li>
          <li class="breakdown-item">
            <span>Total Sueldo + Aguinaldo del mes</span>
            <strong id="totalMesOut">$2.100.000 ARS</strong>
          </li>
          <li class="breakdown-item">
            <span>Equivalente en Dólar Cripto (USDT @ $<span id="rateCriptoLabel">${rates.cripto.venta}</span>)</span>
            <strong id="usdtAmountOut" style="color:var(--accent-green);">587,25 USDT</strong>
          </li>
          <li class="breakdown-item">
            <span>Rendimiento anual extra si invertís tu aguinaldo en USDT (10.5% TNA)</span>
            <strong id="usdtYieldOut">+61,66 USD / año</strong>
          </li>
        </ul>
      </div>

      <aside>
        <div class="affiliate-box">
          <span class="affiliate-badge">${affiliates.exchangePrimary.badge}</span>
          <h2 style="font-size:1.15rem;margin-bottom:0.4rem;">Dolarizá tu Aguinaldo en 1 Clic sin Cepo ni Horario Bancario</h2>
          <p style="font-size:0.9rem;color:var(--text-secondary);">
            No dejes que el aguinaldo pierda valor en la caja de ahorro. Comprá <strong>USDT 24/7</strong> y ponelos a rendir tasa diaria en dólares.
          </p>
          <a href="${affiliates.exchangePrimary.url}" target="_blank" rel="noopener sponsored" class="cta-btn">
            ${affiliates.exchangePrimary.ctaText}
          </a>
        </div>

        <div class="affiliate-box">
          <span class="affiliate-badge">${affiliates.cryptoCardPrimary.badge}</span>
          <h3 style="font-size:1.05rem;margin-bottom:0.4rem;">${affiliates.cryptoCardPrimary.name}</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);">
            ${affiliates.cryptoCardPrimary.bonusText}
          </p>
          <a href="${affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored" class="cta-btn cta-btn-secondary">
            ${affiliates.cryptoCardPrimary.ctaText}
          </a>
        </div>

        <div class="card">
          <h3 style="font-size:1rem;margin-bottom:0.4rem;">📊 ${digitalProduct.title}</h3>
          <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:0.75rem;">${digitalProduct.description}</p>
          <a href="${digitalProduct.checkoutUrl}" target="_blank" rel="noopener" class="cta-btn" style="background:var(--accent-amber);color:#111827;">
            ${digitalProduct.ctaText}
          </a>
        </div>
      </aside>
    </section>

    <section class="faq-section">
      <h2 style="margin-bottom:1rem;">Preguntas Frecuentes sobre el Aguinaldo (SAC) en Argentina</h2>
      ${faqs
        .map(
          (f) => `
        <article class="faq-item">
          <h3>${f.q}</h3>
          <p>${f.a}</p>
        </article>`
        )
        .join('')}
    </section>
  </main>
  ${renderFooter()}
  <script>
    (function() {
      const rates = {
        cripto: ${Number(rates.cripto.venta) || 1192},
        mep: ${Number(rates.mep.venta) || 1165}
      };
      const fmtArs = (n) => '$' + Math.round(n).toLocaleString('es-AR') + ' ARS';
      const fmtUsd = (n) => n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      const salaryInput = document.getElementById('bestSalary');
      const typeSelect = document.getElementById('salaryType');
      const monthsInput = document.getElementById('monthsWorked');

      function recalc() {
        const rawSalary = Math.max(0, Number(salaryInput.value) || 0);
        const months = Math.min(6, Math.max(0.5, Number(monthsInput.value) || 6));
        const isBruto = typeSelect.value === 'bruto';

        const sacBruto = (rawSalary / 2) * (months / 6);
        const sacNeto = isBruto ? sacBruto * 0.83 : sacBruto;
        const sueldoNeto = isBruto ? rawSalary * 0.83 : rawSalary;
        const totalMes = sueldoNeto + sacNeto;

        const usdt = sacNeto / rates.cripto;
        const mep = sacNeto / rates.mep;
        const annualYieldUsd = usdt * 0.105;

        document.getElementById('sacNetoOut').textContent = fmtArs(sacNeto);
        document.getElementById('sacBrutoOut').textContent = fmtArs(sacBruto);
        document.getElementById('totalMesOut').textContent = fmtArs(totalMes);
        document.getElementById('sacUsdOut').innerHTML =
          'Equivale a <strong>' + fmtUsd(usdt) + ' USD (USDT)</strong> o <strong>' + fmtUsd(mep) + ' USD (Dólar MEP)</strong>';
        document.getElementById('usdtAmountOut').textContent = fmtUsd(usdt) + ' USDT';
        document.getElementById('usdtYieldOut').textContent = '+' + fmtUsd(annualYieldUsd) + ' USD / año';
      }

      salaryInput.addEventListener('input', recalc);
      typeSelect.addEventListener('change', recalc);
      monthsInput.addEventListener('input', recalc);

      document.querySelectorAll('[data-salary]').forEach((btn) => {
        btn.addEventListener('click', () => {
          salaryInput.value = btn.getAttribute('data-salary');
          recalc();
        });
      });

      recalc();
    })();
  </script>
</body>
</html>`;
}

function generateAlquilerHtml(rates) {
  const { affiliates, siteUrl, siteName } = monetization;
  const faqs = [
    {
      q: '¿Cuál es la diferencia entre actualizar el alquiler por IPC o por ICL?',
      a: 'El IPC (Índice de Precios al Consumidor del INDEC) refleja directamente la inflación acumulada de los meses pactados, mientras que el ICL (Índice para Contratos de Locación del BCRA) combina en partes iguales la variación del IPC y de los salarios formales (RIPTE).'
    },
    {
      q: '¿Cómo se calcula el aumento trimestral, cuatrimestral o semestral del alquiler?',
      a: 'Se multiplica el valor actual del alquiler por el coeficiente acumulado del índice pactado (IPC o ICL) durante los 3, 4 o 6 meses del período. Por ejemplo, con una inflación mensual promedio del 3%, el ajuste trimestral acumulado compuesto es de aproximadamente 9,27%.'
    },
    {
      q: '¿Cómo ahorrar en el pago del alquiler cada mes?',
      a: 'Colocando el dinero destinado al alquiler desde el día 1 de cobro hasta el día 10 de vencimiento en una billetera remunerada (FCI Money Market) o manteniendo un fondo en USDT que rinda intereses diarios en Belo o Lemon.'
    }
  ];

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <title>Calculadora de Aumento de Alquiler por IPC e ICL Argentina 2026 | ${siteName}</title>
  <meta name="description" content="Calculá el aumento exacto de tu alquiler por IPC (INDEC) o ICL (BCRA) con ajuste trimestral, cuatrimestral o semestral en Argentina." />
  <link rel="canonical" href="${siteUrl}/calculadora-alquiler-icl-ipc.html" />
  <meta property="og:title" content="Calculadora de Aumento de Alquiler por IPC e ICL Argentina" />
  <meta property="og:description" content="Simulá el nuevo monto de tu alquiler trimestral, cuatrimestral o semestral por IPC e ICL al instante." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${siteUrl}/calculadora-alquiler-icl-ipc.html" />
  <script type="application/ld+json">${buildFaqSchema(faqs)}</script>
  <style>${getSharedStyles()}</style>
</head>
<body>
  ${renderHeader('alquiler')}
  <main class="container">
    <section class="hero">
      <div class="breadcrumb"><a href="/">Inicio</a> › Calculadoras Nacionales › Alquileres IPC / ICL</div>
      <h1>Calculadora de Aumento de Alquiler por IPC e ICL en Argentina</h1>
      <p class="subtitle">Simulá la actualización de tu contrato de alquiler según frecuencia trimestral, cuatrimestral o semestral, compará IPC vs. ICL y descubrí cuánto podés recuperar haciendo rendir el dinero antes del vencimiento.</p>
    </section>

    <section class="grid-main">
      <div class="card">
        <div class="card-title">
          <span>🏠 Simulador de Ajuste de Alquiler (IPC / ICL)</span>
        </div>

        <div class="form-group">
          <label class="form-label" for="currentRent">Monto actual del alquiler ($ ARS)</label>
          <input id="currentRent" type="number" class="input-control" value="480000" min="10000" step="10000" />
          <div class="preset-pills">
            <button type="button" class="pill-btn" data-rent="350000">$350.000</button>
            <button type="button" class="pill-btn" data-rent="480000">$480.000</button>
            <button type="button" class="pill-btn" data-rent="650000">$650.000</button>
            <button type="button" class="pill-btn" data-rent="900000">$900.000</button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="updateFreq">Frecuencia de actualización del contrato</label>
          <select id="updateFreq" class="select-control">
            <option value="3" selected>Trimestral (cada 3 meses)</option>
            <option value="4">Cuatrimestral (cada 4 meses)</option>
            <option value="6">Semestral (cada 6 meses)</option>
            <option value="12">Anual (cada 12 meses)</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="indexType">Índice de ajuste pactado</label>
          <select id="indexType" class="select-control">
            <option value="ipc" selected>IPC (Inflación INDEC)</option>
            <option value="icl">ICL (Índice Contratos de Locación BCRA: IPC + RIPTE)</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="monthlyRate">Variación mensual promedio estimada del índice (%)</label>
          <input id="monthlyRate" type="number" class="input-control" value="3.2" min="0.5" max="25" step="0.1" />
        </div>

        <div class="result-highlight">
          <div class="result-label">Nuevo Monto de Alquiler Actualizado</div>
          <div class="result-value" id="newRentOut">$527.575 ARS</div>
          <div class="result-sub" id="rentDiffOut">Aumento acumulado del <strong>+9,91%</strong> (+$47.575 ARS por mes)</div>
        </div>

        <ul class="breakdown-list">
          <li class="breakdown-item">
            <span>Equivalente del nuevo alquiler en Dólar MEP / USDT</span>
            <strong id="rentUsdOut">442,60 USD</strong>
          </li>
          <li class="breakdown-item">
            <span>Total a pagar durante el nuevo período (<span id="monthsLabel">3</span> meses)</span>
            <strong id="periodTotalOut">$1.582.725 ARS</strong>
          </li>
          <li class="breakdown-item">
            <span>Interés ganado colocando el alquiler 10 días en Billetera Remunerada (40% TNA)</span>
            <strong id="floatYieldOut" style="color:var(--accent-green);">+$5.782 ARS / mes gratis</strong>
          </li>
        </ul>
      </div>

      <aside>
        <div class="affiliate-box">
          <span class="affiliate-badge">${affiliates.cryptoCardPrimary.badge}</span>
          <h2 style="font-size:1.12rem;margin-bottom:0.4rem;">Hacé Rendir la Plata del Alquiler hasta el Día de Pago</h2>
          <p style="font-size:0.88rem;color:var(--text-secondary);">
            Guardá tu fondo de alquiler en USDT o pesos remunerados en <strong>Belo</strong> o <strong>Lemon</strong> y retirá al instante por transferencia CBU/CVU el día que vence el contrato.
          </p>
          <a href="${affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored" class="cta-btn">
            ${affiliates.cryptoCardPrimary.ctaText}
          </a>
        </div>

        <div class="affiliate-box">
          <span class="affiliate-badge">${affiliates.cryptoCardSecondary.badge}</span>
          <h3 style="font-size:1.05rem;margin-bottom:0.4rem;">${affiliates.cryptoCardSecondary.name}</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);">
            ${affiliates.cryptoCardSecondary.bonusText}
          </p>
          <a href="${affiliates.cryptoCardSecondary.url}" target="_blank" rel="noopener sponsored" class="cta-btn cta-btn-secondary">
            ${affiliates.cryptoCardSecondary.ctaText}
          </a>
        </div>

        <div class="affiliate-box">
          <span class="affiliate-badge">${affiliates.exchangePrimary.badge}</span>
          <h3 style="font-size:1.05rem;margin-bottom:0.4rem;">Fondo de Garantía en USDT (Binance Simple Earn)</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);">
            Si estás ahorrando para el depósito o mudanza, dolarizalo en USDT con rendimiento diario.
          </p>
          <a href="${affiliates.exchangePrimary.url}" target="_blank" rel="noopener sponsored" class="cta-btn">
            ${affiliates.exchangePrimary.ctaText}
          </a>
        </div>
      </aside>
    </section>

    <section class="faq-section">
      <h2 style="margin-bottom:1rem;">Preguntas Frecuentes sobre Alquileres por IPC e ICL</h2>
      ${faqs
        .map(
          (f) => `
        <article class="faq-item">
          <h3>${f.q}</h3>
          <p>${f.a}</p>
        </article>`
        )
        .join('')}
    </section>
  </main>
  ${renderFooter()}
  <script>
    (function() {
      const usdRate = ${Number(rates.cripto.venta) || 1192};
      const fmtArs = (n) => '$' + Math.round(n).toLocaleString('es-AR') + ' ARS';

      const rentInput = document.getElementById('currentRent');
      const freqSelect = document.getElementById('updateFreq');
      const indexSelect = document.getElementById('indexType');
      const rateInput = document.getElementById('monthlyRate');

      function recalc() {
        const current = Math.max(0, Number(rentInput.value) || 0);
        const months = Number(freqSelect.value) || 3;
        const baseMonthly = Math.max(0, Number(rateInput.value) || 0) / 100;
        const factorIndex = indexSelect.value === 'icl' ? 1.035 : 1.0;

        const compoundFactor = Math.pow(1 + baseMonthly * factorIndex, months);
        const newRent = current * compoundFactor;
        const diff = newRent - current;
        const pct = (compoundFactor - 1) * 100;
        const tenDayFloat = newRent * (0.40 / 365) * 10;

        document.getElementById('newRentOut').textContent = fmtArs(newRent);
        document.getElementById('rentDiffOut').innerHTML =
          'Aumento acumulado del <strong>+' + pct.toFixed(2).replace('.', ',') + '%</strong> (+' + fmtArs(diff) + ' por mes)';
        document.getElementById('rentUsdOut').textContent =
          (newRent / usdRate).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' USD';
        document.getElementById('monthsLabel').textContent = String(months);
        document.getElementById('periodTotalOut').textContent = fmtArs(newRent * months);
        document.getElementById('floatYieldOut').textContent = '+' + fmtArs(tenDayFloat) + ' / mes gratis';
      }

      rentInput.addEventListener('input', recalc);
      freqSelect.addEventListener('change', recalc);
      indexSelect.addEventListener('change', recalc);
      rateInput.addEventListener('input', recalc);

      document.querySelectorAll('[data-rent]').forEach((btn) => {
        btn.addEventListener('click', () => {
          rentInput.value = btn.getAttribute('data-rent');
          recalc();
        });
      });

      recalc();
    })();
  </script>
</body>
</html>`;
}

function generateMonotributoHtml(rates) {
  const { affiliates, siteUrl, siteName } = monetization;
  const faqs = [
    {
      q: '¿Cómo saber en qué categoría de Monotributo estoy según mis ingresos mensuales?',
      a: 'Debés anualizar tu facturación multiplicando tu ingreso promedio mensual por 12 (o sumando los últimos 12 meses corridos) y compararlo con los topes vigentes de las categorías A a K de ARCA (ex AFIP).'
    },
    {
      q: '¿Cómo facturar exportación de servicios trabajando como contractor o freelancer para el exterior?',
      a: 'Quienes exportan servicios al exterior emiten Factura E y pueden cobrar en dólares o convertir sus cobros de Deel, Upwork, Payoneer o Stripe mediante cuentas en EE.UU. como Takenos y Wallbit al tipo de cambio financiero o USDT.'
    },
    {
      q: '¿Cuándo conviene recategorizarse en el Monotributo?',
      a: 'Las recategorizaciones semestrales se realizan en enero y julio evaluando la facturación acumulada de los últimos 12 meses.'
    }
  ];

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <title>Calculadora y Simulador de Categorías de Monotributo Argentina 2026 | ${siteName}</title>
  <meta name="description" content="Calculá qué categoría de Monotributo te corresponde según tu facturación mensual o anual en pesos o dólares. Simulador para servicios, comercio y freelancers que exportan servicios." />
  <link rel="canonical" href="${siteUrl}/calculadora-monotributo-categorias.html" />
  <meta property="og:title" content="Calculadora de Categorías de Monotributo Argentina + Guía Freelancers USD" />
  <meta property="og:description" content="Ingresá tu facturación mensual o en USD y descubrí tu categoría exacta de Monotributo, cuota mensual e impacto porcentual." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${siteUrl}/calculadora-monotributo-categorias.html" />
  <script type="application/ld+json">${buildFaqSchema(faqs)}</script>
  <style>${getSharedStyles()}</style>
</head>
<body>
  ${renderHeader('monotributo')}
  <main class="container">
    <section class="hero">
      <div class="breadcrumb"><a href="/">Inicio</a> › Calculadoras Nacionales › Monotributo Categorías</div>
      <h1>Calculadora de Categorías de Monotributo Argentina (Servicios y Exportación USD)</h1>
      <p class="subtitle">Simulá en qué escala del Monotributo (Categorías A a K) entrás según tu ingreso mensual en pesos o dólares, conocé la cuota mensual total y optimizá tus cobros del exterior.</p>
    </section>

    <section class="grid-main">
      <div class="card">
        <div class="card-title">
          <span>📋 Simulador Interactivo de Categoría Monotributo</span>
        </div>

        <div class="form-group">
          <label class="form-label" for="incomeMonthlyArs">Facturación mensual promedio ($ ARS)</label>
          <input id="incomeMonthlyArs" type="number" class="input-control" value="1800000" min="50000" step="50000" />
          <div class="preset-pills">
            <button type="button" class="pill-btn" data-ars="600000">$600.000/mes</button>
            <button type="button" class="pill-btn" data-ars="1200000">$1.200.000/mes</button>
            <button type="button" class="pill-btn" data-ars="2500000">$2.500.000/mes</button>
            <button type="button" class="pill-btn" data-ars="4500000">$4.500.000/mes</button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="activityType">Tipo de Actividad</label>
          <select id="activityType" class="select-control">
            <option value="servicios" selected>Locación y Prestación de Servicios / Exportación Freelance</option>
            <option value="productos">Venta de Cosas Muebles (Comercio)</option>
          </select>
        </div>

        <div class="result-highlight">
          <div class="result-label">Categoría Recomendada según Facturación Anualizada</div>
          <div class="result-value" id="catNameOut">Categoría D</div>
          <div class="result-sub" id="catQuotaOut">Cuota mensual total estimada: <strong>$63.000 ARS/mes</strong> (representa solo el <strong>3,50%</strong> de tu ingreso)</div>
        </div>

        <ul class="breakdown-list">
          <li class="breakdown-item">
            <span>Facturación Anual Proyectada (12 meses)</span>
            <strong id="annualArsOut">$21.600.000 ARS</strong>
          </li>
          <li class="breakdown-item">
            <span>Tope Máximo Anual de la Categoría</span>
            <strong id="catLimitOut">$24.250.000 ARS</strong>
          </li>
          <li class="breakdown-item">
            <span>Margen disponible antes de saltar de categoría</span>
            <strong id="catMarginOut" style="color:var(--accent-green);">$2.650.000 ARS / año</strong>
          </li>
          <li class="breakdown-item">
            <span>Equivalente de tu ingreso mensual en Dólar Cripto / CCL</span>
            <strong id="usdMonthlyOut">1.510,07 USD / mes</strong>
          </li>
        </ul>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Cat.</th>
                <th>Tope Anual ($ ARS)</th>
                <th>Tope Mensual Promedio</th>
                <th>Cuota Servicios</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>A</strong></td><td>$7.813.000</td><td>$651.083</td><td>$32.220</td></tr>
              <tr><td><strong>B</strong></td><td>$11.447.000</td><td>$953.916</td><td>$36.680</td></tr>
              <tr><td><strong>C</strong></td><td>$16.050.000</td><td>$1.337.500</td><td>$42.950</td></tr>
              <tr><td><strong>D</strong></td><td>$19.926.000</td><td>$1.660.500</td><td>$55.050</td></tr>
              <tr><td><strong>E</strong></td><td>$23.439.000</td><td>$1.953.250</td><td>$77.950</td></tr>
              <tr><td><strong>F</strong></td><td>$29.374.000</td><td>$2.447.833</td><td>$98.100</td></tr>
              <tr><td><strong>G</strong></td><td>$35.128.000</td><td>$2.927.333</td><td>$149.800</td></tr>
              <tr><td><strong>H</strong></td><td>$53.298.000</td><td>$4.441.500</td><td>$340.000</td></tr>
              <tr><td><strong>I</strong></td><td>$59.657.000</td><td>$4.971.416</td><td>$627.000</td></tr>
              <tr><td><strong>J</strong></td><td>$68.318.000</td><td>$5.693.166</td><td>$759.400</td></tr>
              <tr><td><strong>K</strong></td><td>$82.370.000</td><td>$6.864.166</td><td>$1.050.300</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <aside>
        <div class="affiliate-box">
          <span class="affiliate-badge">${affiliates.freelancePrimary.badge}</span>
          <h2 style="font-size:1.15rem;margin-bottom:0.4rem;">¿Exportás Servicios al Exterior? Cobrá en USD y Retirá en Minutos</h2>
          <p style="font-size:0.88rem;color:var(--text-secondary);">
            ${affiliates.freelancePrimary.bonusText}
          </p>
          <a href="${affiliates.freelancePrimary.url}" target="_blank" rel="noopener sponsored" class="cta-btn">
            ${affiliates.freelancePrimary.ctaText}
          </a>
        </div>

        <div class="affiliate-box">
          <span class="affiliate-badge">${affiliates.freelanceSecondary.badge}</span>
          <h3 style="font-size:1.05rem;margin-bottom:0.4rem;">${affiliates.freelanceSecondary.name}</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);">
            ${affiliates.freelanceSecondary.bonusText}
          </p>
          <a href="${affiliates.freelanceSecondary.url}" target="_blank" rel="noopener sponsored" class="cta-btn cta-btn-secondary">
            ${affiliates.freelanceSecondary.ctaText}
          </a>
        </div>

        <div class="affiliate-box">
          <span class="affiliate-badge">${affiliates.cryptoCardPrimary.badge}</span>
          <h3 style="font-size:1.05rem;margin-bottom:0.4rem;">Pagá Software y Herramientas en USD sin Impuestos</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);">
            Ahorrá un 22% en ChatGPT, Cursor, Figma, AWS y Adobe pagando con Dólar Cripto desde Belo.
          </p>
          <a href="${affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored" class="cta-btn">
            ${affiliates.cryptoCardPrimary.ctaText}
          </a>
        </div>
      </aside>
    </section>

    <section class="faq-section">
      <h2 style="margin-bottom:1rem;">Preguntas Frecuentes sobre Monotributo y Exportación de Servicios</h2>
      ${faqs
        .map(
          (f) => `
        <article class="faq-item">
          <h3>${f.q}</h3>
          <p>${f.a}</p>
        </article>`
        )
        .join('')}
    </section>
  </main>
  ${renderFooter()}
  <script>
    (function() {
      const usdRate = ${Number(rates.cripto.venta) || 1192};
      const categories = [
        { code: 'A', maxAnnual: 7813000, quotaServ: 32220, quotaProd: 32220 },
        { code: 'B', maxAnnual: 11447000, quotaServ: 36680, quotaProd: 36680 },
        { code: 'C', maxAnnual: 16050000, quotaServ: 42950, quotaProd: 41980 },
        { code: 'D', maxAnnual: 19926000, quotaServ: 55050, quotaProd: 53710 },
        { code: 'E', maxAnnual: 23439000, quotaServ: 77950, quotaProd: 70430 },
        { code: 'F', maxAnnual: 29374000, quotaServ: 98100, quotaProd: 84530 },
        { code: 'G', maxAnnual: 35128000, quotaServ: 149800, quotaProd: 103320 },
        { code: 'H', maxAnnual: 53298000, quotaServ: 340000, quotaProd: 206800 },
        { code: 'I', maxAnnual: 59657000, quotaServ: 627000, quotaProd: 309000 },
        { code: 'J', maxAnnual: 68318000, quotaServ: 759400, quotaProd: 377800 },
        { code: 'K', maxAnnual: 82370000, quotaServ: 1050300, quotaProd: 456700 }
      ];
      const fmtArs = (n) => '$' + Math.round(n).toLocaleString('es-AR') + ' ARS';

      const incomeInput = document.getElementById('incomeMonthlyArs');
      const actSelect = document.getElementById('activityType');

      function recalc() {
        const monthly = Math.max(1, Number(incomeInput.value) || 0);
        const annual = monthly * 12;
        const isServ = actSelect.value === 'servicios';

        let matched = categories.find((c) => annual <= c.maxAnnual);
        let exceeded = false;
        if (!matched) {
          matched = categories[categories.length - 1];
          exceeded = true;
        }

        const quota = isServ ? matched.quotaServ : matched.quotaProd;
        const burdenPct = (quota / monthly) * 100;
        const margin = Math.max(0, matched.maxAnnual - annual);

        document.getElementById('catNameOut').textContent = exceeded
          ? 'Excede Tope Cat. K (Régimen General)'
          : 'Categoría ' + matched.code;
        document.getElementById('catQuotaOut').innerHTML =
          'Cuota mensual total estimada: <strong>' +
          fmtArs(quota) +
          '/mes</strong> (representa solo el <strong>' +
          burdenPct.toFixed(2).replace('.', ',') +
          '%</strong> de tu ingreso)';
        document.getElementById('annualArsOut').textContent = fmtArs(annual);
        document.getElementById('catLimitOut').textContent = fmtArs(matched.maxAnnual);
        document.getElementById('catMarginOut').textContent = exceeded
          ? '$0 ARS (Supera el límite máximo)'
          : fmtArs(margin) + ' / año';
        document.getElementById('usdMonthlyOut').textContent =
          (monthly / usdRate).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) +
          ' USD / mes';
      }

      incomeInput.addEventListener('input', recalc);
      actSelect.addEventListener('change', recalc);

      document.querySelectorAll('[data-ars]').forEach((btn) => {
        btn.addEventListener('click', () => {
          incomeInput.value = btn.getAttribute('data-ars');
          recalc();
        });
      });

      recalc();
    })();
  </script>
</body>
</html>`;
}

function generatePlazoFijoVsDolarHtml(rates) {
  const { affiliates, siteUrl, siteName } = monetization;
  const faqs = [
    {
      q: '¿Qué rinde más hoy en Argentina: Plazo Fijo, Billetera Virtual o Dólar Cripto USDT?',
      a: 'El plazo fijo bancario inmoviliza los pesos por 30 días y queda expuesto a cualquier salto del tipo de cambio. Las billeteras virtuales dan liquidez inmediata en pesos, mientras que el Dólar Cripto (USDT en Binance Simple Earn o Belo) protege el capital en moneda dura y genera hasta un 10,5% - 12% anual en dólares.'
    },
    {
      q: '¿Qué tasa de devaluación mensual hace que el dólar le gane al plazo fijo?',
      a: 'Si la tasa mensual efectiva del plazo fijo es del 2,8% al 3,1%, cualquier suba del dólar MEP o Cripto superior a ese porcentaje en el mismo período de 30 días hace que estar dolarizado en USDT más su rendimiento Earn supere al plazo fijo.'
    },
    {
      q: '¿Se puede rescatar el dinero en USDT en cualquier momento?',
      a: 'Sí. A diferencia del plazo fijo bancario que bloquea el capital durante 30 días mínimo, los rendimientos flexibles de USDT en Binance y Belo permiten retirar a pesos argentinos por transferencia CBU/CVU las 24 horas, incluso fines de semana.'
    }
  ];

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <title>Simulador Plazo Fijo vs. Billeteras Virtuales vs. Dólar Cripto USDT 2026 | ${siteName}</title>
  <meta name="description" content="Compará en tiempo real cuánto rinde tu capital en Plazo Fijo Tradicional vs. Billeteras Remuneradas vs. Dólar Cripto (USDT Earn) en Argentina." />
  <link rel="canonical" href="${siteUrl}/calculadora-plazo-fijo-vs-dolar.html" />
  <meta property="og:title" content="Simulador Plazo Fijo vs. Billeteras Virtuales vs. Dólar Cripto USDT" />
  <meta property="og:description" content="Calculá el punto de equilibrio cambiario (dolar breakeven) y descubrí qué inversión gana en 30, 60, 90 o 365 días." />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${siteUrl}/calculadora-plazo-fijo-vs-dolar.html" />
  <script type="application/ld+json">${buildFaqSchema(faqs)}</script>
  <style>${getSharedStyles()}</style>
</head>
<body>
  ${renderHeader('plazofijo')}
  <main class="container">
    <section class="hero">
      <div class="breadcrumb"><a href="/">Inicio</a> › Calculadoras Nacionales › Plazo Fijo vs. Dólar</div>
      <h1>Simulador Plazo Fijo vs. Billeteras Virtuales vs. Dólar Cripto (USDT)</h1>
      <p class="subtitle">Ingresá tu capital y plazo en días para comparar cuánto ganás con un Plazo Fijo bancario tradicional frente a cuentas remuneradas y Dólar Cripto USDT con rendimiento diario.</p>
    </section>

    <section class="grid-main">
      <div class="card">
        <div class="card-title">
          <span>⚖️ Comparador de Rendimiento Real e Inflación Cambiaria</span>
        </div>

        <div class="form-group">
          <label class="form-label" for="capitalArs">Capital a invertir ($ ARS)</label>
          <input id="capitalArs" type="number" class="input-control" value="1500000" min="10000" step="50000" />
          <div class="preset-pills">
            <button type="button" class="pill-btn" data-cap="500000">$500.000</button>
            <button type="button" class="pill-btn" data-cap="1500000">$1.500.000</button>
            <button type="button" class="pill-btn" data-cap="3000000">$3.000.000</button>
            <button type="button" class="pill-btn" data-cap="10000000">$10.000.000</button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="daysTerm">Plazo de la inversión</label>
          <select id="daysTerm" class="select-control">
            <option value="30" selected>30 días (1 mes)</option>
            <option value="60">60 días (2 meses)</option>
            <option value="90">90 días (3 meses)</option>
            <option value="180">180 días (6 meses)</option>
            <option value="365">365 días (1 año)</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="pfTna">TNA Plazo Fijo Bancario (%)</label>
          <input id="pfTna" type="number" class="input-control" value="37" min="1" max="200" step="0.5" />
        </div>

        <div class="form-group">
          <label class="form-label" for="expectedDeval">Suba mensual estimada del Dólar (%)</label>
          <input id="expectedDeval" type="number" class="input-control" value="3.5" min="0" max="50" step="0.5" />
        </div>

        <div class="result-highlight">
          <div class="result-label">Dólar de Equilibrio (Breakeven) al Final del Plazo</div>
          <div class="result-value" id="breakevenUsdOut">$1.228,25 ARS</div>
          <div class="result-sub" id="winnerSummaryOut">Si el dólar supera ese valor al vencimiento, <strong>Dólar Cripto USDT + Earn le gana al Plazo Fijo</strong> con liquidez 24/7.</div>
        </div>

        <ul class="breakdown-list">
          <li class="breakdown-item">
            <span>1. Plazo Fijo Tradicional (Capital bloqueado)</span>
            <strong id="pfTotalOut">$1.545.616 ARS</strong>
          </li>
          <li class="breakdown-item">
            <span>2. Billetera Virtual Remunerada (40% TNA · Liquidez inmediata)</span>
            <strong id="walletTotalOut">$1.549.315 ARS</strong>
          </li>
          <li class="breakdown-item">
            <span>3. Dólar Cripto USDT + Simple Earn (10.5% TNA en USD)</span>
            <strong id="usdtTotalOut" style="color:var(--accent-green);">$1.566.120 ARS (1.269,28 USDT)</strong>
          </li>
        </ul>
      </div>

      <aside>
        <div class="affiliate-box">
          <span class="affiliate-badge">${affiliates.exchangePrimary.badge}</span>
          <h2 style="font-size:1.15rem;margin-bottom:0.4rem;">Invertí en USDT Simple Earn con Liquidez 24/7</h2>
          <p style="font-size:0.88rem;color:var(--text-secondary);">
            ${affiliates.exchangePrimary.bonusText}
          </p>
          <a href="${affiliates.exchangePrimary.url}" target="_blank" rel="noopener sponsored" class="cta-btn">
            ${affiliates.exchangePrimary.ctaText}
          </a>
        </div>

        <div class="affiliate-box">
          <span class="affiliate-badge">${affiliates.cryptoCardPrimary.badge}</span>
          <h3 style="font-size:1.05rem;margin-bottom:0.4rem;">${affiliates.cryptoCardPrimary.name}</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);">
            Pasá tus pesos a USDT al instante desde tu CBU/CVU y recibí rendimientos diarios en dólares sin inmovilizar tu plata.
          </p>
          <a href="${affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored" class="cta-btn cta-btn-secondary">
            ${affiliates.cryptoCardPrimary.ctaText}
          </a>
        </div>

        <div class="affiliate-box">
          <span class="affiliate-badge">${affiliates.cryptoCardSecondary.badge}</span>
          <h3 style="font-size:1.05rem;margin-bottom:0.4rem;">${affiliates.cryptoCardSecondary.name}</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);">
            ${affiliates.cryptoCardSecondary.bonusText}
          </p>
          <a href="${affiliates.cryptoCardSecondary.url}" target="_blank" rel="noopener sponsored" class="cta-btn">
            ${affiliates.cryptoCardSecondary.ctaText}
          </a>
        </div>
      </aside>
    </section>

    <section class="faq-section">
      <h2 style="margin-bottom:1rem;">Preguntas Frecuentes: Plazo Fijo vs. Dólar Cripto y Billeteras</h2>
      ${faqs
        .map(
          (f) => `
        <article class="faq-item">
          <h3>${f.q}</h3>
          <p>${f.a}</p>
        </article>`
        )
        .join('')}
    </section>
  </main>
  ${renderFooter()}
  <script>
    (function() {
      const currentUsd = ${Number(rates.cripto.venta) || 1192};
      const fmtArs = (n) => '$' + Math.round(n).toLocaleString('es-AR') + ' ARS';
      const fmtUsd = (n) => n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      const capInput = document.getElementById('capitalArs');
      const daysSelect = document.getElementById('daysTerm');
      const pfInput = document.getElementById('pfTna');
      const devalInput = document.getElementById('expectedDeval');

      function recalc() {
        const cap = Math.max(0, Number(capInput.value) || 0);
        const days = Number(daysSelect.value) || 30;
        const pfTna = Math.max(0, Number(pfInput.value) || 0) / 100;
        const walletTna = 0.40;
        const usdtEarnTna = 0.105;
        const monthlyDeval = Math.max(0, Number(devalInput.value) || 0) / 100;

        const pfFinalArs = cap * (1 + pfTna * (days / 365));
        const walletFinalArs = cap * (1 + walletTna * (days / 365));

        const initialUsdt = cap / currentUsd;
        const finalUsdt = initialUsdt * (1 + usdtEarnTna * (days / 365));
        const projectedUsdPrice = currentUsd * Math.pow(1 + monthlyDeval, days / 30);
        const usdtFinalArs = finalUsdt * projectedUsdPrice;

        const breakevenUsd = pfFinalArs / finalUsdt;

        document.getElementById('breakevenUsdOut').textContent =
          '$' + fmtUsd(breakevenUsd) + ' ARS';
        document.getElementById('pfTotalOut').textContent = fmtArs(pfFinalArs);
        document.getElementById('walletTotalOut').textContent = fmtArs(walletFinalArs);
        document.getElementById('usdtTotalOut').textContent =
          fmtArs(usdtFinalArs) + ' (' + fmtUsd(finalUsdt) + ' USDT)';
      }

      capInput.addEventListener('input', recalc);
      daysSelect.addEventListener('change', recalc);
      pfInput.addEventListener('input', recalc);
      devalInput.addEventListener('input', recalc);

      document.querySelectorAll('[data-cap]').forEach((btn) => {
        btn.addEventListener('click', () => {
          capInput.value = btn.getAttribute('data-cap');
          recalc();
        });
      });

      recalc();
    })();
  </script>
</body>
</html>`;
}

export async function generateNationalCalculators(providedRates) {
  const rates = providedRates || (await fetchLiveRates());
  fs.mkdirSync(DIST_DIR, { recursive: true });

  const files = [
    {
      filename: 'calculadora-aguinaldo-sac.html',
      content: generateAguinaldoHtml(rates)
    },
    {
      filename: 'calculadora-alquiler-icl-ipc.html',
      content: generateAlquilerHtml(rates)
    },
    {
      filename: 'calculadora-monotributo-categorias.html',
      content: generateMonotributoHtml(rates)
    },
    {
      filename: 'calculadora-plazo-fijo-vs-dolar.html',
      content: generatePlazoFijoVsDolarHtml(rates)
    }
  ];

  for (const file of files) {
    fs.writeFileSync(path.join(DIST_DIR, file.filename), file.content, 'utf8');
  }

  console.log(`✅ Generadas ${files.length} calculadoras nacionales de alto tráfico en dist/`);
  return files.map((f) => f.filename);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  generateNationalCalculators();
}
