import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const MONETIZATION_PATH = path.join(ROOT_DIR, 'config', 'monetization.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const API_DIR = path.join(DIST_DIR, 'api');
const MARKETING_DIR = path.join(DIST_DIR, 'marketing');

function loadMonetization() {
  return JSON.parse(fs.readFileSync(MONETIZATION_PATH, 'utf-8'));
}

async function resolveDailyRates() {
  const fallback = {
    source: 'referencia-mercado-ar-2026',
    oficial: { nombre: 'Dólar Oficial', compra: 1045, venta: 1085 },
    mep: { nombre: 'Dólar MEP / Bolsa', compra: 1155, venta: 1165 },
    ccl: { nombre: 'Dólar Contado con Liquidación (CCL)', compra: 1175, venta: 1190 },
    cripto: { nombre: 'Dólar Cripto (USDT / USDC)', compra: 1175, venta: 1185 },
    blue: { nombre: 'Dólar Blue', compra: 1185, venta: 1205 },
    tarjeta: { nombre: 'Dólar Tarjeta / Turista (+30%)', compra: 1358.5, venta: 1410.5 }
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch('https://dolarapi.com/v1/dolares', { signal: controller.signal });
    clearTimeout(timer);

    if (res.ok) {
      const list = await res.json();
      if (Array.isArray(list) && list.length > 0) {
        const findCasa = (casa) => list.find((item) => item.casa === casa);
        const ofi = findCasa('oficial');
        const mep = findCasa('bolsa');
        const ccl = findCasa('contadoconliqui');
        const cri = findCasa('cripto');
        const blu = findCasa('blue');
        const tar = findCasa('tarjeta');

        const oficialVenta = Number(ofi?.venta) || fallback.oficial.venta;
        return {
          source: 'dolarapi-live',
          oficial: {
            nombre: 'Dólar Oficial',
            compra: Number(ofi?.compra) || fallback.oficial.compra,
            venta: oficialVenta
          },
          mep: {
            nombre: 'Dólar MEP / Bolsa',
            compra: Number(mep?.compra) || fallback.mep.compra,
            venta: Number(mep?.venta) || fallback.mep.venta
          },
          ccl: {
            nombre: 'Dólar CCL',
            compra: Number(ccl?.compra) || fallback.ccl.compra,
            venta: Number(ccl?.venta) || fallback.ccl.venta
          },
          cripto: {
            nombre: 'Dólar Cripto (USDT / USDC)',
            compra: Number(cri?.compra) || fallback.cripto.compra,
            venta: Number(cri?.venta) || fallback.cripto.venta
          },
          blue: {
            nombre: 'Dólar Blue',
            compra: Number(blu?.compra) || fallback.blue.compra,
            venta: Number(blu?.venta) || fallback.blue.venta
          },
          tarjeta: {
            nombre: 'Dólar Tarjeta / Turista (+30%)',
            compra: Number(tar?.compra) || +(oficialVenta * 1.3).toFixed(2),
            venta: Number(tar?.venta) || +(oficialVenta * 1.3).toFixed(2)
          }
        };
      }
    }
  } catch {
    // Offline or sandbox environment: use deterministic fallback seamlessly
  }

  return fallback;
}

function computeMetrics(rates) {
  const ofi = rates.oficial.venta;
  const mep = rates.mep.venta;
  const ccl = rates.ccl.venta;
  const cripto = rates.cripto.venta;
  const blue = rates.blue.venta;
  const tarjeta = rates.tarjeta.venta;

  const brechaMepPct = +(((mep - ofi) / ofi) * 100).toFixed(2);
  const brechaCclPct = +(((ccl - ofi) / ofi) * 100).toFixed(2);
  const brechaCriptoPct = +(((cripto - ofi) / ofi) * 100).toFixed(2);
  const brechaBluePct = +(((blue - ofi) / ofi) * 100).toFixed(2);

  const ahorroCriptoVsTarjetaArs = +(tarjeta - cripto).toFixed(2);
  const ahorroCriptoVsTarjetaPct = +(((tarjeta - cripto) / tarjeta) * 100).toFixed(2);

  const ahorroMepVsTarjetaArs = +(tarjeta - mep).toFixed(2);
  const ahorroMepVsTarjetaPct = +(((tarjeta - mep) / tarjeta) * 100).toFixed(2);

  return {
    brechaMepPct,
    brechaCclPct,
    brechaCriptoPct,
    brechaBluePct,
    ahorroCriptoVsTarjetaArs,
    ahorroCriptoVsTarjetaPct,
    ahorroMepVsTarjetaArs,
    ahorroMepVsTarjetaPct,
    ahorroCada100UsdCriptoArs: Math.round(ahorroCriptoVsTarjetaArs * 100),
    ahorroCada100UsdMepArs: Math.round(ahorroMepVsTarjetaArs * 100),
    ejemplos: {
      steam50Usd: {
        montoUsd: 50,
        costoTarjetaArs: Math.round(50 * tarjeta),
        costoCriptoArs: Math.round(50 * cripto),
        ahorroArs: Math.round(50 * ahorroCriptoVsTarjetaArs)
      },
      netflix16Usd: {
        montoUsd: 15.99,
        costoTarjetaArs: Math.round(15.99 * tarjeta),
        costoCriptoArs: Math.round(15.99 * cripto),
        ahorroAnualArs: Math.round(15.99 * ahorroCriptoVsTarjetaArs * 12)
      },
      chatgpt20Usd: {
        montoUsd: 20,
        costoTarjetaArs: Math.round(20 * tarjeta),
        costoCriptoArs: Math.round(20 * cripto),
        ahorroAnualArs: Math.round(20 * ahorroCriptoVsTarjetaArs * 12)
      },
      resumen300Usd: {
        montoUsd: 300,
        costoTarjetaArs: Math.round(300 * tarjeta),
        costoMepArs: Math.round(300 * mep),
        ahorroArs: Math.round(300 * ahorroMepVsTarjetaArs)
      }
    }
  };
}

function buildPublicApiJson(monetization, rates, metrics, now) {
  const { siteName, siteUrl, brandTagline, affiliates, digitalProduct } = monetization;
  const fecha = now.toISOString().split('T')[0];

  return {
    status: 'ok',
    updatedAt: now.toISOString(),
    fecha,
    fuente: rates.source,
    monedaBase: 'USD',
    monedaCotizacion: 'ARS',
    cotizaciones: {
      oficial: {
        ...rates.oficial,
        brechaVsOficialPct: 0
      },
      mep: {
        ...rates.mep,
        brechaVsOficialPct: metrics.brechaMepPct
      },
      ccl: {
        ...rates.ccl,
        brechaVsOficialPct: metrics.brechaCclPct
      },
      cripto: {
        ...rates.cripto,
        brechaVsOficialPct: metrics.brechaCriptoPct
      },
      blue: {
        ...rates.blue,
        brechaVsOficialPct: metrics.brechaBluePct
      },
      tarjeta: {
        ...rates.tarjeta,
        recargoImpositivoPct: 30
      }
    },
    analisisAhorro: {
      ahorroCriptoVsTarjetaPct: metrics.ahorroCriptoVsTarjetaPct,
      ahorroCriptoVsTarjetaPorUsdArs: metrics.ahorroCriptoVsTarjetaArs,
      ahorroMepVsTarjetaPct: metrics.ahorroMepVsTarjetaPct,
      ahorroMepVsTarjetaPorUsdArs: metrics.ahorroMepVsTarjetaArs,
      ahorroCada100UsdConCriptoArs: metrics.ahorroCada100UsdCriptoArs,
      ahorroCada100UsdConMepArs: metrics.ahorroCada100UsdMepArs,
      recomendacionAutomatica:
        rates.cripto.venta <= rates.tarjeta.venta
          ? `Conviene pagar consumos en USD con Dólar Cripto ($${rates.cripto.venta} ARS) o Dólar MEP ($${rates.mep.venta} ARS) en lugar de Dólar Tarjeta ($${rates.tarjeta.venta} ARS), ahorrando ${metrics.ahorroCriptoVsTarjetaPct}% en el acto.`
          : 'Revisar brecha cambiaria antes de cancelar el resumen.'
    },
    ejemplosConsumoHoy: metrics.ejemplos,
    rutasRecomendadas: {
      pagarSinImpuestos: {
        plataforma: affiliates.cryptoCardPrimary.name,
        beneficio: affiliates.cryptoCardPrimary.badge,
        url: affiliates.cryptoCardPrimary.url
      },
      tarjetaCashbackBtc: {
        plataforma: affiliates.cryptoCardSecondary.name,
        beneficio: affiliates.cryptoCardSecondary.badge,
        url: affiliates.cryptoCardSecondary.url
      },
      cobrarDelExterior: {
        plataforma: affiliates.freelancePrimary.name,
        beneficio: affiliates.freelancePrimary.badge,
        url: affiliates.freelancePrimary.url
      },
      cuentaUsaTarjeta: {
        plataforma: affiliates.freelanceSecondary.name,
        beneficio: affiliates.freelanceSecondary.badge,
        url: affiliates.freelanceSecondary.url
      },
      rendimientosUsdt: {
        plataforma: affiliates.exchangePrimary.name,
        beneficio: affiliates.exchangePrimary.badge,
        url: affiliates.exchangePrimary.url
      },
      planillaAutomatizada: {
        titulo: digitalProduct.title,
        precioArs: digitalProduct.priceArs,
        landingUrl: `${siteUrl}/kit-financiero-pro.html`,
        descargaGratisCsv: `${siteUrl}/descargas/planilla-pro-completa-2026.csv`
      }
    },
    attribution: {
      siteName,
      siteUrl,
      tagline: brandTagline,
      apiEndpoint: `${siteUrl}/api/cotizaciones.json`,
      rssFeed: `${siteUrl}/feed.xml`,
      kitFinancieroPro: `${siteUrl}/kit-financiero-pro.html`,
      license: `API Pública Gratuita para desarrolladores, bots y planillas de Google Sheets. Se requiere atribución con enlace activo hacia ${siteUrl}`,
      googleSheetsFormula: `=IMPORTDATA("${siteUrl}/api/cotizaciones.json")`
    }
  };
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildRssFeedXml(monetization, rates, metrics, now) {
  const { siteName, siteUrl, brandTagline, affiliates, digitalProduct } = monetization;
  const fecha = now.toISOString().split('T')[0];
  const pubDate = now.toUTCString();

  const items = [
    {
      guid: `${siteUrl}/reporte-diario-${fecha}`,
      title: `📊 Reporte Dólar Hoy (${fecha}): Cripto $${rates.cripto.venta} vs Tarjeta $${rates.tarjeta.venta} (Ahorrá ${metrics.ahorroCriptoVsTarjetaPct}%)`,
      link: `${siteUrl}/`,
      category: 'Cotizaciones Dólar Argentina',
      descriptionHtml: `
        <p><strong>Resumen Cambiario y Ahorro Impositivo del ${fecha}:</strong></p>
        <ul>
          <li>💳 <strong>Dólar Tarjeta (Bancos):</strong> $${rates.tarjeta.venta} ARS (+30% recargo)</li>
          <li>⚡ <strong>Dólar Cripto (USDT 24/7):</strong> $${rates.cripto.venta} ARS (Ahorrás <strong>$${metrics.ahorroCriptoVsTarjetaArs} ARS por USD</strong> / <strong>${metrics.ahorroCriptoVsTarjetaPct}% menos</strong>)</li>
          <li>🏦 <strong>Dólar MEP (Bolsa):</strong> $${rates.mep.venta} ARS (Brecha vs Oficial: ${metrics.brechaMepPct}%)</li>
          <li>💵 <strong>Dólar Oficial:</strong> $${rates.oficial.venta} ARS | <strong>Dólar Blue:</strong> $${rates.blue.venta} ARS</li>
        </ul>
        <p>💡 <strong>Tip del día:</strong> En una compra de USD 100 ahorrás <strong>$${metrics.ahorroCada100UsdCriptoArs.toLocaleString('es-AR')} ARS</strong> pagando con <a href="${affiliates.cryptoCardPrimary.url}">${affiliates.cryptoCardPrimary.name}</a> o <a href="${affiliates.cryptoCardSecondary.url}">${affiliates.cryptoCardSecondary.name}</a> en lugar de tarjeta bancaria tradicional.</p>
        <p>🔗 <a href="${siteUrl}/">Abrir Calculadoras en Vivo</a> | <a href="${siteUrl}/kit-financiero-pro.html">Descargar Planilla Automatizada 2026</a></p>
      `
    },
    {
      guid: `${siteUrl}/ahorro-steam-netflix-${fecha}`,
      title: `🎮 Cuánto cuesta hoy Steam, Netflix y ChatGPT sin impuestos (${fecha}): Ahorrá $${metrics.ejemplos.steam50Usd.ahorroArs.toLocaleString('es-AR')} ARS`,
      link: `${siteUrl}/kit-financiero-pro.html`,
      category: 'Gaming & Streaming Sin Impuestos',
      descriptionHtml: `
        <p>Comparativa exacta de hoy (${fecha}) pagando con Tarjeta Bancaria ($${rates.tarjeta.venta}) vs Ruta Dólar Cripto ($${rates.cripto.venta}):</p>
        <ul>
          <li>🎮 <strong>Compra de USD 50 en Steam / PlayStation:</strong> Con Banco pagás $${metrics.ejemplos.steam50Usd.costoTarjetaArs.toLocaleString('es-AR')} ARS vs Cripto $${metrics.ejemplos.steam50Usd.costoCriptoArs.toLocaleString('es-AR')} ARS (<strong>Ahorro inmediato: $${metrics.ejemplos.steam50Usd.ahorroArs.toLocaleString('es-AR')} ARS</strong>).</li>
          <li>🎬 <strong>Netflix Premium (USD 15.99/mes):</strong> Ahorrás <strong>$${metrics.ejemplos.netflix16Usd.ahorroAnualArs.toLocaleString('es-AR')} ARS al año</strong> debitando desde tarjeta cripto.</li>
          <li>🤖 <strong>ChatGPT Plus / Claude Pro (USD 20/mes):</strong> Ahorrás <strong>$${metrics.ejemplos.chatgpt20Usd.ahorroAnualArs.toLocaleString('es-AR')} ARS al año</strong>.</li>
        </ul>
        <p>👉 <a href="${affiliates.cryptoCardPrimary.url}">${affiliates.cryptoCardPrimary.ctaText}</a> | <a href="${siteUrl}/descargas/guia-ahorro-impositivo-2026.html">Leer Guía de los 7 Atajos Legales</a></p>
      `
    },
    {
      guid: `${siteUrl}/ruta-freelancers-exterior-${fecha}`,
      title: `🌎 Freelancers Argentina (${fecha}): Tipo de cambio hoy $${rates.cripto.venta} ARS para cobrar Deel, Payoneer, Upwork y PayPal`,
      link: `${siteUrl}/descargas/guia-ahorro-impositivo-2026.html`,
      category: 'Freelancers & Exportación de Servicios',
      descriptionHtml: `
        <p>Si cobrás del exterior como contractor o freelancer, hoy el tipo de cambio cripto cotiza a <strong>$${rates.cripto.venta} ARS</strong> y el MEP a <strong>$${rates.mep.venta} ARS</strong>.</p>
        <ul>
          <li>✅ <strong>Ruta #1 (${affiliates.freelancePrimary.name}):</strong> ${affiliates.freelancePrimary.bonusText}. <a href="${affiliates.freelancePrimary.url}">Abrir cuenta USD gratis</a>.</li>
          <li>✅ <strong>Ruta #2 (${affiliates.freelanceSecondary.name}):</strong> ${affiliates.freelanceSecondary.bonusText}. <a href="${affiliates.freelanceSecondary.url}">Crear cuenta USA al 0%</a>.</li>
          <li>📊 <strong>Planilla Gratis:</strong> <a href="${siteUrl}/descargas/calculadora-monotributo-freelancers.csv">Descargar Calculadora Freelancers y Monotributo (CSV)</a>.</li>
        </ul>
      `
    },
    {
      guid: `${siteUrl}/kit-financiero-pro-${fecha}`,
      title: `📥 Plantilla Gratuita Google Sheets & Excel: Control de Dólar, Stop Debit y Rendimientos USDT (${fecha})`,
      link: `${siteUrl}/kit-financiero-pro.html`,
      category: 'Herramientas & Planillas',
      descriptionHtml: `
        <p>Ya está actualizada la planilla de control financiero conectada a nuestra API pública (<a href="${siteUrl}/api/cotizaciones.json">${siteUrl}/api/cotizaciones.json</a>).</p>
        <p>Incluye simulador de Stop Debit (ahorrá <strong>$${metrics.ejemplos.resumen300Usd.ahorroArs.toLocaleString('es-AR')} ARS</strong> en un resumen de USD 300 pagando con MEP), semáforo Monotributo 2026 y calculadora de Staking USDT hasta 12% anual en <a href="${affiliates.exchangePrimary.url}">${affiliates.exchangePrimary.name}</a>.</p>
        <p>🎁 <a href="${siteUrl}/kit-financiero-pro.html">Probar Calculadora Interactiva y Descargar Muestra Gratis</a> | 🚀 <a href="${digitalProduct.checkoutUrl}">${digitalProduct.ctaText}</a></p>
      `
    }
  ];

  const itemsXml = items
    .map(
      (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="false">${escapeXml(item.guid)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <category>${escapeXml(item.category)}</category>
      <description><![CDATA[${item.descriptionHtml.trim()}]]></description>
    </item>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteName)} - Reporte Diario Dólar Cripto, Tarjeta, MEP y Ahorro Impositivo</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>${escapeXml(brandTagline)}</description>
    <language>es-ar</language>
    <lastBuildDate>${escapeXml(pubDate)}</lastBuildDate>
    <ttl>60</ttl>
    <atom:link href="${escapeXml(siteUrl)}/feed.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;
}

function buildAutopostPack(monetization, rates, metrics, now) {
  const { siteName, siteUrl, affiliates, digitalProduct } = monetization;
  const fecha = now.toISOString().split('T')[0];

  const twitterThreads = [
    {
      id: 'hilo-steam-netflix',
      title: 'Hilo Viral #1: Ahorro en Steam, Netflix y Tarjeta (Números de Hoy)',
      targetAudience: 'Gamers, Usuarios de Streaming y Compras en USD',
      tweets: [
        `🚨 Si hoy (${fecha}) pagás Netflix, Steam, Spotify o ChatGPT con tarjeta bancaria estás pagando el dólar a $${rates.tarjeta.venta} ARS.\n\nCon Dólar Cripto lo pagás a $${rates.cripto.venta} ARS (-${metrics.ahorroCriptoVsTarjetaPct}% en el acto).\n\nAbro hilo corto con la matemática exacta de hoy y cómo activarlo en 2 minutos 🧵👇`,
        `1/ 🎮 Ejemplo real hoy en STEAM / PlayStation (Compra de USD 50):\n\n❌ Con tarjeta del banco: $${metrics.ejemplos.steam50Usd.costoTarjetaArs.toLocaleString('es-AR')} ARS\n✅ Comprando Gift Card USD con pesos en Belo: $${metrics.ejemplos.steam50Usd.costoCriptoArs.toLocaleString('es-AR')} ARS\n\n💰 Te quedan $${metrics.ejemplos.steam50Usd.ahorroArs.toLocaleString('es-AR')} ARS limpios en el bolsillo:\n${affiliates.cryptoCardPrimary.url}`,
        `2/ 🎬 ¿Y para Netflix, Spotify, YouTube Premium o ChatGPT Plus?\n\nPonés como tarjeta principal una Visa internacional cripto (como Lemon Cash). Se debita directo en USDT a $${rates.cripto.venta} ARS, sin el 30% bancario y encima te devuelve hasta 2% en Bitcoin:\n${affiliates.cryptoCardSecondary.url}`,
        `3/ 📊 Armamos una calculadora interactiva + una Planilla de Google Sheets/Excel gratuita que se conecta sola a las cotizaciones del día para que veas cuánto ahorrás al año:\n\n👉 Calculadora + Planilla Gratis: ${siteUrl}/kit-financiero-pro.html\n👉 Guía de 7 Atajos Legales: ${siteUrl}/descargas/guia-ahorro-impositivo-2026.html`
      ]
    },
    {
      id: 'hilo-freelancers-exterior',
      title: 'Hilo Viral #2: Ruta Óptima Freelancers (Deel, Payoneer, Upwork, PayPal)',
      targetAudience: 'Developers, Diseñadores, Contractors y Exportadores de Servicios',
      tweets: [
        `🌎 Freelancers en Argentina (${fecha}):\n\nSi seguís perdiendo 6% a 9% para traer tus dólares de Deel, Payoneer, Upwork o PayPal, estás regalando más de USD 1.000 al año.\n\nHoy el Dólar Cripto cotiza a $${rates.cripto.venta} ARS y el MEP a $${rates.mep.venta} ARS. Así funciona la ruta de menor comisión hoy 🧵👇`,
        `1/ Ruta directa ACH EE.UU. → USDT o Pesos en 5 minutos:\n\nAbrís tu cuenta en USD en EE.UU. gratis en Takenos o Wallbit. Recibís desde Deel, Wise, Payoneer o Upwork y retirás directo a pesos o cripto al mejor tipo de cambio:\n👉 Takenos: ${affiliates.freelancePrimary.url}\n👉 Wallbit (0% desde Deel/Wise): ${affiliates.freelanceSecondary.url}`,
        `2/ 📈 ¿Y los dólares que no gastás en el mes?\n\nEn vez de dejarlos al 0% anual, en USDT Simple Earn Flexible de Binance están rindiendo hasta 12% anual con liquidez inmediata 24/7:\n${affiliates.exchangePrimary.url}`,
        `3/ 📥 Descargá gratis la Calculadora CSV de Freelancers y Control de Monotributo 2026 (con todas las fórmulas listas para Excel y Google Sheets):\n\n👉 ${siteUrl}/kit-financiero-pro.html`
      ]
    }
  ];

  const whatsappTelegram = [
    {
      id: 'wa-reporte-diario',
      channel: 'WhatsApp / Canal de Telegram (Reporte Matutino)',
      text: `⚡ *REPORTE DÓLAR Y AHORRO HOY (${fecha})*\n\n💵 *Dólar Oficial:* $${rates.oficial.venta} ARS\n🏦 *Dólar MEP:* $${rates.mep.venta} ARS (Brecha ${metrics.brechaMepPct}%)\n🟢 *Dólar Cripto (USDT):* $${rates.cripto.venta} ARS\n🔵 *Dólar Blue:* $${rates.blue.venta} ARS\n🔴 *Dólar Tarjeta (+30%):* $${rates.tarjeta.venta} ARS\n\n💡 *Dato clave de hoy:* Pagando Steam, Netflix, Spotify o compras en USD con *Dólar Cripto* en vez de tarjeta bancaria ahorrás *${metrics.ahorroCriptoVsTarjetaPct}%* ($${metrics.ahorroCada100UsdCriptoArs.toLocaleString('es-AR')} ARS cada USD 100).\n\n💳 *Pagar sin impuestos (Belo):* ${affiliates.cryptoCardPrimary.url}\n⚡ *Tarjeta Visa + Cashback BTC (Lemon):* ${affiliates.cryptoCardSecondary.url}\n🌎 *Cobrar del exterior (Takenos):* ${affiliates.freelancePrimary.url}\n\n📊 *Calculadora y Planilla Excel Gratis:* ${siteUrl}/kit-financiero-pro.html`
    },
    {
      id: 'wa-alerta-stop-debit',
      channel: 'Grupos de Finanzas / Amigos (Tip Stop Debit)',
      text: `🛑 *Recordatorio antes de que venza la tarjeta de crédito:*\n\nSi tenés consumos en dólares en el resumen, NO dejes que se debiten en pesos a *Dólar Tarjeta ($${rates.tarjeta.venta} ARS)*.\n\n1️⃣ Hacé *Stop Debit* en el homebanking.\n2️⃣ Pagá los dólares con *Dólar MEP ($${rates.mep.venta} ARS)* o usá directamente tarjeta cripto (*$${rates.cripto.venta} ARS*).\n\nEn un resumen de USD 300 te ahorrás *$${metrics.ejemplos.resumen300Usd.ahorroArs.toLocaleString('es-AR')} ARS*.\n\n📖 Guía paso a paso + Planilla gratis: ${siteUrl}/descargas/guia-ahorro-impositivo-2026.html`
    }
  ];

  const redditPosts = [
    {
      id: 'reddit-merval',
      subreddit: 'r/merval',
      title: `[Guía + Planilla CSV] Comparativa actualizada (${fecha}): Stop Debit con MEP ($${rates.mep.venta}) vs Dólar Cripto ($${rates.cripto.venta}) vs Tarjeta ($${rates.tarjeta.venta}) + API JSON gratuita para Google Sheets`,
      body: `Buenas comunidad! Les comparto los números actualizados al día de hoy (${fecha}) y una herramienta pública que armamos para automatizar las planillas de seguimiento en Google Sheets.\n\n### 1. Brecha y Ahorro Impositivo Hoy\n- **Dólar Tarjeta (+30%):** $${rates.tarjeta.venta} ARS\n- **Dólar Cripto (USDT):** $${rates.cripto.venta} ARS (Ahorro directo del **${metrics.ahorroCriptoVsTarjetaPct}%** / $${metrics.ahorroCriptoVsTarjetaArs} ARS por dólar)\n- **Dólar MEP:** $${rates.mep.venta} ARS (Ahorro del **${metrics.ahorroMepVsTarjetaPct}%** haciendo Stop Debit)\n\n### 2. Endpoint JSON gratuito para sus propias planillas\nSi usan Google Sheets para seguir su cartera, dejamos un endpoint estático sin límites ni API keys:\n\`${siteUrl}/api/cotizaciones.json\`\n\n### 3. Plantilla CSV de muestra y Guía de 7 Atajos\nDejamos también dos CSV con las fórmulas listas (Control de Suscripciones/Tarjetas y Calculadora Freelance/Monotributo 2026):\n- Calculadora y descarga gratis: ${siteUrl}/kit-financiero-pro.html\n- Guía imprimible de los 7 atajos: ${siteUrl}/descargas/guia-ahorro-impositivo-2026.html\n\n¿Qué ruta están priorizando este mes para gastos corrientes en USD y reserva de liquidez?`
    },
    {
      id: 'reddit-argaming',
      subreddit: 'r/argaming',
      title: `[PSA ${fecha}] Cuánto estás pagando hoy en Steam/PSN con tarjeta del banco ($${rates.tarjeta.venta}) vs Gift Cards Cripto ($${rates.cripto.venta}) - Ahorrás $${metrics.ejemplos.steam50Usd.ahorroArs.toLocaleString('es-AR')} ARS en un juego de USD 50`,
      body: `Para los que estén por gatillar algún juego en oferta hoy (${fecha}), acuérdense de no pagar directo con débito/crédito bancario porque les entra a **Dólar Tarjeta ($${rates.tarjeta.venta} ARS)**.\n\n**Comparativa rápida de hoy para un juego o carga de USD 50:**\n- Con tarjeta bancaria tradicional: **$${metrics.ejemplos.steam50Usd.costoTarjetaArs.toLocaleString('es-AR')} ARS**\n- Con Dólar Cripto (Gift Cards de Steam en Belo o pagando con Visa de Lemon): **$${metrics.ejemplos.steam50Usd.costoCriptoArs.toLocaleString('es-AR')} ARS**\n- **Diferencia a favor:** **$${metrics.ejemplos.steam50Usd.ahorroArs.toLocaleString('es-AR')} ARS menos** (-${metrics.ahorroCriptoVsTarjetaPct}%)\n\nAcá pueden simular cualquier monto en dólares y bajar la planilla con todas las suscripciones (Netflix, Spotify, Game Pass, Steam): ${siteUrl}/kit-financiero-pro.html`
    },
    {
      id: 'reddit-devsarg',
      subreddit: 'r/devsarg',
      title: `[Recurso Contractors ${fecha}] Planilla CSV gratuita para simular rutas Deel/Payoneer/Wise → USDT/ARS ($${rates.cripto.venta}) + Semáforo Monotributo 2026 y API JSON`,
      body: `Hola devs! Armamos una calculadora abierta y un par de plantillas CSV para contractors/freelancers que cobran desde Deel, Payoneer, Upwork, Wise o Stripe.\n\n**Qué incluye la descarga gratuita:**\n1. Comparativa real de comisiones recibiendo en cuenta USD de EE.UU. (Takenos / Wallbit) vs rutas tradicionales al tipo de cambio cripto de hoy (**$${rates.cripto.venta} ARS**).\n2. Control de facturación acumulada 12 meses de Monotributo 2026 para no pasarse de categoría.\n3. Descuento de herramientas dev en USD (ChatGPT Plus, Claude Pro, Cursor, AWS, Vercel) pagando sin el 30% de recargo.\n4. API JSON pública (\`${siteUrl}/api/cotizaciones.json\`) y RSS (\`${siteUrl}/feed.xml\`) por si quieren enchufar sus propios scripts o bots.\n\nLink a la calculadora y descarga de los CSV: ${siteUrl}/kit-financiero-pro.html`
    }
  ];

  const shortVideoScripts = [
    {
      id: 'reel-steam-tarjeta',
      title: 'Guion 30s #1: El error del 30% en Steam, Netflix y ChatGPT',
      duration: '30 segundos',
      hook: `[00s - 04s] (Mostrar resumen de tarjeta en pantalla) "¿Todavía estás pagando Netflix, Steam o ChatGPT con la tarjeta de tu banco? Hoy estás regalando $${metrics.ahorroCriptoVsTarjetaArs} pesos por cada dólar."`,
      body: `[04s - 20s] "Mirá los números de hoy (${fecha}): el banco te cobra el Dólar Tarjeta a $${rates.tarjeta.venta} pesos. Pero si transferís tus pesos a una billetera cripto como Belo o Lemon, pagás a Dólar Cripto: $${rates.cripto.venta} pesos. En una compra de 50 dólares en Steam te ahorrás $${metrics.ejemplos.steam50Usd.ahorroArs.toLocaleString('es-AR')} pesos en dos clics."`,
      cta: `[20s - 30s] "Subí una calculadora gratis y una planilla de Excel que te calcula exactamente cuánto te ahorrás al año. Entrá al link de mi perfil (${siteUrl}/kit-financiero-pro.html) y descargala gratis."`,
      caption: `Dejá de pagar Dólar Tarjeta a $${rates.tarjeta.venta} ARS 🚨 Con Dólar Cripto ($${rates.cripto.venta} ARS) ahorrás ${metrics.ahorroCriptoVsTarjetaPct}% hoy mismo en Steam, Netflix y compras en USD. Planilla gratis en ${siteUrl}/kit-financiero-pro.html #DolarArgentina #FinanzasPersonales #SteamArgentina #DolarCripto`
    },
    {
      id: 'reel-freelancers',
      title: 'Guion 30s #2: Cómo cobrar del exterior en Argentina sin perder 8% en comisiones',
      duration: '30 segundos',
      hook: `[00s - 04s] "Si trabajás para el exterior y cobrás por Deel, Payoneer o PayPal, probablemente estés perdiendo más de mil dólares al año en comisiones evitables."`,
      body: `[04s - 20s] "En vez de triangular por tres plataformas, abrís gratis una cuenta en dólares en Estados Unidos con Takenos o Wallbit. Recibís tu pago por ACH casi sin comisión y lo retirás en minutos a USDT o pesos al cambio de hoy: $${rates.cripto.venta} pesos por dólar."`,
      cta: `[20s - 30s] "En el link de mi perfil te dejé gratis la Planilla de Excel 2026 para Freelancers y Monotributo con todas las rutas comparadas. Descargala ahora."`,
      caption: `Ruta actualizada 2026 para freelancers y contractors en Argentina 🌎 Cobrá de Deel, Wise y Payoneer al mejor cambio ($${rates.cripto.venta} ARS). Planilla CSV gratis en ${siteUrl}/kit-financiero-pro.html #DevsArg #FreelanceArgentina #DolarCripto #Monotributo`
    }
  ];

  return {
    generatedAt: now.toISOString(),
    fecha,
    siteUrl,
    endpoints: {
      publicJsonApi: `${siteUrl}/api/cotizaciones.json`,
      rssFeed: `${siteUrl}/feed.xml`,
      distributionHub: `${siteUrl}/marketing/centro-distribucion.html`,
      kitFinancieroPro: `${siteUrl}/kit-financiero-pro.html`,
      guiaMaestra: `${siteUrl}/descargas/guia-ahorro-impositivo-2026.html`
    },
    snapshotRates: {
      oficial: rates.oficial.venta,
      mep: rates.mep.venta,
      cripto: rates.cripto.venta,
      blue: rates.blue.venta,
      tarjeta: rates.tarjeta.venta,
      ahorroCriptoVsTarjetaPct: metrics.ahorroCriptoVsTarjetaPct
    },
    twitterThreads,
    whatsappTelegram,
    redditPosts,
    shortVideoScripts
  };
}

function buildCentroDistribucionHtml(monetization, rates, metrics, pack) {
  const { siteName, siteUrl, digitalProduct } = monetization;

  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>Centro de Distribución Viral, RSS y API Pública (${pack.fecha}) | ${siteName}</title>
  <meta name="description" content="Panel automatizado de distribución viral con hilos de X/Twitter, mensajes de WhatsApp/Telegram, posts para Reddit, guiones de TikTok/Reels y conexión RSS/API en piloto automático.">
  <link rel="canonical" href="${siteUrl}/marketing/centro-distribucion.html">
  <style>
    :root {
      color-scheme: light dark;
      --bg: #070b14;
      --surface: #111827;
      --surface-elevated: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #10b981;
      --primary-hover: #059669;
      --accent: #38bdf8;
      --warning: #f59e0b;
      --border: #283548;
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
        --border: #e2e8f0;
      }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
      padding-bottom: 4rem;
    }
    .container {
      max-width: 1120px;
      margin: 0 auto;
      padding: 0 1.25rem;
    }
    header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 1rem 0;
      position: sticky;
      top: 0;
      z-index: 30;
    }
    .header-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.85rem;
    }
    .brand {
      font-weight: 900;
      font-size: 1.15rem;
      color: var(--text);
      text-decoration: none;
    }
    .brand span { color: var(--primary); }
    .nav-links {
      display: flex;
      gap: 0.75rem;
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
      font-size: 0.88rem;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid transparent;
      transition: transform 0.12s ease, background 0.12s ease;
    }
    .btn:hover { transform: translateY(-1px); }
    .btn-primary {
      background: var(--primary);
      color: #ffffff;
    }
    .btn-outline {
      background: var(--surface-elevated);
      color: var(--text);
      border-color: var(--border);
    }
    .hero {
      padding: 2.5rem 0 1.75rem;
      border-bottom: 1px solid var(--border);
    }
    .pill {
      display: inline-block;
      padding: 0.3rem 0.75rem;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.15);
      color: var(--primary);
      font-weight: 800;
      font-size: 0.78rem;
      text-transform: uppercase;
      margin-bottom: 0.9rem;
    }
    h1 {
      font-size: clamp(1.75rem, 3.8vw, 2.5rem);
      line-height: 1.2;
      margin-bottom: 0.75rem;
    }
    .stats-bar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 0.85rem;
      margin-top: 1.5rem;
    }
    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 0.8rem;
      padding: 0.95rem 1.1rem;
    }
    .stat-label {
      font-size: 0.76rem;
      color: var(--text-muted);
      text-transform: uppercase;
      font-weight: 700;
    }
    .stat-val {
      font-size: 1.35rem;
      font-weight: 900;
      color: var(--primary);
      margin-top: 0.2rem;
    }
    .section {
      margin-top: 2.5rem;
    }
    .section-title {
      font-size: 1.45rem;
      margin-bottom: 0.4rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .section-desc {
      color: var(--text-muted);
      font-size: 0.95rem;
      margin-bottom: 1.25rem;
    }
    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
      gap: 1.25rem;
    }
    .post-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 1rem;
      padding: 1.4rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1rem;
    }
    .post-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.75rem;
    }
    .post-tag {
      font-size: 0.75rem;
      font-weight: 800;
      color: var(--accent);
      background: rgba(56, 189, 248, 0.12);
      padding: 0.25rem 0.6rem;
      border-radius: 0.4rem;
      text-transform: uppercase;
    }
    pre.copy-box {
      background: var(--surface-elevated);
      border: 1px solid var(--border);
      border-radius: 0.7rem;
      padding: 1rem;
      font-family: inherit;
      font-size: 0.9rem;
      white-space: pre-wrap;
      word-break: break-word;
      color: var(--text);
      max-height: 320px;
      overflow-y: auto;
    }
    .card-actions {
      display: flex;
      gap: 0.6rem;
      flex-wrap: wrap;
    }
    .automation-box {
      background: var(--surface);
      border: 2px solid var(--primary);
      border-radius: 1.15rem;
      padding: 1.75rem;
      margin-top: 2.5rem;
    }
    .endpoint-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      flex-wrap: wrap;
      background: var(--surface-elevated);
      border: 1px solid var(--border);
      padding: 0.8rem 1rem;
      border-radius: 0.65rem;
      margin-bottom: 0.85rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.88rem;
    }
    .steps-list {
      margin-top: 1.2rem;
      padding-left: 1.25rem;
      display: grid;
      gap: 0.65rem;
      font-size: 0.94rem;
    }
    .toast {
      position: fixed;
      bottom: 1.5rem;
      right: 1.5rem;
      background: var(--primary);
      color: #fff;
      padding: 0.85rem 1.35rem;
      border-radius: 0.65rem;
      font-weight: 800;
      box-shadow: 0 10px 25px rgba(0,0,0,0.35);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease;
      z-index: 100;
    }
    .toast.show { opacity: 1; }
  </style>
