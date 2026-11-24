// Publicador automático diario para Telegram Channel / Grupo (0 intervención manual)
// Se ejecuta automáticamente desde GitHub Actions si están configurados los secrets:
// TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID (ej: @dolarahorroar)

const SITE_URL = 'https://dolarahorroar.pages.dev';

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.log('ℹ️ [Telegram Autopost] Omitido: define los secrets TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID en GitHub para activar envío automático diario.');
    return;
  }

  const res = await fetch(`${SITE_URL}/api/cotizaciones.json`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} al leer /api/cotizaciones.json`);
  const data = await res.json();

  const fmtDec = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const fmtInt = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);

  const r = data.rates;
  const topW = (data.wallets || []).slice(0, 3);
  const topPf = (data.plazoFijo || [])[0];
  const diff100 = Math.max(0, Math.round(100 * (r.tarjeta.venta - r.cripto.venta)));

  const message = [
    `📊 *Resumen Financiero Argentina — DólarAhorro AR*`,
    ``,
    `💵 *Cotizaciones de referencia (DolarApi):*`,
    `• Dólar Cripto Venta: *${fmtDec(r.cripto.venta)}*`,
    `• Dólar MEP Venta: *${fmtDec(r.bolsa.venta)}*`,
    `• Dólar Blue Venta: *${fmtDec(r.blue.venta)}*`,
    `• Oficial + 30% perc.: *${fmtDec(r.tarjeta.venta)}*`,
    `_(Dif. estimada cada US$ 100: ${fmtInt(diff100)} antes de IVA/comisiones)_`,
    ``,
    `🏦 *Top Tasas TNA Billeteras (ArgentinaDatos):*`,
    ...topW.map((w, idx) => `${idx + 1}. *${w.name}*: ${w.tna}% TNA (${w.limit})`),
    topPf ? `• Plazo Fijo BCRA líder: hasta *${topPf.tna}% TNA* (varía por banco y plazo)` : '',
    `• Último IPC INDEC: *${data.lastInfl?.valor ?? 2.2}%*`,
    ``,
    `🧮 Simulá con tu propia TNA o impuestos gratis:`,
    `👉 ${SITE_URL}`,
    `☕ Apoyá o descargá el Kit Pro: https://cafecito.app/dolarahorrarar`
  ].filter(Boolean).join('\n');

  const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: 'Markdown',
      disable_web_page_preview: false
    })
  });

  const tgJson = await tgRes.json();
  if (!tgJson.ok) throw new Error(`Telegram API error: ${JSON.stringify(tgJson)}`);
  console.log('✅ [Telegram Autopost] Resumen diario publicado correctamente en', chatId);
}

main().catch((err) => {
  console.error('⚠️ [Telegram Autopost] Error no bloqueante:', err.message);
});
