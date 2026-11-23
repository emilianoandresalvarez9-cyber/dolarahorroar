import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const MONETIZATION_PATH = path.join(ROOT_DIR, 'config', 'monetization.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DESCARGAS_DIR = path.join(DIST_DIR, 'descargas');

function loadMonetization() {
  const raw = fs.readFileSync(MONETIZATION_PATH, 'utf-8');
  return JSON.parse(raw);
}

function loadCurrentRates() {
  const apiPath = path.join(DIST_DIR, 'api', 'cotizaciones.json');
  if (fs.existsSync(apiPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(apiPath, 'utf-8'));
      if (data && data.cotizaciones) {
        return {
          oficial: Number(data.cotizaciones.oficial?.venta || 1085),
          mep: Number(data.cotizaciones.mep?.venta || 1165),
          cripto: Number(data.cotizaciones.cripto?.venta || 1185),
          blue: Number(data.cotizaciones.blue?.venta || 1205),
          tarjeta: Number(data.cotizaciones.tarjeta?.venta || 1410.5)
        };
      }
    } catch {
      // Fallback to default baseline rates below
    }
  }
  return {
    oficial: 1085,
    mep: 1165,
    cripto: 1185,
    blue: 1205,
    tarjeta: 1410.5
  };
}

function buildPlanillaProCompletaCsv(monetization, rates) {
  const { affiliates, siteUrl, digitalProduct } = monetization;
  const BOM = '\uFEFF';
  const rows = [
    ['KIT FINANCIERO PRO ARGENTINA 2026 - PLANILLA AUTOMATIZADA DE DÓLAR, TARJETAS Y RENDIMIENTOS'],
    ['Sitio Oficial y Cotizaciones en Vivo:', siteUrl, 'Versión:', '2026.1 Pro', 'Actualización:', new Date().toISOString().split('T')[0]],
    [''],
    ['=== 1. PANEL DE COTIZACIONES DE REFERENCIA (ARS POR 1 USD) ==='],
    ['Tipo de Cambio', 'Valor Venta (ARS)', 'Recargo / Brecha vs Oficial', 'Uso Recomendado', 'Herramienta / Ruta Sugerida', 'Enlace Directo con Beneficio'],
    ['Dólar Oficial Banco Nación', rates.oficial, '0.0%', 'Referencia base importación y resumen tarjeta', 'Homebanking (Stop Debit)', siteUrl],
    ['Dólar MEP / Bolsa', rates.mep, `${(((rates.mep - rates.oficial) / rates.oficial) * 100).toFixed(1)}%`, 'Pago de resumen de tarjeta en USD tras Stop Debit', affiliates.freelanceSecondary.name, affiliates.freelanceSecondary.url],
    ['Dólar Cripto (USDT / USDC)', rates.cripto, `${(((rates.cripto - rates.oficial) / rates.oficial) * 100).toFixed(1)}%`, 'Compras internacionales, Steam, Netflix y Ahorro 24/7', affiliates.cryptoCardPrimary.name, affiliates.cryptoCardPrimary.url],
    ['Dólar Blue / Informal', rates.blue, `${(((rates.blue - rates.oficial) / rates.oficial) * 100).toFixed(1)}%`, 'Referencia efectivo informal', 'Evitar spread de cueva usando P2P', affiliates.exchangePrimary.url],
    ['Dólar Tarjeta / Turista (+30%)', rates.tarjeta, '+30.0% Impuestos', 'EVITAR: Débito automático en pesos con tarjeta bancaria', 'Reemplazar por Tarjeta Cripto sin impuestos', affiliates.cryptoCardSecondary.url],
    [''],
    ['=== 2. RUTAS RECOMENDADAS (ATAJOS LEGALES EMBEBIDOS) ==='],
    ['Categoría Estratégica', 'Acción Recomendada', 'Plataforma #1', 'Enlace Oficial #1', 'Plataforma #2 / Alternativa', 'Enlace Oficial #2'],
    [
      'Ruta recomendada para pagar sin impuestos',
      'Fondear pesos por transferencia y pagar con tarjeta prepaga cripto o Gift Cards (0% recargo bancario)',
      affiliates.cryptoCardPrimary.name,
      affiliates.cryptoCardPrimary.url,
      affiliates.cryptoCardSecondary.name,
      affiliates.cryptoCardSecondary.url
    ],
    [
      'Ruta recomendada para cobrar del exterior',
      'Recibir ACH/Wire/Deel/Payoneer/Upwork en cuenta USD en EE.UU. y retirar en USDT o ARS al instante',
      affiliates.freelancePrimary.name,
      affiliates.freelancePrimary.url,
      affiliates.freelanceSecondary.name,
      affiliates.freelanceSecondary.url
    ],
    [
      'Ruta recomendada para rendimientos en USD (Staking)',
      'Colocar dólares digitales (USDT) en Simple Earn flexible al 8%-12% anual sin bloqueo',
      affiliates.exchangePrimary.name,
      affiliates.exchangePrimary.url,
      affiliates.cryptoCardSecondary.name,
      affiliates.cryptoCardSecondary.url
    ],
    [''],
    ['=== 3. AUDITORÍA MENSUAL DE SUSCRIPCIONES Y CONSUMOS EN DÓLARES ==='],
    ['Servicio / Consumo', 'Categoría', 'Costo Mensual (USD)', 'Costo con Dólar Tarjeta (ARS)', 'Costo con Dólar Cripto (ARS)', 'Ahorro Mensual (ARS)', 'Ahorro Anual (ARS)', 'Método Óptimo de Pago', 'Link de Activación'],
    ['Netflix Plan Estándar/Premium', 'Streaming', '15.99', `=C19*${rates.tarjeta}`, `=C19*${rates.cripto}`, '=D19-E19', '=F19*12', 'Tarjeta Mastercard Cripto Belo', affiliates.cryptoCardPrimary.url],
    ['Spotify Duo / Familiar', 'Streaming', '8.99', `=C20*${rates.tarjeta}`, `=C20*${rates.cripto}`, '=D20-E20', '=F20*12', 'Tarjeta Visa Cripto Lemon (+2% BTC)', affiliates.cryptoCardSecondary.url],
    ['Steam / PlayStation / Xbox Store', 'Gaming', '45.00', `=C21*${rates.tarjeta}`, `=C21*${rates.cripto}`, '=D21-E21', '=F21*12', 'Gift Card USD desde Belo (0% Impuestos)', affiliates.cryptoCardPrimary.url],
    ['ChatGPT Plus / Claude Pro / Cursor', 'IA & Trabajo', '20.00', `=C22*${rates.tarjeta}`, `=C22*${rates.cripto}`, '=D22-E22', '=F22*12', 'Tarjeta USD Internacional Wallbit / Belo', affiliates.freelanceSecondary.url],
    ['Google One / iCloud / AWS / Hosting', 'Cloud', '12.00', `=C23*${rates.tarjeta}`, `=C23*${rates.cripto}`, '=D23-E23', '=F23*12', 'Tarjeta Visa Lemon Cash', affiliates.cryptoCardSecondary.url],
    ['Compras Exterior / Amazon / Viajes', 'Compras', '150.00', `=C24*${rates.tarjeta}`, `=C24*${rates.mep}`, '=D24-E24', '=F24*12', 'Stop Debit + Pago con USD MEP o Tarjeta Exterior', affiliates.freelancePrimary.url],
    ['TOTALES MENSUALES Y ANUALES', '-', '=SUM(C19:C24)', '=SUM(D19:D24)', '=SUM(E19:E24)', '=SUM(F19:F24)', '=SUM(G19:G24)', 'AHORRO DIRECTO ACTIVANDO RUTAS RECOMENDADAS', affiliates.cryptoCardPrimary.url],
    [''],
    ['=== 4. SIMULADOR DE RENDIMIENTO DE LIQUIDEZ (PESOS Y DÓLARES) ==='],
    ['Activo / Billetera', 'Moneda', 'Capital Invertido', 'TNA / APY Estimado', 'Rendimiento Mensual', 'Rendimiento Anual', 'Plataforma Recomendada', 'Enlace Directo'],
    ['Saldo operado en USDT Simple Earn', 'USD (USDT)', '3000', '0.105', '=C29*(D29/12)', '=C29*D29', affiliates.exchangePrimary.name, affiliates.exchangePrimary.url],
    ['Fondo de Liquidez + Cashback BTC', 'USD / BTC', '1500', '0.075', '=C30*(D30/12)', '=C30*D30', affiliates.cryptoCardSecondary.name, affiliates.cryptoCardSecondary.url],
    ['Checking / Treasury EEUU', 'USD', '4000', '0.048', '=C31*(D31/12)', '=C31*D31', affiliates.freelanceSecondary.name, affiliates.freelanceSecondary.url],
    [''],
    ['=== 5. CONEXIÓN AUTOMÁTICA EN GOOGLE SHEETS ==='],
    ['Para consultar cotizaciones JSON en vivo visitá:', `${siteUrl}/api/cotizaciones.json`, 'Kit Financiero Pro Completo:', digitalProduct.checkoutUrl]
  ];

  return BOM + rows.map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
}