</head>
<body>
  <header>
    <div class="container header-inner">
      <a href="/" class="brand">🚀 ${siteName} • <span>Motor de Tráfico & RSS</span></a>
      <div class="nav-links">
        <a href="/api/cotizaciones.json" class="btn btn-outline">🔌 API JSON</a>
        <a href="/feed.xml" class="btn btn-outline">📡 Feed RSS 2.0</a>
        <a href="/marketing/autopost-pack.json" class="btn btn-outline">📦 Pack JSON</a>
        <a href="/kit-financiero-pro.html" class="btn btn-primary">📊 Kit Financiero Pro</a>
      </div>
    </div>
  </header>

  <main class="container">
    <section class="hero">
      <span class="pill">⚡ Autopublicación & Distribución Viral • Actualizado ${pack.fecha}</span>
      <h1>Centro de Distribución Viral Automatizado y Conexión RSS / API</h1>
      <p style="color: var(--text-muted); max-width: 820px;">
        Todos los textos de abajo se regeneran automáticamente con las cotizaciones exactas del día, enlaces a las calculadoras y links de afiliado integrados. Copiá y publicá en 1 clic o conectá el Feed RSS a Make.com / Telegram para operar 100% en piloto automático.
      </p>

      <div class="stats-bar">
        <div class="stat-card">
          <div class="stat-label">Dólar Tarjeta Hoy</div>
          <div class="stat-val" style="color: #f43f5e;">$${rates.tarjeta.venta} ARS</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Dólar Cripto Hoy</div>
          <div class="stat-val">$${rates.cripto.venta} ARS</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Dólar MEP Hoy</div>
          <div class="stat-val" style="color: var(--accent);">$${rates.mep.venta} ARS</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Ahorro Cripto vs Tarjeta</div>
          <div class="stat-val">${metrics.ahorroCriptoVsTarjetaPct}% ($${metrics.ahorroCada100UsdCriptoArs.toLocaleString('es-AR')} c/100 USD)</div>
        </div>
      </div>
    </section>

    <!-- 1. X / TWITTER THREADS -->
    <section class="section">
      <h2 class="section-title">🐦 1. Hilos Virales para X / Twitter (Listos para Copiar)</h2>
      <p class="section-desc">Optimizados para alto CTR y guardados (bookmarks) en comunidades de gaming, finanzas y tecnología.</p>
      <div class="cards-grid">
        ${pack.twitterThreads
          .map((thread, idx) => {
            const fullText = thread.tweets.join('\n\n---\n\n');
            const firstTweetUrl =
              'https://twitter.com/intent/tweet?text=' + encodeURIComponent(thread.tweets[0]);
            return `
        <article class="post-card">
          <div>
            <div class="post-header">
              <h3>${thread.title}</h3>
              <span class="post-tag">X / Twitter</span>
            </div>
            <p style="font-size:0.84rem; color:var(--text-muted); margin: 0.35rem 0 0.75rem;">Audiencia: ${thread.targetAudience}</p>
            <pre class="copy-box" id="twBox${idx}">${fullText}</pre>
          </div>
          <div class="card-actions">
            <button class="btn btn-primary" onclick="copyFromId('twBox${idx}', 'Hilo de X/Twitter copiado')">📋 Copiar Hilo Completo en 1 Clic</button>
            <a href="${firstTweetUrl}" target="_blank" rel="noopener" class="btn btn-outline">🐦 Postear 1er Tweet</a>
          </div>
        </article>`;
          })
          .join('')}
      </div>
    </section>

    <!-- 2. WHATSAPP & TELEGRAM -->
    <section class="section">
      <h2 class="section-title">💬 2. Mensajes para Grupos de WhatsApp y Canales de Telegram</h2>
      <p class="section-desc">Formato con negritas y emojis listo para reenviar en canales propios o grupos de finanzas.</p>
      <div class="cards-grid">
        ${pack.whatsappTelegram
          .map((msg, idx) => {
            const waUrl = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(msg.text);
            const tgUrl =
              'https://t.me/share/url?url=' +
              encodeURIComponent(siteUrl) +
              '&text=' +
              encodeURIComponent(msg.text);
            return `
        <article class="post-card">
          <div>
            <div class="post-header">
              <h3>${msg.channel}</h3>
              <span class="post-tag">WhatsApp / Telegram</span>
            </div>
            <pre class="copy-box" id="waBox${idx}" style="margin-top:0.75rem;">${msg.text}</pre>
          </div>
          <div class="card-actions">
            <button class="btn btn-primary" onclick="copyFromId('waBox${idx}', 'Mensaje copiado al portapapeles')">📋 Copiar en 1 Clic</button>
            <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-outline">🟢 Enviar a WhatsApp</a>
            <a href="${tgUrl}" target="_blank" rel="noopener" class="btn btn-outline">✈️ Enviar a Telegram</a>
          </div>
        </article>`;
          })
          .join('')}
      </div>
    </section>

    <!-- 3. REDDIT POSTS -->
    <section class="section">
      <h2 class="section-title">👽 3. Posts Educativos para Reddit (r/merval, r/argaming, r/devsarg)</h2>
      <p class="section-desc">Redactados con formato nativo Markdown aportando valor real, datos del día y enlaces a las herramientas gratuitas.</p>
      <div class="cards-grid">
        ${pack.redditPosts
          .map((post, idx) => {
            const combined = `TÍTULO:\n${post.title}\n\nCUERPO DEL POST:\n${post.body}`;
            return `
        <article class="post-card">
          <div>
            <div class="post-header">
              <h3>Comunidad: ${post.subreddit}</h3>
              <span class="post-tag">${post.subreddit}</span>
            </div>
            <pre class="copy-box" id="rdBox${idx}" style="margin-top:0.75rem;">${combined}</pre>
          </div>
          <div class="card-actions">
            <button class="btn btn-primary" onclick="copyFromId('rdBox${idx}', 'Post de Reddit copiado')">📋 Copiar Título + Cuerpo en 1 Clic</button>
          </div>
        </article>`;
          })
          .join('')}
      </div>
    </section>

    <!-- 4. REELS / TIKTOK SCRIPTS -->
    <section class="section">
      <h2 class="section-title">🎬 4. Guiones de 30 Segundos para Reels, TikTok y YouTube Shorts</h2>
      <p class="section-desc">Estructura de alta retención (Gancho 0-4s + Matemática Real + Llamado a la Acción hacia el Link en Bio).</p>
      <div class="cards-grid">
        ${pack.shortVideoScripts
          .map((script, idx) => {
            const fullScript = `${script.hook}\n\n${script.body}\n\n${script.cta}\n\nDESCRIPCIÓN / CAPTION:\n${script.caption}`;
            return `
        <article class="post-card">
          <div>
            <div class="post-header">
              <h3>${script.title}</h3>
              <span class="post-tag">${script.duration}</span>
            </div>
            <pre class="copy-box" id="vidBox${idx}" style="margin-top:0.75rem;">${fullScript}</pre>
          </div>
          <div class="card-actions">
            <button class="btn btn-primary" onclick="copyFromId('vidBox${idx}', 'Guion de TikTok/Reels copiado')">📋 Copiar Guion + Caption en 1 Clic</button>
          </div>
        </article>`;
          })
          .join('')}
      </div>
    </section>

    <!-- 5. RSS & MAKE.COM / TELEGRAM AUTOMATION INSTRUCTIONS -->
    <section class="automation-box">
      <span class="pill">🤖 Piloto Automático 100% Sin Intervención Humana</span>
      <h2 style="font-size: 1.5rem; margin-bottom: 0.6rem;">Cómo Conectar feed.xml y la API Pública a Make.com, IFTTT y Telegram</h2>
      <p style="color: var(--text-muted); margin-bottom: 1.25rem;">
        Cada vez que el proyecto se compila o actualiza cotizaciones, el feed RSS y el endpoint JSON se regeneran con los valores del día. Conectalos una sola vez y distribuí tráfico todos los días automáticamente:
      </p>

      <div class="endpoint-row">
        <span>📡 <strong>Feed RSS 2.0 Oficial:</strong> <code id="rssUrlCode">${siteUrl}/feed.xml</code></span>
        <button class="btn btn-primary" onclick="copyFromId('rssUrlCode', 'URL del Feed RSS copiada')">📋 Copiar URL RSS</button>
      </div>

      <div class="endpoint-row">
        <span>🔌 <strong>API JSON Pública (Desarrolladores & Google Sheets):</strong> <code id="apiUrlCode">${siteUrl}/api/cotizaciones.json</code></span>
        <button class="btn btn-primary" onclick="copyFromId('apiUrlCode', 'URL de la API JSON copiada')">📋 Copiar URL API</button>
      </div>

      <div class="endpoint-row">
        <span>📊 <strong>Fórmula para Google Sheets (Backlinks Automáticos):</strong> <code id="sheetsFormulaCode">=IMPORTDATA("${siteUrl}/api/cotizaciones.json")</code></span>
        <button class="btn btn-outline" onclick="copyFromId('sheetsFormulaCode', 'Fórmula de Google Sheets copiada')">📋 Copiar Fórmula</button>
      </div>

      <ol class="steps-list">
        <li><strong>Autopublicación en Canal de Telegram (vía Make.com o IFTTT):</strong> Creá un escenario gratuito en Make.com con el módulo <em>"RSS → Watch RSS Feed Items"</em> apuntando a <code>${siteUrl}/feed.xml</code> y conectalo al módulo <em>"Telegram Bot → Send a Text Message"</em> con <code>Parse Mode: HTML</code>.</li>
        <li><strong>Autopublicación en X/Twitter, LinkedIn y Facebook Page:</strong> En Make.com o Buffer, conectá la URL <code>${siteUrl}/feed.xml</code> o consumí directamente <code>${siteUrl}/marketing/autopost-pack.json</code> mediante un módulo <em>HTTP → Get a file</em> para publicar el hilo diario a las 09:30 AM (hora Argentina).</li>
        <li><strong>Atracción de Backlinks Orgánicos con la API Pública:</strong> Compartí el endpoint gratuito <code>${siteUrl}/api/cotizaciones.json</code> en foros de desarrolladores y plantillas de Google Sheets. Cada consulta incluye atribución hacia <strong>${siteName}</strong> y enlaces hacia el <a href="/kit-financiero-pro.html" style="color:var(--primary);font-weight:700;">Kit Financiero Pro ($${digitalProduct.priceArs} ARS)</a>.</li>
      </ol>
    </section>
  </main>

  <div id="toast" class="toast" role="status" aria-live="polite">✅ Copiado al portapapeles</div>

  <script>
    window.copyFromId = async function(elementId, message) {
      const el = document.getElementById(elementId);
      if (!el) return;
      const text = el.innerText || el.textContent;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const area = document.createElement('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      const toast = document.getElementById('toast');
      toast.textContent = '✅ ' + (message || 'Copiado al portapapeles');
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2400);
    };
  </script>
