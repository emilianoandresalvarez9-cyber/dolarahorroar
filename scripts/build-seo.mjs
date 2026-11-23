import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderBentoLayout, getBentoStyles } from './design-system.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

async function fetchLiveDollarRates() {
  const fallbackRates = {
    oficial: { compra: 1050, venta: 1090 },
    blue: { compra: 1180, venta: 1200 },
    bolsa: { compra: 1155, venta: 1165 },
    contadoconliqui: { compra: 1185, venta: 1195 },
    cripto: { compra: 1190, venta: 1205 },
    tarjeta: { compra: 1744, venta: 1744 },
    updatedAt: new Date().toISOString()
  };

  try {
    const res = await fetch('https://dolarapi.com/v1/dolares', {
      headers: { Accept: 'application/json' },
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
    console.log('⚠️ Usando cotizaciones base de respaldo:', err.message);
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

function splitIntDec(num) {
  const fixed = Number(num || 0).toFixed(2);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = new Intl.NumberFormat('es-AR').format(Number(intPart));
  return { intStr: formattedInt, decStr: decPart };
}

function buildServicePage(service, rates, monetization, allServices) {
  const usd = service.defaultUsd;
  const costTarjeta = Math.round(usd * rates.tarjeta.venta);
  const costMep = Math.round(usd * rates.bolsa.venta);
  const costCripto = Math.round(usd * rates.cripto.venta);
  const savings = Math.max(0, costTarjeta - costCripto);
  const pctSave = costTarjeta > 0 ? Math.round((savings / costTarjeta) * 100) : 0;

  const affPrimary = monetization.affiliates.cryptoCardPrimary;
  const affSecondary = monetization.affiliates.cryptoCardSecondary;
  const affExchange = monetization.affiliates.exchangePrimary;

  const plansButtons = service.plans
    .map(
      (p) =>
        `<button type="button" class="pill-btn" onclick="setUsdAmount(${p.usd})">${p.name} ($${p.usd})</button>`
    )
    .join('');

  const relatedLinks = allServices
    .filter((s) => s.slug !== service.slug)
    .slice(0, 12)
    .map((s) => `<a class="link-chip" href="/calculadora/${s.slug}.html">${s.name}</a>`)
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
          text: `Hoy un consumo de $${usd} USD en ${service.name} cuesta ${formatArs(costTarjeta)} con Dólar Tarjeta, o ${formatArs(costCripto)} con Dólar Cripto (ahorrando ${formatArs(savings)}).`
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
    <div class="bento-top-grid">
      <!-- Columna 1: Tarjeta Esmeralda + Ahorro KPI -->
      <div class="bento-stack">
        <div class="bento-card">
          <div class="card-header-row">
            <div>
              <div class="card-title">Pago Inteligente</div>
              <div class="card-subtitle">${service.name} · ${service.category}</div>
            </div>
            <a href="${affPrimary.url}" target="_blank" rel="noopener sponsored" class="arrow-circle" aria-label="Abrir plataforma recomendada">↗</a>
          </div>

          <div class="emerald-visa-card">
            <div class="visa-top">
              <span>DÓLAR CRIPTO</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1"/></svg>
            </div>
            <div class="visa-label">Total estimado con 0% percepciones</div>
            <div class="visa-amount numeric" id="res-cripto">${formatArs(costCripto)}</div>
            <div class="visa-footer">
              <span>•••• 0% IMP</span>
              <span>${formatUsd(usd)}</span>
            </div>
          </div>
        </div>

        <div class="bento-card">
          <div class="card-subtitle">Ahorro directo en esta operación</div>
          <div class="kpi-inline-row">
            <div class="kpi-value-lg numeric" id="res-ahorro-num">+${formatArs(savings)}</div>
            <span class="emerald-badge" id="res-pct-badge">-${pctSave}% vs Tarjeta</span>
          </div>
        </div>
      </div>

      <!-- Columna 2: Calculadora Interactiva + Gráfico Comparativo -->
      <div class="bento-card">
        <div class="card-header-row">
          <div>
            <div class="card-title">Simulador de ${service.name}</div>
            <div class="card-subtitle">Ajustá el monto en USD para comparar en vivo</div>
          </div>
          <span class="soft-badge">En Vivo</span>
        </div>

        <label for="usd-input" class="card-subtitle" style="display:block;">Monto en Dólares (USD)</label>
        <div class="calc-input-row">
          <span style="font-weight:800; color:var(--text-muted);">US$</span>
          <input type="number" id="usd-input" value="${usd}" min="0.5" max="5000" step="0.01" oninput="recalculateCurrentPage()">
        </div>
        <input type="range" id="usd-slider" class="range-slider" value="${Math.min(200, usd)}" min="1" max="200" step="1" aria-label="Monto en dólares" oninput="document.getElementById('usd-input').value = this.value; recalculateCurrentPage()">

        <div class="preset-pills" aria-label="Planes populares de ${service.name}">
          ${plansButtons}
        </div>

        <div class="hatched-chart" style="grid-template-columns: repeat(3, 1fr); block-size: 165px; margin-block-start: 0.75rem;">
          <div class="chart-col">
            <div class="chart-bar is-peak" id="bar-cripto" style="height: 74%;">
              <span class="chart-peak-dot"></span>
              <span class="chart-tooltip" id="tip-cripto">-${pctSave}%</span>
            </div>
            <span class="chart-label">Cripto</span>
          </div>
          <div class="chart-col">
            <div class="chart-bar" id="bar-mep" style="height: 76%;"></div>
            <span class="chart-label">MEP</span>
          </div>
          <div class="chart-col">
            <div class="chart-bar" id="bar-tarjeta" style="height: 100%;"></div>
            <span class="chart-label">Tarjeta</span>
          </div>
        </div>
      </div>

      <!-- Columna 3: Plataforma Destacada (Patrón High-CTR) -->
      <div class="bento-card">
        <div class="card-header-row">
          <div>
            <div class="card-title">Ruta Recomendada</div>
            <div class="card-subtitle">Mejor opción para ${service.name}</div>
          </div>
          <span class="emerald-badge">Recomendada</span>
        </div>

        <p style="font-size:0.88rem; color:var(--text-muted); margin-block-end:0.85rem;">
          ${service.tip}
        </p>

        <div style="background:var(--brand-soft); border-radius:16px; padding:0.9rem; margin-block-end:0.75rem;">
          <div style="font-size:0.76rem; font-weight:700; color:var(--brand-color);">AHORRO ESTIMADO HOY</div>
          <div class="kpi-value-lg numeric" style="color:var(--brand-color);" id="cta-save-amt">${formatArs(savings)}</div>
          <div style="font-size:0.78rem; color:var(--text-muted);" id="res-ahorro">Pagás ${formatArs(costCripto)} en lugar de ${formatArs(costTarjeta)}</div>
        </div>

        <a class="cta-full" href="${affPrimary.url}" target="_blank" rel="noopener sponsored">
          Descubrir cómo pagar menos en ${service.name} →
        </a>

        <div class="alt-list">
          <div class="alt-row">
            <div><strong>${affSecondary.name}</strong><div class="card-subtitle">Cashback en BTC</div></div>
            <a href="${affSecondary.url}" target="_blank" rel="noopener sponsored" style="font-weight:700;">Ver →</a>
          </div>
          <div class="alt-row">
            <div><strong>${affExchange.name}</strong><div class="card-subtitle">USDT P2P 24/7</div></div>
            <a href="${affExchange.url}" target="_blank" rel="noopener sponsored" style="font-weight:700;">Ver →</a>
          </div>
        </div>
        <p class="disclosure-note">Estimación referencial según cotizaciones públicas. Los enlaces pueden incluir beneficios por invitación.</p>
      </div>
    </div>

    <!-- Tabla Comparativa Minimalista -->
    <div class="bento-card" style="margin-block-end:1.25rem;">
      <div class="card-header-row">
        <div>
          <div class="card-title">Comparativa Detallada de Métodos de Pago</div>
          <div class="card-subtitle">Costo final estimado para ${service.name} en Pesos Argentinos</div>
        </div>
        <a href="/kit-financiero-pro.html" class="white-pill-chip">Descargar Planilla Pro</a>
      </div>

      <div tabindex="0" role="region" aria-labelledby="caption-${service.slug}" class="table-wrapper">
        <table>
          <caption id="caption-${service.slug}">Comparativa de costos para ${service.name}</caption>
          <thead>
            <tr>
              <th>Método de Pago</th>
              <th>Cotización</th>
              <th>Estado</th>
              <th>Total en Pesos</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>
                <div class="row-brand">
                  <span class="row-icon">🟢</span>
                  <div>
                    <div>Tarjeta Cripto / Gift Card (${affPrimary.slug.toUpperCase()})</div>
                    <div class="card-subtitle" style="color:var(--brand-color);">-${pctSave}% frente a tarjeta</div>
                  </div>
                </div>
              </th>
              <td id="tbl-rate-cripto">${formatArs(rates.cripto.venta)}</td>
              <td><span class="status-pill"><span class="status-dot"></span>Más barato</span></td>
              <td><strong id="tbl-total-cripto" class="numeric">${formatArs(costCripto)}</strong></td>
            </tr>
            <tr>
              <th>
                <div class="row-brand">
                  <span class="row-icon">📈</span>
                  <div>
                    <div>Dólar MEP (Débito USD / Stop Debit)</div>
                    <div class="card-subtitle">Requiere cuenta bancaria en USD</div>
                  </div>
                </div>
              </th>
              <td id="tbl-rate-mep">${formatArs(rates.bolsa.venta)}</td>
              <td><span class="status-pill"><span class="status-dot"></span>Conveniente</span></td>
              <td id="tbl-total-mep" class="numeric">${formatArs(costMep)}</td>
            </tr>
            <tr>
              <th>
                <div class="row-brand">
                  <span class="row-icon">💳</span>
                  <div>
                    <div>Tarjeta Bancaria en Pesos (Dólar Tarjeta)</div>
                    <div class="card-subtitle">Incluye recargos y percepciones</div>
                  </div>
                </div>
              </th>
              <td id="tbl-rate-tarjeta">${formatArs(rates.tarjeta.venta)}</td>
              <td><span class="soft-badge" style="background:var(--surface-soft); color:var(--text-muted);">Más caro</span></td>
              <td id="tbl-total-tarjeta" class="numeric" style="text-decoration:line-through; color:var(--text-muted);">${formatArs(costTarjeta)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="bento-2col">
      <div class="bento-card">
        <div class="card-title" style="margin-block-end:0.65rem;">Preguntas Frecuentes sobre ${service.name}</div>
        <div class="faq-item">
          <div style="font-weight:700; margin-block-end:0.25rem;">¿Cuánto cuesta ${service.name} con impuestos hoy?</div>
          <p class="card-subtitle" style="font-size:0.86rem;">Con tarjeta bancaria tradicional se toma el Dólar Tarjeta (${formatArs(rates.tarjeta.venta)}), resultando en ${formatArs(costTarjeta)} por ${formatUsd(usd)}.</p>
        </div>
        <div class="faq-item">
          <div style="font-weight:700; margin-block-end:0.25rem;">¿Cómo evitar el recargo del Dólar Tarjeta?</div>
          <p class="card-subtitle" style="font-size:0.86rem;">${service.tip}</p>
        </div>
      </div>

      <div class="bento-card">
        <div class="card-title">Otras Calculadoras Populares</div>
        <div class="card-subtitle">Compará cualquier suscripción en USD al instante</div>
        <div class="link-chip-grid">
          ${relatedLinks}
        </div>
      </div>
    </div>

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
        const pct = totalTarjeta > 0 ? Math.round((diff / totalTarjeta) * 100) : 0;

        const elCripto = document.getElementById('res-cripto');
        elCripto.textContent = fmt(totalCripto);
        elCripto.classList.remove('result-updated');
        void elCripto.offsetWidth;
        elCripto.classList.add('result-updated');

        document.getElementById('res-ahorro-num').textContent = '+' + fmt(diff);
        document.getElementById('res-pct-badge').textContent = '-' + pct + '% vs Tarjeta';
        document.getElementById('cta-save-amt').textContent = fmt(diff);
        document.getElementById('tip-cripto').textContent = '-' + pct + '%';
        document.getElementById('res-ahorro').textContent = 'Pagás ' + fmt(totalCripto) + ' en lugar de ' + fmt(totalTarjeta);
        document.getElementById('tbl-total-cripto').textContent = fmt(totalCripto);
        document.getElementById('tbl-total-mep').textContent = fmt(totalMep);
        document.getElementById('tbl-total-tarjeta').textContent = fmt(totalTarjeta);
      };
    </script>
  `;

  return renderBentoLayout({
    title: `Calculadora Dólar ${service.name} Argentina Hoy: Precio en Pesos`,
    description: `Calculá cuánto sale ${service.name} en pesos argentinos hoy (${formatArs(costCripto)} con Dólar Cripto vs ${formatArs(costTarjeta)} con Dólar Tarjeta).`,
    canonicalPath: `/calculadora/${service.slug}.html`,
    activeNav: 'servicios',
    greetingPrefix: 'Calculadora',
    greetingMuted: service.name,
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
  const netTrad = Math.round(usd * 0.88 * rates.oficial.compra);
  const extraGain = Math.max(0, netTakenos - netTrad);

  const partner = monetization.affiliates[platform.bestPartner] || monetization.affiliates.freelancePrimary;
  const secondaryPartner = monetization.affiliates.exchangePrimary;

  const relatedLinks = allPlatforms
    .filter((p) => p.slug !== platform.slug)
    .map((p) => `<a class="link-chip" href="/freelance/${p.slug}.html">${p.name}</a>`)
    .join('');

  const bodyHtml = `
    <div class="bento-top-grid">
      <div class="bento-stack">
        <div class="bento-card">
          <div class="card-header-row">
            <div>
              <div class="card-title">Neto en Mano</div>
              <div class="card-subtitle">Retiro desde ${platform.name}</div>
            </div>
            <a href="${partner.url}" target="_blank" rel="noopener sponsored" class="arrow-circle">↗</a>
          </div>
          <div class="emerald-visa-card">
            <div class="visa-top">
              <span>CUENTA USD → ARS</span>
              <span>ACH 0%</span>
            </div>
            <div class="visa-label">Recibís limpio vía ${partner.slug.toUpperCase()}</div>
            <div class="visa-amount numeric" id="free-best-ars">${formatArs(netTakenos)}</div>
            <div class="visa-footer">
              <span>${platform.name}</span>
              <span>Comisión ~${(platform.feePercent + 1.0).toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div class="bento-card">
          <div class="card-subtitle">Diferencia positiva frente a giro tradicional</div>
          <div class="kpi-inline-row">
            <div class="kpi-value-lg numeric" id="free-diff-ars">+${formatArs(extraGain)}</div>
            <span class="emerald-badge">Mejor Ruta</span>
          </div>
        </div>
      </div>

      <div class="bento-card">
        <div class="card-header-row">
          <div>
            <div class="card-title">Simulador de Retiro ${platform.name}</div>
            <div class="card-subtitle">${platform.summary}</div>
          </div>
        </div>
        <label for="free-usd" class="card-subtitle" style="display:block;">Monto a retirar (USD)</label>
        <div class="calc-input-row">
          <span style="font-weight:800; color:var(--text-muted);">US$</span>
          <input type="number" id="free-usd" value="${usd}" min="10" max="50000" step="10" oninput="recalculateCurrentPage()">
        </div>
        <div class="preset-pills">
          <button type="button" class="pill-btn" onclick="document.getElementById('free-usd').value=500;recalculateCurrentPage()">$500</button>
          <button type="button" class="pill-btn" onclick="document.getElementById('free-usd').value=1000;recalculateCurrentPage()">$1.000</button>
          <button type="button" class="pill-btn" onclick="document.getElementById('free-usd').value=2000;recalculateCurrentPage()">$2.000</button>
          <button type="button" class="pill-btn" onclick="document.getElementById('free-usd').value=3500;recalculateCurrentPage()">$3.500</button>
        </div>

        <a class="cta-full" href="${partner.url}" target="_blank" rel="noopener sponsored">
          Ver alternativas para recibir tus dólares de ${platform.name} →
        </a>
        <div class="alt-list">
          <div class="alt-row">
            <div><strong>${secondaryPartner.name}</strong><div class="card-subtitle">Rendimiento USDT y P2P</div></div>
            <a href="${secondaryPartner.url}" target="_blank" rel="noopener sponsored" style="font-weight:700;">Ver →</a>
          </div>
        </div>
      </div>

      <div class="bento-card">
        <div class="card-title">Ranking de Plataformas</div>
        <div class="card-subtitle">Estimación neta al tipo de cambio de hoy</div>
        <div tabindex="0" role="region" aria-labelledby="caption-${platform.slug}" class="table-wrapper">
          <table>
            <caption id="caption-${platform.slug}">Ranking de retiro para ${platform.name}</caption>
            <thead>
              <tr>
                <th>Ruta</th>
                <th>Comisión</th>
                <th>Estado</th>
                <th>Neto ARS</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Takenos ACH</th>
                <td>~${(platform.feePercent + 1.0).toFixed(1)}%</td>
                <td><span class="status-pill"><span class="status-dot"></span>Top #1</span></td>
                <td><strong id="free-row-takenos" class="numeric">${formatArs(netTakenos)}</strong></td>
              </tr>
              <tr>
                <th>Wallbit USD</th>
                <td>~${(platform.feePercent + 1.2).toFixed(1)}%</td>
                <td><span class="status-pill"><span class="status-dot"></span>Activo</span></td>
                <td id="free-row-wallbit" class="numeric">${formatArs(netWallbit)}</td>
              </tr>
              <tr>
                <th>Belo App</th>
                <td>~${(platform.feePercent + 1.5).toFixed(1)}%</td>
                <td><span class="status-pill"><span class="status-dot"></span>Activo</span></td>
                <td id="free-row-belo" class="numeric">${formatArs(netBelo)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="bento-card">
      <div class="card-title">Otras Plataformas de Cobro Internacional</div>
      <div class="link-chip-grid">${relatedLinks}</div>
    </div>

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
        document.getElementById('free-diff-ars').textContent = '+' + fmt(Math.max(0, t1 - trad));
        document.getElementById('free-row-takenos').textContent = fmt(t1);
        document.getElementById('free-row-wallbit').textContent = fmt(t2);
        document.getElementById('free-row-belo').textContent = fmt(t3);
      };
    </script>
  `;

  return renderBentoLayout({
    title: `Cómo Cobrar ${platform.name} en Argentina Hoy: Simulador de Comisiones`,
    description: `Calculá cuánto recibís en pesos argentinos al retirar ${formatUsd(usd)} de ${platform.name} hoy (${formatArs(netTakenos)}).`,
    canonicalPath: `/freelance/${platform.slug}.html`,
    activeNav: 'freelance',
    greetingPrefix: 'Cobrar desde',
    greetingMuted: platform.name,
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
  const diff = Math.max(0, valTarjeta - valCripto);

  const otherLinks = allAmounts
    .filter((a) => a !== amount)
    .slice(0, 24)
    .map((a) => `<a class="link-chip" href="/cuanto-es/${a}-dolares-a-pesos.html">$${a} USD</a>`)
    .join('');

  const bodyHtml = `
    <div class="bento-3col">
      <div class="bento-card">
        <div class="card-header-row">
          <div>
            <div class="card-title">${amount} USD a Dólar Cripto</div>
            <div class="card-subtitle">Cotización ${formatArs(rates.cripto.venta)}</div>
          </div>
          <span class="emerald-badge">24/7</span>
        </div>
        <div class="kpi-value-lg numeric" style="color:var(--brand-color);">${formatArs(valCripto)}</div>
        <a class="cta-full" href="${monetization.affiliates.exchangePrimary.url}" target="_blank" rel="noopener sponsored">Operar en Binance →</a>
      </div>

      <div class="bento-card">
        <div class="card-header-row">
          <div>
            <div class="card-title">${amount} USD a Dólar Blue</div>
            <div class="card-subtitle">Venta ${formatArs(rates.blue.venta)}</div>
          </div>
          <span class="soft-badge">Referencia</span>
        </div>
        <div class="kpi-value-lg numeric">${formatArs(valBlue)}</div>
        <a class="cta-full cta-outline" href="${monetization.affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored">Pasar digital en Belo →</a>
      </div>

      <div class="bento-card">
        <div class="card-header-row">
          <div>
            <div class="card-title">${amount} USD a Dólar Tarjeta</div>
            <div class="card-subtitle">Ahorrás ${formatArs(diff)} con Cripto</div>
          </div>
          <span class="soft-badge">+Impuestos</span>
        </div>
        <div class="kpi-value-lg numeric" style="color:var(--text-muted);">${formatArs(valTarjeta)}</div>
        <a class="cta-full cta-outline" href="${monetization.affiliates.cryptoCardSecondary.url}" target="_blank" rel="noopener sponsored">Evitar recargos →</a>
      </div>
    </div>

    <div class="bento-card" style="margin-block:1.25rem;">
      <div class="card-title">Equivalencia de ${amount} Dólares en Todos los Tipos de Cambio</div>
      <div tabindex="0" role="region" aria-labelledby="caption-usd-${amount}" class="table-wrapper">
        <table>
          <caption id="caption-usd-${amount}">Tabla de conversión de ${amount} USD</caption>
          <thead>
            <tr>
              <th>Tipo de Dólar</th>
              <th>Cotización</th>
              <th>Estado</th>
              <th>Total por ${amount} USD</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Dólar Cripto (USDT)</th>
              <td>${formatArs(rates.cripto.venta)}</td>
              <td><span class="status-pill"><span class="status-dot"></span>Óptimo</span></td>
              <td><strong class="numeric">${formatArs(valCripto)}</strong></td>
            </tr>
            <tr>
              <th>Dólar MEP (Bolsa)</th>
              <td>${formatArs(rates.bolsa.venta)}</td>
              <td><span class="status-pill"><span class="status-dot"></span>Legal</span></td>
              <td class="numeric">${formatArs(valMep)}</td>
            </tr>
            <tr>
              <th>Dólar Blue</th>
              <td>${formatArs(rates.blue.venta)}</td>
              <td><span class="soft-badge">Informal</span></td>
              <td class="numeric">${formatArs(valBlue)}</td>
            </tr>
            <tr>
              <th>Dólar Oficial</th>
              <td>${formatArs(rates.oficial.venta)}</td>
              <td><span class="soft-badge">Base</span></td>
              <td class="numeric">${formatArs(valOficial)}</td>
            </tr>
            <tr>
              <th>Dólar Tarjeta</th>
              <td>${formatArs(rates.tarjeta.venta)}</td>
              <td><span class="soft-badge">Recargo</span></td>
              <td class="numeric">${formatArs(valTarjeta)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="bento-card">
      <div class="card-title">Otras Conversiones Rápidas</div>
      <div class="link-chip-grid">${otherLinks}</div>
    </div>
  `;

  return renderBentoLayout({
    title: `Cuánto son ${amount} Dólares a Pesos Argentinos Hoy (${formatArs(valCripto)} Cripto)`,
    description: `Convertí ${amount} dólares a pesos argentinos hoy: Blue ${formatArs(valBlue)}, MEP ${formatArs(valMep)}, Cripto ${formatArs(valCripto)} y Tarjeta ${formatArs(valTarjeta)}.`,
    canonicalPath: `/cuanto-es/${amount}-dolares-a-pesos.html`,
    activeNav: 'dashboard',
    greetingPrefix: `Conversión Exacta`,
    greetingMuted: `US$ ${amount} a Pesos`,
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
          <th>
            <div class="row-brand">
              <span class="row-icon">🏦</span>
              <div>
                <div>${w.name}</div>
                <div class="card-subtitle">${w.type}</div>
              </div>
            </div>
          </th>
          <td><strong>${w.tna}% TNA</strong> (${monthlyRate.toFixed(2)}% mes)</td>
          <td><span class="status-pill"><span class="status-dot"></span>${w.limit}</span></td>
          <td class="wallet-gain numeric" data-tna="${w.tna}" style="font-weight:700; color:var(--brand-color);">+${formatArs(monthlyGain)}</td>
        </tr>
      `;
    })
    .join('');

  const bodyHtml = `
    <div class="bento-2col">
      <div class="bento-card">
        <div class="card-header-row">
          <div>
            <div class="card-title">Simulador de Rendimiento Mensual</div>
            <div class="card-subtitle">Ingresá tu capital en Pesos Argentinos</div>
          </div>
          <span class="emerald-badge">Ranking TNA</span>
        </div>

        <div class="calc-input-row">
          <span style="font-weight:800; color:var(--text-muted);">ARS $</span>
          <input type="number" id="cap-ars" value="${defaultCapital}" min="10000" max="50000000" step="10000" oninput="recalculateCurrentPage()">
        </div>

        <div class="emerald-visa-card" style="margin-block:1rem;">
          <div class="visa-top">
            <span>GANANCIA A 30 DÍAS</span>
            <span>${db.wallets[0].tna}% TNA</span>
          </div>
          <div class="visa-label">Rendimiento estimado en ${db.wallets[0].name}</div>
          <div class="visa-amount numeric" id="top-wallet-gain">+${formatArs(Math.round(defaultCapital * (db.wallets[0].tna / 12 / 100)))}</div>
          <div class="visa-footer">
            <span>Liquidez inmediata</span>
            <span>Actualizado hoy</span>
          </div>
        </div>

        <a class="cta-full" href="${monetization.affiliates.exchangePrimary.url}" target="_blank" rel="noopener sponsored">
          Dolarizar y generar rendimiento en USDT (Binance) →
        </a>
      </div>

      <div class="bento-card">
        <div class="card-title">Comparativa de Billeteras Virtuales</div>
        <div class="card-subtitle">Tasas nominales anuales y ganancia estimada a 30 días</div>
        <div tabindex="0" role="region" aria-labelledby="caption-wallets" class="table-wrapper">
          <table>
            <caption id="caption-wallets">Ranking de Billeteras Virtuales Argentina</caption>
            <thead>
              <tr>
                <th>Billetera</th>
                <th>Tasa TNA / TEM</th>
                <th>Tope</th>
                <th>Ganancia 30 días</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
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
          cell.textContent = '+' + fmt(gain);
        });
      };
    </script>
  `;

  return renderBentoLayout({
    title: `Qué Billetera Virtual Paga Más Hoy en Argentina: Ranking TNA`,
    description: `Compará las tasas TNA de Naranja X, Ualá, Mercado Pago, Personal Pay y Prex hoy.`,
    canonicalPath: `/billeteras-virtuales-hoy.html`,
    activeNav: 'billeteras',
    greetingPrefix: 'Ranking',
    greetingMuted: 'Billeteras Virtuales',
    rates,
    monetization,
    bodyHtml
  });
}

function buildHomePage(db, rates, monetization) {
  const baseUsd = 100;
  const criptoBase = Math.round(baseUsd * rates.cripto.venta);
  const tarjetaBase = Math.round(baseUsd * rates.tarjeta.venta);
  const ahorroBase = Math.max(0, tarjetaBase - criptoBase);
  const pctAhorro = tarjetaBase > 0 ? Math.round((ahorroBase / tarjetaBase) * 100) : 15;

  const criptoSplit = splitIntDec(rates.cripto.venta);
  const mepRatio = Math.min(100, Math.max(45, Math.round((rates.bolsa.venta / rates.tarjeta.venta) * 100)));
  const blueRatio = Math.min(100, Math.max(45, Math.round((rates.blue.venta / rates.tarjeta.venta) * 100)));
  const criptoRatio = Math.min(100, Math.max(45, Math.round((rates.cripto.venta / rates.tarjeta.venta) * 100)));
  const oficialRatio = Math.min(100, Math.max(38, Math.round((rates.oficial.venta / rates.tarjeta.venta) * 100)));

  const topHistoryRows = db.services.slice(0, 6).map((s) => {
    const cArs = Math.round(s.defaultUsd * rates.cripto.venta);
    const tArs = Math.round(s.defaultUsd * rates.tarjeta.venta);
    const save = Math.max(0, tArs - cArs);
    const iconMap = {
      Gaming: '🎮',
      Streaming: '🎬',
      'Inteligencia Artificial': '🤖',
      'Viajes y Turismo': '✈️',
      'Compras Exterior': '📦',
      'Software & Diseño': '🎨'
    };
    const icon = iconMap[s.category] || '⚡';
    return `
      <tr>
        <th>
          <a href="/calculadora/${s.slug}.html" class="row-brand" style="color:inherit;">
            <span class="row-icon">${icon}</span>
            <div>
              <div>${s.name}</div>
              <div class="card-subtitle" style="color:var(--brand-color);">Ahorro ${formatArs(save)}</div>
            </div>
          </a>
        </th>
        <td>US$ ${s.defaultUsd}</td>
        <td><span class="status-pill"><span class="status-dot"></span>Cripto 0% Imp.</span></td>
        <td><strong class="numeric">${formatArs(cArs)}</strong></td>
      </tr>
    `;
  }).join('');

  const serviceTiles = db.services.slice(0, 12).map((s) => {
    const cArs = Math.round(s.defaultUsd * rates.cripto.venta);
    return `
      <a href="/calculadora/${s.slug}.html" class="service-tile">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="soft-badge">${s.category}</span>
          <span style="font-size:0.8rem; color:var(--text-muted);">↗</span>
        </div>
        <div style="font-weight:700; margin-top:0.25rem;">${s.name}</div>
        <div style="font-size:0.84rem; color:var(--text-muted);">Base $${s.defaultUsd} USD → <strong style="color:var(--brand-color);" class="numeric">${formatArs(cArs)}</strong></div>
      </a>
    `;
  }).join('');

  const freelanceChips = db.freelancePlatforms
    .map((p) => `<a class="link-chip" href="/freelance/${p.slug}.html">${p.name}</a>`)
    .join('');

  const amountChips = db.usdAmounts
    .slice(0, 30)
    .map((a) => `<a class="link-chip" href="/cuanto-es/${a}-dolares-a-pesos.html">US$ ${a}</a>`)
    .join('');

  const bodyHtml = `
    <!-- TOP BENTO ROW (3 Columnas — Estética Bento Fintech Esmeralda) -->
    <div class="bento-top-grid">
      <!-- COLUMNA IZQUIERDA: Tarjeta Esmeralda + Ahorro Mini Card -->
      <div class="bento-stack">
        <div class="bento-card">
          <div class="card-header-row">
            <div>
              <div class="card-title">Ahorro Objetivo</div>
              <div class="card-subtitle">Simulador Dólar Cripto</div>
            </div>
            <a href="${monetization.affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored" class="arrow-circle" aria-label="Ir a tarjeta cripto">↗</a>
          </div>

          <div class="emerald-visa-card">
            <div class="visa-top">
              <span>CRYPTO VISA</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1"/></svg>
            </div>
            <div class="visa-label">Total con Dólar Cripto (0% recargos)</div>
            <div class="visa-amount numeric" id="home-cripto">${formatArs(criptoBase)}</div>
            <div class="visa-footer">
              <span>•••• 0% IMP</span>
              <span id="home-usd-badge">US$ ${baseUsd}.00</span>
            </div>
          </div>
        </div>

        <div class="bento-card">
          <div class="card-subtitle">Ahorro frente a Dólar Tarjeta</div>
          <div class="kpi-inline-row">
            <div class="kpi-value-lg numeric" id="home-ahorro-val">+${formatArs(ahorroBase)}</div>
            <span class="emerald-badge" id="home-pct-badge">-${pctAhorro}%</span>
          </div>
        </div>
      </div>

      <!-- COLUMNA CENTRAL: Gráfico de Barras con Trama Diagonal + Calculadora Universal -->
      <div class="bento-card">
        <div class="card-header-row">
          <div style="display:flex; align-items:center; gap:0.65rem;">
            <span class="icon-circle-btn" aria-hidden="true">📊</span>
            <div>
              <div class="card-title">Comparativa Cambiaria</div>
              <div class="card-subtitle">Cotizaciones en vivo hoy</div>
            </div>
          </div>
          <div class="segmented-toggle" role="tablist" aria-label="Modo de vista">
            <button type="button" class="seg-btn active" onclick="setHomeUsd(100, this)">US$ 100</button>
            <button type="button" class="seg-btn" onclick="setHomeUsd(500, this)">US$ 500</button>
          </div>
        </div>

        <!-- Gráfico de barras estilo Bento con franjas diagonales -->
        <div class="hatched-chart" aria-label="Gráfico comparativo de tipos de dólar">
          <div class="chart-col">
            <div class="chart-bar" style="height: ${oficialRatio}%;"></div>
            <span class="chart-label">OFICIAL</span>
          </div>
          <div class="chart-col">
            <div class="chart-bar" style="height: ${blueRatio}%;"></div>
            <span class="chart-label">BLUE</span>
          </div>
          <div class="chart-col">
            <div class="chart-bar" style="height: ${mepRatio}%;"></div>
            <span class="chart-label">MEP</span>
          </div>
          <div class="chart-col">
            <div class="chart-bar is-peak" style="height: ${criptoRatio}%;">
              <span class="chart-peak-dot"></span>
              <span class="chart-tooltip">-${pctAhorro}%</span>
            </div>
            <span class="chart-label" style="color:var(--brand-color);">CRIPTO</span>
          </div>
          <div class="chart-col">
            <div class="chart-bar" style="height: 100%;"></div>
            <span class="chart-label">TARJETA</span>
          </div>
        </div>

        <!-- Input interactivo universal -->
        <div style="margin-block-start:0.85rem;">
          <label for="home-usd" class="card-subtitle" style="display:block;">Ingresá cualquier monto en Dólares (USD) para recalcular:</label>
          <div class="calc-input-row">
            <span style="font-weight:800; color:var(--text-muted);">US$</span>
            <input type="number" id="home-usd" value="${baseUsd}" min="1" max="50000" step="1" oninput="recalculateCurrentPage()">
            <span class="soft-badge" id="home-tarjeta-ref">Tarjeta: ${formatArs(tarjetaBase)}</span>
          </div>
        </div>
      </div>

      <!-- COLUMNA DERECHA: Sparkline de Dólar Cripto + Botón Dual + Accesos Rápidos -->
      <div class="bento-stack">
        <div class="bento-card">
          <div class="card-header-row">
            <div>
              <div class="card-title">Dólar Cripto Hoy</div>
              <div class="card-subtitle">Cotización USDT en tiempo real</div>
            </div>
            <a href="/billeteras-virtuales-hoy.html" class="arrow-circle" aria-label="Ver billeteras">↗</a>
          </div>

          <div style="text-align:center;">
            <div class="card-subtitle">Valor de referencia</div>
            <div class="kpi-value-lg numeric" style="font-size:1.95rem;">$${criptoSplit.intStr}<span class="decimal-part">.${criptoSplit.decStr}</span></div>
          </div>

          <!-- Curva suave esmeralda (Sparkline SVG) -->
          <div class="sparkline-wrap" aria-hidden="true">
            <svg viewBox="0 0 260 72" width="100%" height="100%" preserveAspectRatio="none">
              <defs>
                <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#10894c" stop-opacity="0.28"/>
                  <stop offset="100%" stop-color="#10894c" stop-opacity="0.01"/>
                </linearGradient>
              </defs>
              <path d="M0,48 C22,52 38,24 62,28 C86,32 104,54 128,40 C152,26 174,14 198,38 C218,56 238,34 260,22 L260,72 L0,72 Z" fill="url(#emeraldGrad)"/>
              <path d="M0,48 C22,52 38,24 62,28 C86,32 104,54 128,40 C152,26 174,14 198,38 C218,56 238,34 260,22" fill="none" stroke="#10894c" stroke-width="2.5" stroke-linecap="round"/>
            </svg>
          </div>

          <div class="dual-action-pill">
            <a href="${monetization.affiliates.cryptoCardPrimary.url}" target="_blank" rel="noopener sponsored" class="dual-btn-primary">Pagar Cripto ↑</a>
            <a href="/freelance/cobrar-payoneer-argentina.html" class="dual-btn-secondary">Cobrar USD ↓</a>
          </div>
        </div>

        <div class="bento-card">
          <div class="card-header-row" style="margin-block-end:0.4rem;">
            <div>
              <div class="card-title">Ecosistema Activo</div>
              <div class="card-subtitle">Calculadoras y herramientas</div>
            </div>
            <a href="/panel-ingresos.html" class="arrow-circle" aria-label="Panel">↗</a>
          </div>
          <div class="kpi-inline-row">
            <div class="kpi-value-lg numeric">226<span class="decimal-part">.00</span></div>
            <span class="emerald-badge">Online</span>
          </div>
          <div class="avatar-stack" aria-label="Accesos a servicios">
            <a href="/calculadora/dolar-steam.html" class="mini-avatar" title="Steam">ST</a>
            <a href="/calculadora/dolar-netflix.html" class="mini-avatar" title="Netflix">NF</a>
            <a href="/freelance/cobrar-payoneer-argentina.html" class="mini-avatar" title="Payoneer">PY</a>
            <a href="/calculadora-monotributo-categorias.html" class="mini-avatar" title="Monotributo">MN</a>
            <a href="/latam/index.html" class="mini-avatar is-green" title="Ver todas">+50</a>
          </div>
        </div>
      </div>
    </div>

    <!-- BOTTOM WIDE BENTO CARD: Tabla Estilo "Payment History" -->
    <div class="bento-card" style="margin-block-end:1.25rem;">
      <div class="card-header-row">
        <div>
          <div class="card-title">Servicios Digitales más Consultados</div>
          <div class="card-subtitle">Comparativa instantánea con Dólar Cripto 0% impuestos</div>
        </div>
        <a href="/calculadora/dolar-steam.html" class="arrow-circle" aria-label="Ver calculadoras">↗</a>
      </div>

      <div tabindex="0" role="region" aria-labelledby="caption-home-history" class="table-wrapper">
        <table>
          <caption id="caption-home-history">Servicios digitales más consultados hoy</caption>
          <thead>
            <tr>
              <th>Servicio</th>
              <th>Monto Base</th>
              <th>Estado</th>
              <th>Precio Cripto Hoy</th>
            </tr>
          </thead>
          <tbody>
            ${topHistoryRows}
          </tbody>
        </table>
      </div>
    </div>

    <!-- DIRECTORIO DE CALCULADORAS BENTO -->
    <div class="bento-card" style="margin-block-end:1.25rem;">
      <div class="card-header-row">
        <div>
          <div class="card-title">Calculadoras de Servicios, Streaming, Gaming e IA</div>
          <div class="card-subtitle">Seleccioná cualquier plataforma para calcular el ahorro exacto</div>
        </div>
        <a href="/kit-financiero-pro.html" class="white-pill-chip">Kit Pro ($3.500)</a>
      </div>
      <div class="bento-3col">
        ${serviceTiles}
      </div>
    </div>

    <div class="bento-2col">
      <div class="bento-card">
        <div class="card-header-row">
          <div>
            <div class="card-title">Cobros Freelance del Exterior</div>
            <div class="card-subtitle">Simuladores con comisión mínima a Pesos / USDT</div>
          </div>
          <a href="/freelance/cobrar-payoneer-argentina.html" class="arrow-circle">↗</a>
        </div>
        <div class="link-chip-grid">${freelanceChips}</div>
      </div>

      <div class="bento-card">
        <div class="card-header-row">
          <div>
            <div class="card-title">Conversor Rápido USD → ARS</div>
            <div class="card-subtitle">Consultas directas de montos exactos</div>
          </div>
          <a href="/cuanto-es/100-dolares-a-pesos.html" class="arrow-circle">↗</a>
        </div>
        <div class="link-chip-grid">${amountChips}</div>
      </div>
    </div>

    <script>
      function setHomeUsd(val, btn) {
        document.getElementById('home-usd').value = val;
        document.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
        recalculateCurrentPage();
      }
      window.recalculateCurrentPage = function() {
        const usd = Math.max(0, Number(document.getElementById('home-usd').value || 0));
        const rCripto = window.__RATES__?.cripto?.venta || ${rates.cripto.venta};
        const rTarjeta = window.__RATES__?.tarjeta?.venta || ${rates.tarjeta.venta};
        const fmt = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
        const c = Math.round(usd * rCripto);
        const t = Math.round(usd * rTarjeta);
        const diff = Math.max(0, t - c);
        const pct = t > 0 ? Math.round((diff / t) * 100) : 0;

        const elCripto = document.getElementById('home-cripto');
        elCripto.textContent = fmt(c);
        elCripto.classList.remove('result-updated');
        void elCripto.offsetWidth;
        elCripto.classList.add('result-updated');

        document.getElementById('home-usd-badge').textContent = 'US$ ' + usd.toFixed(2);
        document.getElementById('home-ahorro-val').textContent = '+' + fmt(diff);
        document.getElementById('home-pct-badge').textContent = '-' + pct + '%';
        document.getElementById('home-tarjeta-ref').textContent = 'Tarjeta: ' + fmt(t);
      };
    </script>
  `;

  return renderBentoLayout({
    title: `${monetization.siteName}: Calculadoras de Dólar Tarjeta, Cripto, Steam, Netflix y Freelancers`,
    description: `Calculá en tiempo real cuánto cuesta pagar Steam, Netflix, Spotify, ChatGPT o Amazon en pesos argentinos hoy y cómo ahorrar con Dólar Cripto y MEP.`,
    canonicalPath: `/index.html`,
    activeNav: 'dashboard',
    greetingPrefix: 'Cotizaciones Hoy',
    greetingMuted: 'Argentina',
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
  <title>Widget en Vivo — ${monetization.siteName}</title>
  <style>${getBentoStyles()}</style>
</head>
<body style="padding:1rem;">
  <div class="bento-card">
    <div class="card-header-row">
      <div>
        <div class="card-title">Dólar Hoy en Argentina</div>
        <div class="card-subtitle">Cotizaciones actualizadas automáticamente</div>
      </div>
      <span class="emerald-badge">En Vivo</span>
    </div>
    <div class="bento-3col">
      <div class="service-tile"><span class="card-subtitle">Dólar Cripto</span><strong class="numeric">${formatArs(rates.cripto.venta)}</strong></div>
      <div class="service-tile"><span class="card-subtitle">Dólar MEP</span><strong class="numeric">${formatArs(rates.bolsa.venta)}</strong></div>
      <div class="service-tile"><span class="card-subtitle">Dólar Blue</span><strong class="numeric">${formatArs(rates.blue.venta)}</strong></div>
      <div class="service-tile"><span class="card-subtitle">Dólar Tarjeta</span><strong class="numeric">${formatArs(rates.tarjeta.venta)}</strong></div>
    </div>
    <p class="card-subtitle" style="margin-top:0.75rem;">
      Fuente: <a href="${monetization.siteUrl}/index.html" target="_blank" rel="noopener">${monetization.siteName}</a>
    </p>
  </div>
</body>
</html>`;
}

async function main() {
  console.log('🚀 Iniciando motor de SEO Programático (Bento Fintech Esmeralda)...');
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

  await fs.writeFile(path.join(DIST_DIR, 'index.html'), buildHomePage(db, rates, monetization), 'utf8');
  urls.push('/index.html');

  for (const service of db.services) {
    const html = buildServicePage(service, rates, monetization, db.services);
    const relPath = `/calculadora/${service.slug}.html`;
    await fs.writeFile(path.join(DIST_DIR, 'calculadora', `${service.slug}.html`), html, 'utf8');
    urls.push(relPath);
  }

  for (const platform of db.freelancePlatforms) {
    const html = buildFreelancePage(platform, rates, monetization, db.freelancePlatforms);
    const relPath = `/freelance/${platform.slug}.html`;
    await fs.writeFile(path.join(DIST_DIR, 'freelance', `${platform.slug}.html`), html, 'utf8');
    urls.push(relPath);
  }

  for (const amount of db.usdAmounts) {
    const html = buildUsdAmountPage(amount, rates, monetization, db.usdAmounts);
    const relPath = `/cuanto-es/${amount}-dolares-a-pesos.html`;
    await fs.writeFile(path.join(DIST_DIR, 'cuanto-es', `${amount}-dolares-a-pesos.html`), html, 'utf8');
    urls.push(relPath);
  }

  await fs.writeFile(
    path.join(DIST_DIR, 'billeteras-virtuales-hoy.html'),
    buildWalletsPage(db, rates, monetization),
    'utf8'
  );
  urls.push('/billeteras-virtuales-hoy.html');

  await fs.writeFile(path.join(DIST_DIR, 'widget.html'), buildEmbedWidgetPage(rates, monetization), 'utf8');
  urls.push('/widget.html');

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

  console.log(`✅ Build Bento Fintech completado con éxito: ${urls.length} páginas SEO generadas en /dist`);
}

main().catch((err) => {
  console.error('❌ Error en el build SEO:', err);
  process.exit(1);
});