function buildCalculadoraMonotributoFreelancersCsv(monetization, rates) {
  const { affiliates, siteUrl, digitalProduct } = monetization;
  const BOM = '\uFEFF';
  const rows = [
    ['CALCULADORA FREELANCERS, EXPORTADORES DE SERVICIOS Y MONOTRIBUTO ARGENTINA 2026'],
    ['Recurso Oficial:', siteUrl, 'Tipo de Cambio Cripto Ref (ARS):', rates.cripto, 'Tipo de Cambio MEP Ref (ARS):', rates.mep],
    [''],
    ['=== 1. RUTAS RECOMENDADAS PARA COBRAR DEL EXTERIOR Y PAGAR SIN IMPUESTOS ==='],
    ['Necesidad del Freelancer / Contractor', 'Plataforma Recomendada', 'Ventaja Principal', 'Bono / Beneficio con Enlace', 'URL de Registro Directo'],
    [
      'Ruta recomendada para cobrar del exterior (Principal)',
      affiliates.freelancePrimary.name,
      affiliates.freelancePrimary.badge,
      affiliates.freelancePrimary.bonusText,
      affiliates.freelancePrimary.url
    ],
    [
      'Ruta recomendada para cobrar del exterior (Cuenta USA 0% desde Deel/Wise)',
      affiliates.freelanceSecondary.name,
      affiliates.freelanceSecondary.badge,
      affiliates.freelanceSecondary.bonusText,
      affiliates.freelanceSecondary.url
    ],
    [
      'Ruta recomendada para pagar sin impuestos (Gastos locales y suscripciones USD)',
      affiliates.cryptoCardPrimary.name,
      affiliates.cryptoCardPrimary.badge,
      affiliates.cryptoCardPrimary.bonusText,
      affiliates.cryptoCardPrimary.url
    ],
    [
      'Ruta recomendada para tarjeta cripto con cashback en Bitcoin',
      affiliates.cryptoCardSecondary.name,
      affiliates.cryptoCardSecondary.badge,
      affiliates.cryptoCardSecondary.bonusText,
      affiliates.cryptoCardSecondary.url
    ],
    [
      'Ruta recomendada para liquidez P2P y Staking USDT hasta 12% anual',
      affiliates.exchangePrimary.name,
      affiliates.exchangePrimary.badge,
      affiliates.exchangePrimary.bonusText,
      affiliates.exchangePrimary.url
    ],
    [''],
    ['=== 2. SIMULADOR DE LIQUIDACIÓN MENSUAL FREELANCE (COMPARATIVA DE RUTAS) ==='],
    ['Plataforma de Origen', 'Monto Bruto (USD)', 'Comisión Ruta Tradicional (USD)', 'Comisión Ruta Optimizada (USD)', 'Neto Recibido (USD)', 'Equivalente en ARS (Dólar Cripto)', 'Ahorro Mensual (USD)', 'Ahorro Anual (USD)', 'Ruta Recomendada', 'Link Directo'],
    ['Deel / Contractor USA', '2000', '=B13*0.045', '=B13*0.01', '=B13-D13', `=E13*${rates.cripto}`, '=C13-D13', '=G13*12', 'Transferencia ACH a Takenos / Wallbit', affiliates.freelancePrimary.url],
    ['Payoneer / Upwork', '1500', '=B14*0.06', '=B14*0.015', '=B14-D14', `=E14*${rates.cripto}`, '=C14-D14', '=G14*12', 'Retiro directo vía Takenos a USDT/ARS', affiliates.freelancePrimary.url],
    ['Wise / Stripe / ACH EE.UU.', '2500', '=B15*0.05', '=B15*0.005', '=B15-D15', `=E15*${rates.cripto}`, '=C15-D15', '=G15*12', 'Cuenta Checking USD en Wallbit (0% recepción)', affiliates.freelanceSecondary.url],
    ['PayPal Internacional', '800', '=B16*0.095', '=B16*0.025', '=B16-D16', `=E16*${rates.cripto}`, '=C16-D16', '=G16*12', 'Puente Cuenta USD Takenos + Retiro Cripto', affiliates.freelancePrimary.url],
    ['Cliente Directo Cripto (USDT)', '1800', '=B17*0.03', '0', '=B17', `=E17*${rates.cripto}`, '=C17-D17', '=G17*12', 'Cobro directo en Binance Pay / Belo', affiliates.exchangePrimary.url],
    [''],
    ['=== 3. CONTROL ANUAL DE FACTURACIÓN MONOTRIBUTO 2026 (ALERTA DE RECATEGORIZACIÓN) ==='],
    ['Mes', 'Ingresos Facturados (USD)', 'Tipo de Cambio Oficial Liquidación', 'Facturación Mensual (ARS)', 'Gastos Deducibles / Operativos (ARS)', 'Reserva USDT Staking (USD)', 'Plataforma de Reserva', 'Link Recomendado'],
    ['Enero 2026', '1800', rates.oficial, '=B21*C21', '280000', '600', affiliates.exchangePrimary.name, affiliates.exchangePrimary.url],
    ['Febrero 2026', '1950', rates.oficial, '=B22*C22', '310000', '700', affiliates.exchangePrimary.name, affiliates.exchangePrimary.url],
    ['Marzo 2026', '2100', rates.oficial, '=B23*C23', '325000', '800', affiliates.freelancePrimary.name, affiliates.freelancePrimary.url],
    ['Abril 2026', '2000', rates.oficial, '=B24*C24', '340000', '750', affiliates.freelanceSecondary.name, affiliates.freelanceSecondary.url],
    ['Mayo 2026', '2200', rates.oficial, '=B25*C25', '355000', '900', affiliates.cryptoCardPrimary.name, affiliates.cryptoCardPrimary.url],
    ['Junio 2026', '2300', rates.oficial, '=B26*C26', '370000', '950', affiliates.cryptoCardSecondary.name, affiliates.cryptoCardSecondary.url],
    ['TOTAL SEMESTRE', '=SUM(B21:B26)', '-', '=SUM(D21:D26)', '=SUM(E21:E26)', '=SUM(F21:F26)', 'Revisar escala vigente en ARCA/AFIP', digitalProduct.checkoutUrl]
  ];

  return BOM + rows.map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
}