</body>
</html>`;
}

async function main() {
  const monetization = loadMonetization();
  const rates = await resolveDailyRates();
  const metrics = computeMetrics(rates);
  const now = new Date();

  fs.mkdirSync(API_DIR, { recursive: true });
  fs.mkdirSync(MARKETING_DIR, { recursive: true });

  // 2a. Public static JSON API
  const apiPayload = buildPublicApiJson(monetization, rates, metrics, now);
  fs.writeFileSync(path.join(API_DIR, 'cotizaciones.json'), JSON.stringify(apiPayload, null, 2), 'utf-8');

  // 2b. Valid RSS 2.0 Feed
  const rssXml = buildRssFeedXml(monetization, rates, metrics, now);
  fs.writeFileSync(path.join(DIST_DIR, 'feed.xml'), rssXml, 'utf-8');

  // 2c. Viral distribution pack JSON + interactive distribution center HTML
  const autopostPack = buildAutopostPack(monetization, rates, metrics, now);
  fs.writeFileSync(path.join(MARKETING_DIR, 'autopost-pack.json'), JSON.stringify(autopostPack, null, 2), 'utf-8');

  const centroHtml = buildCentroDistribucionHtml(monetization, rates, metrics, autopostPack);
  fs.writeFileSync(path.join(MARKETING_DIR, 'centro-distribucion.html'), centroHtml, 'utf-8');

  console.log('[generate-traffic-engine] Generados con éxito:');
  console.log(' - dist/api/cotizaciones.json');
  console.log(' - dist/feed.xml');
  console.log(' - dist/marketing/autopost-pack.json');
  console.log(' - dist/marketing/centro-distribucion.html');
}

main();
