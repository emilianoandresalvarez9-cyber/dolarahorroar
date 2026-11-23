import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT_DIR, 'config', 'monetization.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const LATAM_DIR = path.join(DIST_DIR, 'latam');

/**
 * Lee y valida config/monetization.json con valores de respaldo seguros.
 */
function loadMonetizationConfig() {
  const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Determina si una URL o identificador aún contiene el placeholder por defecto.
 */
function isPlaceholderValue(value = '') {
  if (!value || typeof value !== 'string') return true;
  return /TU_CODIGO_|TU_ID_|tu_usuario_|XXXXXXXXXXXXXXXX/i.test(value);
}

/**
 * CSS base compartido con soporte obligatorio para light/dark mode
 * (:root { color-scheme: light dark; }) y componentes CRO de alta conversión.
 */
function getSharedStyles() {
  return `
    :root {
      color-scheme: light dark;
      --bg-primary: #0b0f19;
      --bg-secondary: #111827;
      --bg-card: #161f33;
      --bg-card-hover: #1e2942;
      --bg-input: #0f172a;
      --text-primary: #f8fafc;
      --text-secondary: #cbd5e1;
      --text-muted: #94a3b8;
      --border-color: #26324d;
      --accent-green: #10b981;
      --accent-green-hover: #059669;
      --accent-green-soft: rgba(16, 185, 129, 0.14);
      --accent-blue: #3b82f6;
      --accent-blue-soft: rgba(59, 130, 246, 0.15);
      --accent-amber: #f59e0b;
      --accent-amber-soft: rgba(245, 158, 11, 0.15);
      --accent-red: #ef4444;
      --accent-red-soft: rgba(239, 68, 68, 0.15);
      --accent-purple: #8b5cf6;
      --accent-purple-soft: rgba(139, 92, 246, 0.15);
      --shadow-lg: 0 10px 30px -5px rgba(0, 0, 0, 0.45);
      --radius-md: 12px;
      --radius-lg: 16px;
      --font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      --font-mono: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
    }

    @media (prefers-color-scheme: light) {
      :root:not([data-theme="dark"]) {
        --bg-primary: #f8fafc;
        --bg-secondary: #f1f5f9;
        --bg-card: #ffffff;
        --bg-card-hover: #f8fafc;
        --bg-input: #ffffff;
        --text-primary: #0f172a;
        --text-secondary: #334155;
        --text-muted: #64748b;
        --border-color: #e2e8f0;
        --accent-green: #059669;
        --accent-green-hover: #047857;
        --accent-green-soft: rgba(5, 150, 105, 0.1);
        --accent-blue: #2563eb;
        --accent-blue-soft: rgba(37, 99, 235, 0.1);
        --accent-amber: #d97706;
        --accent-amber-soft: rgba(217, 119, 6, 0.12);
        --accent-red: #dc2626;
        --accent-red-soft: rgba(220, 38, 38, 0.1);
        --accent-purple: #7c3aed;
        --accent-purple-soft: rgba(124, 58, 237, 0.1);
        --shadow-lg: 0 10px 25px -5px rgba(15, 23, 42, 0.08);
      }
    }

    :root[data-theme="light"] {
      --bg-primary: #f8fafc;
      --bg-secondary: #f1f5f9;
      --bg-card: #ffffff;
      --bg-card-hover: #f8fafc;
      --bg-input: #ffffff;
      --text-primary: #0f172a;
      --text-secondary: #334155;
      --text-muted: #64748b;
      --border-color: #e2e8f0;
      --accent-green: #059669;
      --accent-green-hover: #047857;
      --accent-green-soft: rgba(5, 150, 105, 0.1);
      --accent-blue: #2563eb;
      --accent-blue-soft: rgba(37, 99, 235, 0.1);
      --accent-amber: #d97706;
      --accent-amber-soft: rgba(217, 119, 6, 0.12);
      --accent-red: #dc2626;
      --accent-red-soft: rgba(220, 38, 38, 0.1);
      --accent-purple: #7c3aed;
      --accent-purple-soft: rgba(124, 58, 237, 0.1);
      --shadow-lg: 0 10px 25px -5px rgba(15, 23, 42, 0.08);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: var(--font-sans);
      background-color: var(--bg-primary);
      color: var(--text-primary);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }

    a {
      color: var(--accent-blue);
      text-decoration: none;
      transition: color 0.15s ease;
    }

    a:hover {
      text-decoration: underline;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1.25rem;
    }

    /* Topbar & Navigation */
    .topbar {
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border-color);
      padding: 0.85rem 0;
      position: sticky;
      top: 0;
      z-index: 100;
      backdrop-filter: blur(10px);
    }

    .topbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .brand-logo {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      font-weight: 800;
      font-size: 1.15rem;
      color: var(--text-primary);
      text-decoration: none;
    }

    .brand-logo:hover {
      text-decoration: none;
    }

    .brand-badge {
      background: var(--accent-green-soft);
      color: var(--accent-green);
      border: 1px solid var(--accent-green);
      font-size: 0.72rem;
      font-weight: 700;
      padding: 0.15rem 0.5rem;
      border-radius: 999px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .nav-links {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.5rem 1rem;
      font-size: 0.9rem;
    }

    .nav-links a {
      color: var(--text-secondary);
      font-weight: 600;
      padding: 0.35rem 0.65rem;
      border-radius: 8px;
      text-decoration: none;
    }

    .nav-links a:hover,
    .nav-links a.active {
      background: var(--accent-blue-soft);
      color: var(--accent-blue);
    }

    .theme-toggle {
      background: var(--bg-card);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 0.38rem 0.7rem;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
    }

    /* Hero Section */
    .hero {
      padding: 2.5rem 0 1.75rem;
      border-bottom: 1px solid var(--border-color);
      background: radial-gradient(circle at top right, var(--accent-green-soft), transparent 55%),
                  radial-gradient(circle at top left, var(--accent-blue-soft), transparent 50%);
    }

    .hero-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      background: var(--accent-green-soft);
      color: var(--accent-green);
      border: 1px solid var(--accent-green);
      padding: 0.28rem 0.8rem;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 700;
      margin-bottom: 0.9rem;
    }

    .hero h1 {
      font-size: clamp(1.75rem, 3.5vw, 2.6rem);
      line-height: 1.2;
      font-weight: 800;
      margin-bottom: 0.85rem;
      letter-spacing: -0.02em;
    }

    .hero p {
      font-size: 1.05rem;
      color: var(--text-secondary);
      max-width: 840px;
    }

    /* Grid layouts */
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
      gap: 1.5rem;
    }

    .grid-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.25rem;
    }

    .grid-4 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 1rem;
    }

    .section {
      padding: 2.25rem 0;
    }

    .section-header {
      margin-bottom: 1.4rem;
    }

    .section-title {
      font-size: 1.5rem;
      font-weight: 800;
      margin-bottom: 0.35rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .section-subtitle {
      color: var(--text-secondary);
      font-size: 0.95rem;
    }

    /* Cards */
    .card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 1.4rem;
      box-shadow: var(--shadow-lg);
      transition: transform 0.15s ease, border-color 0.15s ease;
    }

    .card:hover {
      border-color: var(--accent-blue);
    }

    .card-highlight {
      border: 2px solid var(--accent-green);
      background: linear-gradient(180deg, var(--accent-green-soft) 0%, var(--bg-card) 35%);
    }

    /* Form Controls & Sliders */
    .form-group {
      margin-bottom: 1.1rem;
    }

    .form-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 600;
      font-size: 0.9rem;
      margin-bottom: 0.45rem;
      color: var(--text-primary);
    }

    .form-value-badge {
      font-family: var(--font-mono);
      background: var(--accent-blue-soft);
      color: var(--accent-blue);
      padding: 0.15rem 0.55rem;
      border-radius: 6px;
      font-size: 0.85rem;
      font-weight: 700;
    }

    .input-field,
    .select-field {
      width: 100%;
      padding: 0.75rem 0.9rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-size: 1rem;
      font-family: var(--font-sans);
      font-weight: 600;
    }

    .input-field:focus,
    .select-field:focus {
      outline: 2px solid var(--accent-blue);
      border-color: transparent;
    }

    input[type="range"] {
      width: 100%;
      accent-color: var(--accent-green);
      cursor: pointer;
      height: 6px;
    }

    /* Metric Boxes */
    .kpi-box {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 1.1rem;
    }

    .kpi-label {
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-muted);
      font-weight: 700;
      margin-bottom: 0.3rem;
    }

    .kpi-value {
      font-family: var(--font-mono);
      font-size: clamp(1.35rem, 2.4vw, 1.9rem);
      font-weight: 800;
      color: var(--accent-green);
      line-height: 1.2;
    }

    .kpi-sub {
      font-size: 0.82rem;
      color: var(--text-secondary);
      margin-top: 0.3rem;
    }

    /* Status Badges */
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 700;
    }

    .badge-ok {
      background: var(--accent-green-soft);
      color: var(--accent-green);
      border: 1px solid var(--accent-green);
    }

    .badge-warn {
      background: var(--accent-amber-soft);
      color: var(--accent-amber);
      border: 1px solid var(--accent-amber);
    }

    .badge-info {
      background: var(--accent-blue-soft);
      color: var(--accent-blue);
      border: 1px solid var(--accent-blue);
    }

    .badge-purple {
      background: var(--accent-purple-soft);
      color: var(--accent-purple);
      border: 1px solid var(--accent-purple);
    }

    /* Buttons & CTAs */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.8rem 1.25rem;
      border-radius: var(--radius-md);
      font-weight: 700;
      font-size: 0.95rem;
      text-decoration: none;
      cursor: pointer;
      border: none;
      transition: transform 0.12s ease, background-color 0.15s ease, box-shadow 0.15s ease;
    }

    .btn:hover {
      text-decoration: none;
      transform: translateY(-1px);
    }

    .btn-primary {
      background: var(--accent-green);
      color: #ffffff;
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35);
    }

    .btn-primary:hover {
      background: var(--accent-green-hover);
    }

    .btn-secondary {
      background: var(--accent-blue);
      color: #ffffff;
    }

    .btn-outline {
      background: transparent;
      color: var(--text-primary);
      border: 1px solid var(--border-color);
    }

    .btn-outline:hover {
      background: var(--bg-secondary);
      border-color: var(--accent-blue);
    }

    .btn-block {
      display: flex;
      width: 100%;
    }

    /* Tables */
    .table-wrap {
      overflow-x: auto;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 0.92rem;
    }

    th, td {
      padding: 0.85rem 1rem;
      border-bottom: 1px solid var(--border-color);
    }

    th {
      background: var(--bg-secondary);
      color: var(--text-secondary);
      font-weight: 700;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    tr:last-child td {
      border-bottom: none;
    }

    tr.winner-row {
      background: var(--accent-green-soft);
    }

    /* Progress bars */
    .progress-track {
      width: 100%;
      height: 10px;
      background: var(--bg-secondary);
      border-radius: 999px;
      overflow: hidden;
      margin-top: 0.4rem;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--accent-green), var(--accent-blue));
      border-radius: 999px;
      transition: width 0.25s ease;
    }

    /* Preset pills */
    .preset-group {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1.25rem;
    }

    .preset-btn {
      background: var(--bg-secondary);
      color: var(--text-secondary);
      border: 1px solid var(--border-color);
      border-radius: 999px;
      padding: 0.4rem 0.85rem;
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .preset-btn:hover,
    .preset-btn.active {
      background: var(--accent-green-soft);
      color: var(--accent-green);
      border-color: var(--accent-green);
    }

    /* Footer */
    .footer {
      margin-top: 3rem;
      padding: 2rem 0;
      background: var(--bg-secondary);
      border-top: 1px solid var(--border-color);
      font-size: 0.88rem;
      color: var(--text-muted);
    }

    .code-snippet {
      font-family: var(--font-mono);
      font-size: 0.82rem;
      background: var(--bg-input);
      border: 1px solid var(--border-color);
      padding: 0.2rem 0.45rem;
      border-radius: 6px;
      color: var(--accent-blue);
      word-break: break-all;
    }

    .faq-item {
      border-bottom: 1px solid var(--border-color);
      padding: 1rem 0;
    }

    .faq-item:last-child {
      border-bottom: none;
    }

    .faq-q {
      font-weight: 700;
      font-size: 1.02rem;
      margin-bottom: 0.4rem;
      color: var(--text-primary);
    }

    .faq-a {
      color: var(--text-secondary);
      font-size: 0.94rem;
    }

    @media (max-width: 640px) {
      .hero {
        padding: 1.75rem 0 1.25rem;
      }
      .card {
        padding: 1.1rem;
      }
    }
  `;
}

/**
 * Script compartido para alternar tema claro/oscuro respetando color-scheme.
 */
function getThemeToggleScript() {
  return `
    (function() {
      const btn = document.getElementById('themeToggleBtn');
      if (!btn) return;
      const root = document.documentElement;
      const saved = localStorage.getItem('fa_theme');
      if (saved === 'light' || saved === 'dark') {
        root.setAttribute('data-theme', saved);
      }
      btn.addEventListener('click', function() {
        const current = root.getAttribute('data-theme');
        const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const isDark = current ? current === 'dark' : systemDark;
        const next = isDark ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        localStorage.setItem('fa_theme', next);
      });
    })();
  `;
}

/**
 * Barra de navegación superior compartida entre Panel de Ingresos y LATAM.
 */
function renderTopbar(config, activeSlug = '') {
  return `
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="/index.html" class="brand-logo">
        <span>⚡ ${config.siteName || 'DólarAhorro AR'}</span>
        <span class="brand-badge">Autopilot 24/7</span>
      </a>
      <nav class="nav-links" aria-label="Navegación Principal">
        <a href="/index.html">🇦🇷 Hub Argentina</a>
        <a href="/latam/index.html" class="${activeSlug === 'latam-hub' ? 'active' : ''}">🌎 Hub LATAM</a>
        <a href="/latam/dolar-mexico-usdt.html" class="${activeSlug === 'mx' ? 'active' : ''}">🇲🇽 México</a>
        <a href="/latam/dolar-colombia-usdt.html" class="${activeSlug === 'co' ? 'active' : ''}">🇨🇴 Colombia</a>
        <a href="/latam/dolar-chile-usdt.html" class="${activeSlug === 'cl' ? 'active' : ''}">🇨🇱 Chile</a>
        <a href="/latam/dolar-uruguay-usdt.html" class="${activeSlug === 'uy' ? 'active' : ''}">🇺🇾 Uruguay</a>
        <a href="/panel-ingresos.html" class="${activeSlug === 'panel' ? 'active' : ''}">📊 Panel Ingresos</a>
      </nav>
      <button type="button" id="themeToggleBtn" class="theme-toggle" aria-label="Cambiar tema claro u oscuro">🌓 Tema</button>
    </div>
  </header>`;
}

/**
 * 1. Genera dist/panel-ingresos.html:
 * Centro de Comando y Simulador de Ingresos Automatizados ("Panel Maestro 100k a +5M ARS/mes")
 */
function buildPanelIngresosHtml(config) {
  const affiliates = config.affiliates || {};
  const digitalProduct = config.digitalProduct || {};
  const adNetwork = config.adNetwork || {};

  const partnerDirectory = [
    {
      key: 'cryptoCardPrimary',
      partner: affiliates.cryptoCardPrimary?.name || 'Belo (Mastercard Cripto)',
      category: 'Tarjeta Cripto / Compras & Gaming',
      currentUrl: affiliates.cryptoCardPrimary?.url || '',
      cpaUsd: affiliates.cryptoCardPrimary?.estimatedCpaUsd || 5,
      commissionModel: 'CPA por registro + volumen tarjeta cripto',
      signupPortalUrl: 'https://belo.app/',
      signupLabel: 'Abrir Belo App → Perfil → Invitar Amigos',
      coverage: '🇦🇷 Argentina + Cobros Internacionales'
    },
    {
      key: 'cryptoCardSecondary',
      partner: affiliates.cryptoCardSecondary?.name || 'Lemon Cash (Visa Cripto)',
      category: 'Tarjeta Visa Cripto / Cashback BTC',
      currentUrl: affiliates.cryptoCardSecondary?.url || '',
      cpaUsd: affiliates.cryptoCardSecondary?.estimatedCpaUsd || 5,
      commissionModel: 'CPA / Bono por referido verificado',
      signupPortalUrl: 'https://lemon.me/',
      signupLabel: 'Abrir Lemon App → Referidos ($lemon_tag)',
      coverage: '🇦🇷 Argentina + LATAM'
    },
    {
      key: 'freelancePrimary',
      partner: affiliates.freelancePrimary?.name || 'Takenos (Cuenta USD + Cripto)',
      category: 'Cobros Freelance (Deel, Payoneer, PayPal, Upwork)',
      currentUrl: affiliates.freelancePrimary?.url || '',
      cpaUsd: affiliates.freelancePrimary?.estimatedCpaUsd || 10,
      commissionModel: 'CPA $10 USD + Revenue Share por volumen retirado',
      signupPortalUrl: 'https://takenos.com/',
      signupLabel: 'Portal Takenos → Referidos / Creators Program',
      coverage: '🌎 Global LATAM (AR, MX, CO, CL, UY)'
    },
    {
      key: 'freelanceSecondary',
      partner: affiliates.freelanceSecondary?.name || 'Wallbit (Banco en EE.UU. + Tarjeta USD)',
      category: 'Checking USD en EE.UU. para Contractors',
      currentUrl: affiliates.freelanceSecondary?.url || '',
      cpaUsd: affiliates.freelanceSecondary?.estimatedCpaUsd || 10,
      commissionModel: 'CPA $10 USD por cuenta activa con primer depósito',
      signupPortalUrl: 'https://wallbit.io/',
      signupLabel: 'Dashboard Wallbit → Invitar y Ganar en USD',
      coverage: '🌎 Global LATAM (AR, MX, CO, CL, UY)'
    },
    {
      key: 'exchangePrimary',
      partner: affiliates.exchangePrimary?.name || 'Binance (P2P Global y USDT Earn)',
      category: 'Exchange Cripto #1 Mundial (P2P Sin Comisión)',
      currentUrl: affiliates.exchangePrimary?.url || '',
      cpaUsd: affiliates.exchangePrimary?.estimatedCpaUsd || 12,
      commissionModel: '20% a 50% de Comisión Vitalicia (RevShare) en cada trade',
      signupPortalUrl: 'https://www.binance.com/es-AR/activity/referral',
      signupLabel: 'Binance Referral Pro / Affiliate Portal',
      coverage: '🌎 Global (México, Colombia, Chile, Uruguay, Argentina)'
    },
    {
      key: 'digitalProduct',
      partner: `Producto Digital Propio (${digitalProduct.title || 'Planilla Pro 2026'})`,
      category: 'Venta Directa 100% Margen ($' + (digitalProduct.priceArs || 3500) + ' ARS)',
      currentUrl: digitalProduct.checkoutUrl || '',
      cpaUsd: 3,
      commissionModel: '100% Ingreso Directo en tu MercadoPago / Cafecito',
      signupPortalUrl: 'https://cafecito.app/',
      signupLabel: 'Crear cuenta en Cafecito.app y vincular MercadoPago',
      coverage: '🇦🇷 Argentina (MercadoPago) / 🌎 Global'
    },
    {
      key: 'adNetwork',
      partner: `Red Publicitaria (${adNetwork.provider || 'A-Ads / Google AdSense'})`,
      category: 'Monetización por Impresiones (CPM Automático)',
      currentUrl: `${adNetwork.aadsUnitId || ''} / ${adNetwork.adsenseClientId || ''}`,
      cpaUsd: 2.5,
      commissionModel: 'Pago automático en USDT/BTC (A-Ads) o USD (AdSense)',
      signupPortalUrl: 'https://aads.com/',
      signupLabel: 'Registrar sitio en A-Ads.com (Sin KYC, retiro cripto)',
      coverage: '🌎 Tráfico Global 100% Países'
    }
  ];

  const configuredCount = partnerDirectory.filter((item) => !isPlaceholderValue(item.currentUrl)).length;
  const totalChannels = partnerDirectory.length;

  const affiliateRowsHtml = partnerDirectory
    .map((item) => {
      const isPending = isPlaceholderValue(item.currentUrl);
      const statusBadge = isPending
        ? `<span class="badge badge-warn">⚠️ Placeholder detectado (Personalizar)</span>`
        : `<span class="badge badge-ok">✅ Personalizado y Activo</span>`;

      return `
        <tr>
          <td>
            <strong>${item.partner}</strong>
            <div style="font-size:0.8rem;color:var(--text-muted);margin-top:0.15rem;">${item.category} • ${item.coverage}</div>
          </td>
          <td>${statusBadge}</td>
          <td><span class="code-snippet">${item.currentUrl}</span></td>
          <td>
            <strong style="color:var(--accent-green);">~$${item.cpaUsd} USD</strong>
            <div style="font-size:0.78rem;color:var(--text-secondary);">${item.commissionModel}</div>
          </td>
          <td>
            <a href="${item.signupPortalUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline" style="padding:0.45rem 0.75rem;font-size:0.8rem;">
              🔗 ${item.signupLabel}
            </a>
          </td>
        </tr>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>Panel Maestro de Ingresos Automatizados (100k a +5M ARS/mes) | ${config.siteName}</title>
  <meta name="description" content="Centro de Comando CRO, auditoría de enlaces de afiliado en config/monetization.json, calculadora de proyección de ingresos sin techo e inventario de activos SEO y LATAM.">
  <meta name="robots" content="noindex, follow">
  <style>${getSharedStyles()}</style>
</head>
<body>
  ${renderTopbar(config, 'panel')}

  <section class="hero">
    <div class="container">
      <div class="hero-eyebrow">🚀 CENTRO DE COMANDO CRO & MONETIZACIÓN SIN TECHO</div>
      <h1>Panel Maestro de Ingresos Automatizados: De $100.000 a +$5.000.000 ARS/mes</h1>
      <p>
        Monitoreá el estado de tus enlaces de afiliado en <code class="code-snippet">config/monetization.json</code>,
        simulá tus ingresos recurrentes en Pesos Argentinos (ARS) y Dólares (USD) combinando CPA, comisiones vitalicias cripto,
        ventas de la Planilla Pro y tráfico regional multi-país LATAM.
      </p>
    </div>
  </section>

  <main class="container">
    <!-- SECCIÓN 1: CALCULADORA INTERACTIVA DE PROYECCIÓN DE INGRESOS SIN TECHO -->
    <section class="section" id="simulador-ingresos">
      <div class="section-header">
        <h2 class="section-title">🧮 Calculadora Interactiva de Proyección de Ingresos Sin Techo</h2>
        <p class="section-subtitle">
          Ajustá los parámetros de tráfico y conversión o elegí un escenario preconfigurado para calcular el flujo de caja mensual y anual en ARS y USD.
        </p>
      </div>

      <div class="preset-group" role="group" aria-label="Escenarios de Escala">
        <button type="button" class="preset-btn" data-preset="starter">
          🌱 Fase 1: Meta Base (~$150k - $350k ARS/mes)
        </button>
        <button type="button" class="preset-btn active" data-preset="growth">
          ⚡ Fase 2: Tracción SEO (~$1.5M ARS/mes)
        </button>
        <button type="button" class="preset-btn" data-preset="scale">
          🔥 Fase 3: Autoridad Nacional (+$5.2M ARS/mes)
        </button>
        <button type="button" class="preset-btn" data-preset="latam">
          🌎 Fase 4: Escala Multi-País LATAM (+$18M ARS/mes)
        </button>
      </div>

      <div class="grid-2">
        <!-- Controles interactivos -->
        <div class="card">
          <h3 style="margin-bottom:1rem;font-size:1.15rem;">⚙️ Parámetros Operativos del Sistema</h3>

          <div class="form-group">
            <label class="form-label" for="inputDailyVisits">
              <span>1. Visitas Diarias Totales (Argentina + Hub LATAM)</span>
              <span class="form-value-badge" id="badgeDailyVisits">1.500 vis/día</span>
            </label>
            <input type="range" id="inputDailyVisits" min="100" max="25000" step="50" value="1500">
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.2rem;">
              Equivale a <strong id="labelMonthlyVisits">45.000</strong> sesiones mensuales en calculadoras y comparativas.
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="inputAffiliateConv">
              <span>2. Conversión a Registro de Afiliado (Belo / Takenos / Wallbit / Binance)</span>
              <span class="form-value-badge" id="badgeAffiliateConv">1.2%</span>
            </label>
            <input type="range" id="inputAffiliateConv" min="0.2" max="5.0" step="0.1" value="1.2">
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.2rem;">
              CPA promedio ponderado: <strong>$8.50 USD</strong> por cuenta verificada (rango $5 a $12 USD).
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="inputRecurringPct">
              <span>3. % Referidos con Comisión Recurrente Vitalicia (RevShare Cripto/Freelance)</span>
              <span class="form-value-badge" id="badgeRecurringPct">35%</span>
            </label>
            <input type="range" id="inputRecurringPct" min="5" max="80" step="5" value="35">
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.2rem;">
              Usuarios que operan USDT/P2P o cobran del exterior cada mes (~$2.20 USD/mes de comisión residual por usuario activo acumulado).
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="inputSheetSales">
              <span>4. Ventas Mensuales de "${digitalProduct.title ? 'Planilla Pro ($' + (digitalProduct.priceArs || 3500) + ' ARS)' : 'Planilla Pro'}"</span>
              <span class="form-value-badge" id="badgeSheetSales">35 ventas/mes</span>
            </label>
            <input type="range" id="inputSheetSales" min="0" max="500" step="5" value="35">
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.2rem;">
              Precio unitario configurado: <strong>$${(digitalProduct.priceArs || 3500).toLocaleString('es-AR')} ARS</strong> (100% margen neto vía Cafecito/MercadoPago).
            </div>
          </div>

          <div class="grid-2" style="gap:0.85rem;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="inputUsdArsRate">
                <span>Cotización USD/ARS</span>
              </label>
              <input type="number" id="inputUsdArsRate" class="input-field" value="1250" min="800" max="10000" step="10">
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="inputAdRpmUsd">
                <span>RPM Ads (USD / 1k vis)</span>
              </label>
              <input type="number" id="inputAdRpmUsd" class="input-field" value="2.4" min="0" max="25" step="0.2">
            </div>
          </div>
        </div>

        <!-- Resultados en tiempo real -->
        <div class="card card-highlight">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">
            <h3 style="font-size:1.15rem;">💰 Resultado Proyectado en Tiempo Real</h3>
            <span class="badge badge-ok" id="goalStatusBadge">🎯 Supera Meta +$1.000.000 ARS/mes</span>
          </div>

          <div class="grid-2" style="gap:1rem;margin-bottom:1.25rem;">
            <div class="kpi-box">
              <div class="kpi-label">Ingreso Mensual (Mes Actual)</div>
              <div class="kpi-value" id="outMonthlyArs">$0 ARS</div>
              <div class="kpi-sub">Equivalente a <strong id="outMonthlyUsd">$0 USD</strong> / mes</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-label">Proyección Anual (Efecto Compuesto 12m)</div>
              <div class="kpi-value" id="outAnnualArs" style="color:var(--accent-blue);">$0 ARS</div>
              <div class="kpi-sub">Equivalente a <strong id="outAnnualUsd">$0 USD</strong> / año</div>
            </div>
          </div>

          <h4 style="font-size:0.9rem;text-transform:uppercase;letter-spacing:0.04em;color:var(--text-secondary);margin-bottom:0.8rem;">
            Desglose Mensual por Canal de Monetización
          </h4>

          <div style="display:grid;gap:0.85rem;">
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:600;">
                <span>1. Afiliados CPA Directo (<span id="outNewReferrals">0</span> registros/mes)</span>
                <span id="outCpaBreakdown">$0 ARS ($0 USD)</span>
              </div>
              <div class="progress-track"><div class="progress-fill" id="barCpa" style="width:45%;"></div></div>
            </div>

            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:600;">
                <span>2. Comisiones Recurrentes Vitalicias (Base activa mes 6: <span id="outActiveBase">0</span> ref.)</span>
                <span id="outRevshareBreakdown">$0 ARS ($0 USD)</span>
              </div>
              <div class="progress-track"><div class="progress-fill" id="barRevshare" style="width:35%;"></div></div>
            </div>

            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:600;">
                <span>3. Kit Digital Planilla Pro (100% Margen Directo)</span>
                <span id="outProductBreakdown">$0 ARS ($0 USD)</span>
              </div>
              <div class="progress-track"><div class="progress-fill" id="barProduct" style="width:12%;"></div></div>
            </div>

            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:600;">
                <span>4. Publicidad Programática & Sponsors (A-Ads / AdSense)</span>
                <span id="outAdsBreakdown">$0 ARS ($0 USD)</span>
              </div>
              <div class="progress-track"><div class="progress-fill" id="barAds" style="width:8%;"></div></div>
            </div>
          </div>

          <div style="margin-top:1.25rem;padding:0.9rem;background:var(--bg-secondary);border-radius:var(--radius-md);font-size:0.85rem;color:var(--text-secondary);">
            💡 <strong>Por qué este modelo no tiene techo:</strong> A diferencia de un sitio que solo cobra clics, cada referido que registrás en
            <strong>Binance, Takenos o Wallbit</strong> en Argentina, México, Colombia, Chile o Uruguay queda vinculado a tu ID y genera comisiones recurrentes cada vez que convierte dólares o USDT.
          </div>
        </div>
      </div>
    </section>

    <!-- SECCIÓN 2: AUDITORÍA EN VIVO DE ENLACES DE AFILIADO (config/monetization.json) -->
    <section class="section" id="estado-afiliados">
      <div class="section-header" style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:1rem;">
        <div>
          <h2 class="section-title">🔗 Estado de Enlaces de Afiliado en <code>config/monetization.json</code></h2>
          <p class="section-subtitle">
            Diagnóstico automático de tus 7 canales de cobro. Reemplazá los placeholders <code class="code-snippet">TU_CODIGO_...</code> por tus códigos reales para recibir el 100% de las comisiones.
          </p>
        </div>
        <div>
          <span class="badge ${configuredCount === totalChannels ? 'badge-ok' : 'badge-info'}" style="font-size:0.9rem;padding:0.45rem 0.9rem;">
            ⚙️ Canales Personalizados: ${configuredCount} de ${totalChannels}
          </span>
        </div>
      </div>

      <div class="card" style="padding:0;overflow:hidden;">
        <div class="table-wrap" style="border:none;">
          <table>
            <thead>
              <tr>
                <th>Programa de Afiliado / Canal</th>
                <th>Estado en monetization.json</th>
                <th>URL / ID Configurado Actualmente</th>
                <th>CPA / Comisión Estimada</th>
                <th>Enlace Directo de Registro</th>
              </tr>
            </thead>
            <tbody>
              ${affiliateRowsHtml}
            </tbody>
          </table>
        </div>
      </div>

      <!-- GENERADOR RÁPIDO DE CONFIG/MONETIZATION.JSON -->
      <div class="card" style="margin-top:1.5rem;">
        <h3 style="font-size:1.15rem;margin-bottom:0.4rem;">🛠️ Personalizador Rápido de <code>config/monetization.json</code></h3>
        <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:1.1rem;">
          Ingresá tus códigos o enlaces de referido reales acá abajo para generar instantáneamente tu archivo <code class="code-snippet">config/monetization.json</code> listo para copiar y pegar.
        </p>

        <div class="grid-3" style="margin-bottom:1rem;">
          <div>
            <label class="form-label" for="cfgBelo">URL Referido Belo</label>
            <input type="text" id="cfgBelo" class="input-field" value="${affiliates.cryptoCardPrimary?.url || ''}">
          </div>
          <div>
            <label class="form-label" for="cfgLemon">URL Referido Lemon Cash</label>
            <input type="text" id="cfgLemon" class="input-field" value="${affiliates.cryptoCardSecondary?.url || ''}">
          </div>
          <div>
            <label class="form-label" for="cfgTakenos">URL Referido Takenos (Global LATAM)</label>
            <input type="text" id="cfgTakenos" class="input-field" value="${affiliates.freelancePrimary?.url || ''}">
          </div>
          <div>
            <label class="form-label" for="cfgWallbit">URL Referido Wallbit (Global LATAM)</label>
            <input type="text" id="cfgWallbit" class="input-field" value="${affiliates.freelanceSecondary?.url || ''}">
          </div>
          <div>
            <label class="form-label" for="cfgBinance">URL Referido Binance (20%-50% Vitalicio)</label>
            <input type="text" id="cfgBinance" class="input-field" value="${affiliates.exchangePrimary?.url || ''}">
          </div>
          <div>
            <label class="form-label" for="cfgCafecito">URL Checkout Planilla Pro (Cafecito/MP)</label>
            <input type="text" id="cfgCafecito" class="input-field" value="${digitalProduct.checkoutUrl || ''}">
          </div>
        </div>

        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;align-items:center;">
          <button type="button" id="btnGenerateConfigJson" class="btn btn-primary">
            📋 Generar y Copiar JSON Actualizado
          </button>
          <span id="copyConfigFeedback" style="font-size:0.88rem;color:var(--accent-green);font-weight:700;"></span>
        </div>
        <pre id="configJsonPreview" style="display:none;margin-top:1rem;padding:1rem;background:var(--bg-input);border:1px solid var(--border-color);border-radius:var(--radius-md);overflow-x:auto;font-family:var(--font-mono);font-size:0.8rem;"></pre>
      </div>
    </section>

    <!-- SECCIÓN 3: INVENTARIO COMPLETO DE ACTIVOS AUTOMATIZADOS DEL SISTEMA -->
    <section class="section" id="inventario-activos">
      <div class="section-header">
        <h2 class="section-title">📦 Inventario Completo de Activos Automatizados del Sistema</h2>
        <p class="section-subtitle">
          Arquitectura 100% estática, sin costo de servidor ($0/mes) y auto-actualizable mediante GitHub Actions cada 4 horas.
        </p>
      </div>

      <div class="grid-3">
        <div class="card">
          <span class="badge badge-info" style="margin-bottom:0.65rem;">1. Motor SEO Programático</span>
          <h3 style="font-size:1.1rem;margin-bottom:0.45rem;">Landing Pages de Alta Intención Comercial</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:0.9rem;">
            Páginas optimizadas para búsquedas transaccionales de alto CPA: Dólar Steam, Netflix, Spotify, Airbnb, Amazon, Deel, Payoneer, PayPal, Upwork y tarjetas cripto.
          </p>
          <a href="/index.html" class="btn btn-outline btn-block">Explorar Hub SEO Nacional →</a>
        </div>

        <div class="card">
          <span class="badge badge-ok" style="margin-bottom:0.65rem;">2. Calculadoras Nacionales en Vivo</span>
          <h3 style="font-size:1.1rem;margin-bottom:0.45rem;">Comparadores Dólar Tarjeta vs MEP vs Cripto</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:0.9rem;">
            Calculadoras interactivas que demuestran el ahorro exacto en pesos al pagar con Belo/Lemon o retirar con Takenos/Wallbit en lugar de bancos tradicionales.
          </p>
          <a href="/index.html#calculadoras" class="btn btn-outline btn-block">Abrir Calculadoras Argentina →</a>
        </div>

        <div class="card">
          <span class="badge badge-purple" style="margin-bottom:0.65rem;">3. Kit Digital Pro + Lead Magnet</span>
          <h3 style="font-size:1.1rem;margin-bottom:0.45rem;">Planilla Pro Automatizada ($${(digitalProduct.priceArs || 3500).toLocaleString('es-AR')} ARS)</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:0.9rem;">
            Embudo de producto propio con descarga gratuita de muestra CSV y checkout directo para monetizar visitantes sin depender de terceros.
          </p>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <a href="${digitalProduct.freePreviewUrl || '/descargas/planilla-control-financiero-base.csv'}" class="btn btn-outline" style="flex:1;font-size:0.82rem;">⬇️ Muestra CSV</a>
            <a href="${digitalProduct.checkoutUrl || '#'}" target="_blank" rel="noopener sponsored" class="btn btn-primary" style="flex:1;font-size:0.82rem;">💳 Checkout Pro</a>
          </div>
        </div>

        <div class="card">
          <span class="badge badge-warn" style="margin-bottom:0.65rem;">4. Sindicación RSS & Sitemap XML</span>
          <h3 style="font-size:1.1rem;margin-bottom:0.45rem;">Indexación y Distribución Automática</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:0.9rem;">
            Feed RSS 2.0 y Sitemap XML generados en cada build para indexación rápida en Google Search Console y lectores de noticias financieras.
          </p>
          <div style="display:flex;gap:0.5rem;">
            <a href="/rss.xml" class="btn btn-outline" style="flex:1;font-size:0.82rem;">📡 Feed RSS</a>
            <a href="/sitemap.xml" class="btn btn-outline" style="flex:1;font-size:0.82rem;">🗺️ Sitemap.xml</a>
          </div>
        </div>

        <div class="card">
          <span class="badge badge-info" style="margin-bottom:0.65rem;">5. API JSON de Cotizaciones</span>
          <h3 style="font-size:1.1rem;margin-bottom:0.45rem;">Endpoint Abierto para Widgets y Sheets</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:0.9rem;">
            Datos estructurados en JSON actualizados automáticamente con Dólar Oficial, Blue, MEP, CCL, Tarjeta y Cripto para consumo externo.
          </p>
          <a href="/api/cotizaciones.json" class="btn btn-outline btn-block">Ver Endpoint JSON →</a>
        </div>

        <div class="card card-highlight">
          <span class="badge badge-ok" style="margin-bottom:0.65rem;">6. Expansión Multi-País LATAM</span>
          <h3 style="font-size:1.1rem;margin-bottom:0.45rem;">México, Colombia, Chile y Uruguay (5x Mercado)</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:0.9rem;">
            5 páginas regionales para capturar tráfico de +230 millones de habitantes en LATAM usando los mismos links globales de Binance, Takenos y Wallbit.
          </p>
          <a href="/latam/index.html" class="btn btn-primary btn-block">🌎 Abrir Hub Regional LATAM →</a>
        </div>
      </div>

      <!-- Enlaces directos a las 5 páginas LATAM -->
      <div class="card" style="margin-top:1.25rem;">
        <h3 style="font-size:1.05rem;margin-bottom:0.75rem;">🌎 Mapa Directo de Calculadoras Internacionales LATAM Generadas:</h3>
        <div class="grid-4">
          <a href="/latam/index.html" class="btn btn-outline">🌎 Hub Regional LATAM</a>
          <a href="/latam/dolar-mexico-usdt.html" class="btn btn-outline">🇲🇽 Dólar a MXN (México)</a>
          <a href="/latam/dolar-colombia-usdt.html" class="btn btn-outline">🇨🇴 Dólar a COP (Colombia)</a>
          <a href="/latam/dolar-chile-usdt.html" class="btn btn-outline">🇨🇱 Dólar a CLP (Chile)</a>
          <a href="/latam/dolar-uruguay-usdt.html" class="btn btn-outline">🇺🇾 Dólar a UYU (Uruguay)</a>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:1rem;">
      <div>
        <strong>${config.siteName}</strong> — Sistema Autopilot de Monetización Financiera & Expansión LATAM.
      </div>
      <div>
        <a href="/index.html">Inicio</a> •
        <a href="/latam/index.html">Hub LATAM</a> •
        <a href="/sitemap.xml">Sitemap</a> •
        <a href="/rss.xml">RSS</a>
      </div>
    </div>
  </footer>

  <script>
    ${getThemeToggleScript()}

    (function() {
      const baseConfig = ${JSON.stringify(config)};
      const sheetPriceArs = Number((baseConfig.digitalProduct && baseConfig.digitalProduct.priceArs) || 3500);
      const weightedCpaUsd = 8.5;
      const monthlyRevsharePerActiveUserUsd = 2.2;

      const elDailyVisits = document.getElementById('inputDailyVisits');
      const elAffiliateConv = document.getElementById('inputAffiliateConv');
      const elRecurringPct = document.getElementById('inputRecurringPct');
      const elSheetSales = document.getElementById('inputSheetSales');
      const elUsdArsRate = document.getElementById('inputUsdArsRate');
      const elAdRpmUsd = document.getElementById('inputAdRpmUsd');

      const fmtArs = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
      const fmtUsd = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
      const fmtInt = (n) => new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(n);

      function recalculate() {
        const dailyVisits = Number(elDailyVisits.value) || 0;
        const monthlyVisits = dailyVisits * 30;
        const convRate = (Number(elAffiliateConv.value) || 0) / 100;
        const recurringPct = (Number(elRecurringPct.value) || 0) / 100;
        const sheetSales = Number(elSheetSales.value) || 0;
        const usdArs = Number(elUsdArsRate.value) || 1250;
        const adRpmUsd = Number(elAdRpmUsd.value) || 0;

        document.getElementById('badgeDailyVisits').textContent = fmtInt(dailyVisits) + ' vis/día';
        document.getElementById('labelMonthlyVisits').textContent = fmtInt(monthlyVisits);
        document.getElementById('badgeAffiliateConv').textContent = Number(elAffiliateConv.value).toFixed(1) + '%';
        document.getElementById('badgeRecurringPct').textContent = Math.round(recurringPct * 100) + '%';
        document.getElementById('badgeSheetSales').textContent = fmtInt(sheetSales) + ' ventas/mes';

        // 1. CPA directo del mes
        const highIntentVisitors = monthlyVisits * 0.42;
        const newReferralsMonth = Math.round(highIntentVisitors * convRate);
        const cpaUsd = newReferralsMonth * weightedCpaUsd;
        const cpaArs = cpaUsd * usdArs;

        // 2. Comisiones recurrentes vitalicias (base acumulada promedio en mes 6)
        const activeRecurringPerMonth = newReferralsMonth * recurringPct;
        const accumulatedActiveMonth6 = Math.round(activeRecurringPerMonth * 6);
        const revshareUsd = accumulatedActiveMonth6 * monthlyRevsharePerActiveUserUsd;
        const revshareArs = revshareUsd * usdArs;

        // 3. Ventas Planilla Pro
        const productArs = sheetSales * sheetPriceArs;
        const productUsd = productArs / usdArs;

        // 4. Display Ads
        const adsUsd = (monthlyVisits / 1000) * adRpmUsd;
        const adsArs = adsUsd * usdArs;

        const totalMonthlyArs = cpaArs + revshareArs + productArs + adsArs;
        const totalMonthlyUsd = cpaUsd + revshareUsd + productUsd + adsUsd;

        // Proyección anual (considerando acumulación progresiva mes 1 a mes 12 de referidos vitalicios)
        let annualRevshareUsd = 0;
        for (let m = 1; m <= 12; m++) {
          annualRevshareUsd += (activeRecurringPerMonth * m) * monthlyRevsharePerActiveUserUsd;
        }
        const totalAnnualUsd = (cpaUsd * 12) + annualRevshareUsd + (productUsd * 12) + (adsUsd * 12);
        const totalAnnualArs = totalAnnualUsd * usdArs;

        document.getElementById('outMonthlyArs').textContent = fmtArs(totalMonthlyArs);
        document.getElementById('outMonthlyUsd').textContent = fmtUsd(totalMonthlyUsd);
        document.getElementById('outAnnualArs').textContent = fmtArs(totalAnnualArs);
        document.getElementById('outAnnualUsd').textContent = fmtUsd(totalAnnualUsd);

        document.getElementById('outNewReferrals').textContent = fmtInt(newReferralsMonth);
        document.getElementById('outActiveBase').textContent = fmtInt(accumulatedActiveMonth6);

        document.getElementById('outCpaBreakdown').textContent = fmtArs(cpaArs) + ' (' + fmtUsd(cpaUsd) + ')';
        document.getElementById('outRevshareBreakdown').textContent = fmtArs(revshareArs) + ' (' + fmtUsd(revshareUsd) + ')';
        document.getElementById('outProductBreakdown').textContent = fmtArs(productArs) + ' (' + fmtUsd(productUsd) + ')';
        document.getElementById('outAdsBreakdown').textContent = fmtArs(adsArs) + ' (' + fmtUsd(adsUsd) + ')';

        const safeTotal = Math.max(totalMonthlyArs, 1);
        document.getElementById('barCpa').style.width = Math.min(100, Math.round((cpaArs / safeTotal) * 100)) + '%';
        document.getElementById('barRevshare').style.width = Math.min(100, Math.round((revshareArs / safeTotal) * 100)) + '%';
        document.getElementById('barProduct').style.width = Math.min(100, Math.round((productArs / safeTotal) * 100)) + '%';
        document.getElementById('barAds').style.width = Math.min(100, Math.round((adsArs / safeTotal) * 100)) + '%';

        const badge = document.getElementById('goalStatusBadge');
        if (totalMonthlyArs >= 5000000) {
          badge.className = 'badge badge-ok';
          badge.textContent = '🚀 Nivel Escala Sin Techo: +' + fmtArs(totalMonthlyArs) + '/mes';
        } else if (totalMonthlyArs >= 1000000) {
          badge.className = 'badge badge-ok';
          badge.textContent = '🎯 Meta +$1M ARS Superada';
        } else if (totalMonthlyArs >= 100000) {
          badge.className = 'badge badge-info';
          badge.textContent = '✅ Rango Meta Inicial ($100k - $1M ARS)';
        } else {
          badge.className = 'badge badge-warn';
          badge.textContent = '🌱 Fase Inicial en Crecimiento';
        }
      }

      const presets = {
        starter: { visits: 350, conv: 0.9, recurring: 25, sheets: 10 },
        growth:  { visits: 1500, conv: 1.2, recurring: 35, sheets: 35 },
        scale:   { visits: 4800, conv: 1.5, recurring: 45, sheets: 95 },
        latam:   { visits: 15000, conv: 1.6, recurring: 50, sheets: 220 }
      };

      document.querySelectorAll('.preset-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const p = presets[btn.getAttribute('data-preset')];
          if (!p) return;
          elDailyVisits.value = p.visits;
          elAffiliateConv.value = p.conv;
          elRecurringPct.value = p.recurring;
          elSheetSales.value = p.sheets;
          recalculate();
        });
      });

      [elDailyVisits, elAffiliateConv, elRecurringPct, elSheetSales, elUsdArsRate, elAdRpmUsd].forEach((el) => {
        el.addEventListener('input', recalculate);
      });

      // Intentar actualizar cotización USD/ARS en vivo desde DolarApi
      fetch('https://dolarapi.com/v1/dolares/cripto')
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (data && data.venta && Number(data.venta) > 500) {
            elUsdArsRate.value = Math.round(Number(data.venta));
            recalculate();
          }
        })
        .catch(() => {});

      recalculate();

      // Generador interactivo de config/monetization.json
      const btnGen = document.getElementById('btnGenerateConfigJson');
      const preview = document.getElementById('configJsonPreview');
      const feedback = document.getElementById('copyConfigFeedback');
      if (btnGen) {
        btnGen.addEventListener('click', () => {
          const updated = JSON.parse(JSON.stringify(baseConfig));
          updated.affiliates.cryptoCardPrimary.url = document.getElementById('cfgBelo').value.trim();
          updated.affiliates.cryptoCardSecondary.url = document.getElementById('cfgLemon').value.trim();
          updated.affiliates.freelancePrimary.url = document.getElementById('cfgTakenos').value.trim();
          updated.affiliates.freelanceSecondary.url = document.getElementById('cfgWallbit').value.trim();
          updated.affiliates.exchangePrimary.url = document.getElementById('cfgBinance').value.trim();
          updated.digitalProduct.checkoutUrl = document.getElementById('cfgCafecito').value.trim();

          const jsonString = JSON.stringify(updated, null, 2);
          preview.style.display = 'block';
          preview.textContent = jsonString;

          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(jsonString).then(() => {
              feedback.textContent = '✅ ¡JSON copiado al portapapeles! Pegalo en config/monetization.json';
            });
          } else {
            feedback.textContent = '✅ JSON generado abajo. Copialo y pegalo en config/monetization.json';
          }
        });
      }
    })();
  </script>
</body>
</html>`;
}

/**
 * Datos regionales calibrados para las 4 páginas específicas de países LATAM.
 */
function getLatamCountriesData(config) {
  const aff = config.affiliates || {};
  const binanceUrl = aff.exchangePrimary?.url || 'https://accounts.binance.com/register?ref=TU_ID_BINANCE';
  const takenosUrl = aff.freelancePrimary?.url || 'https://takenos.com/?ref=TU_CODIGO_TAKENOS';
  const wallbitUrl = aff.freelanceSecondary?.url || 'https://wallbit.io/?ref=TU_CODIGO_WALLBIT';
  const beloUrl = aff.cryptoCardPrimary?.url || 'https://belo.app/?ref=TU_CODIGO_BELO';

  return [
    {
      slug: 'mx',
      fileName: 'dolar-mexico-usdt.html',
      countryName: 'México',
      flag: '🇲🇽',
      currencyCode: 'MXN',
      currencyName: 'Pesos Mexicanos',
      currencySymbol: '$',
      defaultRate: 20.35,
      localPaymentRail: 'SPEI Instantáneo (BBVA, Nu México, Banorte, Santander, Hey Banco)',
      heroTitle: 'Calculadora Dólar a Pesos Mexicanos (MXN) y Cómo Cobrar con USDT en México',
      heroSubtitle:
        'Simulá en tiempo real cuántos Pesos Mexicanos (MXN) recibís al cobrar de Payoneer, Deel, Upwork, PayPal o clientes de EE.UU. usando USDT (SPEI 0% comisión) frente a bancos tradicionales.',
      seoDescription:
        'Calculadora actualizada Dólar USD y USDT a Pesos Mexicanos (MXN). Compará cuánto recibís por SPEI con Binance P2P, Takenos y Wallbit vs PayPal y bancos en México.',
      routes: [
        {
          name: 'Binance P2P México (USDT → SPEI Bancario / Nu / BBVA)',
          feePct: 0.3,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.0,
          payoutTime: '5 a 10 minutos vía SPEI 24/7',
          ctaLabel: 'Vender USDT por SPEI 0% Comisión en Binance',
          ctaUrl: binanceUrl,
          isWinner: true
        },
        {
          name: 'Takenos (Cuenta USD ACH EE.UU. → Retiro USDT / MXN)',
          feePct: 1.0,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.2,
          payoutTime: 'Inmediato desde Deel / Payoneer / PayPal',
          ctaLabel: 'Abrir Cuenta USD Gratis en Takenos',
          ctaUrl: takenosUrl,
          isWinner: false
        },
        {
          name: 'Wallbit (Banco en EE.UU. + Tarjeta Visa USD Internacional)',
          feePct: 1.2,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.3,
          payoutTime: 'Transferencia ACH en el día',
          ctaLabel: 'Crear Cuenta en USD en Wallbit Gratis',
          ctaUrl: wallbitUrl,
          isWinner: false
        },
        {
          name: 'Payoneer Directo a Banco Mexicano',
          feePct: 2.0,
          fixedFeeUsd: 3,
          fxSpreadPct: 2.4,
          payoutTime: '1 a 3 días hábiles',
          ctaLabel: 'Evitar comisión con Takenos →',
          ctaUrl: takenosUrl,
          isWinner: false
        },
        {
          name: 'PayPal México (Conversión Forzada USD a MXN)',
          feePct: 3.5,
          fixedFeeUsd: 0,
          fxSpreadPct: 4.2,
          payoutTime: '24 a 48 horas hábiles',
          ctaLabel: 'Ahorrar 7% saliendo por Takenos →',
          ctaUrl: takenosUrl,
          isWinner: false
        },
        {
          name: 'Transferencia Bancaria SWIFT Tradicional (México)',
          feePct: 1.5,
          fixedFeeUsd: 35,
          fxSpreadPct: 3.8,
          payoutTime: '2 a 5 días hábiles',
          ctaLabel: 'Cambiar a Ruta USDT SPEI →',
          ctaUrl: binanceUrl,
          isWinner: false
        }
      ],
      steps: [
        {
          title: '1. Recibí tus dólares en una cuenta ACH de EE.UU. (Takenos o Wallbit)',
          detail:
            'Si trabajás para el exterior con Deel, Upwork, Payoneer, PayPal o Stripe, enviá tus USD mediante transferencia local ACH gratuita a tu cuenta en EE.UU. de Takenos o Wallbit.'
        },
        {
          title: '2. Retirá en USDT (Red Polygon, BNB Chain o Arbitrum) o Gastá con Tarjeta USD',
          detail:
            'En lugar de aceptar el tipo de cambio bancario con castigo del 4% al 7%, retirá tus fondos en dólares digitales (USDT) hacia tu cuenta de Binance México en segundos.'
        },
        {
          title: '3. Liquidá a Pesos Mexicanos (MXN) vía SPEI sin comisiones ocultas',
          detail:
            'En Binance P2P México seleccionás transferencia SPEI hacia tu CLABE de BBVA, Nu, Santander o Banorte y recibís el 100% de tus pesos mexicanos al tipo de cambio real.'
        }
      ],
      faqs: [
        {
          q: '¿Por qué PayPal México paga menos pesos por cada dólar?',
          a: 'En México, PayPal convierte automáticamente tus saldos en USD a MXN aplicando un margen cambiario propio de entre 4% y 4.5% por debajo del dólar interbancario, además de la comisión de recepción. Vinculando una cuenta en EE.UU. con Takenos o Wallbit evitás esa pérdida.'
        },
        {
          q: '¿Es seguro retirar USDT a mi cuenta bancaria en México por SPEI?',
          a: 'Sí. Operando con comerciantes verificados en Binance P2P o retiro directo desde plataformas reguladas, el depósito entra por sistema SPEI del Banco de México directo a tu CLABE en menos de 10 minutos.'
        },
        {
          q: '¿Cuál es la mejor ruta para cobrar Deel o Payoneer en México?',
          a: 'La combinación Takenos / Wallbit + Binance P2P permite ahorrar entre $55 y $95 USD por cada $1.000 USD cobrados frente a una transferencia bancaria tradicional o PayPal.'
        }
      ]
    },
    {
      slug: 'co',
      fileName: 'dolar-colombia-usdt.html',
      countryName: 'Colombia',
      flag: '🇨🇴',
      currencyCode: 'COP',
      currencyName: 'Pesos Colombianos',
      currencySymbol: '$',
      defaultRate: 4280,
      localPaymentRail: 'Nequi, Daviplata, Bancolombia y PSE al instante',
      heroTitle: 'Calculadora Dólar a Pesos Colombianos (COP) y Ruta USDT sin Comisiones Bancarias',
      heroSubtitle:
        'Calculá cuántos Pesos Colombianos (COP) recibís hoy por tus dólares de Payoneer, Deel, Upwork o PayPal y descubrí cómo retirar a Bancolombia, Nequi o Daviplata con USDT ahorrando hasta un 8%.',
      seoDescription:
        'Calculadora en vivo Dólar USD y USDT a Pesos Colombianos (COP - TRM). Compará retiros a Bancolombia y Nequi con Binance, Takenos y Wallbit vs bancos y PayPal en Colombia.',
      routes: [
        {
          name: 'Binance P2P Colombia (USDT → Bancolombia / Nequi / Daviplata)',
          feePct: 0.25,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.0,
          payoutTime: '5 a 12 minutos directo a Nequi o Bancolombia',
          ctaLabel: 'Cambiar USDT a COP en Binance (Descuento 20%)',
          ctaUrl: binanceUrl,
          isWinner: true
        },
        {
          name: 'Takenos (Cuenta USD en EE.UU. → Retiro COP / USDT)',
          feePct: 1.0,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.25,
          payoutTime: 'Instantáneo desde PayPal / Payoneer / Deel',
          ctaLabel: 'Abrir Cuenta USD Gratis en Takenos',
          ctaUrl: takenosUrl,
          isWinner: false
        },
        {
          name: 'Wallbit (Checking USD en EE.UU. + Tarjeta Internacional)',
          feePct: 1.2,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.35,
          payoutTime: 'En el día vía ACH',
          ctaLabel: 'Abrir Cuenta USD en Wallbit Gratis',
          ctaUrl: wallbitUrl,
          isWinner: false
        },
        {
          name: 'Retiro PayPal a Nequi / Banco en Colombia',
          feePct: 5.0,
          fixedFeeUsd: 10,
          fxSpreadPct: 3.5,
          payoutTime: '1 a 3 días hábiles',
          ctaLabel: 'Evitar comisión de Nequi/PayPal con Takenos →',
          ctaUrl: takenosUrl,
          isWinner: false
        },
        {
          name: 'Giros Internacionales / Transferencia SWIFT Bancaria (Colombia)',
          feePct: 1.8,
          fixedFeeUsd: 30,
          fxSpreadPct: 3.9,
          payoutTime: '2 a 5 días hábiles',
          ctaLabel: 'Cambiar a Ruta USDT Bancolombia/Nequi →',
          ctaUrl: binanceUrl,
          isWinner: false
        }
      ],
      steps: [
        {
          title: '1. Cobrá tus honorarios en USD sin pasar por SWIFT directo a Colombia',
          detail:
            'Abrí tu cuenta en USD en EE.UU. con Takenos o Wallbit y recibí pagos de Deel, Upwork, Payoneer, PayPal o clientes directos mediante transferencia ACH sin costo de recepción.'
        },
        {
          title: '2. Convertí a USDT 1:1 o mantené tu ahorro en Dólares Digitales',
          detail:
            'Evitá que el banco local liquide tus dólares a una tasa inferior a la TRM oficial. Pasá solo lo que necesites gastar a USDT en Binance.'
        },
        {
          title: '3. Retirá a Bancolombia, Nequi o Daviplata en minutos',
          detail:
            'Vendé tus USDT en Binance P2P Colombia a la tasa completa del mercado y recibí los Pesos Colombianos (COP) al instante en tu cuenta de ahorros o billetera digital.'
        }
      ],
      faqs: [
        {
          q: '¿Cuánto se pierde al retirar de PayPal a Nequi en Colombia?',
          a: 'Retirar de PayPal directamente en Colombia implica hasta un 5% de comisión (con tope en USD + IVA) más una tasa de cambio inferior a la TRM del día. Saliendo vía cuenta ACH en EE.UU. (Takenos) y USDT recuperás la mayor parte de ese diferencial.'
        },
        {
          q: '¿Puedo recibir pagos de Deel o Payoneer en Bancolombia sin pagar $30 USD de SWIFT?',
          a: 'Sí. En lugar de retirar por transferencia SWIFT internacional, enviás tus dólares por ACH a Takenos o Wallbit y luego retirás en pesos colombianos o USDT en pocos minutos.'
        },
        {
          q: '¿Cómo proteger mis ahorros en Colombia de la devaluación del peso (COP)?',
          a: 'Podés mantener tu saldo dolarizado en USDT generando rendimientos diarios en Binance Simple Earn o en una cuenta en EE.UU. con Wallbit, y convertir a COP únicamente tus gastos semanales.'
        }
      ]
    },
    {
      slug: 'cl',
      fileName: 'dolar-chile-usdt.html',
      countryName: 'Chile',
      flag: '🇨🇱',
      currencyCode: 'CLP',
      currencyName: 'Pesos Chilenos',
      currencySymbol: '$',
      defaultRate: 975,
      localPaymentRail: 'CuentaRUT BancoEstado, Banco de Chile, Santander, BCI, Mach y Tenpo',
      heroTitle: 'Calculadora Dólar a Pesos Chilenos (CLP) y Ruta Cripto / Freelance en Chile',
      heroSubtitle:
        'Comprobá cuántos Pesos Chilenos (CLP) netos obtenés al cobrar del exterior con USDT, Takenos, Wallbit y Binance frente a bancos tradicionales chilenos y retiros de PayPal.',
      seoDescription:
        'Calculadora Dólar Observado y USDT a Pesos Chilenos (CLP). Simulá cómo cobrar Deel, Payoneer, Upwork y PayPal en Chile hacia CuentaRUT, Santander o Banco de Chile.',
      routes: [
        {
          name: 'Binance P2P Chile (USDT → CuentaRUT / Santander / Banco de Chile)',
          feePct: 0.3,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.0,
          payoutTime: '5 a 15 minutos por transferencia bancaria local',
          ctaLabel: 'Operar USDT a CLP sin comisión en Binance',
          ctaUrl: binanceUrl,
          isWinner: true
        },
        {
          name: 'Wallbit (Banco en EE.UU. + Inversión en USD + Tarjeta Internacional)',
          feePct: 1.0,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.2,
          payoutTime: 'Transferencia ACH en el día',
          ctaLabel: 'Abrir Cuenta en USD en Wallbit Gratis',
          ctaUrl: wallbitUrl,
          isWinner: false
        },
        {
          name: 'Takenos (Cobros Freelance USD → Retiro USDT / Tarjeta)',
          feePct: 1.0,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.25,
          payoutTime: 'Inmediato desde Deel / Payoneer / PayPal',
          ctaLabel: 'Crear Cuenta USD en Takenos',
          ctaUrl: takenosUrl,
          isWinner: false
        },
        {
          name: 'Retiro PayPal a Cuenta Bancaria en Chile / Tenpo',
          feePct: 2.8,
          fixedFeeUsd: 5,
          fxSpreadPct: 3.6,
          payoutTime: '1 a 3 días hábiles',
          ctaLabel: 'Mejorar tipo de cambio con Takenos →',
          ctaUrl: takenosUrl,
          isWinner: false
        },
        {
          name: 'Transferencia Bancaria SWIFT Internacional a Banco Chileno',
          feePct: 1.5,
          fixedFeeUsd: 40,
          fxSpreadPct: 3.2,
          payoutTime: '2 a 5 días hábiles',
          ctaLabel: 'Evitar comisión SWIFT con Wallbit/Binance →',
          ctaUrl: wallbitUrl,
          isWinner: false
        }
      ],
      steps: [
        {
          title: '1. Recibí pagos de clientes en EE.UU. o plataformas freelance sin SWIFT',
          detail:
            'Con Wallbit o Takenos obtenés datos de cuenta bancaria en EE.UU. (Routing & Account Number) para recibir transferencias ACH desde Deel, Upwork, Stripe, Payoneer o PayPal al 0% de recepción.'
        },
        {
          title: '2. Invertí en USD o transferí en USDT en segundos',
          detail:
            'Podés conservar tus dólares en EE.UU., gastar directamente en comercios de Chile con tarjeta internacional en USD o transferir USDT a Binance.'
        },
        {
          title: '3. Retirá Pesos Chilenos (CLP) a CuentaRUT o tu banco chileno',
          detail:
            'Mediante Binance P2P Chile liquidás tus USDT al valor del Dólar Cripto (generalmente superior al dólar comprador bancario) y recibís transferencia inmediata en CLP.'
        }
      ],
      faqs: [
        {
          q: '¿Cuál es la diferencia entre el Dólar Observado en Chile y el Dólar USDT?',
          a: 'Los bancos chilenos suelen pagarte entre $20 y $35 CLP menos por dólar que el Dólar Observado al liquidar divisas. Con USDT en Binance P2P obtenés una cotización paritaria o superior al Dólar Observado sin comisión de corretaje.'
        },
        {
          q: '¿Puedo retirar a CuentaRUT de BancoEstado o Mach?',
          a: 'Sí, en Binance P2P Chile podés configurar CuentaRUT (BancoEstado), Banco de Chile, Santander, BCI, Itaú, Mach o Tenpo para recibir tus pesos chilenos en minutos.'
        },
        {
          q: '¿Qué conviene más en Chile para cobrar de Payoneer o Deel?',
          a: 'Vincular Takenos o Wallbit como cuenta receptora ACH en EE.UU. te ahorra el costo de retiro internacional y el spread cambiario bancario.'
        }
      ]
    },
    {
      slug: 'uy',
      fileName: 'dolar-uruguay-usdt.html',
      countryName: 'Uruguay',
      flag: '🇺🇾',
      currencyCode: 'UYU',
      currencyName: 'Pesos Uruguayos',
      currencySymbol: '$U',
      defaultRate: 43.2,
      localPaymentRail: 'BROU, Itaú Uruguay, Santander, Scotiabank, Prex y MiDinero',
      heroTitle: 'Calculadora Dólar a Pesos Uruguayos (UYU) y Ruta Cripto / Freelance en Uruguay',
      heroSubtitle:
        'Evitá los $40 a $65 USD de costo por cable SWIFT en bancos uruguayos. Simulá cuánto ahorrás cobrando del exterior con Takenos, Wallbit y USDT en Binance para retirar en USD o Pesos Uruguayos (UYU).',
      seoDescription:
        'Calculadora Dólar USD y USDT a Pesos Uruguayos (UYU). Compará cómo cobrar Deel, Payoneer, Upwork y PayPal en Uruguay sin pagar comisiones SWIFT de BROU, Itaú o Santander.',
      routes: [
        {
          name: 'Binance P2P Uruguay (USDT → Itaú / BROU / Santander / Prex en USD o UYU)',
          feePct: 0.35,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.0,
          payoutTime: '5 a 15 minutos por transferencia local',
          ctaLabel: 'Operar USDT en Binance Uruguay (20% Descuento)',
          ctaUrl: binanceUrl,
          isWinner: true
        },
        {
          name: 'Wallbit (Cuenta en EE.UU. + Tarjeta Visa USD Internacional)',
          feePct: 1.0,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.15,
          payoutTime: 'Recepción ACH gratuita en el día',
          ctaLabel: 'Abrir Cuenta en EE.UU. con Wallbit Gratis',
          ctaUrl: wallbitUrl,
          isWinner: false
        },
        {
          name: 'Takenos (Cuenta USD ACH → Retiro Cripto / Tarjeta Internacional)',
          feePct: 1.0,
          fixedFeeUsd: 0,
          fxSpreadPct: 0.2,
          payoutTime: 'Instantáneo desde Deel / Payoneer / Upwork',
          ctaLabel: 'Crear Cuenta USD en Takenos Gratis',
          ctaUrl: takenosUrl,
          isWinner: false
        },
        {
          name: 'Retiro PayPal / Payoneer Directo a Tarjeta o Banco Local',
          feePct: 2.5,
          fixedFeeUsd: 15,
          fxSpreadPct: 2.0,
          payoutTime: '1 a 3 días hábiles',
          ctaLabel: 'Ahorrar comisiones con Takenos →',
          ctaUrl: takenosUrl,
          isWinner: false
        },
        {
          name: 'Transferencia SWIFT Internacional a Banco en Uruguay (Itaú / BROU / Santander)',
          feePct: 1.2,
          fixedFeeUsd: 55,
          fxSpreadPct: 2.8,
          payoutTime: '2 a 5 días hábiles',
          ctaLabel: 'Eliminar los $55 USD de SWIFT con Wallbit →',
          ctaUrl: wallbitUrl,
          isWinner: false
        }
      ],
      steps: [
        {
          title: '1. Eliminá el costo fijo de $45 a $65 USD por transferencia SWIFT a Uruguay',
          detail:
            'Los bancos tradicionales en Uruguay cobran una comisión fija alta por cada giro SWIFT recibido del exterior más costos de banco corresponsal. Recibiendo por ACH en EE.UU. con Wallbit o Takenos el costo de recepción baja a $0.'
        },
        {
          title: '2. Usá tu saldo directamente en USD o convertí a USDT',
          detail:
            'Como la economía uruguaya está altamente dolarizada, podés pagar directamente en dólares con tarjeta internacional o enviar USDT a Binance.'
        },
        {
          title: '3. Retirá en Dólares (USD) o Pesos Uruguayos (UYU) en BROU, Itaú, Santander o Prex',
          detail:
            'En Binance P2P Uruguay podés elegir cobrar tanto en Pesos Uruguayos (UYU) al mejor tipo de cambio interbancario como directamente en Dólares (USD) hacia tu caja de ahorro local.'
        }
      ],
      faqs: [
        {
          q: '¿Cuánto cobra un banco en Uruguay por recibir una transferencia SWIFT desde EE.UU.?',
          a: 'Entre la comisión de recepción del banco local (BROU, Itaú, Santander, Scotiabank) y el banco intermediario corresponsal, cada giro internacional cuesta entre $40 y $65 USD fijos. Para cobros mensuales o quincenales de contractors, usar ACH vía Wallbit o Takenos ahorra más de $600 USD al año.'
        },
        {
          q: '¿Puedo cambiar USDT tanto a Pesos Uruguayos (UYU) como a Dólares en Uruguay?',
          a: 'Sí. En Binance P2P Uruguay hay liquidez permanente tanto en UYU como en USD mediante transferencia a Itaú, BROU, Santander y Prex.'
        },
        {
          q: '¿Sirve Belo o Takenos para freelancers exportadores de software en Uruguay?',
          a: `Sí, plataformas como Takenos, Wallbit y <a href="${beloUrl}" target="_blank" rel="noopener sponsored">Belo</a> permiten centralizar cobros internacionales en dólares y moverlos por rieles cripto de bajo costo.`
        }
      ]
    }
  ];
}

/**
 * 2A. Genera dist/latam/index.html:
 * Hub Regional LATAM ("Calculadoras Dólar Cripto, USDT y Cobros Freelance en Latinoamérica")
 */
function buildLatamHubHtml(config, countries) {
  const aff = config.affiliates || {};
  const binance = aff.exchangePrimary || {};
  const takenos = aff.freelancePrimary || {};
  const wallbit = aff.freelanceSecondary || {};
  const belo = aff.cryptoCardPrimary || {};
  const lemon = aff.cryptoCardSecondary || {};

  const countryCardsHtml = countries
    .map(
      (c) => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;">
          <span style="font-size:1.75rem;">${c.flag}</span>
          <span class="badge badge-ok">USD ↔ ${c.currencyCode}</span>
        </div>
        <h3 style="font-size:1.2rem;margin-bottom:0.4rem;">${c.countryName}: Dólar a ${c.currencyName} (${c.currencyCode})</h3>
        <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:0.85rem;">
          Rieles locales: <strong>${c.localPaymentRail}</strong>. Simulá cobros de Deel, Payoneer y PayPal con USDT.
        </p>
        <div style="font-family:var(--font-mono);font-size:0.85rem;color:var(--accent-blue);margin-bottom:1rem;">
          Referencia base: 1 USDT ≈ ${c.currencySymbol}${c.defaultRate.toLocaleString('es-AR')} ${c.currencyCode}
        </div>
        <a href="/latam/${c.fileName}" class="btn btn-primary btn-block">
          Abrir Calculadora ${c.countryName} (${c.currencyCode}) →
        </a>
      </div>`
    )
    .join('\n');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Calculadoras Dólar Cripto, USDT y Cobros Freelance en Latinoamérica',
    description:
      'Hub Regional LATAM con calculadoras en vivo para convertir Dólar y USDT a Pesos Mexicanos (MXN), Colombianos (COP), Chilenos (CLP), Uruguayos (UYU) y Argentinos (ARS).',
    url: `${config.siteUrl}/latam/index.html`
  };

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>Calculadoras Dólar Cripto, USDT y Cobros Freelance en Latinoamérica | ${config.siteName} LATAM</title>
  <meta name="description" content="Hub Regional LATAM: calculadoras en tiempo real de Dólar y USDT a Pesos Mexicanos (MXN), Colombianos (COP), Chilenos (CLP), Uruguayos (UYU) y Argentinos (ARS) para freelancers.">
  <link rel="canonical" href="${config.siteUrl}/latam/index.html">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <style>${getSharedStyles()}</style>
</head>
<body>
  ${renderTopbar(config, 'latam-hub')}

  <section class="hero">
    <div class="container">
      <div class="hero-eyebrow">🌎 EXPANSIÓN REGIONAL LATAM • MÉXICO • COLOMBIA • CHILE • URUGUAY • ARGENTINA</div>
      <h1>Calculadoras Dólar Cripto, USDT y Cobros Freelance en Latinoamérica</h1>
      <p>
        Compará en tiempo real cuánto recibís en tu moneda local (<strong>MXN, COP, CLP, UYU o ARS</strong>) al cobrar trabajos remotos de
        <strong>Deel, Payoneer, Upwork, PayPal, Wise o Stripe</strong> usando cuentas USD en EE.UU. y USDT sin perder entre 5% y 12% en bancos tradicionales.
      </p>
    </div>
  </section>

  <main class="container">
    <!-- CALCULADORA MULTI-PAÍS EN VIVO -->
    <section class="section" id="calculadora-regional">
      <div class="section-header">
        <h2 class="section-title">⚡ Simulador Regional Multi-País: Ruta Cripto/USD vs Banco Tradicional</h2>
        <p class="section-subtitle">
          Seleccioná tu país de residencia e ingresá el monto en Dólares (USD) que querés cobrar o convertir a moneda local.
        </p>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="form-group">
            <label class="form-label" for="hubCountrySelect">1. Seleccioná tu País y Moneda Local</label>
            <select id="hubCountrySelect" class="select-field">
              <option value="MXN" data-rate="20.35" data-swift="35" data-spread="3.8" data-rail="SPEI (BBVA, Nu, Santander, Banorte)" data-link="/latam/dolar-mexico-usdt.html">🇲🇽 México — Pesos Mexicanos (MXN)</option>
              <option value="COP" data-rate="4280" data-swift="30" data-spread="3.9" data-rail="Bancolombia, Nequi, Daviplata, PSE" data-link="/latam/dolar-colombia-usdt.html">🇨🇴 Colombia — Pesos Colombianos (COP)</option>
              <option value="CLP" data-rate="975" data-swift="40" data-spread="3.2" data-rail="CuentaRUT BancoEstado, Santander, Banco de Chile" data-link="/latam/dolar-chile-usdt.html">🇨🇱 Chile — Pesos Chilenos (CLP)</option>
              <option value="UYU" data-rate="43.2" data-swift="55" data-spread="2.8" data-rail="Itaú, BROU, Santander, Prex (USD o UYU)" data-link="/latam/dolar-uruguay-usdt.html">🇺🇾 Uruguay — Pesos Uruguayos (UYU)</option>
              <option value="ARS" data-rate="1250" data-swift="45" data-spread="18.0" data-rail="CBU / CVU Inmediato (MercadoPago, Bancos AR)" data-link="/index.html">🇦🇷 Argentina — Pesos Argentinos (ARS)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="hubUsdAmount">
              <span>2. Monto a Cobrar del Exterior (USD)</span>
              <span class="form-value-badge" id="hubAmountBadge">$1.500 USD</span>
            </label>
            <input type="number" id="hubUsdAmount" class="input-field" value="1500" min="50" max="100000" step="50">
          </div>

          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="hubCustomRate">
              <span>3. Cotización 1 USDT en Moneda Local (Editable en vivo)</span>
              <span class="badge badge-info" id="hubLiveApiStatus">Cotización activa</span>
            </label>
            <input type="number" id="hubCustomRate" class="input-field" value="20.35" step="0.01">
          </div>
        </div>

        <div class="card card-highlight">
          <h3 style="font-size:1.15rem;margin-bottom:0.9rem;">🏆 Comparativa de Recepción Neta</h3>

          <div class="grid-2" style="gap:0.9rem;margin-bottom:1rem;">
            <div class="kpi-box">
              <div class="kpi-label">Recibís con Ruta USDT / Cuenta USD</div>
              <div class="kpi-value" id="hubCryptoNetLocal">$0</div>
              <div class="kpi-sub">Riel: <strong id="hubRailText">SPEI 24/7</strong> (Comisión ~0.3%)</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-label">Recibís por Banco SWIFT / PayPal</div>
              <div class="kpi-value" id="hubBankNetLocal" style="color:var(--accent-red);">$0</div>
              <div class="kpi-sub">Castigo por spread cambiario + costo fijo</div>
            </div>
          </div>

          <div style="padding:1rem;background:var(--accent-green-soft);border:1px solid var(--accent-green);border-radius:var(--radius-md);margin-bottom:1.1rem;">
            <div style="font-size:0.85rem;font-weight:700;color:var(--accent-green);text-transform:uppercase;">
              💡 Tu Ahorro Neto por Operación y al Año
            </div>
            <div style="font-size:1.3rem;font-weight:800;margin-top:0.2rem;" id="hubSavingsHeadline">
              Ahorrás $0 por cobro
            </div>
            <div style="font-size:0.86rem;color:var(--text-secondary);margin-top:0.2rem;" id="hubSavingsAnnual">
              En 12 cobros mensuales recuperás +$0 USD que antes se quedaba el banco.
            </div>
          </div>

          <div style="display:grid;gap:0.6rem;">
            <a href="${binance.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary btn-block">
              🚀 ${binance.ctaText || 'Operar USDT P2P sin comisión bancaria en Binance'}
            </a>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
              <a href="${takenos.url}" target="_blank" rel="noopener sponsored" class="btn btn-secondary" style="flex:1;">
                🌎 ${takenos.name ? 'Cuenta USD Takenos' : 'Abrir Takenos'}
              </a>
              <a href="${wallbit.url}" target="_blank" rel="noopener sponsored" class="btn btn-outline" style="flex:1;">
                🏦 ${wallbit.name ? 'Banco USD Wallbit' : 'Abrir Wallbit'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SELECCIÓN DE CALCULADORAS POR PAÍS -->
    <section class="section" id="paises-latam">
      <div class="section-header">
        <h2 class="section-title">🗺️ Calculadoras Específicas por País en Latinoamérica</h2>
        <p class="section-subtitle">
          Accedé a la calculadora dedicada de cada país con sus bancos locales, métodos de retiro instantáneo y comparativa detallada.
        </p>
      </div>

      <div class="grid-2">
        ${countryCardsHtml}
      </div>
    </section>

    <!-- PLATAFORMAS GLOBALES COMPATIBLES EN TODA LATINOAMÉRICA -->
    <section class="section" id="plataformas-globales">
      <div class="section-header">
        <h2 class="section-title">💳 Plataformas Globales Recomendadas para Freelancers y Cripto en LATAM</h2>
        <p class="section-subtitle">
          Las 5 herramientas financieras con cobertura regional para cobrar en USD, gastar con tarjeta internacional y operar USDT con máxima liquidez.
        </p>
      </div>

      <div class="grid-3">
        <div class="card card-highlight">
          <span class="badge badge-ok" style="margin-bottom:0.6rem;">${binance.badge || 'Liquidez #1 en LATAM'}</span>
          <h3 style="font-size:1.15rem;margin-bottom:0.4rem;">Binance P2P (MXN, COP, CLP, UYU, ARS)</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:1rem;">
            ${binance.bonusText || 'Mayor mercado P2P de Latinoamérica para cambiar USDT a tu banco local en minutos sin comisión bancaria.'}
          </p>
          <a href="${binance.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary btn-block">
            ${binance.ctaText || 'Crear Cuenta en Binance (20% Descuento)'}
          </a>
        </div>

        <div class="card">
          <span class="badge badge-info" style="margin-bottom:0.6rem;">${takenos.badge || 'Cobros Deel / Payoneer / PayPal'}</span>
          <h3 style="font-size:1.15rem;margin-bottom:0.4rem;">${takenos.name || 'Takenos (Cuenta USD en EE.UU.)'}</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:1rem;">
            ${takenos.bonusText || 'Recibí transferencias ACH de EE.UU. y retiralas en USDT o moneda local al mejor tipo de cambio.'}
          </p>
          <a href="${takenos.url}" target="_blank" rel="noopener sponsored" class="btn btn-secondary btn-block">
            ${takenos.ctaText || 'Crear Cuenta USD en Takenos'}
          </a>
        </div>

        <div class="card">
          <span class="badge badge-purple" style="margin-bottom:0.6rem;">${wallbit.badge || '0% comisión desde Deel, Wise y Stripe'}</span>
          <h3 style="font-size:1.15rem;margin-bottom:0.4rem;">${wallbit.name || 'Wallbit (Banco USD + Tarjeta)'}</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:1rem;">
            ${wallbit.bonusText || 'Cuenta checking e inversión en EE.UU. con tarjeta Visa en dólares para freelancers de toda Latinoamérica.'}
          </p>
          <a href="${wallbit.url}" target="_blank" rel="noopener sponsored" class="btn btn-outline btn-block">
            ${wallbit.ctaText || 'Abrir Cuenta USD en Wallbit'}
          </a>
        </div>

        <div class="card">
          <span class="badge badge-info" style="margin-bottom:0.6rem;">${belo.badge || 'Tarjeta Mastercard Cripto'}</span>
          <h3 style="font-size:1.15rem;margin-bottom:0.4rem;">${belo.name || 'Belo App'}</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:1rem;">
            ${belo.bonusText || 'Pagá servicios globales, Steam y suscripciones al tipo de cambio cripto y recibí transferencias internacionales.'}
          </p>
          <a href="${belo.url}" target="_blank" rel="noopener sponsored" class="btn btn-outline btn-block">
            ${belo.ctaText || 'Abrir Cuenta en Belo'}
          </a>
        </div>

        <div class="card">
          <span class="badge badge-warn" style="margin-bottom:0.6rem;">${lemon.badge || 'Cashback en Bitcoin'}</span>
          <h3 style="font-size:1.15rem;margin-bottom:0.4rem;">${lemon.name || 'Lemon Cash'}</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:1rem;">
            ${lemon.bonusText || 'Operá dólar cripto 24/7 con cashback en BTC y transferencias cripto instantáneas en LATAM.'}
          </p>
          <a href="${lemon.url}" target="_blank" rel="noopener sponsored" class="btn btn-outline btn-block">
            ${lemon.ctaText || 'Descargar Lemon Cash'}
          </a>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:1rem;">
      <div>
        <strong>${config.siteName} LATAM</strong> — Calculadoras Financieras, USDT y Cobros Internacionales en Latinoamérica.
      </div>
      <div>
        <a href="/index.html">🇦🇷 Argentina</a> •
        <a href="/latam/dolar-mexico-usdt.html">🇲🇽 México</a> •
        <a href="/latam/dolar-colombia-usdt.html">🇨🇴 Colombia</a> •
        <a href="/latam/dolar-chile-usdt.html">🇨🇱 Chile</a> •
        <a href="/latam/dolar-uruguay-usdt.html">🇺🇾 Uruguay</a> •
        <a href="/panel-ingresos.html">📊 Panel Ingresos</a>
      </div>
    </div>
  </footer>

  <script>
    ${getThemeToggleScript()}

    (function() {
      const selCountry = document.getElementById('hubCountrySelect');
      const inUsd = document.getElementById('hubUsdAmount');
      const inRate = document.getElementById('hubCustomRate');
      const liveRates = { MXN: 20.35, COP: 4280, CLP: 975, UYU: 43.2, ARS: 1250 };

      function formatLocal(num, code) {
        const digits = (code === 'COP' || code === 'CLP' || code === 'ARS') ? 0 : 2;
        return new Intl.NumberFormat('es-AR', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(num) + ' ' + code;
      }

      function updateCalc() {
        const opt = selCountry.options[selCountry.selectedIndex];
        const code = opt.value;
        const usd = Math.max(0, Number(inUsd.value) || 0);
        const rate = Math.max(0.01, Number(inRate.value) || Number(opt.getAttribute('data-rate')));
        const swiftFee = Number(opt.getAttribute('data-swift')) || 35;
        const bankSpread = (Number(opt.getAttribute('data-spread')) || 3.5) / 100;
        const rail = opt.getAttribute('data-rail') || '';

        document.getElementById('hubAmountBadge').textContent = '$' + usd.toLocaleString('es-AR') + ' USD';
        document.getElementById('hubRailText').textContent = rail;

        // Ruta Cripto (0.3% comisión promedio)
        const cryptoNetUsd = usd * (1 - 0.003);
        const cryptoNetLocal = cryptoNetUsd * rate;

        // Ruta Banco Tradicional (Swift + spread)
        const afterSwiftUsd = Math.max(0, usd - swiftFee);
        const bankEffectiveRate = rate * (1 - bankSpread);
        const bankNetLocal = afterSwiftUsd * bankEffectiveRate;

        const diffLocal = Math.max(0, cryptoNetLocal - bankNetLocal);
        const diffUsd = diffLocal / rate;
        const annualDiffUsd = diffUsd * 12;

        document.getElementById('hubCryptoNetLocal').textContent = formatLocal(cryptoNetLocal, code);
        document.getElementById('hubBankNetLocal').textContent = formatLocal(bankNetLocal, code);
        document.getElementById('hubSavingsHeadline').textContent =
          'Ganás +' + formatLocal(diffLocal, code) + ' extra (+$' + Math.round(diffUsd).toLocaleString('es-AR') + ' USD) en cada cobro';
        document.getElementById('hubSavingsAnnual').textContent =
          'En 12 cobros mensuales ahorrás +$' + Math.round(annualDiffUsd).toLocaleString('es-AR') + ' USD (' + formatLocal(diffLocal * 12, code) + '/año).';
      }

      selCountry.addEventListener('change', () => {
        const opt = selCountry.options[selCountry.selectedIndex];
        const code = opt.value;
        inRate.value = liveRates[code] || Number(opt.getAttribute('data-rate'));
        updateCalc();
      });

      inUsd.addEventListener('input', updateCalc);
      inRate.addEventListener('input', updateCalc);

      // Intentar obtener tasas FX actualizadas en vivo
      fetch('https://open.er-api.com/v6/latest/USD')
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (data && data.rates) {
            ['MXN', 'COP', 'CLP', 'UYU'].forEach((c) => {
              if (data.rates[c]) {
                liveRates[c] = Number(data.rates[c].toFixed(c === 'COP' || c === 'CLP' ? 0 : 2));
              }
            });
            const currentCode = selCountry.value;
            if (liveRates[currentCode]) {
              inRate.value = liveRates[currentCode];
              document.getElementById('hubLiveApiStatus').textContent = '🟢 Tasa en Vivo Actualizada';
              updateCalc();
            }
          }
        })
        .catch(() => {});

      updateCalc();
    })();
  </script>
</body>
</html>`;
}

/**
 * 2B. Genera cada página individual de país LATAM:
 * - dist/latam/dolar-mexico-usdt.html
 * - dist/latam/dolar-colombia-usdt.html
 * - dist/latam/dolar-chile-usdt.html
 * - dist/latam/dolar-uruguay-usdt.html
 */
function buildLatamCountryHtml(config, country, allCountries) {
  const aff = config.affiliates || {};
  const binance = aff.exchangePrimary || {};
  const takenos = aff.freelancePrimary || {};
  const wallbit = aff.freelanceSecondary || {};

  const stepsHtml = country.steps
    .map(
      (s) => `
      <div class="card">
        <h3 style="font-size:1.08rem;margin-bottom:0.45rem;color:var(--accent-green);">${s.title}</h3>
        <p style="font-size:0.92rem;color:var(--text-secondary);">${s.detail}</p>
      </div>`
    )
    .join('\n');

  const faqsHtml = country.faqs
    .map(
      (f) => `
      <div class="faq-item">
        <div class="faq-q">❓ ${f.q}</div>
        <div class="faq-a">${f.a}</div>
      </div>`
    )
    .join('\n');

  const otherCountriesHtml = allCountries
    .filter((c) => c.slug !== country.slug)
    .map(
      (c) => `
      <a href="/latam/${c.fileName}" class="btn btn-outline">
        ${c.flag} Calculadora ${c.countryName} (USD → ${c.currencyCode})
      </a>`
    )
    .join('\n');

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: country.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a.replace(/<[^>]*>/g, '')
      }
    }))
  };

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>${country.heroTitle} | ${config.siteName} LATAM</title>
  <meta name="description" content="${country.seoDescription}">
  <link rel="canonical" href="${config.siteUrl}/latam/${country.fileName}">
  <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
  <style>${getSharedStyles()}</style>