function buildGuiaAhorroImpositivoHtml(monetization, rates) {
  const { affiliates, siteName, siteUrl, digitalProduct } = monetization;
  const ahorroPct = (((rates.tarjeta - rates.cripto) / rates.tarjeta) * 100).toFixed(1);

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>Los 7 Atajos Legales para Ahorrar 25% en Dólares y Cobrar del Exterior en Argentina (2026) | ${siteName}</title>
  <meta name="description" content="Guía Maestra descargable e imprimible con las 7 estrategias legales para eliminar recargos del Dólar Tarjeta, pagar Steam y Netflix con Dólar Cripto y cobrar del exterior con comisiones mínimas.">
  <link rel="canonical" href="${siteUrl}/descargas/guia-ahorro-impositivo-2026.html">
  <style>
    :root {
      color-scheme: light dark;
      --bg: #0b0f19;
      --surface: #131a2a;
      --surface-elevated: #1a2438;
      --text: #f1f5f9;
      --text-muted: #94a3b8;
      --primary: #10b981;
      --primary-hover: #059669;
      --accent: #38bdf8;
      --warning: #f59e0b;
      --danger: #ef4444;
      --border: #26324d;
    }
    @media (prefers-color-scheme: light) {
      :root {
        --bg: #f8fafc;
        --surface: #ffffff;
        --surface-elevated: #f1f5f9;
        --text: #0f172a;
        --text-muted: #475569;
        --primary: #059669;
        --primary-hover: #047857;
        --accent: #0284c7;
        --warning: #d97706;
        --danger: #dc2626;
        --border: #e2e8f0;
      }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
      padding-bottom: 4rem;
    }
    .container {
      max-width: 920px;
      margin: 0 auto;
      padding: 0 1.25rem;
    }
    header {
      border-bottom: 1px solid var(--border);
      background: var(--surface);
      padding: 1rem 0;
      position: sticky;
      top: 0;
      z-index: 20;
    }
    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    .brand {
      font-weight: 800;
      font-size: 1.15rem;
      color: var(--primary);
      text-decoration: none;
    }
    .nav-actions {
      display: flex;
      gap: 0.65rem;
      flex-wrap: wrap;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      padding: 0.6rem 1.1rem;
      border-radius: 0.55rem;
      font-weight: 700;
      font-size: 0.92rem;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid transparent;
      transition: transform 0.15s ease, opacity 0.15s ease;
    }
    .btn:hover { transform: translateY(-1px); }
    .btn-primary {
      background: var(--primary);
      color: #ffffff;
    }
    .btn-outline {
      background: transparent;
      color: var(--text);
      border-color: var(--border);
    }
    .hero {
      padding: 3rem 0 2rem;
      border-bottom: 1px solid var(--border);
    }
    .badge {
      display: inline-block;
      padding: 0.3rem 0.75rem;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.15);
      color: var(--primary);
      font-weight: 700;
      font-size: 0.8rem;
      margin-bottom: 1rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    h1 {
      font-size: clamp(1.85rem, 4vw, 2.65rem);
      line-height: 1.2;
      margin-bottom: 1rem;
    }
    .subtitle {
      font-size: 1.12rem;
      color: var(--text-muted);
      margin-bottom: 1.5rem;
    }
    .rates-strip {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 0.85rem;
      background: var(--surface);
      border: 1px solid var(--border);
      padding: 1rem;
      border-radius: 0.85rem;
      margin-top: 1.5rem;
    }
    .rate-box {
      padding: 0.65rem;
      border-radius: 0.6rem;
      background: var(--surface-elevated);
    }
    .rate-label {
      font-size: 0.78rem;
      color: var(--text-muted);
      text-transform: uppercase;
      font-weight: 600;
    }
    .rate-val {
      font-size: 1.3rem;
      font-weight: 800;
      margin-top: 0.2rem;
    }
    .step-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 1rem;
      padding: 1.75rem;
      margin-top: 1.75rem;
    }
    .step-header {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      margin-bottom: 1rem;
    }
    .step-num {
      width: 2.4rem;
      height: 2.4rem;
      border-radius: 0.65rem;
      background: var(--primary);
      color: #fff;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 1.1rem;
    }
    h2 {
      font-size: 1.38rem;
      line-height: 1.3;
    }
    .step-body p {
      margin-bottom: 1rem;
      color: var(--text);
    }
    .math-box {
      background: var(--surface-elevated);
      border-left: 4px solid var(--primary);
      padding: 1rem 1.2rem;
      border-radius: 0.5rem;
      margin: 1rem 0;
      font-size: 0.95rem;
    }
    .affiliate-cta-box {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(56, 189, 248, 0.12));
      border: 1px solid var(--primary);
      border-radius: 0.85rem;
      padding: 1.15rem 1.3rem;
      margin-top: 1.2rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .affiliate-info {
      flex: 1 1 320px;
    }
    .affiliate-badge {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--primary);
      text-transform: uppercase;
      margin-bottom: 0.25rem;
    }
    .affiliate-title {
      font-weight: 800;
      font-size: 1.05rem;
      margin-bottom: 0.25rem;
    }
    .affiliate-bonus {
      font-size: 0.88rem;
      color: var(--text-muted);
    }
    .kit-banner {
      margin-top: 2.5rem;
      background: var(--surface);
      border: 2px solid var(--accent);
      border-radius: 1.1rem;
      padding: 2rem;
      text-align: center;
    }
    footer {
      margin-top: 3rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border);
      text-align: center;
      font-size: 0.88rem;
      color: var(--text-muted);
    }
    @media print {
      header, .no-print { display: none !important; }
      body { background: #fff; color: #000; }
      .step-card, .affiliate-cta-box, .kit-banner { break-inside: avoid; border-color: #ccc; }
    }
  </style>
</head>
<body>
  <header>
    <div class="container header-inner">
      <a href="/kit-financiero-pro.html" class="brand">⚡ ${siteName} • Guía Maestra 2026</a>
      <div class="nav-actions no-print">
        <button onclick="window.print()" class="btn btn-outline">🖨️ Imprimir / Guardar PDF</button>
        <a href="/descargas/planilla-pro-completa-2026.csv" download class="btn btn-outline">📊 Planilla CSV</a>
        <a href="${digitalProduct.checkoutUrl}" target="_blank" rel="noopener" class="btn btn-primary">🚀 Obtener Kit Pro ($${digitalProduct.priceArs} ARS)</a>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <span class="badge">Guía Maestra Oficial • Edición Argentina 2026</span>
      <h1>Los 7 Atajos Legales para Ahorrar hasta 25% en Dólares y Cobrar del Exterior en Argentina</h1>
      <p class="subtitle">
        Manual práctico paso a paso para dejar de regalar un 30% en percepciones de tarjeta, pagar Steam, Netflix y herramientas de trabajo al tipo de cambio más bajo y traer tus cobros freelance en dólares con comisiones cercanas a cero.
      </p>

      <div class="rates-strip">
        <div class="rate-box">
          <div class="rate-label">Dólar Tarjeta (Banco)</div>
          <div class="rate-val" style="color: var(--danger);">$${rates.tarjeta.toFixed(2)}</div>
        </div>
        <div class="rate-box">
          <div class="rate-label">Dólar Cripto (Belo/Lemon)</div>
          <div class="rate-val" style="color: var(--primary);">$${rates.cripto.toFixed(2)}</div>
        </div>
        <div class="rate-box">
          <div class="rate-label">Dólar MEP (Bolsa)</div>
          <div class="rate-val" style="color: var(--accent);">$${rates.mep.toFixed(2)}</div>
        </div>
        <div class="rate-box">
          <div class="rate-label">Ahorro Directo Hoy</div>
          <div class="rate-val" style="color: var(--primary);">${ahorroPct}% menos</div>
        </div>
      </div>
    </section>

    <article class="step-card">
      <div class="step-header">
        <div class="step-num">1</div>
        <h2>Atajo #1: Eliminá el 30% de Recargo en Steam, Juegos y Suscripciones con Gift Cards Cripto</h2>
      </div>
      <div class="step-body">
        <p>
          Cuando pagás Steam, PlayStation, Xbox, Riot o Nintendo con una tarjeta de crédito o débito emitida por un banco tradicional argentino, el banco liquida a <strong>Dólar Tarjeta ($${rates.tarjeta.toFixed(2)} ARS)</strong> sumando el 30% de recargo impositivo.
        </p>
        <div class="math-box">
          <strong>La Matemática Real:</strong> En una compra de <strong>USD 50</strong> en Steam, el banco te cobra <strong>$${(50 * rates.tarjeta).toLocaleString('es-AR')} ARS</strong>. Pagando con saldo en pesos convertido automáticamente a Dólar Cripto ($${rates.cripto} ARS) mediante Gift Cards en Belo, pagás <strong>$${(50 * rates.cripto).toLocaleString('es-AR')} ARS</strong>. Ahorrás <strong>$${(50 * (rates.tarjeta - rates.cripto)).toLocaleString('es-AR')} ARS</strong> en el acto.
        </div>
        <div class="affiliate-cta-box">
          <div class="affiliate-info">
            <div class="affiliate-badge">★ ${affiliates.cryptoCardPrimary.badge}</div>
            <div class="affiliate-title">${affiliates.cryptoCardPrimary.name}</div>
            <div class="affiliate-bonus">${affiliates.cryptoCardPrimary.bonusText}</div>
          </div>
          <a href="${affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary">${affiliates.cryptoCardPrimary.ctaText} →</a>
        </div>
      </div>
    </article>

    <article class="step-card">
      <div class="step-header">
        <div class="step-num">2</div>
        <h2>Atajo #2: Pagá Netflix, Spotify, ChatGPT y Cloud con Tarjeta Visa Cripto + Cashback en Bitcoin</h2>
      </div>
      <div class="step-body">
        <p>
          Las suscripciones recurrentes (Netflix, Spotify, YouTube Premium, ChatGPT Plus, Google One) drenan tu resumen todos los meses. Si configurás como medio de pago una tarjeta prepaga internacional vinculada a USDT/USDC, el débito se hace directamente a cotización cripto y además recuperás un porcentaje de cada pago en Bitcoin.
        </p>
        <div class="math-box">
          <strong>Doble Beneficio:</strong> Ahorrás ~${ahorroPct}% frente al Dólar Tarjeta bancario + recibís hasta <strong>2% de Cashback en BTC</strong> en cada débito mensual automático.
        </div>
        <div class="affiliate-cta-box">
          <div class="affiliate-info">
            <div class="affiliate-badge">⚡ ${affiliates.cryptoCardSecondary.badge}</div>
            <div class="affiliate-title">${affiliates.cryptoCardSecondary.name}</div>
            <div class="affiliate-bonus">${affiliates.cryptoCardSecondary.bonusText}</div>
          </div>
          <a href="${affiliates.cryptoCardSecondary.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary">${affiliates.cryptoCardSecondary.ctaText} →</a>
        </div>
      </div>
    </article>

    <article class="step-card">
      <div class="step-header">
        <div class="step-num">3</div>
        <h2>Atajo #3: La Técnica del "Stop Debit" + Pago con Dólar MEP para Consumos con Tarjeta de Crédito</h2>
      </div>
      <div class="step-body">
        <p>
          Si ya hiciste un gasto en dólares con tu tarjeta de crédito bancaria (por ejemplo, pasajes, hoteles o Amazon), <strong>nunca dejes que los dólares se pesifiquen automáticamente el día del vencimiento</strong>.
        </p>
        <div class="math-box">
          <strong>Paso a paso exacto:</strong><br>
          1. Entre la fecha de cierre y la fecha de vencimiento de tu tarjeta, entrá a tu Homebanking y hacé clic en <strong>"Stop Debit"</strong>.<br>
          2. Pagá el saldo en dólares usando tus <strong>Dólares MEP ($${rates.mep} ARS)</strong> desde tu caja de ahorro en USD.<br>
          3. Pagá el saldo en pesos descontando los impuestos del 30% sobre los consumos en moneda extranjera. ¡El banco está obligado por normativa del BCRA a no cobrarte la percepción si cancelás en USD!
        </div>
        <div class="affiliate-cta-box">
          <div class="affiliate-info">
            <div class="affiliate-badge">🏦 ${affiliates.freelanceSecondary.badge}</div>
            <div class="affiliate-title">${affiliates.freelanceSecondary.name}</div>
            <div class="affiliate-bonus">${affiliates.freelanceSecondary.bonusText}</div>
          </div>
          <a href="${affiliates.freelanceSecondary.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary">${affiliates.freelanceSecondary.ctaText} →</a>
        </div>
      </div>
    </article>

    <article class="step-card">
      <div class="step-header">
        <div class="step-num">4</div>
        <h2>Atajo #4: Cobrar de Deel, Payoneer, Upwork y PayPal sin Perder 8% en Cuevas o Comisiones</h2>
      </div>
      <div class="step-body">
        <p>
          Miles de freelancers y contractors pierden entre USD 80 y USD 200 por mes usando intermediarios caros o cadenas de transferencias lentas. La ruta moderna consiste en abrir una cuenta en USD a tu nombre en EE.UU. que reciba ACH/Wire y te permita retirar directamente en pesos argentinos o USDT en menos de 5 minutos.
        </p>
        <div class="math-box">
          <strong>Ejemplo sobre USD 2.000/mes:</strong> Bajar la comisión total del 5.5% al 1% te deja <strong>USD 90 extra por mes (USD 1.080 al año = $${(1080 * rates.cripto).toLocaleString('es-AR')} ARS)</strong> limpios en tu bolsillo.
        </div>
        <div class="affiliate-cta-box">
          <div class="affiliate-info">
            <div class="affiliate-badge">🌎 ${affiliates.freelancePrimary.badge}</div>
            <div class="affiliate-title">${affiliates.freelancePrimary.name}</div>
            <div class="affiliate-bonus">${affiliates.freelancePrimary.bonusText}</div>
          </div>
          <a href="${affiliates.freelancePrimary.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary">${affiliates.freelancePrimary.ctaText} →</a>
        </div>
      </div>
    </article>

    <article class="step-card">
      <div class="step-header">
        <div class="step-num">5</div>
        <h2>Atajo #5: Tarjeta Emitida en EE.UU. para Gastos de Trabajo, Publicidad y Viajes al 0%</h2>
      </div>
      <div class="step-body">
        <p>
          Si cobrás afuera y gastás en dólares (Meta Ads, Google Ads, servidores, vuelos o compras en el exterior), no tiene sentido pasar esos dólares a pesos para volver a gastar en dólares pagando spreads. Con una cuenta checking en EE.UU. y tarjeta Visa/Mastercard estadounidense, pagás directo USD a USD con 0% de impuesto argentino.
        </p>
        <div class="affiliate-cta-box">
          <div class="affiliate-info">
            <div class="affiliate-badge">💳 ${affiliates.freelanceSecondary.badge}</div>
            <div class="affiliate-title">${affiliates.freelanceSecondary.name}</div>
            <div class="affiliate-bonus">${affiliates.freelanceSecondary.bonusText}</div>
          </div>
          <a href="${affiliates.freelanceSecondary.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary">${affiliates.freelanceSecondary.ctaText} →</a>
        </div>
      </div>
    </article>

    <article class="step-card">
      <div class="step-header">
        <div class="step-num">6</div>
        <h2>Atajo #6: Dolarización 24/7 sin Parking y Rendimiento Pasivo en USDT (Hasta 12% Anual)</h2>
      </div>
      <div class="step-body">
        <p>
          Tener dólares quietos en una caja de ahorro bancaria rinde 0% anual y pierde poder adquisitivo contra la inflación en dólares. Colocando tus excedentes en <strong>USDT Simple Earn Flexible</strong> en el exchange de mayor liquidez del mundo, generás intereses todos los días con disponibilidad inmediata 24/7 (incluso fines de semana y feriados).
        </p>
        <div class="math-box">
          <strong>Rendimiento Pasivo:</strong> Sobre un fondo de reserva de <strong>USD 4.000</strong> al 10% anual promedio, generás <strong>+USD 400 al año ($${(400 * rates.cripto).toLocaleString('es-AR')} ARS)</strong> sin bloquear tu capital.
        </div>
        <div class="affiliate-cta-box">
          <div class="affiliate-info">
            <div class="affiliate-badge">📈 ${affiliates.exchangePrimary.badge}</div>
            <div class="affiliate-title">${affiliates.exchangePrimary.name}</div>
            <div class="affiliate-bonus">${affiliates.exchangePrimary.bonusText}</div>
          </div>
          <a href="${affiliates.exchangePrimary.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary">${affiliates.exchangePrimary.ctaText} →</a>
        </div>
      </div>
    </article>

    <article class="step-card">
      <div class="step-header">
        <div class="step-num">7</div>
        <h2>Atajo #7: Automatizá tu Control de Monotributo, Licuación de Cuotas y Presupuesto en 1 Planilla</h2>
      </div>
      <div class="step-body">
        <p>
          El error más caro en Argentina es pasarse de categoría de Monotributo sin darse cuenta o pagar al contado cuando una cuota tiene tasa menor a la inflación proyectada. Usá nuestras plantillas automatizadas conectadas a la API de cotizaciones para monitorear tu margen todos los meses.
        </p>
        <div class="nav-actions" style="margin-top: 1rem;">
          <a href="/descargas/planilla-pro-completa-2026.csv" download class="btn btn-outline">📥 Descargar Planilla Control Dólar (CSV)</a>
          <a href="/descargas/calculadora-monotributo-freelancers.csv" download class="btn btn-outline">📥 Descargar Calculadora Freelancers (CSV)</a>
        </div>
      </div>
    </article>

    <section class="kit-banner">
      <span class="badge">Automatización Completa Google Sheets & Excel</span>
      <h2 style="margin-bottom: 0.75rem;">¿Querés el Kit Financiero Pro Argentina 2026 Completo?</h2>
      <p style="color: var(--text-muted); max-width: 640px; margin: 0 auto 1.5rem;">
        Incluye las 4 hojas automatizadas con conexión en vivo a cotizaciones, alertas de recategorización de Monotributo, comparador de cuotas vs inflación y panel de billeteras por un único pago simbólico de <strong>$${digitalProduct.priceArs.toLocaleString('es-AR')} ARS</strong>.
      </p>
      <div class="nav-actions" style="justify-content: center;">
        <a href="${digitalProduct.checkoutUrl}" target="_blank" rel="noopener" class="btn btn-primary">${digitalProduct.ctaText}</a>
        <a href="/kit-financiero-pro.html" class="btn btn-outline">Ver Calculadora Interactiva y Vista Previa</a>
      </div>
    </section>

    <footer>
      <p>© 2026 ${siteName} (<a href="${siteUrl}" style="color: var(--primary);">${siteUrl}</a>) • Datos actualizados automáticamente. Esta guía es informativa y educativa.</p>
    </footer>
  </main>
</body>
</html>`;
}

function buildKitFinancieroProHtml(monetization, rates) {
  const { affiliates, siteName, siteUrl, digitalProduct, adNetwork } = monetization;
  const ahorroPorUsd = +(rates.tarjeta - rates.cripto).toFixed(2);
  const ahorroPct = (((rates.tarjeta - rates.cripto) / rates.tarjeta) * 100).toFixed(1);

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>Kit Financiero Pro Argentina 2026: Planilla Automatizada de Dólar, Tarjetas, Freelancers y Monotributo | ${siteName}</title>
  <meta name="description" content="${digitalProduct.description} Calculá cuánto dinero perdés al año en impuestos de tarjeta y descargá gratis las plantillas de muestra y la guía de ahorro impositivo.">
  <link rel="canonical" href="${siteUrl}/kit-financiero-pro.html">
  <meta property="og:title" content="Kit Financiero Pro Argentina 2026: Planilla Automatizada de Dólar, Tarjetas y Monotributo">
  <meta property="og:description" content="Calculadora interactiva de ahorro anual + Planilla automatizada para Google Sheets y Excel ($${digitalProduct.priceArs} ARS). Incluye descarga gratuita de muestra.">
  <meta property="og:url" content="${siteUrl}/kit-financiero-pro.html">
  <meta property="og:type" content="product">
  <script type="application/ld+json">
  ${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Kit Financiero Pro Argentina 2026: Planilla Automatizada de Dólar, Tarjetas, Freelancers y Monotributo',
    description: digitalProduct.description,
    brand: { '@type': 'Brand', name: siteName },
    offers: {
      '@type': 'Offer',
      url: digitalProduct.checkoutUrl,
      priceCurrency: 'ARS',
      price: String(digitalProduct.priceArs),
      availability: 'https://schema.org/InStock'
    }
  })}
  </script>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #070b14;
      --surface: #111827;
      --surface-elevated: #1e293b;
      --surface-highlight: #0f172a;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #10b981;
      --primary-hover: #059669;
      --accent: #38bdf8;
      --warning: #f59e0b;
      --danger: #f43f5e;
      --border: #283548;
      --card-shadow: 0 12px 32px -8px rgba(0, 0, 0, 0.45);
    }
    @media (prefers-color-scheme: light) {
      :root {
        --bg: #f8fafc;
        --surface: #ffffff;
        --surface-elevated: #f1f5f9;
        --surface-highlight: #ecfdf5;
        --text: #0f172a;
        --text-muted: #475569;
        --primary: #059669;
        --primary-hover: #047857;
        --accent: #0284c7;
        --warning: #d97706;
        --danger: #e11d48;
        --border: #e2e8f0;
        --card-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.08);
      }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
    }
    .container {
      max-width: 1140px;
      margin: 0 auto;
      padding: 0 1.25rem;
    }
    .topbar {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 0.9rem 0;
      position: sticky;
      top: 0;
      z-index: 40;
      backdrop-filter: blur(10px);
    }
    .topbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .logo {
      font-weight: 900;
      font-size: 1.2rem;
      color: var(--text);
      text-decoration: none;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .logo span { color: var(--primary); }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
      font-size: 0.9rem;
    }
    .nav-links a {
      color: var(--text-muted);
      text-decoration: none;
      font-weight: 600;
    }
    .nav-links a:hover { color: var(--primary); }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.75rem 1.35rem;
      border-radius: 0.65rem;
      font-weight: 700;
      font-size: 0.96rem;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid transparent;
      transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    }
    .btn:hover { transform: translateY(-2px); }
    .btn-primary {
      background: var(--primary);
      color: #ffffff;
      box-shadow: 0 6px 20px -4px rgba(16, 185, 129, 0.5);
    }
    .btn-primary:hover { background: var(--primary-hover); }
    .btn-accent {
      background: var(--accent);
      color: #082f49;
    }
    .btn-outline {
      background: var(--surface-elevated);
      color: var(--text);
      border-color: var(--border);
    }
    .btn-lg {
      padding: 1rem 1.85rem;
      font-size: 1.08rem;
    }
    .sponsor-banner {
      background: rgba(16, 185, 129, 0.12);
      border-bottom: 1px solid rgba(16, 185, 129, 0.3);
      padding: 0.65rem 1rem;
      text-align: center;
      font-size: 0.9rem;
    }
    .hero {
      padding: 3.5rem 0 2.5rem;
      text-align: center;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.35rem 0.9rem;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.35);
      color: var(--primary);
      font-weight: 700;
      font-size: 0.82rem;
      margin-bottom: 1.2rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    h1 {
      font-size: clamp(2rem, 4.5vw, 3.1rem);
      line-height: 1.15;
      max-width: 920px;
      margin: 0 auto 1.2rem;
      font-weight: 900;
    }
    .hero-sub {
      font-size: clamp(1.05rem, 2vw, 1.22rem);
      color: var(--text-muted);
      max-width: 780px;
      margin: 0 auto 2rem;
    }
    .hero-ctas {
      display: flex;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 2.2rem;
    }
    .price-tag {
      display: inline-block;
      background: rgba(255,255,255,0.18);
      padding: 0.15rem 0.55rem;
      border-radius: 0.4rem;
      font-size: 0.88rem;
    }
    .section {
      padding: 2.75rem 0;
    }
    .section-header {
      text-align: center;
      max-width: 760px;
      margin: 0 auto 2.25rem;
    }
    .section-header h2 {
      font-size: clamp(1.55rem, 3vw, 2.2rem);
      margin-bottom: 0.65rem;
    }
    .section-header p {
      color: var(--text-muted);
      font-size: 1.02rem;
    }
    .calc-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
      gap: 1.75rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 1.25rem;
      padding: 2rem;
      box-shadow: var(--card-shadow);
    }
    .input-group {
      margin-bottom: 1.35rem;
    }
    .input-group label {
      display: flex;
      justify-content: space-between;
      font-weight: 700;
      font-size: 0.94rem;
      margin-bottom: 0.45rem;
    }
    .input-val-badge {
      color: var(--primary);
      font-weight: 800;
    }
    .input-row {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }
    input[type="range"] {
      flex: 1;
      accent-color: var(--primary);
      cursor: pointer;
    }
    input[type="number"] {
      width: 125px;
      padding: 0.5rem 0.65rem;
      border-radius: 0.5rem;
      border: 1px solid var(--border);
      background: var(--surface-elevated);
      color: var(--text);
      font-weight: 700;
      font-size: 0.95rem;
    }
    .results-panel {
      background: var(--surface-elevated);
      border: 1px solid var(--border);
      border-radius: 1rem;
      padding: 1.6rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .loss-banner {
      background: rgba(244, 63, 94, 0.12);
      border: 1px solid var(--danger);
      border-radius: 0.85rem;
      padding: 1.2rem;
      text-align: center;
      margin-bottom: 1.25rem;
    }
    .loss-label {
      font-size: 0.82rem;
      text-transform: uppercase;
      font-weight: 800;
      color: var(--danger);
      letter-spacing: 0.04em;
    }
    .loss-amount {
      font-size: clamp(1.8rem, 3.5vw, 2.45rem);
      font-weight: 900;
      color: var(--danger);
      margin: 0.25rem 0;
    }
    .loss-usd {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-muted);
    }
    .breakdown-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      margin-bottom: 1.35rem;
    }
    .breakdown-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 0.95rem;
      background: var(--surface);
      border-radius: 0.65rem;
      border: 1px solid var(--border);
      font-size: 0.92rem;
    }
    .breakdown-item strong {
      color: var(--primary);
      font-size: 1rem;
    }
    .roi-callout {
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid var(--primary);
      border-radius: 0.75rem;
      padding: 0.95rem;
      font-size: 0.9rem;
      margin-bottom: 1.1rem;
      text-align: center;
    }
    /* Interactive Tabs for 4 Sheets Preview */
    .tabs-bar {
      display: flex;
      gap: 0.6rem;
      flex-wrap: wrap;
      justify-content: center;
      margin-bottom: 1.5rem;
    }
    .tab-btn {
      padding: 0.75rem 1.2rem;
      border-radius: 0.65rem;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text-muted);
      font-weight: 700;
      font-size: 0.92rem;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .tab-btn.active {
      background: var(--primary);
      color: #ffffff;
      border-color: var(--primary);
    }
    .sheet-preview {
      display: none;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 1.1rem;
      overflow: hidden;
      box-shadow: var(--card-shadow);
    }
    .sheet-preview.active {
      display: block;
    }
    .sheet-toolbar {
      background: var(--surface-elevated);
      padding: 0.85rem 1.25rem;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
      font-size: 0.88rem;
    }
    .formula-bar {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      background: var(--bg);
      padding: 0.35rem 0.75rem;
      border-radius: 0.4rem;
      border: 1px solid var(--border);
      color: var(--accent);
      font-size: 0.82rem;
    }
    .table-wrap {
      overflow-x: auto;
      padding: 1rem;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
    }
    th, td {
      padding: 0.75rem 0.9rem;
      text-align: left;
      border-bottom: 1px solid var(--border);
    }
    th {
      background: var(--surface-elevated);
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      font-size: 0.78rem;
    }
    .positive { color: var(--primary); font-weight: 700; }
    .negative { color: var(--danger); font-weight: 700; }
    .lead-magnet-box {
      background: linear-gradient(145deg, var(--surface), var(--surface-elevated));
      border: 2px solid var(--primary);
      border-radius: 1.35rem;
      padding: 2.25rem;
      box-shadow: var(--card-shadow);
    }
    .downloads-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.2rem;
      margin: 1.5rem 0 2rem;
    }
    .download-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 0.95rem;
      padding: 1.35rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1rem;
    }
    .download-card h3 {
      font-size: 1.1rem;
      margin-bottom: 0.35rem;
    }
    .download-card p {
      font-size: 0.88rem;
      color: var(--text-muted);
    }
    .affiliates-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.15rem;
      margin-top: 1.25rem;
    }
    .aff-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 0.95rem;
      padding: 1.3rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 0.9rem;
    }
    .aff-badge {
      display: inline-block;
      font-size: 0.74rem;
      font-weight: 800;
      color: var(--primary);
      background: rgba(16, 185, 129, 0.12);
      padding: 0.25rem 0.6rem;
      border-radius: 999px;
      width: fit-content;
    }
    .aff-card h4 { font-size: 1.08rem; }
    .aff-card p { font-size: 0.87rem; color: var(--text-muted); }
    .pricing-box {
      max-width: 760px;
      margin: 0 auto;
      background: var(--surface);
      border: 2px solid var(--accent);
      border-radius: 1.25rem;
      padding: 2.25rem;
      text-align: center;
      box-shadow: var(--card-shadow);
    }
    .feature-checklist {
      text-align: left;
      max-width: 560px;
      margin: 1.5rem auto;
      display: grid;
      gap: 0.65rem;
      list-style: none;
    }
    .feature-checklist li::before {
      content: "✅ ";
      margin-right: 0.4rem;
    }
    footer {
      border-top: 1px solid var(--border);
      padding: 2.5rem 0;
      margin-top: 3rem;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.88rem;
    }
  </style>
</head>
<body>
  ${adNetwork?.enabled ? `<div class="sponsor-banner">${adNetwork.sponsorBannerHtml}</div>` : ''}

  <nav class="topbar">
    <div class="container topbar-inner">
      <a href="/" class="logo">⚡ ${siteName} <span>PRO 2026</span></a>
      <div class="nav-links">
        <a href="#calculadora-perdida">Calculadora de Pérdida</a>
        <a href="#vista-previa">Las 4 Hojas</a>
        <a href="#descarga-gratis">Descarga Gratis (CSV + Guía)</a>
        <a href="/descargas/guia-ahorro-impositivo-2026.html">Guía 7 Atajos</a>
        <a href="/marketing/centro-distribucion.html">Centro Viral</a>
        <a href="${digitalProduct.checkoutUrl}" target="_blank" rel="noopener" class="btn btn-primary">Comprar Kit Pro ($${digitalProduct.priceArs} ARS)</a>
      </div>
    </div>
  </nav>

  <main class="container">
    <section class="hero">
      <div class="pill">📊 Google Sheets & Excel • Conectado a Cotizaciones en Vivo 2026</div>
      <h1>Kit Financiero Pro Argentina 2026: Planilla Automatizada de Dólar, Tarjetas, Freelancers y Monotributo</h1>
      <p class="hero-sub">
        Dejá de perder cientos de miles de pesos al año por pagar impuestos de tarjeta evitables, liquidar mal tus cobros del exterior o tener dólares y pesos sin rendir. Todo tu sistema financiero argentino automatizado en un solo lugar.
      </p>
      <div class="hero-ctas">
        <a href="${digitalProduct.checkoutUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-lg">
          🚀 ${digitalProduct.ctaText}
        </a>
        <a href="#descarga-gratis" class="btn btn-outline btn-lg">
          🎁 Descargar Muestra Gratis + Guía de 7 Atajos
        </a>
      </div>
      <p style="font-size: 0.88rem; color: var(--text-muted);">
        ⚡ Acceso instantáneo tras el pago en Cafecito / Gumroad • Compatible con Google Sheets, Excel y LibreOffice • Sin suscripción mensual
      </p>
    </section>

    <!-- 1. INTERACTIVE LOSS & YIELD CALCULATOR -->
    <section id="calculadora-perdida" class="section">
      <div class="section-header">
        <h2>Calculadora Interactiva: ¿Cuánto Dinero Perdés al Año por Impuestos y Rendimientos No Optimizados?</h2>
        <p>Ajustá los deslizadores con tus números reales. Mirá cuánto te cuesta hoy no optimizar tus pagos con tarjeta, tus cobros en dólares y tu liquidez.</p>
      </div>

      <div class="calc-grid">
        <div class="inputs-panel">
          <div class="input-group">
            <label for="gastoUsdRange">
              <span>1. Gastos mensuales en USD (Netflix, Steam, IA, Cloud, Viajes)</span>
              <span class="input-val-badge" id="gastoUsdLabel">USD 120 / mes</span>
            </label>
            <div class="input-row">
              <input type="range" id="gastoUsdRange" min="10" max="1500" step="10" value="120">
              <input type="number" id="gastoUsdNum" min="0" max="10000" step="10" value="120" aria-label="Gasto mensual en USD">
            </div>
            <small style="color: var(--text-muted);">Ahorrás $${ahorroPorUsd} ARS por cada dólar pagando con Dólar Cripto ($${rates.cripto}) en vez de Dólar Tarjeta ($${rates.tarjeta}).</small>
          </div>

          <div class="input-group">
            <label for="cobroExtRange">
              <span>2. Cobros mensuales del exterior / Freelance (Deel, PayPal, Upwork)</span>
              <span class="input-val-badge" id="cobroExtLabel">USD 1.500 / mes</span>
            </label>
            <div class="input-row">
              <input type="range" id="cobroExtRange" min="0" max="8000" step="100" value="1500">
              <input type="number" id="cobroExtNum" min="0" max="50000" step="100" value="1500" aria-label="Cobros mensuales del exterior en USD">
            </div>
            <small style="color: var(--text-muted);">Comparando comisiones altas/cuevas (~6%) vs ruta directa ACH Takenos/Wallbit (~1%).</small>
          </div>

          <div class="input-group">
            <label for="pesosIdleRange">
              <span>3. Saldo promedio en Pesos sin invertir en cuenta bancaria (ARS)</span>
              <span class="input-val-badge" id="pesosIdleLabel">$850.000 ARS</span>
            </label>
            <div class="input-row">
              <input type="range" id="pesosIdleRange" min="0" max="5000000" step="50000" value="850000">
              <input type="number" id="pesosIdleNum" min="0" max="50000000" step="50000" value="850000" aria-label="Saldo en pesos sin invertir">
            </div>
            <small style="color: var(--text-muted);">Costo de oportunidad anual por dejar pesos al 0% en vez de FCI / Lecaps (~34% TNA).</small>
          </div>

          <div class="input-group">
            <label for="usdIdleRange">
              <span>4. Ahorros en Dólares parados al 0% en banco o colchón (USD)</span>
              <span class="input-val-badge" id="usdIdleLabel">USD 3.000</span>
            </label>
            <div class="input-row">
              <input type="range" id="usdIdleRange" min="0" max="25000" step="250" value="3000">
              <input type="number" id="usdIdleNum" min="0" max="200000" step="250" value="3000" aria-label="Ahorros en dólares sin invertir">
            </div>
            <small style="color: var(--text-muted);">Rendimiento perdido por no colocar USDT en Simple Earn flexible (~10.5% APY en Binance).</small>
          </div>
        </div>

        <div class="results-panel">
          <div>
            <div class="loss-banner">
              <div class="loss-label">⚠️ Dinero que estás perdiendo / dejando de ganar al año</div>
              <div class="loss-amount" id="totalLossArs">$0 ARS / año</div>
              <div class="loss-usd" id="totalLossUsd">Equivalente a USD 0 al año (USD 0 por mes)</div>
            </div>

            <div class="breakdown-list">
              <div class="breakdown-item">
                <span>💳 Ahorro anual pagando con Dólar Cripto (<a href="${affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener" style="color:var(--accent);">Belo</a> / <a href="${affiliates.cryptoCardSecondary.url}" target="_blank" rel="noopener" style="color:var(--accent);">Lemon</a>):</span>
                <strong id="saveCardArs">$0 ARS</strong>
              </div>
              <div class="breakdown-item">
                <span>🌎 Ahorro anual cobrando del exterior vía <a href="${affiliates.freelancePrimary.url}" target="_blank" rel="noopener" style="color:var(--accent);">Takenos</a> / <a href="${affiliates.freelanceSecondary.url}" target="_blank" rel="noopener" style="color:var(--accent);">Wallbit</a>:</span>
                <strong id="saveFreelanceArs">$0 ARS</strong>
              </div>
              <div class="breakdown-item">
                <span>📈 Rendimiento anual por liquidez ARS + Staking USDT en <a href="${affiliates.exchangePrimary.url}" target="_blank" rel="noopener" style="color:var(--accent);">Binance</a>:</span>
                <strong id="saveYieldArs">$0 ARS</strong>
              </div>
            </div>
          </div>

          <div>
            <div class="roi-callout" id="roiMessage">
              💡 <strong>El Kit Financiero Pro cuesta solo $${digitalProduct.priceArs.toLocaleString('es-AR')} ARS</strong>: recuperás la inversión en menos de 24 horas aplicando la Hoja 1.
            </div>
            <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
              <a href="${digitalProduct.checkoutUrl}" target="_blank" rel="noopener" class="btn btn-primary" style="flex: 1;">
                Comprar Kit Pro Completo ($${digitalProduct.priceArs} ARS)
              </a>
              <a href="#descarga-gratis" class="btn btn-outline">
                Descargar Muestra CSV Gratis
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. INTERACTIVE PREVIEW OF THE 4 SHEETS -->
    <section id="vista-previa" class="section">
      <div class="section-header">
        <h2>Vista Previa Interactiva de las 4 Hojas Incluidas en el Kit Pro</h2>
        <p>Explorá por dentro cómo funciona cada pestaña de la planilla antes de descargarla. Todas las fórmulas ya vienen listas para usar.</p>
      </div>

      <div class="tabs-bar" role="tablist">
        <button class="tab-btn active" onclick="switchSheet(0)" id="tabBtn0" role="tab" aria-selected="true">Hoja 1: Dólar & Tarjetas (Stop Debit)</button>
        <button class="tab-btn" onclick="switchSheet(1)" id="tabBtn1" role="tab" aria-selected="false">Hoja 2: Freelancers & Cobros Exterior</button>
        <button class="tab-btn" onclick="switchSheet(2)" id="tabBtn2" role="tab" aria-selected="false">Hoja 3: Monotributo 2026 & ARCA</button>
        <button class="tab-btn" onclick="switchSheet(3)" id="tabBtn3" role="tab" aria-selected="false">Hoja 4: Cuotas vs Inflación & Staking</button>
      </div>

      <!-- Sheet 1 -->
      <div class="sheet-preview active" id="sheet0" role="tabpanel">
        <div class="sheet-toolbar">
          <span>🟢 <strong>Hoja 1: Auditoría de Suscripciones, Steam y Stop Debit</strong></span>
          <span class="formula-bar">fx =IMPORTDATA("${siteUrl}/api/cotizaciones.json")</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Consumo / Suscripción</th>
                <th>Monto (USD)</th>
                <th>Con Tarjeta Banco ($${rates.tarjeta})</th>
                <th>Con Ruta Cripto ($${rates.cripto})</th>
                <th>Ahorro Anual (ARS)</th>
                <th>Ruta Embebida en Planilla</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>🎮 Steam / PlayStation Store</td>
                <td>USD 45.00</td>
                <td class="negative">$${(45 * rates.tarjeta).toLocaleString('es-AR')}</td>
                <td class="positive">$${(45 * rates.cripto).toLocaleString('es-AR')}</td>
                <td class="positive">+$${(45 * (rates.tarjeta - rates.cripto) * 12).toLocaleString('es-AR')} / año</td>
                <td><a href="${affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:700;">Gift Card USD en Belo (0% Imp.) →</a></td>
              </tr>
              <tr>
                <td>🎬 Netflix + Spotify + YouTube</td>
                <td>USD 24.98</td>
                <td class="negative">$${(24.98 * rates.tarjeta).toLocaleString('es-AR')}</td>
                <td class="positive">$${(24.98 * rates.cripto).toLocaleString('es-AR')}</td>
                <td class="positive">+$${(24.98 * (rates.tarjeta - rates.cripto) * 12).toLocaleString('es-AR')} / año</td>
                <td><a href="${affiliates.cryptoCardSecondary.url}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:700;">Visa Lemon Cash (+2% Cashback BTC) →</a></td>
              </tr>
              <tr>
                <td>🤖 ChatGPT Plus / Claude / SaaS</td>
                <td>USD 20.00</td>
                <td class="negative">$${(20 * rates.tarjeta).toLocaleString('es-AR')}</td>
                <td class="positive">$${(20 * rates.cripto).toLocaleString('es-AR')}</td>
                <td class="positive">+$${(20 * (rates.tarjeta - rates.cripto) * 12).toLocaleString('es-AR')} / año</td>
                <td><a href="${affiliates.freelanceSecondary.url}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:700;">Tarjeta USA Wallbit / Belo →</a></td>
              </tr>
              <tr>
                <td>✈️ Resumen Viajes / Amazon (Stop Debit)</td>
                <td>USD 300.00</td>
                <td class="negative">$${(300 * rates.tarjeta).toLocaleString('es-AR')}</td>
                <td class="positive">$${(300 * rates.mep).toLocaleString('es-AR')} (MEP)</td>
                <td class="positive">+$${(300 * (rates.tarjeta - rates.mep) * 12).toLocaleString('es-AR')} / año</td>
                <td><a href="${affiliates.freelancePrimary.url}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:700;">Stop Debit + Pago USD MEP →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Sheet 2 -->
      <div class="sheet-preview" id="sheet1" role="tabpanel">
        <div class="sheet-toolbar">
          <span>🌎 <strong>Hoja 2: Optimizador de Cobros del Exterior para Freelancers y Contractors</strong></span>
          <span class="formula-bar">fx =MIN_COMISION_RUTA(Origen; Monto_USD; Cotizacion_USDT)</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Plataforma Origen</th>
                <th>Cobro Mensual</th>
                <th>Pérdida Ruta Clásica (6%)</th>
                <th>Comisión Ruta Pro (~1%)</th>
                <th>Ganancia Extra Anual</th>
                <th>Puente Recomendado</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>💼 Deel / Contractor USA</td>
                <td>USD 2.000</td>
                <td class="negative">-USD 120 / mes</td>
                <td class="positive">-USD 20 / mes</td>
                <td class="positive">+USD 1.200 / año ($${(1200 * rates.cripto).toLocaleString('es-AR')})</td>
                <td><a href="${affiliates.freelancePrimary.url}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:700;">Cuenta USD Takenos (Retiro Cripto/ARS) →</a></td>
              </tr>
              <tr>
                <td>💻 Wise / Stripe / ACH Directo</td>
                <td>USD 2.500</td>
                <td class="negative">-USD 137 / mes</td>
                <td class="positive">USD 0 recepción</td>
                <td class="positive">+USD 1.500 / año ($${(1500 * rates.cripto).toLocaleString('es-AR')})</td>
                <td><a href="${affiliates.freelanceSecondary.url}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:700;">Banco EE.UU. Wallbit (0% desde Deel/Wise) →</a></td>
              </tr>
              <tr>
                <td>🌐 Payoneer / Upwork / PayPal</td>
                <td>USD 1.200</td>
                <td class="negative">-USD 96 / mes</td>
                <td class="positive">-USD 18 / mes</td>
                <td class="positive">+USD 936 / año ($${(936 * rates.cripto).toLocaleString('es-AR')})</td>
                <td><a href="${affiliates.freelancePrimary.url}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:700;">Retiro Instantáneo vía Takenos →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Sheet 3 -->
      <div class="sheet-preview" id="sheet2" role="tabpanel">
        <div class="sheet-toolbar">
          <span>📋 <strong>Hoja 3: Semáforo Monotributo 2026, Cupo de Exportación y Alertas ARCA/AFIP</strong></span>
          <span class="formula-bar">fx =SI(Acumulado_12M > Tope_Cat * 0.85; "⚠️ ALERTA RECATEGORIZACIÓN"; "✅ EN REGLA")</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Indicador Monotributo 2026</th>
                <th>Estado Simulado</th>
                <th>Facturación Acumulada 12M</th>
                <th>Margen Disponible en Categoría</th>
                <th>Acción Sugerida por la Planilla</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Categoría Actual & Tope Anual</td>
                <td class="positive">🟢 Categoría E / F (Saludable)</td>
                <td>68% del tope utilizado</td>
                <td>32% libre antes de saltar de escala</td>
                <td>Distribuir facturación de exportación de servicios (Factura E)</td>
              </tr>
              <tr>
                <td>Ratio Gastos con Tarjeta vs Ingresos</td>
                <td class="positive">🟢 54% (Dentro del parámetro)</td>
                <td>Control automático de cruces</td>
                <td>Evita exclusión por compras >80%</td>
                <td>Pagar consumos externos desde tarjeta internacional <a href="${affiliates.freelanceSecondary.url}" target="_blank" rel="noopener" style="color:var(--primary);">Wallbit</a></td>
              </tr>
              <tr>
                <td>Reserva para Cuota Mensual + IIBB</td>
                <td class="positive">🟢 Automatizada con Rendimiento</td>
                <td>Fondeada en Money Market / USDT</td>
                <td>La cuota se paga con los intereses</td>
                <td>Generar 10%-12% anual en <a href="${affiliates.exchangePrimary.url}" target="_blank" rel="noopener" style="color:var(--primary);">Binance Simple Earn</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Sheet 4 -->
      <div class="sheet-preview" id="sheet3" role="tabpanel">
        <div class="sheet-toolbar">
          <span>📈 <strong>Hoja 4: Simulador "¿Cuotas o Contado?" (VPN Inflación) & Staking USDT</strong></span>
          <span class="formula-bar">fx =VPN(Tasa_Mensual_Efectiva; Flujo_Cuotas) vs Precio_Contado_Hoy</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Estrategia Financiera</th>
                <th>Capital / Compra</th>
                <th>Resultado Tradicional</th>
                <th>Resultado Optimizado con Kit Pro</th>
                <th>Herramienta Recomendada</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Compra en 12 Cuotas vs Contado con Descuento</td>
                <td>$1.200.000 ARS</td>
                <td>Pago al contado pierde liquidez hoy</td>
                <td class="positive">Licuación real del 24% invirtiendo el capital mientras corren las cuotas</td>
                <td>Calculadora VPN Cuotas incluida en Excel/Sheets</td>
              </tr>
              <tr>
                <td>Fondo de Emergencia en Dólares Digitales</td>
                <td>USD 4.000 (USDT)</td>
                <td class="negative">USD 0 en caja de ahorro bancaria</td>
                <td class="positive">+USD 420 / año ($${(420 * rates.cripto).toLocaleString('es-AR')} ARS) en intereses diarios</td>
                <td><a href="${affiliates.exchangePrimary.url}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:700;">Binance USDT Simple Earn (Hasta 12% APY) →</a></td>
              </tr>
              <tr>
                <td>Cashback Acumulado en Compras Diarias</td>
                <td>$600.000 ARS / mes</td>
                <td>$0 devuelto por débito bancario</td>
                <td class="positive">+$144.000 ARS / año acumulados en Bitcoin</td>
                <td><a href="${affiliates.cryptoCardSecondary.url}" target="_blank" rel="noopener" style="color:var(--primary);font-weight:700;">Tarjeta Visa Lemon Cash (+2% en BTC) →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 3. LEAD MAGNET: FREE IMMEDIATE DOWNLOAD + AFFILIATE STACK -->
    <section id="descarga-gratis" class="section">
      <div class="lead-magnet-box">
        <div class="section-header" style="margin-bottom: 1.5rem;">
          <span class="pill">🎁 Lead Magnet 100% Gratuito • Sin Registro Obligatorio</span>
          <h2>Descargá Gratis las Plantillas CSV y la Guía Maestra de Ahorro Impositivo</h2>
          <p>
            Queremos que ahorres plata desde hoy mismo. Liberamos gratis las plantillas base listas para Excel/Google Sheets y la Guía de los 7 Atajos Legales a cambio de que uses nuestras herramientas recomendadas con bonos de bienvenida.
          </p>
        </div>

        <div class="downloads-grid">
          <div class="download-card">
            <div>
              <span class="aff-badge">PLANTILLA #1 • EXCEL & SHEETS</span>
              <h3 style="margin-top:0.5rem;">Planilla de Control Dólar, Tarjetas y Suscripciones</h3>
              <p>Incluye comparador automático Dólar Tarjeta vs Dólar Cripto, auditoría de Steam/Netflix, Stop Debit y rutas recomendadas embebidas.</p>
            </div>
            <div style="display:flex; flex-direction:column; gap:0.5rem;">
              <a href="/descargas/planilla-pro-muestra.csv" download class="btn btn-primary">📥 Descargar planilla-pro-muestra.csv</a>
              <a href="/descargas/planilla-pro-completa-2026.csv" download class="btn btn-outline" style="font-size:0.85rem;">📥 Versión Extendida (planilla-pro-completa-2026.csv)</a>
            </div>
          </div>

          <div class="download-card">
            <div>
              <span class="aff-badge">PLANTILLA #2 • FREELANCERS & MONOTRIBUTO</span>
              <h3 style="margin-top:0.5rem;">Calculadora Freelance, Contractors y Monotributo</h3>
              <p>Compará cuánto recibís limpio cobrando desde Deel, Payoneer, Upwork, Wise o PayPal y controlá tu facturación anual 2026.</p>
            </div>
            <div style="display:flex; flex-direction:column; gap:0.5rem;">
              <a href="/descargas/calculadora-freelance-muestra.csv" download class="btn btn-primary">📥 Descargar calculadora-freelance-muestra.csv</a>
              <a href="/descargas/calculadora-monotributo-freelancers.csv" download class="btn btn-outline" style="font-size:0.85rem;">📥 Versión Extendida (calculadora-monotributo-freelancers.csv)</a>
            </div>
          </div>

          <div class="download-card">
            <div>
              <span class="aff-badge">GUÍA MAESTRA IMPRIMIBLE • PDF / HTML</span>
              <h3 style="margin-top:0.5rem;">Los 7 Atajos Legales para Ahorrar 25% en USD</h3>
              <p>El paso a paso exacto para eliminar el 30% de recargo en tarjetas, hacer Stop Debit con MEP y cobrar del exterior al menor costo.</p>
            </div>
            <div style="display:flex; flex-direction:column; gap:0.5rem;">
              <a href="/descargas/guia-ahorro-impositivo-2026.html" class="btn btn-accent">📖 Abrir Guía Maestra Interactiva / PDF →</a>
            </div>
          </div>
        </div>

        <h3 style="text-align:center; margin: 1.5rem 0 0.5rem; font-size: 1.25rem;">
          🛠️ Herramientas Oficiales Recomendadas en el Kit (Con Bono de Bienvenida)
        </h3>
        <p style="text-align:center; color: var(--text-muted); font-size: 0.92rem; margin-bottom: 1.2rem;">
          Activá gratis cualquiera de estas cuentas en 2 minutos para aplicar los atajos de las plantillas:
        </p>

        <div class="affiliates-grid">
          <div class="aff-card">
            <div>
              <span class="aff-badge">${affiliates.cryptoCardPrimary.badge}</span>
              <h4 style="margin-top:0.5rem;">${affiliates.cryptoCardPrimary.name}</h4>
              <p style="margin-top:0.35rem;">${affiliates.cryptoCardPrimary.bonusText}</p>
            </div>
            <a href="${affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary">${affiliates.cryptoCardPrimary.ctaText} →</a>
          </div>

          <div class="aff-card">
            <div>
              <span class="aff-badge">${affiliates.cryptoCardSecondary.badge}</span>
              <h4 style="margin-top:0.5rem;">${affiliates.cryptoCardSecondary.name}</h4>
              <p style="margin-top:0.35rem;">${affiliates.cryptoCardSecondary.bonusText}</p>
            </div>
            <a href="${affiliates.cryptoCardSecondary.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary">${affiliates.cryptoCardSecondary.ctaText} →</a>
          </div>

          <div class="aff-card">
            <div>
              <span class="aff-badge">${affiliates.freelancePrimary.badge}</span>
              <h4 style="margin-top:0.5rem;">${affiliates.freelancePrimary.name}</h4>
              <p style="margin-top:0.35rem;">${affiliates.freelancePrimary.bonusText}</p>
            </div>
            <a href="${affiliates.freelancePrimary.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary">${affiliates.freelancePrimary.ctaText} →</a>
          </div>

          <div class="aff-card">
            <div>
              <span class="aff-badge">${affiliates.freelanceSecondary.badge}</span>
              <h4 style="margin-top:0.5rem;">${affiliates.freelanceSecondary.name}</h4>
              <p style="margin-top:0.35rem;">${affiliates.freelanceSecondary.bonusText}</p>
            </div>
            <a href="${affiliates.freelanceSecondary.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary">${affiliates.freelanceSecondary.ctaText} →</a>
          </div>

          <div class="aff-card">
            <div>
              <span class="aff-badge">${affiliates.exchangePrimary.badge}</span>
              <h4 style="margin-top:0.5rem;">${affiliates.exchangePrimary.name}</h4>
              <p style="margin-top:0.35rem;">${affiliates.exchangePrimary.bonusText}</p>
            </div>
            <a href="${affiliates.exchangePrimary.url}" target="_blank" rel="noopener sponsored" class="btn btn-primary">${affiliates.exchangePrimary.ctaText} →</a>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. DIRECT CHECKOUT SECTION -->
    <section class="section">
      <div class="pricing-box">
        <span class="pill">🔥 Oferta Lanzamiento Argentina 2026</span>
        <h2>Llevate el Kit Financiero Pro Completo por menos de lo que cuesta un café</h2>
        <p style="color: var(--text-muted); margin-top: 0.5rem;">
          Un solo pago único de <strong>$${digitalProduct.priceArs.toLocaleString('es-AR')} ARS</strong> (aprox. USD ${(digitalProduct.priceArs / rates.cripto).toFixed(2)}). Acceso vitalicio a todas las actualizaciones de 2026.
        </p>

        <ul class="feature-checklist">
          <li><strong>Las 4 Hojas Pro desbloqueadas</strong> en Google Sheets y Excel con fórmulas editables.</li>
          <li><strong>Conexión automática a nuestra API JSON</strong> (<a href="/api/cotizaciones.json" style="color:var(--accent);">/api/cotizaciones.json</a>) para actualizar Dólar Oficial, MEP, Cripto y Tarjeta en 1 clic.</li>
          <li><strong>Semáforo de Monotributo 2026</strong> con alertas automáticas antes de las recategorizaciones semestrales de ARCA.</li>
          <li><strong>Simulador de Licuación de Cuotas vs Contado</strong> ajustado por inflación mensual e interés compuesto.</li>
          <li><strong>Guía Maestra de los 7 Atajos Legales</strong> + Checklist mensual de Stop Debit.</li>
        </ul>

        <a href="${digitalProduct.checkoutUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-lg" style="width: 100%; max-width: 480px;">
          💳 ${digitalProduct.ctaText}
        </a>
        <p style="font-size: 0.82rem; color: var(--text-muted); margin-top: 0.85rem;">
          Pago 100% seguro vía Mercado Pago / Cafecito / Transferencia • Entrega inmediata en tu pantalla y correo.
        </p>
      </div>
    </section>
  </main>

  <footer>
    <div class="container">
      <p>
        © 2026 <strong>${siteName}</strong> • <a href="/" style="color: var(--primary);">Inicio</a> •
        <a href="/descargas/guia-ahorro-impositivo-2026.html" style="color: var(--primary);">Guía 7 Atajos</a> •
        <a href="/api/cotizaciones.json" style="color: var(--primary);">API Pública JSON</a> •
        <a href="/feed.xml" style="color: var(--primary);">Feed RSS 2.0</a> •
        <a href="/marketing/centro-distribucion.html" style="color: var(--primary);">Centro de Distribución</a>
      </p>
    </div>
  </footer>

  <script>
    const RATES = {
      oficial: ${rates.oficial},
      mep: ${rates.mep},
      cripto: ${rates.cripto},
      tarjeta: ${rates.tarjeta},
      kitPriceArs: ${digitalProduct.priceArs}
    };

    const els = {
      gastoUsdRange: document.getElementById('gastoUsdRange'),
      gastoUsdNum: document.getElementById('gastoUsdNum'),
      gastoUsdLabel: document.getElementById('gastoUsdLabel'),
      cobroExtRange: document.getElementById('cobroExtRange'),
      cobroExtNum: document.getElementById('cobroExtNum'),
      cobroExtLabel: document.getElementById('cobroExtLabel'),
      pesosIdleRange: document.getElementById('pesosIdleRange'),
      pesosIdleNum: document.getElementById('pesosIdleNum'),
      pesosIdleLabel: document.getElementById('pesosIdleLabel'),
      usdIdleRange: document.getElementById('usdIdleRange'),
      usdIdleNum: document.getElementById('usdIdleNum'),
      usdIdleLabel: document.getElementById('usdIdleLabel'),
      totalLossArs: document.getElementById('totalLossArs'),
      totalLossUsd: document.getElementById('totalLossUsd'),
      saveCardArs: document.getElementById('saveCardArs'),
      saveFreelanceArs: document.getElementById('saveFreelanceArs'),
      saveYieldArs: document.getElementById('saveYieldArs'),
      roiMessage: document.getElementById('roiMessage')
    };

    function formatArs(num) {
      return '$' + Math.round(num).toLocaleString('es-AR') + ' ARS';
    }

    function updateCalculator() {
      const gastoUsd = Math.max(0, Number(els.gastoUsdNum.value) || 0);
      const cobroExt = Math.max(0, Number(els.cobroExtNum.value) || 0);
      const pesosIdle = Math.max(0, Number(els.pesosIdleNum.value) || 0);
      const usdIdle = Math.max(0, Number(els.usdIdleNum.value) || 0);

      els.gastoUsdLabel.textContent = 'USD ' + gastoUsd.toLocaleString('es-AR') + ' / mes';
      els.cobroExtLabel.textContent = 'USD ' + cobroExt.toLocaleString('es-AR') + ' / mes';
      els.pesosIdleLabel.textContent = '$' + pesosIdle.toLocaleString('es-AR') + ' ARS';
      els.usdIdleLabel.textContent = 'USD ' + usdIdle.toLocaleString('es-AR');

      // 1. Annual loss from paying Dólar Tarjeta instead of Dólar Cripto
      const spreadPorUsd = Math.max(0, RATES.tarjeta - RATES.cripto);
      const annualCardLossArs = gastoUsd * spreadPorUsd * 12;

      // 2. Annual loss from 5% extra fees/spread on foreign freelance income
      const annualFreelanceLossUsd = cobroExt * 0.05 * 12;
      const annualFreelanceLossArs = annualFreelanceLossUsd * RATES.cripto;

      // 3. Annual opportunity cost on idle Pesos (~34% TNA) and idle USD (~10.5% USDT Simple Earn)
      const annualPesosYieldArs = pesosIdle * 0.34;
      const annualUsdYieldArs = (usdIdle * 0.105) * RATES.cripto;
      const annualYieldTotalArs = annualPesosYieldArs + annualUsdYieldArs;

      const totalAnnualArs = annualCardLossArs + annualFreelanceLossArs + annualYieldTotalArs;
      const totalAnnualUsd = totalAnnualArs / RATES.cripto;
      const monthlyUsd = totalAnnualUsd / 12;

      els.saveCardArs.textContent = '+' + formatArs(annualCardLossArs) + '/año';
      els.saveFreelanceArs.textContent = '+' + formatArs(annualFreelanceLossArs) + '/año';
      els.saveYieldArs.textContent = '+' + formatArs(annualYieldTotalArs) + '/año';

      els.totalLossArs.textContent = formatArs(totalAnnualArs) + ' / año';
      els.totalLossUsd.textContent = 'Equivalente a USD ' + Math.round(totalAnnualUsd).toLocaleString('es-AR') + ' al año (USD ' + Math.round(monthlyUsd).toLocaleString('es-AR') + ' por mes)';

      const multiplier = Math.max(1, Math.round(totalAnnualArs / RATES.kitPriceArs));
      els.roiMessage.innerHTML = '💡 <strong>Tu ahorro potencial es ' + multiplier.toLocaleString('es-AR') + ' veces el valor del Kit Pro ($' + RATES.kitPriceArs.toLocaleString('es-AR') + ' ARS)</strong>. Se paga solo desde el primer día.';
    }

    function bindSync(rangeEl, numEl) {
      rangeEl.addEventListener('input', () => {
        numEl.value = rangeEl.value;
        updateCalculator();
      });
      numEl.addEventListener('input', () => {
        rangeEl.value = numEl.value;
        updateCalculator();
      });
    }

    bindSync(els.gastoUsdRange, els.gastoUsdNum);
    bindSync(els.cobroExtRange, els.cobroExtNum);
    bindSync(els.pesosIdleRange, els.pesosIdleNum);
    bindSync(els.usdIdleRange, els.usdIdleNum);
    updateCalculator();

    window.switchSheet = function(idx) {
      for (let i = 0; i < 4; i++) {
        const btn = document.getElementById('tabBtn' + i);
        const panel = document.getElementById('sheet' + i);
        const isActive = i === idx;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        panel.classList.toggle('active', isActive);
      }
    };
  </script>
</body>
</html>`;
}

function main() {
  const monetization = loadMonetization();
  const rates = loadCurrentRates();

  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.mkdirSync(DESCARGAS_DIR, { recursive: true });

  const planillaProCsv = buildPlanillaProCompletaCsv(monetization, rates);
  const calculadoraFreelanceCsv = buildCalculadoraMonotributoFreelancersCsv(monetization, rates);
  const guiaHtml = buildGuiaAhorroImpositivoHtml(monetization, rates);
  const kitHtml = buildKitFinancieroProHtml(monetization, rates);

  // 1a. Landing page + interactive calculator
  fs.writeFileSync(path.join(DIST_DIR, 'kit-financiero-pro.html'), kitHtml, 'utf-8');

  // 1b. Complete CSV templates + Lead Magnet sample CSV aliases so every link works seamlessly
  fs.writeFileSync(path.join(DESCARGAS_DIR, 'planilla-pro-completa-2026.csv'), planillaProCsv, 'utf-8');
  fs.writeFileSync(path.join(DESCARGAS_DIR, 'calculadora-monotributo-freelancers.csv'), calculadoraFreelanceCsv, 'utf-8');
  fs.writeFileSync(path.join(DESCARGAS_DIR, 'planilla-pro-muestra.csv'), planillaProCsv, 'utf-8');
  fs.writeFileSync(path.join(DESCARGAS_DIR, 'calculadora-freelance-muestra.csv'), calculadoraFreelanceCsv, 'utf-8');
  fs.writeFileSync(path.join(DESCARGAS_DIR, 'planilla-control-financiero-base.csv'), planillaProCsv, 'utf-8');

  // 1c. Printable/Downloadable Master Guide HTML
  fs.writeFileSync(path.join(DESCARGAS_DIR, 'guia-ahorro-impositivo-2026.html'), guiaHtml, 'utf-8');

  console.log('[generate-digital-products] Generados con éxito:');
  console.log(' - dist/kit-financiero-pro.html');
  console.log(' - dist/descargas/planilla-pro-completa-2026.csv');
  console.log(' - dist/descargas/calculadora-monotributo-freelancers.csv');
  console.log(' - dist/descargas/planilla-pro-muestra.csv');
  console.log(' - dist/descargas/calculadora-freelance-muestra.csv');
  console.log(' - dist/descargas/guia-ahorro-impositivo-2026.html');
}

main();
