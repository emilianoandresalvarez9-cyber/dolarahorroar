import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, '..', 'data', 'seo-database.json');

// Backlog de expansión progresiva automática (Drip SEO para crecimiento orgánico continuo sin techo)
const EXPANSION_SERVICES_BACKLOG = [
  {
    slug: 'dolar-starlink',
    name: 'Starlink Argentina (Internet Satelital)',
    category: 'Tecnología & Conectividad',
    defaultUsd: 50.0,
    plans: [
      { name: 'Abono Residencial Lite', usd: 38.0 },
      { name: 'Abono Residencial Estándar', usd: 56.0 },
      { name: 'Kit Antena Starlink Mini', usd: 199.0 }
    ],
    tip: 'Pagando la factura mensual de Starlink con Dólar MEP o tarjeta cripto internacional ahorrás decenas de miles de pesos cada mes.'
  },
  {
    slug: 'dolar-fortnite-epic-games',
    name: 'Fortnite (Pavos / V-Bucks) & Epic Games',
    category: 'Gaming',
    defaultUsd: 8.99,
    plans: [
      { name: '1.000 Pavos (V-Bucks)', usd: 8.99 },
      { name: '2.800 Pavos', usd: 22.99 },
      { name: '5.000 Pavos', usd: 36.99 },
      { name: 'Club de Fortnite', usd: 11.99 }
    ],
    tip: 'Comprá Pavos de Fortnite o juegos en Epic Games Store con tarjeta prepaga cripto (Belo o Lemon) para evitar el 60% de recargo del Dólar Tarjeta.'
  },
  {
    slug: 'dolar-valorant-riot',
    name: 'Valorant Points (VP) & League of Legends (RP)',
    category: 'Gaming',
    defaultUsd: 9.99,
    plans: [
      { name: 'Paquete Básico VP/RP', usd: 4.99 },
      { name: 'Pase de Batalla (1.000 VP)', usd: 9.99 },
      { name: 'Skin Pack Premium', usd: 34.99 }
    ],
    tip: 'Usá Gift Cards o tarjeta Mastercard cripto en el cliente de Riot Games para pagar al valor USDT sin percepciones bancarias.'
  },
  {
    slug: 'dolar-crunchyroll',
    name: 'Crunchyroll Anime',
    category: 'Streaming',
    defaultUsd: 4.99,
    plans: [
      { name: 'Plan Fan Mensual', usd: 3.99 },
      { name: 'Plan Mega Fan', usd: 4.99 },
      { name: 'Mega Fan Anual', usd: 49.99 }
    ],
    tip: 'Suscribite a Crunchyroll pagando con tarjeta cripto y recibí cashback en Bitcoin además de ahorrar impuestos.'
  },
  {
    slug: 'dolar-max-hbo',
    name: 'Max (ex HBO Max)',
    category: 'Streaming',
    defaultUsd: 7.99,
    plans: [
      { name: 'Básico con Anuncios', usd: 5.99 },
      { name: 'Estándar Full HD', usd: 7.99 },
      { name: 'Platino 4K', usd: 9.99 }
    ],
    tip: 'Debitando el abono de Max desde una tarjeta en USD o cripto evitás pagar las percepciones de ganancias del resumen bancario.'
  },
  {
    slug: 'dolar-figma-notion',
    name: 'Notion & Figma Pro',
    category: 'Software & Diseño',
    defaultUsd: 12.0,
    plans: [
      { name: 'Notion Plus Mensual', usd: 10.0 },
      { name: 'Figma Professional', usd: 15.0 },
      { name: 'Notion AI Add-on', usd: 10.0 }
    ],
    tip: 'Los equipos y freelancers que pagan Notion y Figma con tarjeta en USD (Wallbit / Takenos / Belo) reducen un 22% sus costos fijos de software.'
  },
  {
    slug: 'dolar-shopify',
    name: 'Shopify Argentina',
    category: 'E-Commerce & SaaS',
    defaultUsd: 25.0,
    plans: [
      { name: 'Plan Basic Shopify', usd: 25.0 },
      { name: 'Plan Shopify Grow', usd: 65.0 },
      { name: 'Apps & Themes', usd: 15.0 }
    ],
    tip: 'El abono en USD de Shopify y sus apps no llevan percepciones si los pagás directamente con tarjeta internacional en dólares de Wallbit o Takenos.'
  },
  {
    slug: 'dolar-meta-google-ads',
    name: 'Meta Ads (Instagram/Facebook) & Google Ads',
    category: 'Publicidad Digital',
    defaultUsd: 100.0,
    plans: [
      { name: 'Campaña Inicial', usd: 50.0 },
      { name: 'Campaña PyME Mensual', usd: 200.0 },
      { name: 'Escala E-commerce', usd: 500.0 }
    ],
    tip: 'En publicidad digital cada punto de tipo de cambio impacta tu ROAS. Pagando tus pautas en USD con tarjeta de Wallbit, Takenos o Dólar MEP ahorrás hasta un 25% del presupuesto publicitario.'
  }
];

const EXPANSION_AMOUNTS_BACKLOG = [
  5, 15, 25, 30, 40, 60, 75, 80, 120, 250, 350, 400, 600, 750, 800, 1200, 1800, 2200, 4000, 7500, 15000
];

async function main() {
  const db = JSON.parse(await fs.readFile(DB_PATH, 'utf8'));
  let addedCount = 0;

  // Añadimos hasta 4 servicios nuevos por corrida para drip-feeding SEO constante
  for (const item of EXPANSION_SERVICES_BACKLOG) {
    if (!db.services.some((s) => s.slug === item.slug)) {
      db.services.push(item);
      addedCount++;
      if (addedCount >= 4) break;
    }
  }

  // Añadimos hasta 5 montos exactos nuevos por corrida
  let addedAmounts = 0;
  for (const amt of EXPANSION_AMOUNTS_BACKLOG) {
    if (!db.usdAmounts.includes(amt)) {
      db.usdAmounts.push(amt);
      addedAmounts++;
      if (addedAmounts >= 5) break;
    }
  }
  db.usdAmounts.sort((a, b) => a - b);

  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
  console.log(`📈 Auto-Expansión SEO completada: +${addedCount} nuevas calculadoras de servicios y +${addedAmounts} páginas de montos USD añadidas.`);
}

main().catch((err) => {
  console.error('Error en auto-expansión:', err);
  process.exit(1);
});