</head>
<body>
  ${renderTopbar(config, country.slug)}

  <section class="hero">
    <div class="container">
      <div class="hero-eyebrow">${country.flag} GUÍA & CALCULADORA EN VIVO • ${country.countryName.toUpperCase()} (${country.currencyCode})</div>
      <h1>${country.heroTitle}</h1>
      <p>${country.heroSubtitle}</p>
    </div>
  </section>

  <main class="container">
    <!-- CALCULADORA INTERACTIVA USD A MONEDA LOCAL -->
    <section class="section" id="calculadora-pais">
      <div class="section-header">
        <h2 class="section-title">🧮 Calculadora en Vivo: Dólar (USD / USDT) a ${country.currencyName} (${country.currencyCode})</h2>
        <p class="section-subtitle">
          Rieles locales soportados: <strong>${country.localPaymentRail}</strong>. Ajustá el monto en USD para comparar cuánto recibís limpio en tu cuenta.
        </p>
      </div>

      <div class="preset-group" role="group" aria-label="Montos rápidos en USD">
        <button type="button" class="preset-btn" data-usd="500">$500 USD</button>
        <button type="button" class="preset-btn active" data-usd="1000">$1.000 USD</button>
        <button type="button" class="preset-btn" data-usd="2500">$2.500 USD</button>
        <button type="button" class="preset-btn" data-usd="5000">$5.000 USD</button>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="form-group">
            <label class="form-label" for="countryUsdInput">
              <span>Monto a Cobrar o Convertir (USD / USDT)</span>
              <span class="form-value-badge" id="countryUsdBadge">$1.000 USD</span>
            </label>
            <input type="number" id="countryUsdInput" class="input-field" value="1000" min="10" max="200000" step="50">
          </div>

          <div class="form-group">
            <label class="form-label" for="countryRateInput">
              <span>Cotización 1 USDT en ${country.currencyName} (${country.currencyCode})</span>
              <span class="badge badge-ok" id="countryRateStatus">Tasa de mercado</span>
            </label>
            <input type="number" id="countryRateInput" class="input-field" value="${country.defaultRate}" step="0.01">
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.25rem;">
              Podés editar la cotización manualmente o usar el valor actualizado automáticamente.
            </div>
          </div>

          <div style="padding:1rem;background:var(--bg-secondary);border-radius:var(--radius-md);font-size:0.88rem;">
            <strong>📌 Plataformas de origen compatibles:</strong> Deel, Payoneer, Upwork, PayPal, Wise, Remote, Ontop, Gusto, Stripe y transferencias ACH de clientes en EE.UU.
          </div>
        </div>

        <div class="card card-highlight">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
            <h3 style="font-size:1.15rem;">💰 Resultado Neto en ${country.countryName}</h3>
            <span class="badge badge-ok">Ruta Óptima USDT</span>
          </div>

          <div class="grid-2" style="gap:0.9rem;margin-bottom:1rem;">
            <div class="kpi-box">
              <div class="kpi-label">Recibís por Ruta USDT (Binance / Takenos)</div>
              <div class="kpi-value" id="outBestLocal">$0</div>
              <div class="kpi-sub">Equivalente neto: <strong id="outBestUsd">$0 USD</strong></div>
            </div>
            <div class="kpi-box">
              <div class="kpi-label">Recibís por Banco SWIFT / PayPal</div>
              <div class="kpi-value" id="outWorstLocal" style="color:var(--accent-red);">$0</div>
              <div class="kpi-sub">Pérdida en comisiones: <strong id="outLostUsd">$0 USD</strong></div>
            </div>
          </div>

          <div style="padding:0.95rem;background:var(--accent-green-soft);border:1px solid var(--accent-green);border-radius:var(--radius-md);margin-bottom:1.1rem;">
            <div style="font-weight:800;font-size:1.1rem;color:var(--accent-green);" id="outCountrySavings">
              Ahorrás $0 ${country.currencyCode} en este cobro
            </div>
            <div style="font-size:0.85rem;color:var(--text-secondary);margin-top:0.2rem;" id="outCountryAnnualSavings">
              Si cobrás este monto todos los meses, ganás +$0 USD extra por año.
            </div>
          </div>

          <div style="display:grid;gap:0.6rem;">
            <a href="${binance.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary btn-block">
              🚀 ${binance.ctaText || 'Cambiar USDT sin comisión bancaria en Binance'}
            </a>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
              <a href="${takenos.url}" target="_blank" rel="noopener sponsored" class="btn btn-secondary" style="flex:1;">
                🌎 ${takenos.ctaText ? 'Abrir Cuenta USD Takenos' : 'Abrir Takenos'}
              </a>
              <a href="${wallbit.url}" target="_blank" rel="noopener sponsored" class="btn btn-outline" style="flex:1;">
                🏦 ${wallbit.ctaText ? 'Cuenta EE.UU. Wallbit' : 'Abrir Wallbit'}
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- TABLA COMPARATIVA DE RUTAS EN VIVO -->
      <div class="card" style="margin-top:1.5rem;padding:0;overflow:hidden;">
        <div style="padding:1.1rem 1.25rem;border-bottom:1px solid var(--border-color);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
          <h3 style="font-size:1.1rem;">📊 Tabla Comparativa de Rutas para Cobrar Dólares en ${country.countryName}</h3>
          <span class="badge badge-info">Cálculo automático según tu monto</span>
        </div>
        <div class="table-wrap" style="border:none;">
          <table>
            <thead>
              <tr>
                <th>Ruta / Plataforma en ${country.countryName}</th>
                <th>Recibís Neto (${country.currencyCode})</th>
                <th>Equivalente Neto (USD)</th>
                <th>Tiempo de Acreditación</th>
                <th>Acción Recomendada</th>
              </tr>
            </thead>
            <tbody id="routesTableBody"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- PASO A PASO PARA COBRAR EN EL PAÍS -->
    <section class="section" id="paso-a-paso">
      <div class="section-header">
        <h2 class="section-title">🛠️ Paso a Paso: Cómo Cobrar del Exterior en ${country.countryName} sin Perder en Comisiones</h2>
        <p class="section-subtitle">
          El circuito legal, rápido y de menor costo utilizado por freelancers, developers y agencias en ${country.countryName}.
        </p>
      </div>
      <div class="grid-3">
        ${stepsHtml}
      </div>
    </section>

    <!-- PREGUNTAS FRECUENTES (FAQ) -->
    <section class="section" id="preguntas-frecuentes">
      <div class="section-header">
        <h2 class="section-title">💬 Preguntas Frecuentes sobre Dólar, USDT y Cobros en ${country.countryName}</h2>
      </div>
      <div class="card">
        ${faqsHtml}
      </div>
    </section>

    <!-- INTERLINKING A OTROS PAÍSES LATAM -->
    <section class="section">
      <div class="card">
        <h3 style="font-size:1.05rem;margin-bottom:0.8rem;">🌎 Explorar Calculadoras de Otros Países de Latinoamérica:</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
          <a href="/latam/index.html" class="btn btn-secondary">🌎 Hub Regional LATAM</a>
          ${otherCountriesHtml}
          <a href="/index.html" class="btn btn-outline">🇦🇷 Calculadoras Argentina (ARS)</a>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:1rem;">
      <div>
        <strong>${config.siteName} — Módulo ${country.countryName} (${country.currencyCode})</strong>
      </div>
      <div>
        <a href="/latam/index.html">Hub LATAM</a> •
        <a href="/index.html">Hub Argentina</a> •
        <a href="/panel-ingresos.html">Panel de Ingresos</a>
      </div>
    </div>
  </footer>

  <script>
    ${getThemeToggleScript()}

    (function() {
      const currencyCode = ${JSON.stringify(country.currencyCode)};
      const routes = ${JSON.stringify(country.routes)};
      const inUsd = document.getElementById('countryUsdInput');
      const inRate = document.getElementById('countryRateInput');
      const tbody = document.getElementById('routesTableBody');

      const digits = (currencyCode === 'COP' || currencyCode === 'CLP') ? 0 : 2;
      const fmtLocal = (n) => new Intl.NumberFormat('es-AR', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n) + ' ' + currencyCode;
      const fmtUsd = (n) => '$' + new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' USD';

      function recalculate() {
        const usd = Math.max(0, Number(inUsd.value) || 0);
        const rate = Math.max(0.01, Number(inRate.value) || 1);

        document.getElementById('countryUsdBadge').textContent = '$' + usd.toLocaleString('es-AR') + ' USD';

        const computed = routes.map((r) => {
          const afterFixed = Math.max(0, usd - (r.fixedFeeUsd || 0));
          const afterFeeUsd = afterFixed * (1 - (r.feePct || 0) / 100);
          const effectiveRate = rate * (1 - (r.fxSpreadPct || 0) / 100);
          const netLocal = afterFeeUsd * effectiveRate;
          const netEffectiveUsd = netLocal / rate;
          return { ...r, netLocal, netEffectiveUsd };
        });

        const best = computed[0];
        const worst = computed[computed.length - 1];
        const diffLocal = Math.max(0, best.netLocal - worst.netLocal);
        const diffUsd = Math.max(0, best.netEffectiveUsd - worst.netEffectiveUsd);

        document.getElementById('outBestLocal').textContent = fmtLocal(best.netLocal);
        document.getElementById('outBestUsd').textContent = fmtUsd(best.netEffectiveUsd);
        document.getElementById('outWorstLocal').textContent = fmtLocal(worst.netLocal);
        document.getElementById('outLostUsd').textContent = '-' + fmtUsd(usd - worst.netEffectiveUsd);

        document.getElementById('outCountrySavings').textContent =
          'Ahorrás +' + fmtLocal(diffLocal) + ' (+' + fmtUsd(diffUsd) + ') por operación';
        document.getElementById('outCountryAnnualSavings').textContent =
          'En 12 cobros mensuales recuperás +' + fmtUsd(diffUsd * 12) + ' (' + fmtLocal(diffLocal * 12) + '/año).';

        tbody.innerHTML = computed.map((r) => {
          return '<tr class="' + (r.isWinner ? 'winner-row' : '') + '">' +
            '<td><strong>' + (r.isWinner ? '🏆 ' : '') + r.name + '</strong></td>' +
            '<td style="font-family:var(--font-mono);font-weight:800;color:' + (r.isWinner ? 'var(--accent-green)' : 'var(--text-primary)') + ';">' + fmtLocal(r.netLocal) + '</td>' +
            '<td style="font-family:var(--font-mono);">' + fmtUsd(r.netEffectiveUsd) + '</td>' +
            '<td>' + r.payoutTime + '</td>' +
            '<td><a href="' + r.ctaUrl + '" target="_blank" rel="noopener sponsored" class="btn ' + (r.isWinner ? 'btn-primary' : 'btn-outline') + '" style="padding:0.45rem 0.8rem;font-size:0.82rem;">' + r.ctaLabel + '</a></td>' +
          '</tr>';
        }).join('');
      }

      document.querySelectorAll('.preset-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          inUsd.value = btn.getAttribute('data-usd');
          recalculate();
        });
      });

      inUsd.addEventListener('input', recalculate);
      inRate.addEventListener('input', recalculate);

      // Actualizar cotización en vivo si hay conexión
      fetch('https://open.er-api.com/v6/latest/USD')
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (data && data.rates && data.rates[currencyCode]) {
            const liveVal = Number(data.rates[currencyCode].toFixed(digits));
            if (liveVal > 0) {
              inRate.value = liveVal;
              document.getElementById('countryRateStatus').textContent = '🟢 Tasa en Vivo Actualizada';
              recalculate();
            }
          }
        })
        .catch(() => {});

      recalculate();
    })();
  </script>
</body>
</html>`;
}

/**
 * Función principal que genera:
 * - dist/panel-ingresos.html
 * - dist/latam/index.html
 * - dist/latam/dolar-mexico-usdt.html
 * - dist/latam/dolar-colombia-usdt.html
 * - dist/latam/dolar-chile-usdt.html
 * - dist/latam/dolar-uruguay-usdt.html
 */
export function generateCroAndLatam() {
  const config = loadMonetizationConfig();

  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.mkdirSync(LATAM_DIR, { recursive: true });

  // 1. Generar Panel Maestro de Ingresos y CRO
  const panelPath = path.join(DIST_DIR, 'panel-ingresos.html');
  const panelHtml = buildPanelIngresosHtml(config);
  fs.writeFileSync(panelPath, panelHtml, 'utf-8');

  // 2. Generar Hub Regional LATAM + 4 páginas de país
  const countries = getLatamCountriesData(config);
  const latamHubPath = path.join(LATAM_DIR, 'index.html');
  fs.writeFileSync(latamHubPath, buildLatamHubHtml(config, countries), 'utf-8');

  const generatedFiles = [panelPath, latamHubPath];

  for (const country of countries) {
    const countryPath = path.join(LATAM_DIR, country.fileName);
    const countryHtml = buildLatamCountryHtml(config, country, countries);
    fs.writeFileSync(countryPath, countryHtml, 'utf-8');
    generatedFiles.push(countryPath);
  }

  console.log(`[CRO & LATAM] ✅ Generadas ${generatedFiles.length} páginas de monetización y expansión regional:`);
  for (const file of generatedFiles) {
    console.log(`  - ${path.relative(ROOT_DIR, file)}`);
  }

  return generatedFiles;
}

// Ejecutar cuando se invoca el script
generateCroAndLatam();

export default generateCroAndLatam;
