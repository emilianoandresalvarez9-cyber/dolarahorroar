// Fuente JS normal del Worker (sin doble escape). build-worker.mjs antepone SITE_URL, MON, SERVICES, FREELANCE y USD_AMOUNTS.

const CORE_USD_AMOUNTS = [1, 5, 10, 15, 20, 25, 50, 100, 150, 200, 250, 300, 400, 500, 1000, 2000, 5000, 10000];

async function safeFetchJson(url, ttl = 120) {
  try {
    const res = await fetch(url, { cf: { cacheTtl: ttl, cacheEverything: true } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function escHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtArtTime(isoStr) {
  if (!isoStr) return "sin hora confirmada";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr);
    return d.toLocaleString("es-AR", {
      timeZone: "America/Argentina/Buenos_Aires",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }) + " ART";
  } catch {
    return String(isoStr);
  }
}

function fmtMonthLabel(isoDate) {
  if (!isoDate) return "último dato";
  try {
    const [y, m] = String(isoDate).split("-");
    const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    return (months[Number(m) - 1] || m) + " " + y;
  } catch {
    return String(isoDate);
  }
}

async function getLiveMarketData() {
  const [dolares, otros, fciUlt, fciPen, pfList, rendList, infList, fxLatam] = await Promise.all([
    safeFetchJson("https://dolarapi.com/v1/dolares", 60),
    safeFetchJson("https://api.argentinadatos.com/v1/finanzas/fci/otros/ultimo", 600),
    safeFetchJson("https://api.argentinadatos.com/v1/finanzas/fci/mercadoDinero/ultimo", 600),
    safeFetchJson("https://api.argentinadatos.com/v1/finanzas/fci/mercadoDinero/penultimo", 600),
    safeFetchJson("https://api.argentinadatos.com/v1/finanzas/tasas/plazoFijo", 900),
    safeFetchJson("https://api.argentinadatos.com/v1/finanzas/rendimientos", 600),
    safeFetchJson("https://api.argentinadatos.com/v1/finanzas/indices/inflacion", 3600),
    safeFetchJson("https://open.er-api.com/v6/latest/USD", 1800)
  ]);

  const ratesLive = Array.isArray(dolares) && dolares.length > 0;
  const rates = {
    oficial: { compra: 1565, venta: 1615, fecha: null },
    blue: { compra: 1670, venta: 1690, fecha: null },
    bolsa: { compra: 1685, venta: 1692, fecha: null },
    contadoconliqui: { compra: 1715, venta: 1725, fecha: null },
    cripto: { compra: 1765, venta: 1790, fecha: null },
    tarjeta: { compra: 2099.5, venta: 2099.5, fecha: null }
  };
  if (ratesLive) {
    for (const i of dolares) {
      if (i.casa && i.venta) {
        rates[i.casa] = {
          compra: Number(i.compra || i.venta),
          venta: Number(i.venta),
          fecha: i.fechaActualizacion || null
        };
      }
    }
  }

  const wallets = [];
  if (Array.isArray(otros)) {
    for (const o of otros) {
      // Excluye cuentas corporativas (Solo Personas Jurídicas, ej. CRESIUM) y terminales POS
      const condRaw = String(o.condicionesCorto || o.condiciones || "");
      if (o.tna > 0 && o.fondo && !o.fondo.includes("POS ") && !/jur[ií]dica/i.test(condRaw) && !/cresium/i.test(o.fondo)) {
        const cleanName = o.fondo.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
        const topeTxt = o.tope > 0 ? "Tope $" + new Intl.NumberFormat("es-AR").format(o.tope) : "Sin tope informado";
        const condTxt = o.condicionesCorto
          ? o.condicionesCorto
          : (o.tope > 0 ? "Remunera " + topeTxt.toLowerCase() + "; tasa variable." : "Tasa variable sujeta a condiciones de la entidad.");
        wallets.push({
          id: "ot-" + o.fondo.toLowerCase().replace(/[^a-z0-9]/g, ""),
          name: cleanName,
          tna: Number((o.tna * 100).toFixed(2)),
          topeNum: Number(o.tope || 0),
          limit: topeTxt,
          cond: condTxt,
          type: "Cuenta Remunerada",
          currency: "ARS",
          date: o.fecha || "Dato reciente",
          source: "ArgentinaDatos"
        });
      }
    }
  }

  if (Array.isArray(fciUlt) && Array.isArray(fciPen)) {
    const pMap = new Map(fciPen.map(x => [x.fondo, x]));
    const fciTargets = [
      ["Mercado Fondo - Clase A", "Mercado Pago (Mercado Fondo FCI)"],
      ["Ualintec Ahorro Pesos - Clase A", "Ualá (Ualintec FCI)"],
      ["Delta Pesos - Clase X", "Personal Pay (Delta Pesos FCI)"],
      ["Allaria Ahorro - Clase A", "Prex / Allaria Ahorro FCI"],
      ["Cocos Ahorro - Clase A", "Cocos Ahorro FCI"],
      ["Balanz Capital Money Market - Clase A", "Balanz Money Market FCI"]
    ];
    for (const [fundName, label] of fciTargets) {
      const cur = fciUlt.find(x => x.fondo === fundName);
      const prev = pMap.get(fundName);
      if (cur && prev && prev.vcp > 0 && cur.vcp > prev.vcp) {
        const days = Math.max(1, (new Date(cur.fecha) - new Date(prev.fecha)) / 86400000);
        const tna = (((cur.vcp / prev.vcp) - 1) / days) * 365 * 100;
        if (tna > 1 && tna < 100) {
          wallets.push({
            id: "fci-" + label.toLowerCase().replace(/[^a-z0-9]/g, ""),
            name: label,
            tna: Number(tna.toFixed(2)),
            topeNum: 0,
            limit: "Sin tope FCI",
            cond: "TNA estimada por variación diaria de cuotaparte VCP (CAFCI); rendimiento pasado no garantiza rendimiento futuro.",
            type: "FCI Money Market",
            currency: "ARS",
            date: cur.fecha,
            source: "CAFCI vía ArgentinaDatos"
          });
        }
      }
    }
  }

  const cryptoYields = [];
  if (Array.isArray(rendList)) {
    for (const ent of rendList) {
      for (const r of (ent.rendimientos || [])) {
        if (r.apy > 0 && (r.moneda === "USDT" || r.moneda === "USDC" || r.moneda === "ARS")) {
          if (r.moneda === "ARS") {
            const tnaEq = 365 * (Math.pow(1 + r.apy / 100, 1 / 365) - 1) * 100;
            wallets.push({
              id: "cr-ars-" + ent.entidad,
              name: ent.entidad.charAt(0).toUpperCase() + ent.entidad.slice(1) + " (Pesos)",
              tna: Number(tnaEq.toFixed(2)),
              topeNum: 0,
              limit: "Verificar tope en app",
              cond: "TNA equivalente desde APY informado (" + Number(r.apy.toFixed(2)) + "% APY). Tasa variable sujeta a condiciones.",
              type: "Billetera / Exchange",
              currency: "ARS",
              date: r.fecha || "Variable",
              source: "ArgentinaDatos"
            });
          } else {
            cryptoYields.push({
              id: "cr-" + ent.entidad + "-" + r.moneda,
              name: ent.entidad.charAt(0).toUpperCase() + ent.entidad.slice(1) + " (" + r.moneda + ")",
              apy: Number(r.apy.toFixed(2)),
              highRisk: r.apy >= 12,
              limit: "En " + r.moneda + " (variable, sin garantía BCRA)",
              type: "Rendimiento Cripto",
              currency: "USD",
              date: r.fecha || "Variable",
              source: "ArgentinaDatos"
            });
          }
        }
      }
    }
  }
  wallets.sort((a, b) => b.tna - a.tna);
  cryptoYields.sort((a, b) => b.apy - a.apy);

  const MAJOR_BANKS = [
    ["NACION ARGENTINA", "Banco Nación"],
    ["PROVINCIA DE BUENOS AIRES", "Banco Provincia"],
    ["GALICIA", "Banco Galicia"],
    ["SANTANDER", "Banco Santander"],
    ["BBVA", "BBVA Argentina"],
    ["MACRO", "Banco Macro"],
    ["CIUDAD DE BUENOS AIRES", "Banco Ciudad"],
    ["CREDICOOP", "Banco Credicoop"],
    ["COMMERCIAL BANK OF CHINA", "ICBC Argentina"],
    ["PATAGONIA", "Banco Patagonia"]
  ];
  const NON_BANK_APPS = ["COCOS", "UALA"];
  const DIGITAL_BANKS = ["BRUBANK"];

  const pfLive = Array.isArray(pfList) && pfList.length > 0;
  const plazoFijoAll = (pfLive
    ? pfList
        .filter(b => b.tnaClientes > 0 && !NON_BANK_APPS.some(k => String(b.entidad || "").toUpperCase().includes(k)))
        .map(b => {
          const up = String(b.entidad || "").toUpperCase();
          const major = MAJOR_BANKS.find(([k]) => up.includes(k));
          const dig = DIGITAL_BANKS.some(k => up.includes(k));
          return {
            banco: b.entidad,
            short: major ? major[1] : b.entidad,
            grupo: major ? "grande" : (dig ? "digital" : "chico"),
            tna: Number((b.tnaClientes * 100).toFixed(2))
          };
        })
    : [
        { banco: "BANCO DE LA PROVINCIA DE BUENOS AIRES", short: "Banco Provincia", grupo: "grande", tna: 21 },
        { banco: "BANCO MACRO S.A.", short: "Banco Macro", grupo: "grande", tna: 19.5 },
        { banco: "BANCO DE LA NACION ARGENTINA", short: "Banco Nación", grupo: "grande", tna: 19.25 }
      ]
  ).sort((a, b) => b.tna - a.tna);

  const pfMajor = plazoFijoAll.filter(b => b.grupo === "grande").sort((a, b) => b.tna - a.tna);
  const pfOther = plazoFijoAll.filter(b => b.grupo !== "grande").sort((a, b) => b.tna - a.tna);
  const pfNacion = pfMajor.find(b => b.short === "Banco Nación") || pfMajor[0] || plazoFijoAll[0];
  const pfTopMajor = pfMajor[0] || plazoFijoAll[0];
  const pfTopAll = plazoFijoAll[0] || pfTopMajor;

  const infLive = Array.isArray(infList) && infList.length > 0;
  const recentInflation = infLive ? infList.slice(-6) : [{ fecha: "2026-10-31", valor: 2.2 }];
  const lastInfl = recentInflation[recentInflation.length - 1] || { fecha: "2026-10-31", valor: 2.2 };
  const last12Infl = infLive && infList.length >= 12 ? infList.slice(-12) : null;
  const inflInteranual = last12Infl
    ? Number(((last12Infl.reduce((acc, x) => acc * (1 + Number(x.valor || 0) / 100), 1) - 1) * 100).toFixed(1))
    : 33.1;
  const curYear = String(lastInfl.fecha || "2026").slice(0, 4);
  const ytdList = infLive ? infList.filter(x => String(x.fecha || "").startsWith(curYear)) : [];
  const inflAcumAnio = ytdList.length
    ? Number(((ytdList.reduce((acc, x) => acc * (1 + Number(x.valor || 0) / 100), 1) - 1) * 100).toFixed(1))
    : 26.3;

  const latamLive = Boolean(fxLatam?.rates?.MXN);
  const latam = {
    mexico: { name: "México", code: "MXN", rate: Number((fxLatam?.rates?.MXN || 19.11).toFixed(2)), banks: "SPEI (BBVA, Nu, Santander, Banorte)" },
    colombia: { name: "Colombia", code: "COP", rate: Number((fxLatam?.rates?.COP || 3437.4).toFixed(2)), banks: "Bancolombia, Nequi, Daviplata, PSE" },
    chile: { name: "Chile", code: "CLP", rate: Number((fxLatam?.rates?.CLP || 1016.6).toFixed(2)), banks: "CuentaRUT, Banco de Chile, Santander, Mach" },
    uruguay: { name: "Uruguay", code: "UYU", rate: Number((fxLatam?.rates?.UYU || 40.57).toFixed(2)), banks: "BROU, Itaú, Santander, Prex" }
  };

  return {
    rates,
    ratesLive,
    wallets: wallets.length ? wallets.slice(0, 15) : [{ id: "mp", name: "Mercado Pago (Respaldo)", tna: 18.7, topeNum: 0, limit: "Sin tope", cond: "Dato de respaldo; verificar en la app.", type: "FCI", currency: "ARS", date: "Respaldo", source: "Referencia" }],
    walletsLive: wallets.length > 0,
    cryptoYields: cryptoYields.slice(0, 8),
    plazoFijo: plazoFijoAll.slice(0, 18),
    pfMajor,
    pfOther: pfOther.slice(0, 8),
    pfNacion,
    pfTopMajor,
    pfTopAll,
    pfLive,
    recentInflation,
    lastInfl,
    inflInteranual,
    inflAcumAnio,
    infLive,
    latam,
    latamLive,
    fetchedAt: new Date().toISOString()
  };
}

// JSON seguro para incrustar dentro de <script> (evita cortar el bloque con "</script>" o "<!--" desde datos externos)
const safeJson = (v) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
// Lee un parámetro numérico de la URL: si falta o no es finito usa el valor por defecto, y lo acota a [min, max]
function qNum(sp, key, def, min, max) {
  const raw = sp ? sp.get(key) : null;
  const n = raw === null || raw === "" ? def : Number(raw);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : def));
}
const fmtArs = (n) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);
const fmtArsDec = (n) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
const fmtNum = (n) => new Intl.NumberFormat("es-AR").format(Math.round(n));
function splitDec(n) {
  const [i, d] = Number(n || 0).toFixed(2).split(".");
  return { intStr: new Intl.NumberFormat("es-AR").format(Number(i)), decStr: d };
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
:root {
  --bg-light:#f2f4f3; --surface-light:#ffffff; --surface-soft-light:#f4f6f5; --surface-hover-light:#eaf2ee;
  --text-light:#111827; --text-muted-light:#4b5563; --text-decimal-light:#6b7280;
  --border-light:rgba(17,24,39,0.1); --shadow-light:0 10px 30px rgba(17,24,39,0.04);
  --brand-light:#0e7c44; --brand-hover-light:#0a6336; --brand-soft-light:#e7f5ee; --bar-muted-light:#87bfa0; --bar-stripe-light:rgba(255,255,255,0.22);
  --warn-bg-light:#fef3c7; --warn-text-light:#92400e;
  --bg-dark:#0a0f0d; --surface-dark:#121a16; --surface-soft-dark:#19241e; --surface-hover-dark:#1f2e26;
  --text-dark:#f3f7f5; --text-muted-dark:#b2c5ba; --text-decimal-dark:#8aa093;
  --border-dark:rgba(255,255,255,0.11); --shadow-dark:0 12px 34px rgba(0,0,0,0.35);
  --brand-dark:#20b468; --brand-hover-dark:#29c977; --brand-soft-dark:rgba(32,180,104,0.16); --bar-muted-dark:#2a5b42; --bar-stripe-dark:rgba(255,255,255,0.14);
  --warn-bg-dark:rgba(217,119,6,0.22); --warn-text-dark:#fde68a;

  --bg-canvas:var(--bg-light); --surface-card:var(--surface-light); --surface-soft:var(--surface-soft-light); --surface-hover:var(--surface-hover-light);
  --text-primary:var(--text-light); --text-muted:var(--text-muted-light); --text-decimal:var(--text-decimal-light);
  --border-color:var(--border-light); --card-shadow:var(--shadow-light); --brand-color:var(--brand-light);
  --brand-hover:var(--brand-hover-light); --brand-soft:var(--brand-soft-light); --bar-muted:var(--bar-muted-light); --bar-stripe:var(--bar-stripe-light);
  --warn-bg:var(--warn-bg-light); --warn-text:var(--warn-text-light);

  @media (prefers-color-scheme: dark) {
    --bg-canvas:var(--bg-dark); --surface-card:var(--surface-dark); --surface-soft:var(--surface-soft-dark); --surface-hover:var(--surface-hover-dark);
    --text-primary:var(--text-dark); --text-muted:var(--text-muted-dark); --text-decimal:var(--text-decimal-dark);
    --border-color:var(--border-dark); --card-shadow:var(--shadow-dark); --brand-color:var(--brand-dark);
    --brand-hover:var(--brand-hover-dark); --brand-soft:var(--brand-soft-dark); --bar-muted:var(--bar-muted-dark); --bar-stripe:var(--bar-stripe-dark);
    --warn-bg:var(--warn-bg-dark); --warn-text:var(--warn-text-dark);
  }
  @supports (color: light-dark(white, black)) {
    --bg-canvas:light-dark(var(--bg-light),var(--bg-dark)); --surface-card:light-dark(var(--surface-light),var(--surface-dark));
    --surface-soft:light-dark(var(--surface-soft-light),var(--surface-soft-dark)); --surface-hover:light-dark(var(--surface-hover-light),var(--surface-hover-dark));
    --text-primary:light-dark(var(--text-light),var(--text-dark)); --text-muted:light-dark(var(--text-muted-light),var(--text-muted-dark));
    --text-decimal:light-dark(var(--text-decimal-light),var(--text-decimal-dark)); --border-color:light-dark(var(--border-light),var(--border-dark));
    --brand-color:light-dark(var(--brand-light),var(--brand-dark)); --brand-hover:light-dark(var(--brand-hover-light),var(--brand-hover-dark));
    --brand-soft:light-dark(var(--brand-soft-light),var(--brand-soft-dark)); --bar-muted:light-dark(var(--bar-muted-light),var(--bar-muted-dark));
    --bar-stripe:light-dark(var(--bar-stripe-light),var(--bar-stripe-dark)); --warn-bg:light-dark(var(--warn-bg-light),var(--warn-bg-dark)); --warn-text:light-dark(var(--warn-text-light),var(--warn-text-dark));
  }
  color-scheme:light dark; accent-color:var(--brand-color);
  --radius-card:26px; --radius-pill:999px;
  &:has(> head > meta[name="color-scheme"][content="dark"]) {
    color-scheme:dark; --bg-canvas:var(--bg-dark); --surface-card:var(--surface-dark); --surface-soft:var(--surface-soft-dark); --surface-hover:var(--surface-hover-dark);
    --text-primary:var(--text-dark); --text-muted:var(--text-muted-dark); --text-decimal:var(--text-decimal-dark); --border-color:var(--border-dark);
    --card-shadow:var(--shadow-dark); --brand-color:var(--brand-dark); --brand-hover:var(--brand-hover-dark); --brand-soft:var(--brand-soft-dark);
    --bar-muted:var(--bar-muted-dark); --bar-stripe:var(--bar-stripe-dark); --warn-bg:var(--warn-bg-dark); --warn-text:var(--warn-text-dark);
  }
  &:has(> head > meta[name="color-scheme"][content="light"]) {
    color-scheme:light; --bg-canvas:var(--bg-light); --surface-card:var(--surface-light); --surface-soft:var(--surface-soft-light); --surface-hover:var(--surface-hover-light);
    --text-primary:var(--text-light); --text-muted:var(--text-muted-light); --text-decimal:var(--text-decimal-light); --border-color:var(--border-light);
    --card-shadow:var(--shadow-light); --brand-color:var(--brand-light); --brand-hover:var(--brand-hover-light); --brand-soft:var(--brand-soft-light);
    --bar-muted:var(--bar-muted-light); --bar-stripe:var(--bar-stripe-light); --warn-bg:var(--warn-bg-light); --warn-text:var(--warn-text-light);
  }
}
.sr-only{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.theme-opt-light{display:none}.theme-opt-dark{display:inline-flex;align-items:center;justify-content:center}
@media(prefers-color-scheme:dark){:root:not(:has(> head > meta[name="color-scheme"][content="light"])) .theme-opt-light{display:inline-flex;align-items:center;justify-content:center}:root:not(:has(> head > meta[name="color-scheme"][content="light"])) .theme-opt-dark{display:none}}
:root:has(> head > meta[name="color-scheme"][content="dark"]) .theme-opt-light{display:inline-flex;align-items:center;justify-content:center}
:root:has(> head > meta[name="color-scheme"][content="dark"]) .theme-opt-dark{display:none}
:root:has(> head > meta[name="color-scheme"][content="light"]) .theme-opt-light{display:none}
:root:has(> head > meta[name="color-scheme"][content="light"]) .theme-opt-dark{display:inline-flex;align-items:center;justify-content:center}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:var(--bg-canvas);color:var(--text-primary);font-size:15px;line-height:1.55;accent-color:var(--brand-color);padding:1.25rem 1rem 4rem}
a{color:var(--brand-color);text-decoration:none;transition:all .18s ease}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--brand-color);outline-offset:2px}
.app-shell{max-inline-size:1280px;margin-inline:auto}
.top-pill-bar{background:var(--surface-card);border-radius:var(--radius-pill);border:1px solid var(--border-color);box-shadow:var(--card-shadow);padding:.6rem .9rem .6rem 1.25rem;display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-block-end:1.5rem;position:sticky;inset-block-start:.75rem;z-index:40;flex-wrap:wrap}
.brand-mark{display:inline-flex;align-items:center;gap:.6rem;font-weight:800;font-size:1.15rem;color:var(--brand-color)}
.brand-icon{inline-size:34px;block-size:34px;border-radius:50%;background:var(--brand-color);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800}
.nav-pill-group{display:flex;align-items:center;gap:.2rem;background:var(--surface-soft);padding:.3rem;border-radius:var(--radius-pill);overflow-x:auto;max-inline-size:100%}
.nav-pill-link{padding:.48rem 1rem;border-radius:var(--radius-pill);font-size:.88rem;font-weight:600;color:var(--text-muted);white-space:nowrap;border:2px solid transparent}
.nav-pill-link.is-section{background:var(--surface-card);color:var(--text-primary)}
.nav-pill-link[aria-current="page"]{background:var(--surface-card);color:var(--text-primary);border-color:var(--brand-color);font-weight:800;box-shadow:0 2px 10px rgba(0,0,0,.06)}
.top-actions{display:flex;align-items:center;gap:.5rem}
.icon-circle-btn{min-inline-size:40px;min-block-size:40px;border-radius:50%;background:var(--surface-soft);color:var(--text-primary);border:1px solid var(--border-color);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.icon-circle-btn:hover{background:var(--surface-hover);color:var(--brand-color)}
.avatar-pill{display:inline-flex;align-items:center;gap:.45rem;padding:.32rem .85rem;border-radius:var(--radius-pill);background:var(--brand-soft);color:var(--brand-color);font-weight:700;font-size:.84rem;border:1px solid transparent}
.avatar-pill[aria-current="page"]{border-color:var(--brand-color);font-weight:800}
.workspace-layout{display:grid;grid-template-columns:64px minmax(0,1fr);gap:1.35rem;align-items:start}
@media(max-width:900px){.workspace-layout{grid-template-columns:1fr}.side-rail{flex-direction:row!important;flex-wrap:wrap;justify-content:center;position:static!important}.rail-capsule{flex-direction:row!important;flex-wrap:wrap;justify-content:center;max-inline-size:100%}}
.side-rail{display:flex;flex-direction:column;gap:.9rem;position:sticky;inset-block-start:5.5rem}
.rail-capsule{background:var(--surface-card);border:1px solid var(--border-color);box-shadow:var(--card-shadow);border-radius:var(--radius-pill);padding:.45rem;display:flex;flex-direction:column;align-items:center;gap:.35rem}
.rail-btn{min-inline-size:44px;min-block-size:44px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:var(--text-muted);border:2px solid transparent}
.rail-btn.is-section{background:var(--brand-soft);color:var(--brand-color)}
.rail-btn[aria-current="page"]{background:var(--brand-color);color:#fff;border-color:var(--text-primary);box-shadow:0 6px 16px rgba(16,137,76,.32)}
.greeting-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;margin-block-end:1.35rem}
.greeting-title{font-size:clamp(1.5rem,2.8vw,2.15rem);font-weight:700;letter-spacing:-.025em}
.greeting-title .muted-name{color:var(--text-muted);font-weight:500}
.greeting-controls{display:flex;flex-wrap:wrap;align-items:center;gap:.65rem}
.white-pill-chip{background:var(--surface-card);border:1px solid var(--border-color);box-shadow:var(--card-shadow);border-radius:var(--radius-pill);padding:.55rem 1.05rem;font-size:.86rem;font-weight:600;color:var(--text-primary);display:inline-flex;align-items:center;gap:.5rem}
.live-pulse{inline-size:8px;block-size:8px;border-radius:50%;background:var(--brand-color);box-shadow:0 0 0 4px var(--brand-soft)}
.bento-top-grid{display:grid;grid-template-columns:minmax(270px,1.02fr) minmax(340px,1.48fr) minmax(270px,1.02fr);gap:1.35rem;margin-block-end:1.35rem}
@media(max-width:1120px){.bento-top-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))}}
.bento-2col{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,350px),1fr));gap:1.35rem;margin-block-end:1.35rem}
.bento-3col{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:1.1rem;margin-block:1rem}
.bento-stack{display:flex;flex-direction:column;gap:1.35rem}
.bento-card{background:var(--surface-card);border-radius:var(--radius-card);border:1px solid var(--border-color);box-shadow:var(--card-shadow);padding:1.45rem}
.card-header-row{display:flex;align-items:flex-start;justify-content:space-between;gap:.75rem;margin-block-end:1rem}
.card-title{font-size:1.05rem;font-weight:700}.card-subtitle{font-size:.86rem;color:var(--text-muted);margin-block-start:.2rem;line-height:1.45}
.meta-source{font-size:.8rem;color:var(--text-muted);margin-block-start:.65rem;line-height:1.45}
.notice-box{background:var(--warn-bg);color:var(--warn-text);border-radius:14px;padding:.85rem 1rem;font-size:.85rem;line-height:1.48;margin-block:.85rem;font-weight:500}
.info-note{background:var(--surface-soft);border:1px solid var(--border-color);border-radius:14px;padding:.8rem 1rem;font-size:.85rem;color:var(--text-muted);line-height:1.5;margin-block:.75rem}
.arrow-circle{min-inline-size:36px;min-block-size:36px;border-radius:50%;background:var(--surface-soft);color:var(--text-primary);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
.arrow-circle:hover{background:var(--brand-color);color:#fff}
.emerald-visa-card{background:linear-gradient(135deg,#1aa15a 0%,#0f8749 52%,#095b31 100%);color:#fff;border-radius:22px;padding:1.3rem;position:relative;overflow:hidden;box-shadow:0 14px 28px rgba(15,135,73,.25)}
.visa-top{display:flex;justify-content:space-between;align-items:center;margin-block-end:.85rem;font-weight:800;font-size:.86rem;gap:.5rem}
.visa-label{font-size:.82rem;opacity:.94;margin-block-end:.25rem}
.visa-amount{font-size:clamp(1.6rem,2.5vw,2.05rem);font-weight:800;letter-spacing:-.02em;margin-block-end:1rem;font-variant-numeric:tabular-nums}
.visa-footer{display:flex;justify-content:space-between;font-size:.82rem;opacity:.94;font-weight:600;gap:.5rem;flex-wrap:wrap}
.kpi-inline-row{display:flex;align-items:center;justify-content:space-between;gap:.75rem;margin-block-start:.45rem}
.kpi-value-lg{font-size:clamp(1.35rem,2.2vw,1.75rem);font-weight:800;letter-spacing:-.025em;font-variant-numeric:tabular-nums}
.kpi-value-lg .decimal-part{color:var(--text-decimal);font-weight:600}
.emerald-badge{display:inline-flex;align-items:center;padding:.3rem .75rem;border-radius:var(--radius-pill);background:var(--brand-color);color:#fff;font-size:.8rem;font-weight:700;white-space:nowrap}
.soft-badge{display:inline-flex;align-items:center;padding:.28rem .7rem;border-radius:var(--radius-pill);background:var(--brand-soft);color:var(--brand-color);font-size:.8rem;font-weight:700}
.warn-badge{display:inline-flex;align-items:center;padding:.25rem .65rem;border-radius:var(--radius-pill);background:var(--warn-bg);color:var(--warn-text);font-size:.78rem;font-weight:700}
.segmented-toggle{display:inline-flex;background:var(--surface-soft);padding:.22rem;border-radius:var(--radius-pill);gap:.2rem;flex-wrap:wrap}
.seg-btn{border:none;background:transparent;color:var(--text-muted);padding:.42rem .88rem;border-radius:var(--radius-pill);font-size:.82rem;font-weight:700;cursor:pointer;font-family:inherit;min-block-size:32px}
.seg-btn.active{background:var(--brand-color);color:#fff}
.hatched-chart{display:grid;grid-template-columns:repeat(4,1fr);align-items:end;gap:.85rem;block-size:180px;padding-block:2rem .4rem}
.chart-col{display:flex;flex-direction:column;align-items:center;gap:.55rem;block-size:100%;justify-content:flex-end;position:relative}
.chart-bar{inline-size:100%;max-inline-size:56px;border-radius:999px;background-color:var(--bar-muted);background-image:repeating-linear-gradient(-45deg,transparent,transparent 6px,var(--bar-stripe) 6px,var(--bar-stripe) 11px);position:relative}
.chart-bar.is-peak{background-color:var(--brand-color);box-shadow:0 10px 22px rgba(16,137,76,.28)}
.chart-peak-dot{position:absolute;inset-block-start:-7px;inset-inline-start:50%;transform:translateX(-50%);inline-size:14px;block-size:14px;border-radius:50%;background:var(--brand-color);border:3px solid var(--surface-card)}
.chart-tooltip{position:absolute;inset-block-start:-36px;inset-inline-start:50%;transform:translateX(-50%);background:var(--brand-color);color:#fff;font-size:.76rem;font-weight:700;padding:.2rem .58rem;border-radius:var(--radius-pill);white-space:nowrap}
.chart-label{font-size:.78rem;font-weight:700;color:var(--text-muted);text-align:center}
.dual-action-pill{display:grid;grid-template-columns:1fr 1fr;background:var(--surface-soft);padding:.28rem;border-radius:var(--radius-pill);gap:.25rem;margin-block-start:.65rem}
.dual-btn-primary{background:var(--brand-color);color:#fff;border-radius:var(--radius-pill);padding:.62rem .9rem;text-align:center;font-size:.86rem;font-weight:700}
.dual-btn-secondary{background:var(--surface-card);color:var(--text-primary);border-radius:var(--radius-pill);padding:.62rem .9rem;text-align:center;font-size:.86rem;font-weight:700}
.calc-input-row{display:flex;align-items:center;gap:.65rem;background:var(--surface-soft);border:1px solid var(--border-color);border-radius:16px;padding:.5rem .9rem;margin-block:.45rem}
.calc-input-row input,.calc-input-row select{border:none;background:transparent;color:var(--text-primary);font-family:inherit;font-size:1.06rem;font-weight:700;inline-size:100%;outline:none}
.inline-tna-input{inline-size:82px;padding:.3rem .5rem;border-radius:10px;border:1px solid var(--border-color);background:var(--surface-soft);color:var(--brand-color);font-weight:800;font-family:inherit;font-size:.9rem;text-align:right}
.cta-full{display:inline-flex;align-items:center;justify-content:center;inline-size:100%;min-block-size:42px;padding:.82rem 1.2rem;border-radius:var(--radius-pill);background:var(--brand-color);color:#fff;font-weight:700;font-size:.92rem;margin-block-start:.75rem;border:none;cursor:pointer;font-family:inherit}
.cta-outline{background:var(--surface-soft);color:var(--text-primary);border:1px solid var(--border-color)}
.copy-wrap{display:inline-flex;align-items:center;gap:.55rem;position:relative;flex-wrap:wrap}
.copy-tip{font-size:.8rem;font-weight:700;color:var(--brand-color);background:var(--brand-soft);padding:.22rem .65rem;border-radius:var(--radius-pill);opacity:0;transition:opacity .16s ease;pointer-events:none}
.copy-btn[data-copied] + .copy-tip,.copy-btn[data-failed] + .copy-tip{opacity:1}
.copy-btn[data-failed] + .copy-tip{background:var(--warn-bg);color:var(--warn-text)}
.table-wrapper{overflow:auto;max-inline-size:100%;container-type:inline-size;margin-block-start:.75rem}
table{inline-size:100%;border-collapse:separate;border-spacing:0}
thead th{font-size:.84rem;font-weight:600;color:var(--text-muted);text-align:start;padding:.75rem;border-block-end:1px solid var(--border-color)}
tbody th,tbody td{padding:.85rem .75rem;border-block-end:1px solid var(--border-color);font-size:.9rem;text-align:start;font-variant-numeric:tabular-nums}
.status-pill{display:inline-flex;align-items:center;gap:.4rem;padding:.28rem .7rem;border-radius:var(--radius-pill);background:var(--brand-soft);color:var(--brand-color);font-size:.8rem;font-weight:700}
.status-dot{inline-size:7px;block-size:7px;border-radius:50%;background:var(--brand-color)}
.link-chip-grid{display:flex;flex-wrap:wrap;gap:.55rem;margin-block-start:.85rem}
.link-chip{padding:.5rem .95rem;background:var(--surface-soft);border:1px solid var(--border-color);border-radius:var(--radius-pill);font-size:.86rem;font-weight:600;color:var(--text-primary)}
.link-chip:hover{background:var(--brand-color);color:#fff}
.service-tile{background:var(--surface-soft);border:1px solid var(--border-color);border-radius:20px;padding:1.05rem 1.15rem;display:flex;flex-direction:column;gap:.4rem;color:inherit}
.service-tile:hover{background:var(--surface-card);border-color:var(--brand-color);transform:translateY(-2px)}
.alt-row{display:flex;align-items:center;justify-content:space-between;padding:.72rem .95rem;border-radius:14px;background:var(--surface-soft);border:1px solid var(--border-color);font-size:.88rem;margin-block-start:.55rem;gap:.65rem;flex-wrap:wrap}
.del-btn{border:none;background:transparent;color:var(--text-muted);cursor:pointer;font-size:.88rem;padding:.2rem .45rem;border-radius:8px;min-inline-size:28px;min-block-size:28px}
.del-btn:hover{color:#dc2626;background:rgba(220,38,38,.1)}
.prose-block p{margin-block:.65rem;color:var(--text-primary);line-height:1.65}
.prose-block h2{font-size:1.18rem;margin-block:1.25rem .45rem}
.prose-block ul{margin-inline-start:1.25rem;margin-block:.5rem}
.prose-block li{margin-block:.35rem}
.site-footer{margin-block-start:2rem;padding:1.5rem;background:var(--surface-card);border-radius:var(--radius-card);border:1px solid var(--border-color);font-size:.85rem;color:var(--text-muted);display:flex;flex-direction:column;gap:1rem}
.footer-links{display:flex;flex-wrap:wrap;gap:.85rem;font-weight:600}
@container(width < 600px){table,thead,tbody,tr,th,td{display:block}thead{display:none}tr{margin-block-end:.8rem;border:1px solid var(--border-color);border-radius:14px;padding:.55rem}}
`;

function layout({ title, desc, path, nav = "dashboard", g1 = "Cotizaciones Hoy", g2 = "en Argentina", market, body, schemaJson, noindex = false, lead = null }) {
  const { rates, ratesLive, lastInfl, inflInteranual } = market;
  const oficialTime = fmtArtTime(rates.oficial.fecha);
  const criptoTime = fmtArtTime(rates.cripto.fecha);
  const inflLabel = fmtMonthLabel(lastInfl.fecha);
  const canonicalUrl = SITE_URL + (path === "/index.html" ? "/" : path);
  const faviconSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='18' fill='%230e7c44'/%3E%3Ctext x='32' y='44' font-size='36' font-weight='800' text-anchor='middle' fill='white' font-family='system-ui,sans-serif'%3E$%3C/text%3E%3C/svg%3E";
  const defaultSchema = schemaJson || {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: title,
    url: canonicalUrl,
    applicationCategory: "FinanceApplication",
    operatingSystem: "All",
    inLanguage: "es-AR",
    publisher: {
      "@type": "Organization",
      name: MON.siteName,
      url: SITE_URL + "/"
    },
    offers: { "@type": "Offer", price: "0", priceCurrency: "ARS" }
  };

  const navs = [
    ["dashboard", "Dashboard", "/"],
    ["cuotas", "Cuotas vs. Contado", "/calculadora-cuotas-vs-contado.html"],
    ["billeteras", "Tasas y TNA", "/billeteras-virtuales-hoy.html"],
    ["nacionales", "Plazo Fijo y Sueldos", "/calculadora-plazo-fijo-vs-dolar.html"],
    ["laboral", "Sueldo y despido", "/calculadora-sueldo-neto.html"],
    ["freelance", "Freelancers", "/freelance/cobrar-payoneer-argentina.html"],
    ["monotributo", "Monotributo", "/calculadora-monotributo-categorias.html"]
  ];

  const railPrimary = [
    ["/", "Dashboard principal", "⊞", "dashboard"],
    ["/calculadora-cuotas-vs-contado.html", "Calculadora Cuotas vs. Contado", "⚖️", "cuotas"],
    ["/billeteras-virtuales-hoy.html", "Ranking Billeteras y TNA propia", "📈", "billeteras"],
    ["/calculadora-plazo-fijo-vs-dolar.html", "Plazo Fijo BCRA, Alquileres y Aguinaldo", "🏦", "nacionales"],
    ["/calculadora-monotributo-categorias.html", "Diagnóstico de categoría de Monotributo", "🧾", "monotributo"],
    ["/calculadora-indemnizacion-despido.html", "Sueldo neto, indemnización y vacaciones", "💼", "laboral"]
  ];
  const railSecondary = [
    ...(MON.muro.enabled ? [["/muro.html", "El Muro del Dólar", "🧱", "muro"]] : []),
    ["/freelance/cobrar-payoneer-argentina.html", "Simuladores para Freelancers", "💳", "freelance"],
    ["/latam/index.html", "Conversores Latinoamérica", "🌎", "latam"],
    ["/widget.html", "Widget embebible para sitios web", "🧩", "widget"],
    ["/metodologia.html", "Metodología, fuentes y fórmulas", "📖", "legal"]
  ];

  const robotsMeta = noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">';

  return `<!DOCTYPE html><html lang="es-AR"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
${robotsMeta}
<link rel="icon" type="image/svg+xml" href="${faviconSvg}">
<link rel="alternate" type="application/rss+xml" title="${escHtml(MON.siteName)} RSS" href="${SITE_URL}/feed.xml">
<script>try{document.querySelector('meta[name="color-scheme"]').content=localStorage.getItem("color-scheme")??"light dark";}catch(e){} window.__RATES__ = ${safeJson(rates)};</script>
<title>${escHtml(title)}</title>
<meta name="description" content="${escHtml(desc)}">
<link rel="canonical" href="${canonicalUrl}">
<meta property="og:site_name" content="${escHtml(MON.siteName)}">
<meta property="og:title" content="${escHtml(title)}">
<meta property="og:description" content="${escHtml(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonicalUrl}">
<meta property="og:image" content="${SITE_URL}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escHtml(title)}">
<meta name="twitter:description" content="${escHtml(desc)}">
<meta name="twitter:image" content="${SITE_URL}/og-image.png">
<script type="application/ld+json">${safeJson(defaultSchema)}</script>
<style>${CSS}</style>${EXTRA_CSS}${adsenseHead()}</head><body>
<div class="app-shell">
  <header class="top-pill-bar">
    <a href="/" class="brand-mark"><span class="brand-icon" aria-hidden="true">$</span><span>${escHtml(MON.siteName)}</span></a>
    <nav class="nav-pill-group" aria-label="Principal">${navs.map(([id, l, h]) => {
      const exact = path === h || (h === "/" && path === "/index.html");
      const cur = exact ? ' aria-current="page"' : '';
      const cls = !exact && nav === id ? "nav-pill-link is-section" : "nav-pill-link";
      return `<a href="${h}" class="${cls}"${cur}>${l.trim()}</a>`;
    }).join("")}</nav>
    <div class="top-actions">
      <button type="button" id="theme-toggle-btn" class="icon-circle-btn" aria-label="Alternar modo claro u oscuro" title="Alternar modo claro u oscuro">
        <span class="theme-opt-light" aria-hidden="true">☀️</span>
        <span class="theme-opt-dark" aria-hidden="true">🌙</span>
      </button>
      <a href="/feed.xml" class="icon-circle-btn" aria-label="Suscribirse al Feed RSS de cotizaciones" title="Feed RSS">
        <span aria-hidden="true">📡</span>
      </a>
      ${MON.muro.enabled ? `<a href="/muro.html" class="avatar-pill"${path === "/muro.html" ? ' aria-current="page"' : ''} style="background:var(--brand-color);color:#fff">🧱 Muro del Dólar</a>` : `<a href="/kit-financiero-pro.html" class="avatar-pill"${path === "/kit-financiero-pro.html" ? ' aria-current="page"' : ''} style="background:var(--brand-color);color:#fff">Planilla Pro</a>`}
    </div>
  </header>
  <div class="workspace-layout">
    <aside class="side-rail" aria-label="Accesos rápidos">
      <nav class="rail-capsule" aria-label="Calculadoras principales">
        ${railPrimary.map(([h, label, icon, sec]) => {
          const exact = path === h;
          const cur = exact ? ' aria-current="page"' : '';
          const cls = !exact && nav === sec ? "rail-btn is-section" : "rail-btn";
          return `<a href="${h}" class="${cls}" aria-label="${label}" title="${label}"${cur}><span aria-hidden="true">${icon}</span></a>`;
        }).join("")}
      </nav>
      <nav class="rail-capsule" aria-label="Recursos y transparencia">
        ${railSecondary.map(([h, label, icon, sec]) => {
          const exact = path === h;
          const cur = exact ? ' aria-current="page"' : '';
          const cls = !exact && nav === sec ? "rail-btn is-section" : "rail-btn";
          return `<a href="${h}" class="${cls}" aria-label="${label}" title="${label}"${cur}><span aria-hidden="true">${icon}</span></a>`;
        }).join("")}
      </nav>
    </aside>
    <main>
      <div class="greeting-row">
        <h1 class="greeting-title">${escHtml(g1)} <span class="muted-name">${escHtml(g2)}</span></h1>
        <div class="greeting-controls">
          <span class="white-pill-chip" title="Cotización DolarApi Oficial: ${oficialTime}">
            <span class="live-pulse" aria-hidden="true"></span>
            <span>Oficial <strong>${fmtArsDec(rates.oficial.venta)}</strong> · MEP <strong>${fmtArsDec(rates.bolsa.venta)}</strong></span>
          </span>
          <span class="white-pill-chip" title="Dato mensual publicado por INDEC">IPC INDEC (${inflLabel}): <strong>${lastInfl.valor}%</strong> (${inflInteranual}% i.a.)</span>
        </div>
      </div>
      ${body}
      ${lead ? (MON.muro.enabled ? muroPromo() : kitPromo()) : ""}
      <footer class="site-footer">
        <div>
          <strong>${escHtml(MON.siteName)}</strong> · Herramienta independiente e informativa con datos públicos verificables:
          DolarApi.com (Oficial ${ratesLive ? oficialTime : "respaldo"} · Cripto ${ratesLive ? criptoTime : "respaldo"}),
          BCRA Régimen Informativo, CAFCI / ArgentinaDatos e INDEC (IPC ${inflLabel}).
          Los resultados son estimaciones orientativas y <strong>no constituyen asesoramiento financiero, cambiario ni impositivo</strong>.
          Divulgación: algunos enlaces hacia plataformas financieras o plantillas descargables pueden generar apoyo comercial sin alterar jamás el orden objetivo de tasas ni cálculos.
        </div>
        <nav class="footer-links" aria-label=" Institucional y legal">
          <a href="/">Dashboard</a>
          <a href="/calculadora-cuotas-vs-contado.html">Cuotas vs. Contado</a>
          <a href="/billeteras-virtuales-hoy.html">Billeteras y TNA</a>
          <a href="/calculadora-plazo-fijo-vs-dolar.html">Plazo Fijo BCRA</a>
          <a href="/calculadora-alquiler-icl-ipc.html">Alquileres IPC</a>
          <a href="/calculadora-aguinaldo-sac.html">Aguinaldo SAC</a>
          <a href="/calculadora-sueldo-neto.html">Sueldo neto</a>
          <a href="/calculadora-indemnizacion-despido.html">Indemnización por despido</a>
          <a href="/calculadora-vacaciones.html">Vacaciones</a>
          <a href="/calculadora-monotributo-categorias.html">Categoría Monotributo</a>
          ${MON.muro.enabled ? `<a href="/muro.html">Muro del Dólar</a>` : ""}
          <a href="/widget.html">Widget Gratis</a>
          <a href="/api/cotizaciones.json">API JSON</a>
          <a href="/metodologia.html">Metodología y Fuentes</a>
          <a href="/sobre-nosotros.html">Quiénes Somos y Contacto</a>
          <a href="/privacidad.html">Privacidad</a>
          <a href="/terminos.html">Términos y Riesgos</a>
          <a href="/sitemap.xml">Sitemap</a>
        </nav>
      </footer>
    </main>
  </div>
</div>
<script>
(function(){
  const m=document.querySelector('meta[name="color-scheme"]'),b=document.getElementById('theme-toggle-btn');
  if(m&&b){
    const sys=()=>matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';
    const st=()=>{try{const v=localStorage.getItem('color-scheme');return v==='light'||v==='dark'?v:null}catch{return null}};
    b.addEventListener('click',()=>{
      const t=(st()||sys())==='dark'?'light':'dark';
      if(t===sys()){try{localStorage.removeItem('color-scheme')}catch{}m.content='light dark';}
      else{try{localStorage.setItem('color-scheme',t)}catch{}m.content=t;}
    });
  }
  const copyTimers=new WeakMap();
  let lastCopyMsg='';
  function legacyCopy(text){
    const prev=document.activeElement;
    const f=Object.assign(document.createElement('textarea'),{value:text});
    f.setAttribute('readonly','');
    f.style.cssText='position:fixed;inset-block-start:0;opacity:0';
    document.body.append(f);f.select();
    try{return document.execCommand('copy');}finally{f.remove();if(prev&&prev.focus)prev.focus({preventScroll:true});}
  }
  function reportCopy(btn,ok){
    const tip=btn.nextElementSibling;
    clearTimeout(copyTimers.get(btn));
    btn.removeAttribute('data-copied');btn.removeAttribute('data-failed');
    let msg=ok?'¡Copiado!':'Error al copiar';
    if(msg===lastCopyMsg)msg+='\\u00A0';
    lastCopyMsg=msg;
    if(tip&&tip.getAttribute('role')==='status'){
      tip.textContent='';
      void btn.offsetWidth;
      btn.setAttribute(ok?'data-copied':'data-failed','');
      requestAnimationFrame(()=>{tip.textContent=msg;});
      copyTimers.set(btn,setTimeout(()=>{btn.removeAttribute('data-copied');btn.removeAttribute('data-failed');tip.textContent='';},2200));
    }
  }
  async function execCopy(btn,target){
    if(!target)return;
    const text=target.matches('input, textarea')?target.value:(target.innerText||target.textContent||'').trim();
    if(!text)return;
    try{
      try{await navigator.clipboard.writeText(text);}catch{if(!legacyCopy(text))throw new Error('copy');}
      reportCopy(btn,true);
    }catch{reportCopy(btn,false);}
  }
  if('CommandEvent' in window){
    document.addEventListener('command',(ev)=>{
      if(ev.command==='--copy')execCopy(ev.source,ev.target);
    },true);
  }else{
    document.addEventListener('click',(ev)=>{
      if(ev.defaultPrevented)return;
      const btn=ev.target.closest('button[command="--copy"]');
      if(!btn)return;
      const target=document.getElementById(btn.getAttribute('commandfor'));
      if(target)execCopy(btn,target);
    });
  }
})();
</script></body></html>`;
}

function renderHome(market, searchParams) {
  const { rates, ratesLive, wallets, pfTopMajor, pfTopAll, pfNacion, lastInfl, inflInteranual, inflAcumAnio } = market;
  const initUsd = qNum(searchParams, "usd", 100, 1, 1000000);
  const initIva = searchParams?.get("iva") === "21" ? 21 : 0;

  // 4 escenarios reales post-cepo en Argentina (incluyendo cancelar resumen en USD al Oficial / MEP)
  const ivaFactor = initIva / 100;
  const ofArs = Math.round(initUsd * rates.oficial.venta * (1 + ivaFactor));
  const mepArs = Math.round(initUsd * rates.bolsa.venta * (1 + ivaFactor));
  const crArs = Math.round(initUsd * rates.cripto.venta * (1 + ivaFactor));
  // Percepción ARCA 30% e IVA 21% se calculan aditivamente sobre el importe neto (Base * (1 + 0.30 + iva))
  const tjRateEff = rates.oficial.venta * (1 + 0.30 + ivaFactor);
  const tjArs = Math.round(initUsd * tjRateEff);

  const saveBest = Math.max(0, tjArs - ofArs);
  const pctBest = tjArs > 0 ? Math.round((saveBest / tjArs) * 100) : 23;

  const topWallet = wallets[0] || { name: "Billetera ref.", tna: 19, limit: "Ver condiciones", date: "" };
  const inflLabel = fmtMonthLabel(lastInfl.fecha);

  const ofR = Math.max(42, Math.round((ofArs / tjArs) * 100));
  const meR = Math.max(45, Math.round((mepArs / tjArs) * 100));
  const crR = Math.max(48, Math.round((crArs / tjArs) * 100));

  const quoteRows = [
    ["Dólar Oficial (Banco / Homebanking)", rates.oficial.compra, rates.oficial.venta, fmtArtTime(rates.oficial.fecha), "Para comprar USD y cancelar el resumen en dólares sin percepción 30%"],
    ["Dólar MEP (Bolsa)", rates.bolsa.compra, rates.bolsa.venta, fmtArtTime(rates.bolsa.fecha), "Alternativa bursátil legal para acreditar USD en cuenta bancaria"],
    ["Dólar Blue (Informal)", rates.blue.compra, rates.blue.venta, fmtArtTime(rates.blue.fecha), "Referencia del mercado informal"],
    ["Dólar Cripto (USDT / USDC)", rates.cripto.compra, rates.cripto.venta, fmtArtTime(rates.cripto.fecha), "Operativa 24/7 en apps cripto sin pasar por resumen bancario"],
    ["Dólar Tarjeta (Oficial + 30% ARCA)", rates.tarjeta.compra, rates.tarjeta.venta, fmtArtTime(rates.tarjeta.fecha), "Pagar resumen en pesos; el 30% es anticipo de Ganancias/BB.PP. recuperable"]
  ].map(([lbl, cmp, vta, ts, note]) =>
    `<tr><th><strong>${lbl}</strong><div class="card-subtitle">${note}</div></th><td>${fmtArsDec(cmp)}</td><td><strong>${fmtArsDec(vta)}</strong></td><td><span class="card-subtitle">${ratesLive ? ts : "Respaldo"}</span></td></tr>`
  ).join("");

  const serviceRows = SERVICES.slice(0, 6).map(([slug, name, cat, usd, note, mode]) => {
    // En servicios digitales alcanzados por ARCA, suele aplicar 21% IVA digital sobre base neta
    const isDig = mode === "ars_local" || cat === "Streaming" || cat === "Gaming" || cat === "IA & SaaS";
    const ivaS = isDig ? 0.21 : 0;
    const bestOf = Math.round(usd * rates.oficial.venta * (1 + ivaS));
    const criptoTot = Math.round(usd * rates.cripto.venta);
    const tarjTot = Math.round(usd * rates.oficial.venta * (1 + 0.30 + ivaS));
    const modeLabel = mode === "ars_local" ? "Publica plan local en ARS · Escenario USD" : "Ejemplo orientativo en USD";
    return `<tr>
      <th><a href="/calculadora/${slug}.html" style="color:inherit"><strong>${name}</strong><div class="card-subtitle">${modeLabel}</div></a></th>
      <td>US$ ${usd}</td>
      <td><strong style="color:var(--brand-color)">${fmtArs(bestOf)}</strong><div class="card-subtitle">${isDig ? "Incl. 21% IVA est." : "Sin perc. 30%"}</div></td>
      <td>${fmtArs(criptoTot)}<div class="card-subtitle">App cripto*</div></td>
      <td style="color:var(--text-muted)">${fmtArs(tarjTot)}<div class="card-subtitle">Oficial +30%${isDig ? " +21% IVA" : ""}</div></td>
    </tr>`;
  }).join("");

  const tiles = SERVICES.slice(0, 9).map(([slug, name, cat, usd, note, mode]) => {
    const tag = mode === "ars_local" ? "Publica en ARS · Escenario USD" : "Ejemplo US$ " + usd;
    return `<a href="/calculadora/${slug}.html" class="service-tile"><span class="soft-badge">${cat}</span><strong>${name}</strong><span class="card-subtitle">${tag} · Desde <strong style="color:var(--brand-color)">${fmtArs(Math.round(usd * rates.oficial.venta))}</strong> (USD en cuenta)</span></a>`;
  }).join("");

  const fChips = FREELANCE.map(([s, n]) => `<a class="link-chip" href="/freelance/${s}.html">${n}</a>`).join("");
  const aChips = CORE_USD_AMOUNTS.map(a => `<a class="link-chip" href="/cuanto-es/${a}-dolares-a-pesos.html">US$ ${fmtNum(a)}</a>`).join("");

  const shareTextInit = `Comparativa en DólarAhorro AR para US$ ${initUsd}: Pagando resumen en USD al Oficial = ${fmtArs(ofArs)} | MEP = ${fmtArs(mepArs)} | Cripto = ${fmtArs(crArs)} | Tarjeta en ARS (+30% anticipo ARCA) = ${fmtArs(tjArs)}. Simulá gratis en ${SITE_URL}/?usd=${initUsd}&iva=${initIva}`;

  const body = `
  <!-- Resumen Ejecutivo del Día -->
  <div class="info-note" style="display:flex;flex-wrap:wrap;gap:.85rem;align-items:center;justify-content:space-between;margin-top:0;margin-bottom:1.15rem">
    <div>
      <strong style="color:var(--text-primary)">📌 Resumen del día:</strong>
      Para consumos en dólares, la vía bancaria más económica hoy es <strong>cancelar el resumen con USD en cuenta comprados al Oficial (${fmtArsDec(rates.oficial.venta)}) o MEP (${fmtArsDec(rates.bolsa.venta)})</strong> antes del vencimiento, evitando el 30% de percepción ARCA (que en pesos funciona como anticipo impositivo recuperable). En pesos a la vista lidera <strong>${escHtml(topWallet.name)} (${topWallet.tna}% TNA, ${escHtml(topWallet.limit)})</strong> y en los 10 bancos principales <strong>${escHtml(pfTopMajor.short)} (${pfTopMajor.tna}% TNA)</strong>.
    </div>
  </div>

  <!-- Buscador Instantáneo Universal -->
  <div class="bento-card" style="margin-bottom:1.35rem;padding:1rem 1.35rem">
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:.85rem;justify-content:space-between">
      <div style="flex:1;min-width:240px">
        <div class="calc-input-row" style="margin:0">
          <span aria-hidden="true">🔍</span>
          <input id="global-search" type="search" placeholder="Buscá cualquier calculadora: Steam, Netflix, Cuotas, Aguinaldo, Payoneer o un monto en USD (ej: 350)..." aria-label="Buscar calculadora o monto en dólares">
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:.45rem">
        <a href="/calculadora-cuotas-vs-contado.html" class="emerald-badge">Cuotas vs. Contado</a>
        <a href="/billeteras-virtuales-hoy.html" class="soft-badge">+ Mi TNA Propia</a>
        <a href="/calculadora-plazo-fijo-vs-dolar.html" class="soft-badge">Plazo Fijo Bancos</a>
      </div>
    </div>
    <div id="search-results" class="link-chip-grid" style="display:none;margin-top:.75rem"></div>
  </div>

  <div class="bento-top-grid">
    <div class="bento-stack">
      <div class="bento-card">
        <div class="card-header-row">
          <div><div class="card-title">Mejor Opción Legal Estimada</div><div class="card-subtitle">Cancelar resumen en USD (Dólar Oficial)</div></div>
          <a href="/metodologia.html" class="arrow-circle" aria-label="Ver metodología impositiva" title="Metodología">↗</a>
        </div>
        <div class="emerald-visa-card">
          <div class="visa-top"><span>RESUMEN EN USD · OFICIAL</span><span>SIN PERC. 30%</span></div>
          <div class="visa-label" id="home-best-sub">Pagando con dólares en cuenta antes del vencimiento</div>
          <div class="visa-amount" id="home-oficial-tot">${fmtArs(ofArs)}</div>
          <div class="visa-footer"><span>Oficial: ${fmtArsDec(rates.oficial.venta)}</span><span id="home-usd-badge">US$ ${initUsd.toFixed(2)}</span></div>
        </div>
        <div class="alt-row"><span><strong>Dólar MEP</strong> (${fmtArsDec(rates.bolsa.venta)})</span><strong id="home-mep-tot">${fmtArs(mepArs)}</strong></div>
        <div class="alt-row"><span><strong>Dólar Cripto</strong> (${fmtArsDec(rates.cripto.venta)})</span><strong id="home-cripto-tot">${fmtArs(crArs)}</strong></div>
        <div class="alt-row"><span><strong>Tarjeta en ARS</strong> (+30% anticipo ARCA*)</span><strong id="home-tarj-tot" style="color:var(--text-muted)">${fmtArs(tjArs)}</strong></div>
      </div>
      <div class="bento-card">
        <div class="card-subtitle">Diferencia máx. vs. pagar el resumen en pesos</div>
        <div class="kpi-inline-row"><div class="kpi-value-lg" id="home-ahorro-val">+${fmtArs(saveBest)}</div><span class="emerald-badge" id="home-pct-badge">-${pctBest}%</span></div>
        <p class="meta-source">*El 30% sobre tarjeta en pesos es un <strong>anticipo de Ganancias o Bienes Personales</strong>; quienes no están alcanzados pueden tramitar su devolución anual ante ARCA.</p>
      </div>
    </div>

    <div class="bento-card">
      <div class="card-header-row">
        <div><div class="card-title">Simulador de Pago en Moneda Extranjera</div><div class="card-subtitle">Compará las 4 vías reales e incluí IVA digital si corresponde</div></div>
        <div class="segmented-toggle" id="home-amt-toggle"><button type="button" class="seg-btn ${initUsd === 100 ? "active" : ""}" onclick="setH(100,this)">US$ 100</button><button type="button" class="seg-btn ${initUsd === 500 ? "active" : ""}" onclick="setH(500,this)">US$ 500</button></div>
      </div>
      <div class="hatched-chart" aria-hidden="true">
        <div class="chart-col"><div class="chart-bar is-peak" id="bar-of" style="height:${ofR}%"><span class="chart-peak-dot"></span><span class="chart-tooltip" id="home-tip">-${pctBest}%</span></div><span class="chart-label" style="color:var(--brand-color)">USD OFICIAL</span></div>
        <div class="chart-col"><div class="chart-bar" id="bar-mep" style="height:${meR}%"></div><span class="chart-label">USD MEP</span></div>
        <div class="chart-col"><div class="chart-bar" id="bar-cr" style="height:${crR}%"></div><span class="chart-label">CRIPTO</span></div>
        <div class="chart-col"><div class="chart-bar" style="height:100%"></div><span class="chart-label">TARJETA ARS</span></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:.65rem;margin-top:.75rem">
        <div><label class="card-subtitle" for="home-usd">Monto del consumo (USD):</label><div class="calc-input-row"><strong>US$</strong><input id="home-usd" type="number" value="${initUsd}" min="1" step="1" oninput="calcH()"></div></div>
        <div><label class="card-subtitle" for="home-perc">Anticipo ARCA en ARS (%):</label><div class="calc-input-row"><input id="home-perc" type="number" value="30" step="1" min="0" max="100" oninput="calcH()"><strong>%</strong></div></div>
      </div>
      <div style="margin-top:.55rem">
        <span class="card-subtitle" style="display:block;margin-bottom:.3rem">¿Aplica IVA Servicios Digitales (21% sobre base neta, ej. streaming/apps)?</span>
        <div class="segmented-toggle" id="home-iva-toggle">
          <button type="button" class="seg-btn ${initIva === 0 ? "active" : ""}" data-iva="0" onclick="setHomeIva(0,this)">Sin IVA digital (viajes / bienes)</button>
          <button type="button" class="seg-btn ${initIva === 21 ? "active" : ""}" data-iva="21" onclick="setHomeIva(21,this)">+21% IVA Servicios Digitales</button>
        </div>
      </div>
      <p class="meta-source" id="home-tax-explain">Nota fiscal: en ARCA el 30% de percepción y el 21% de IVA digital se calculan de forma aditiva sobre el importe neto (no se multiplican entre sí). Pueden aplicar IIBB provinciales (1%–2%) según jurisdicción.</p>
      <textarea id="home-share-text" class="sr-only" readonly>${escHtml(shareTextInit)}</textarea>
      <div style="display:flex;gap:.55rem;margin-top:.75rem;flex-wrap:wrap;align-items:center">
        <button type="button" class="seg-btn" style="background:var(--surface-soft);color:var(--text-primary)" onclick="shareHomeCalc()">Compartir en WhatsApp →</button>
        <span class="copy-wrap">
          <button type="button" class="seg-btn copy-btn" style="background:var(--surface-soft);color:var(--text-primary)" command="--copy" commandfor="home-share-text">Copiar enlace y resultado</button>
          <span class="copy-tip" role="status"></span>
        </span>
      </div>
    </div>

    <div class="bento-stack">
      <div class="bento-card">
        <div class="card-header-row" style="margin-bottom:.4rem"><div><div class="card-title">Tasas e Inflación de Referencia</div><div class="card-subtitle">Fuentes: BCRA, ArgentinaDatos e INDEC</div></div><a href="/billeteras-virtuales-hoy.html" class="arrow-circle" aria-label="Ver todas las tasas TNA">↗</a></div>
        <div class="alt-row" style="margin-top:0">
          <div><strong>${escHtml(topWallet.name)}</strong><div class="card-subtitle">${escHtml(topWallet.limit)} · ${escHtml(topWallet.date)}</div></div>
          <span class="emerald-badge">${topWallet.tna}% TNA</span>
        </div>
        <div class="alt-row">
          <div><strong>Plazo Fijo 10 Grandes Bancos</strong><div class="card-subtitle">${escHtml(pfTopMajor.short)} (${pfTopMajor.tna}%) · Nación (${pfNacion.tna}%)</div></div>
          <span class="soft-badge">${pfTopMajor.tna}% TNA</span>
        </div>
        <div class="alt-row">
          <div><strong>Máximo BCRA (Bancos chicos)</strong><div class="card-subtitle">${escHtml(pfTopAll.short)} · Garantía SEDESA</div></div>
          <span class="soft-badge">${pfTopAll.tna}% TNA</span>
        </div>
        <div class="alt-row">
          <div><strong>IPC INDEC (${inflLabel})</strong><div class="card-subtitle">Interanual ${inflInteranual}% · Acum. año ${inflAcumAnio}%</div></div>
          <span class="soft-badge">${lastInfl.valor}% mes</span>
        </div>
        <div class="dual-action-pill"><a href="/billeteras-virtuales-hoy.html" class="dual-btn-primary">Ranking TNA ↑</a><a href="/calculadora-cuotas-vs-contado.html" class="dual-btn-secondary">Cuotas vs. Contado</a></div>
      </div>
    </div>
  </div>

  <!-- Tabla de Cotizaciones con Hora y Fuente Individual -->
  <div class="bento-card" style="margin-bottom:1.35rem">
    <div class="card-header-row">
      <div>
        <div class="card-title">Cotizaciones del Dólar con Hora Individual por Fuente</div>
        <div class="card-subtitle">Fuente pública: DolarApi.com. Cada mercado actualiza en su propio horario operativo (bancario 10–15 h ART; cripto 24/7).</div>
      </div>
      <a href="/api/cotizaciones.json" class="soft-badge">API JSON</a>
    </div>
    <div class="table-wrapper" tabindex="0" role="region" aria-label="Cotizaciones del dólar y horario de actualización">
      <table>
        <thead><tr><th>Tipo de Cambio</th><th>Compra</th><th>Venta</th><th>Última Actualización</th></tr></thead>
        <tbody>${quoteRows}</tbody>
      </table>
    </div>
  </div>

  <div class="bento-card" style="margin-bottom:1.35rem">
    <div class="card-header-row">
      <div>
        <div class="card-title">Ejemplos de Servicios Digitales (Comparativa con IVA Estimado)</div>
        <div class="card-subtitle">Netflix y Spotify publican abonos locales en ARS antes de impuestos; en Steam cada desarrollador fija precios regionales. En servicios digitales del exterior suele aplicar 21% de IVA digital.</div>
      </div>
      <a href="/calculadora/dolar-steam.html" class="arrow-circle" aria-label="Ver simuladores por servicio">↗</a>
    </div>
    <div class="table-wrapper" tabindex="0" role="region" aria-label="Comparativa de servicios digitales">
      <table>
        <thead><tr><th>Servicio (Escenario)</th><th>Monto Base</th><th>USD en Cuenta (Oficial)</th><th>App Cripto*</th><th>Tarjeta en ARS</th></tr></thead>
        <tbody>${serviceRows}</tbody>
      </table>
    </div>
    <p class="meta-source">*Algunas tarjetas locales fondeadas con cripto no cobran el 30% cambiario, pero si emiten plástico nacional el fisco o la procesadora pueden percibir IVA digital (21%) o sellos/IIBB. Verificá en cada app.</p>
  </div>

  <div class="bento-card" style="margin-bottom:1.35rem">
    <div class="card-header-row">
      <div><div class="card-title">Simuladores por Servicio y Herramientas Pro</div><div class="card-subtitle">Elegí un servicio para editar precio base, IVA e impuestos provinciales</div></div>
      <a href="/kit-financiero-pro.html" class="white-pill-chip">📊 Ver Planilla Editable Kit Pro</a>
    </div>
    <div class="bento-3col">${tiles}</div>
  </div>

  <div class="bento-2col">
    <div class="bento-card"><div class="card-title">Simuladores para Cobros del Exterior (Freelancers)</div><div class="card-subtitle">Calculá retiros con comisión personalizada y normativa de exportación de servicios</div><div class="link-chip-grid">${fChips}</div></div>
    <div class="bento-card"><div class="card-title">Conversor Rápido de Montos Frecuentes (USD → ARS)</div><div class="card-subtitle">O escribí cualquier cifra libre en el buscador superior</div><div class="link-chip-grid">${aChips}</div></div>
  </div>

  <script>
  let homeIvaPct = ${initIva};
  function setH(v, b) {
    document.getElementById('home-usd').value = v;
    document.querySelectorAll('#home-amt-toggle .seg-btn').forEach(x => x.classList.remove('active'));
    if (b) b.classList.add('active');
    calcH();
  }
  function setHomeIva(v, b) {
    homeIvaPct = Number(v || 0);
    document.querySelectorAll('#home-iva-toggle .seg-btn').forEach(x => x.classList.remove('active'));
    if (b) b.classList.add('active');
    calcH();
  }
  function calcH() {
    const u = Math.max(0, Number(document.getElementById('home-usd').value || 0));
    const perc = Math.max(0, Number(document.getElementById('home-perc').value || 0)) / 100;
    const iva = homeIvaPct / 100;
    const ro = window.__RATES__.oficial.venta;
    const rm = window.__RATES__.bolsa.venta;
    const rc = window.__RATES__.cripto.venta;
    const f = n => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);

    const ofTot = Math.round(u * ro * (1 + iva));
    const mepTot = Math.round(u * rm * (1 + iva));
    const crTot = Math.round(u * rc * (1 + iva));
    const tjTot = Math.round(u * ro * (1 + perc + iva));
    const save = Math.max(0, tjTot - ofTot);
    const pct = tjTot > 0 ? Math.round((save / tjTot) * 100) : 0;

    document.getElementById('home-oficial-tot').textContent = f(ofTot);
    document.getElementById('home-mep-tot').textContent = f(mepTot);
    document.getElementById('home-cripto-tot').textContent = f(crTot);
    document.getElementById('home-tarj-tot').textContent = f(tjTot);
    document.getElementById('home-usd-badge').textContent = 'US$ ' + u.toFixed(2) + (homeIvaPct > 0 ? ' (+IVA 21%)' : '');
    document.getElementById('home-ahorro-val').textContent = '+' + f(save);
    document.getElementById('home-pct-badge').textContent = '-' + pct + '%';
    document.getElementById('home-tip').textContent = '-' + pct + '%';

    if (tjTot > 0) {
      document.getElementById('bar-of').style.height = Math.max(40, Math.round((ofTot / tjTot) * 100)) + '%';
      document.getElementById('bar-mep').style.height = Math.max(43, Math.round((mepTot / tjTot) * 100)) + '%';
      document.getElementById('bar-cr').style.height = Math.max(46, Math.round((crTot / tjTot) * 100)) + '%';
    }
    const shareUrl = '${SITE_URL}/?usd=' + encodeURIComponent(u) + '&iva=' + homeIvaPct;
    document.getElementById('home-share-text').value =
      'Comparativa en DólarAhorro AR para US$ ' + u + (homeIvaPct ? ' (+21% IVA digital)' : '') +
      ': USD en cuenta (Oficial) = ' + f(ofTot) + ' | MEP = ' + f(mepTot) +
      ' | Cripto = ' + f(crTot) + ' | Tarjeta en ARS = ' + f(tjTot) + '. Simulá acá: ' + shareUrl;
  }
  function shareHomeCalc() {
    const msg = document.getElementById('home-share-text').value;
    window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }
  (function initSearch() {
    const idx = [
      { l: 'Cuotas vs. Contado (IPC INDEC y TNA)', u: '/calculadora-cuotas-vs-contado.html', k: 'cuotas contado sin interes infleta inflacion financiar' },
      { l: 'Billeteras Virtuales y Mi Propia TNA', u: '/billeteras-virtuales-hoy.html', k: 'billeteras tna fiwind uala mercado pago naranja brubank' },
      { l: 'Plazo Fijo Bancos BCRA vs. Billetera vs. USDT', u: '/calculadora-plazo-fijo-vs-dolar.html', k: 'plazo fijo banco nacion provincia bcra usdt inflacion' },
      { l: 'Calculadora Alquiler IPC / ICL', u: '/calculadora-alquiler-icl-ipc.html', k: 'alquiler aumento ipc icl indec' },
      { l: 'Calculadora Aguinaldo (SAC)', u: '/calculadora-aguinaldo-sac.html', k: 'aguinaldo sac sueldo junio diciembre' },
      { l: 'Simulador Monotributo', u: '/calculadora-monotributo-categorias.html', k: 'monotributo facturacion arca afip' },
      { l: 'Metodología, Fuentes y Fórmulas', u: '/metodologia.html', k: 'metodologia fuentes arca bcra indec formulas' },
      { l: 'Widget Gratis para tu Web', u: '/widget.html', k: 'widget embed iframe blog web' },
      ...(${JSON.stringify(SERVICES.map(s => ({ l: s[1] + ' (Simulador USD)', u: '/calculadora/' + s[0] + '.html', k: (s[1] + ' ' + s[2] + ' ' + s[0]).toLowerCase() })))}),
      ...(${JSON.stringify(FREELANCE.map(f => ({ l: 'Cobrar ' + f[1], u: '/freelance/' + f[0] + '.html', k: ('freelance cobrar ' + f[1] + ' ' + f[0]).toLowerCase() })))})
    ];
    const inp = document.getElementById('global-search');
    const box = document.getElementById('search-results');
    if (!inp || !box) return;
    inp.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase();
      if (!q) { box.style.display = 'none'; box.innerHTML = ''; return; }
      const cleanNum = q.startsWith('$') ? q.slice(1).trim() : q;
      const isNum = cleanNum.length >= 1 && cleanNum.length <= 6 && /^[0-9]+$/.test(cleanNum);
      const matches = idx.filter(x => x.k.includes(q) || x.l.toLowerCase().includes(q)).slice(0, 10);
      let html = '';
      if (isNum) {
        const amt = Number(cleanNum);
        if (amt >= 1) html += '<a class="link-chip" style="background:var(--brand-color);color:#fff" href="/cuanto-es/' + amt + '-dolares-a-pesos.html">💵 Convertir US$ ' + amt + ' a Pesos Hoy →</a>';
      }
      html += matches.map(m => '<a class="link-chip" href="' + m.u + '">' + m.l + '</a>').join('');
      box.innerHTML = html || '<span class="card-subtitle">Sin coincidencias directas — probá escribiendo un monto en USD (ej. 250) o un servicio.</span>';
      box.style.display = 'flex';
    });
  })();
  </script>`;
  return layout({
    title: "DólarAhorro AR: Comparador Dólar Oficial, MEP, Cripto y Tasas TNA Reales",
    desc: "Compará cuánto cuesta pagar en USD cancelando resumen al Oficial o MEP vs. Cripto y Tarjeta (+30% ARCA recuperable), tasas TNA de billeteras con topes y Plazo Fijo BCRA.",
    path: "/",
    nav: "dashboard",
    lead: "general",
    g1: "Cotizaciones y Tasas",
    g2: "en Argentina",
    market,
    body
  });
}

function renderService(s, market) {
  const { rates, ratesLive } = market;
  const [slug, name, cat, usd, localNote, billingMode] = s;
  const isDig = billingMode === "ars_local" || cat === "Streaming" || cat === "Gaming" || cat === "IA & SaaS";
  const defIva = isDig ? 21 : 0;
  const ivaF = defIva / 100;
  const ofTot = Math.round(usd * rates.oficial.venta * (1 + ivaF));
  const mepTot = Math.round(usd * rates.bolsa.venta * (1 + ivaF));
  const crTot = Math.round(usd * rates.cripto.venta * (1 + ivaF));
  const tjTot = Math.round(usd * rates.oficial.venta * (1 + 0.30 + ivaF));
  const diff = Math.max(0, tjTot - ofTot);
  const pct = tjTot > 0 ? Math.round((diff / tjTot) * 100) : 0;

  const oficialTime = fmtArtTime(rates.oficial.fecha);
  const criptoTime = fmtArtTime(rates.cripto.fecha);
  const rel = SERVICES.filter(x => x[0] !== slug).slice(0, 14).map(x => `<a class="link-chip" href="/calculadora/${x[0]}.html">${x[1]}</a>`).join("");
  const badgeText = billingMode === "ars_local" ? "Publica planes en ARS · Escenario USD" : "Ejemplo orientativo en USD";

  const body = `
  <div class="notice-box">
    <strong>Aclaración de facturación e impuestos (${escHtml(name)}):</strong> ${escHtml(localNote)}
    En Argentina, cancelar el resumen de tarjeta con <strong>USD en cuenta (Oficial o MEP)</strong> evita la percepción del 30% (que en pagos en pesos actúa como anticipo recuperable de Ganancias/Bienes Personales). Si el prestador integra el padrón de Servicios Digitales de ARCA, corresponde considerar el <strong>21% de IVA digital sobre el monto neto</strong>.
  </div>

  <div class="bento-top-grid">
    <div class="bento-stack">
      <div class="bento-card">
        <div class="card-header-row"><div><div class="card-title">Mejor Opción Bancaria (USD en Cuenta)</div><div class="card-subtitle">${escHtml(name)} · ${badgeText}</div></div><span class="soft-badge">Estimación</span></div>
        <div class="emerald-visa-card">
          <div class="visa-top"><span>CANCELANDO EN USD (OFICIAL)</span><span>SIN PERC. 30%</span></div>
          <div class="visa-label">Comprando USD Oficial y pagando el resumen antes del vencimiento</div>
          <div class="visa-amount" id="sc-of">${fmtArs(ofTot)}</div>
          <div class="visa-footer"><span>Oficial ${fmtArsDec(rates.oficial.venta)}</span><span id="sc-u">US$ ${usd}${defIva ? " + IVA 21%" : ""}</span></div>
        </div>
        <p class="meta-source">DolarApi Oficial (${ratesLive ? oficialTime : "respaldo"}) · Cripto (${ratesLive ? criptoTime : "respaldo"}).</p>
      </div>
      <div class="bento-card"><div class="card-subtitle">Diferencia vs. pagar resumen en pesos (+30% ARCA)</div><div class="kpi-inline-row"><div class="kpi-value-lg" id="sc-d">+${fmtArs(diff)}</div><span class="emerald-badge" id="sc-p">-${pct}%</span></div></div>
    </div>

    <div class="bento-card">
      <div class="card-title">Simulador ${escHtml(name)} (100% Editable)</div>
      <div class="card-subtitle">Ajustá el precio base en USD, el anticipo ARCA y el IVA digital sobre base neta</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:.65rem;margin-top:.5rem">
        <div><label class="card-subtitle" for="sc-in">Monto neto (USD):</label><div class="calc-input-row"><strong>US$</strong><input id="sc-in" type="number" value="${usd}" step="0.5" min="0.5" oninput="calcS()"></div></div>
        <div><label class="card-subtitle" for="sc-iva">IVA digital / IIBB (%):</label><div class="calc-input-row"><input id="sc-iva" type="number" value="${defIva}" step="1" min="0" max="50" oninput="calcS()"><strong>%</strong></div></div>
      </div>
      <div class="segmented-toggle" style="margin-top:.4rem" id="sc-iva-presets">
        <button type="button" class="seg-btn ${defIva === 21 ? "active" : ""}" onclick="setScIva(21,this)">+21% IVA Digital</button>
        <button type="button" class="seg-btn ${defIva === 23 ? "active" : ""}" onclick="setScIva(23,this)">+23% IVA + IIBB (2%)</button>
        <button type="button" class="seg-btn ${defIva === 0 ? "active" : ""}" onclick="setScIva(0,this)">0% Sin IVA</button>
      </div>
      <div class="info-note" style="margin-top:.85rem">
        <strong>Divulgación comercial:</strong> Los enlaces siguientes dirigen a sitios oficiales o a nuestra plantilla opcional en Cafecito. Los importes de la tabla se ordenan estrictamente de menor a mayor costo estimado.
      </div>
      <div class="alt-row"><strong>${escHtml(MON.aff.belo.name)}</strong><a href="${MON.aff.belo.url}" target="_blank" rel="noopener sponsored">Sitio oficial →</a></div>
      <div class="alt-row"><strong>${escHtml(MON.aff.lemon.name)}</strong><a href="${MON.aff.lemon.url}" target="_blank" rel="noopener sponsored">Sitio oficial →</a></div>
      <a class="cta-full cta-outline" href="/kit-financiero-pro.html">📊 Ver Planilla Editable de Control de Gastos →</a>
    </div>

    <div class="bento-card">
      <div class="card-title">Comparativa de las 4 Vías de Pago</div>
      <div class="card-subtitle">Base neta + tributos seleccionados (percepción 30% e IVA se suman sobre el neto, sin capitalizarse)</div>
      <div class="table-wrapper" tabindex="0" role="region"><table><thead><tr><th>Vía de Pago</th><th>Cotización Base</th><th>Total Estimado</th></tr></thead><tbody>
        <tr><th>1. Resumen en USD (Dólar Oficial)</th><td>${fmtArsDec(rates.oficial.venta)}</td><td><strong id="t-of" style="color:var(--brand-color)">${fmtArs(ofTot)}</strong></td></tr>
        <tr><th>2. Resumen en USD (Dólar MEP)</th><td>${fmtArsDec(rates.bolsa.venta)}</td><td><strong id="t-m">${fmtArs(mepTot)}</strong></td></tr>
        <tr><th>3. Tarjeta / App Dólar Cripto</th><td>${fmtArsDec(rates.cripto.venta)}</td><td id="t-c">${fmtArs(crTot)}</td></tr>
        <tr><th>4. Resumen en ARS (+30% anticipo ARCA)</th><td>${fmtArsDec(rates.oficial.venta * 1.3)}</td><td id="t-t" style="color:var(--text-muted)">${fmtArs(tjTot)}</td></tr>
      </tbody></table></div>
    </div>
  </div>
  <div class="bento-card"><div class="card-title">Otros Simuladores por Servicio</div><div class="link-chip-grid">${rel}</div></div>
  <script>
  function setScIva(v, b) {
    document.getElementById('sc-iva').value = v;
    document.querySelectorAll('#sc-iva-presets .seg-btn').forEach(x => x.classList.remove('active'));
    if (b) b.classList.add('active');
    calcS();
  }
  function calcS() {
    const u = Math.max(0, Number(document.getElementById('sc-in').value || 0));
    const iva = Math.max(0, Number(document.getElementById('sc-iva').value || 0)) / 100;
    const f = n => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
    const ro = window.__RATES__.oficial.venta;
    const rm = window.__RATES__.bolsa.venta;
    const rc = window.__RATES__.cripto.venta;
    const ofT = Math.round(u * ro * (1 + iva));
    const meT = Math.round(u * rm * (1 + iva));
    const crT = Math.round(u * rc * (1 + iva));
    const tjT = Math.round(u * ro * (1 + 0.30 + iva));
    const d = Math.max(0, tjT - ofT);
    document.getElementById('sc-of').textContent = f(ofT);
    document.getElementById('sc-u').textContent = 'US$ ' + u + (iva > 0 ? ' + ' + Math.round(iva * 100) + '% imp.' : '');
    document.getElementById('sc-d').textContent = '+' + f(d);
    document.getElementById('sc-p').textContent = '-' + (tjT > 0 ? Math.round((d / tjT) * 100) : 0) + '%';
    document.getElementById('t-of').textContent = f(ofT);
    document.getElementById('t-m').textContent = f(meT);
    document.getElementById('t-c').textContent = f(crT);
    document.getElementById('t-t').textContent = f(tjT);
  }
  </script>`;
  return layout({
    title: `Cuánto cuesta ${name} en Argentina: USD Oficial, MEP, Cripto y Tarjeta`,
    desc: `Calculá el costo real de ${name} comparando pago en USD al Oficial, Dólar MEP, Cripto y Tarjeta (+30% ARCA recuperable + IVA digital 21%).`,
    path: `/calculadora/${slug}.html`,
    nav: "servicios",
    g1: "Simulador de",
    g2: name,
    market,
    body
  });
}

function renderBilleteras(market) {
  const { wallets, cryptoYields, pfMajor, pfOther, lastInfl } = market;
  const inflLabel = fmtMonthLabel(lastInfl.fecha);
  const defaultCap = 1000000;
  const defaultDays = 30;

  // Pre-renderizado SSR completo para crawlers y carga instantánea sin parpadeos
  const top = wallets[0];
  const topEffCap = top.topeNum > 0 ? Math.min(defaultCap, top.topeNum) : defaultCap;
  const topGainSsr = Math.round(topEffCap * (Math.pow(1 + (top.tna / 100) / 365, defaultDays) - 1));
  const topTeaSsr = ((Math.pow(1 + (top.tna / 100) / 365, 365) - 1) * 100).toFixed(2);
  const topCondSsr = (top.topeNum > 0 && defaultCap > top.topeNum ? "⚠️ Calculado hasta el tope remunerado (" + top.limit + "). " : "") + (top.cond || "Tasa variable.");

  const ssrWalletsRows = wallets.map(w => {
    const tem = (w.tna / 12).toFixed(2);
    const effCap = w.topeNum > 0 ? Math.min(defaultCap, w.topeNum) : defaultCap;
    const gain = Math.round(effCap * (Math.pow(1 + (w.tna / 100) / 365, defaultDays) - 1));
    const capWarn = w.topeNum > 0 && defaultCap > w.topeNum ? `<div class="card-subtitle" style="color:var(--warn-text)">Calculado hasta ${escHtml(w.limit)}</div>` : "";
    return `<tr>
      <th><strong>${escHtml(w.name)}</strong><div class="card-subtitle">${escHtml(w.cond || w.type)}</div></th>
      <td><input class="inline-tna-input" type="number" step="0.1" value="${w.tna}" data-tna-id="${escHtml(w.id)}" aria-label="TNA editable de ${escHtml(w.name)}"> %</td>
      <td><strong>${tem}% mes</strong><div class="card-subtitle">${escHtml(w.limit)}</div></td>
      <td><strong style="color:var(--brand-color)">+${fmtArs(gain)}</strong>${capWarn}</td>
      <td><span class="card-subtitle">${escHtml(w.date)} · ${escHtml(w.source)}</span></td>
    </tr>`;
  }).join("");

  const ssrPfMajorRows = pfMajor.map(b => {
    const g30 = Math.round(defaultCap * (b.tna / 100) * (30 / 365));
    return `<tr><th><strong>${escHtml(b.short)}</strong><div class="card-subtitle">Banco principal · Interés simple 30d</div></th><td><span class="emerald-badge">${b.tna}% TNA</span></td><td><strong>+${fmtArs(g30)}</strong></td></tr>`;
  }).join("");

  const ssrPfOtherRows = pfOther.slice(0, 6).map(b => {
    const g30 = Math.round(defaultCap * (b.tna / 100) * (30 / 365));
    return `<tr><th>${escHtml(b.short)}<div class="card-subtitle">Entidad BCRA · Verificar cobertura SEDESA</div></th><td><span class="soft-badge">${b.tna}% TNA</span></td><td><strong>+${fmtArs(g30)}</strong></td></tr>`;
  }).join("");

  const body = `
  <div class="info-note">
    <strong>Metodología y convención de tasas:</strong> En cuentas remuneradas y FCI Money Market proyectamos capitalización diaria sobre el saldo remunerado hasta su tope (<code>Capital × ((1 + TNA/365)^días − 1)</code>), mientras que en Plazo Fijo bancario se aplica interés simple nominal (<code>Capital × TNA × días/365</code>). Las tasas pueden variar cada día según entidad; por eso incluimos fecha, fuente y edición manual en cada fila. Se excluyen cuentas exclusivas para personas jurídicas.
  </div>

  <div class="bento-top-grid">
    <div class="bento-card">
      <div class="card-header-row"><div><div class="card-title">Tu Simulación en Pesos</div><div class="card-subtitle">Capital y horizonte en días</div></div><span class="emerald-badge">Editable</span></div>
      <label class="card-subtitle" for="w-cap">Capital a invertir (ARS):</label>
      <div class="calc-input-row"><strong>ARS $</strong><input id="w-cap" type="number" value="1000000" min="1000" step="10000"></div>
      <label class="card-subtitle" for="w-days">Plazo (días):</label>
      <div class="calc-input-row"><input id="w-days" type="number" value="30" min="1" max="365"><strong>días</strong></div>
      <div class="segmented-toggle" style="margin-top:.5rem" id="days-toggle">
        <button type="button" class="seg-btn" data-days="1">1 día</button>
        <button type="button" class="seg-btn active" data-days="30">30 días</button>
        <button type="button" class="seg-btn" data-days="90">90 días</button>
        <button type="button" class="seg-btn" data-days="365">1 año</button>
      </div>
      <div class="emerald-visa-card" style="margin-top:1rem">
        <div class="visa-top"><span>TASA LÍDER REPORTADA</span><span id="w-top-tna">${top.tna}% TNA</span></div>
        <div class="visa-label" id="w-top-name">${escHtml(top.name)}${top.topeNum > 0 ? " (" + escHtml(top.limit) + ")" : ""}</div>
        <div class="visa-amount" id="w-top-gain">+${fmtArs(topGainSsr)}</div>
        <div class="visa-footer"><span id="w-top-tea">TEA est.: ${topTeaSsr}%</span><span>IPC ${inflLabel}: ${lastInfl.valor}%</span></div>
      </div>
      <p class="meta-source" id="w-top-cond">${escHtml(topCondSsr)}</p>
    </div>

    <div class="bento-card" style="grid-column: span 2;">
      <div class="card-header-row">
        <div><div class="card-title">Agregar Mi Propia Billetera o TNA Personalizada</div><div class="card-subtitle">¿Tu app o banco anunció una tasa distinta hoy? Cargala acá (se guarda solo en tu dispositivo)</div></div>
        <button type="button" id="reset-wallets-btn" class="white-pill-chip">Restaurar Oficiales</button>
      </div>
      <form id="custom-wallet-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:.75rem;align-items:end">
        <div><label class="card-subtitle" for="cw-name">Nombre / Banco / Promo</label><div class="calc-input-row"><input id="cw-name" type="text" placeholder="Ej: Mi Frasco / Promo" required></div></div>
        <div><label class="card-subtitle" for="cw-tna">Mi TNA (% anual)</label><div class="calc-input-row"><input id="cw-tna" type="number" step="0.01" min="0" max="300" placeholder="Ej: 26.5" required><strong>%</strong></div></div>
        <div><label class="card-subtitle" for="cw-limit">Tope / Condición</label><div class="calc-input-row"><input id="cw-limit" type="text" placeholder="Ej: Tope $1.000.000"></div></div>
        <div><button type="submit" class="cta-full" style="margin-top:0">+ Agregar mi TNA</button></div>
      </form>
      <p class="meta-source">💡 También podés corregir cualquier <strong>TNA (%)</strong> directamente en la tabla si hubo un cambio intradiario aún no reflejado en los feeds públicos.</p>
    </div>
  </div>

  <div class="bento-card" style="margin-bottom:1.35rem">
    <div class="card-header-row">
      <div><div class="card-title">Ranking de Billeteras y FCI Money Market (Personas Humanas)</div><div class="card-subtitle">Fuentes: ArgentinaDatos.com y CAFCI (variación VCP). Capitalización diaria estimada hasta el tope informado.</div></div>
      <span class="soft-badge">Pre-renderizado + Editable</span>
    </div>
    <div class="table-wrapper" tabindex="0" role="region" aria-label="Ranking de billeteras virtuales y fondos comunes">
      <table>
        <thead><tr><th>Entidad y Condiciones</th><th>TNA % (Editable)</th><th>TEM Nom. / Tope</th><th>Rend. Compuesto (<span id="w-th-days">30</span>d)</th><th>Fecha y Fuente</th></tr></thead>
        <tbody id="wallets-tbody">${ssrWalletsRows}</tbody>
      </table>
    </div>
  </div>

  <div class="bento-2col">
    <div class="bento-card">
      <div class="card-title">Plazo Fijo Tradicional — 10 Principales Bancos (BCRA)</div>
      <div class="card-subtitle">Tasas nominales anuales (interés simple a 30 días) informadas al Régimen de Transparencia del BCRA para cartera general.</div>
      <div class="table-wrapper"><table><thead><tr><th>Banco Principal</th><th>TNA Clientes</th><th>Interés Simple 30d</th></tr></thead><tbody id="pf-major-tbody">${ssrPfMajorRows}</tbody></table></div>
    </div>
    <div class="bento-card">
      <div class="card-title">Otros Bancos y Compañías Financieras (BCRA)</div>
      <div class="card-subtitle">Entidades reguladas de menor tamaño suelen ofrecer mayor TNA. Los depósitos bancarios cuentan con garantía SEDESA hasta el tope legal vigente del BCRA.</div>
      <div class="table-wrapper"><table><thead><tr><th>Entidad</th><th>TNA Clientes</th><th>Interés Simple 30d</th></tr></thead><tbody id="pf-other-tbody">${ssrPfOtherRows}</tbody></table></div>
    </div>
  </div>

  <div class="bento-card">
    <div class="card-title">Rendimientos en Criptoactivos (USDT / USDC) — Instrumentos de Mayor Riesgo</div>
    <div class="notice-box">
      <strong>⚠️ Advertencia de riesgo regulatorio y de contraparte:</strong> Los rendimientos cripto expresados en <strong>APY (tasa efectiva anual)</strong> NO son depósitos bancarios, <strong>no cuentan con garantía del BCRA ni de SEDESA</strong>, y están expuestos a riesgo de plataforma, solvencia de terceros o fallas de contratos inteligentes (especialmente en protocolos DeFi o tasas elevadas superiores al 10% APY). Se muestran separados de los instrumentos en pesos solo con fines informativos.
    </div>
    <div class="table-wrapper"><table><thead><tr><th>Plataforma / Moneda</th><th>APY Informado</th><th>Nivel de Atención</th><th>Fecha / Fuente</th></tr></thead><tbody>
      ${cryptoYields.map(c => `<tr>
        <th>${escHtml(c.name)}</th>
        <td><span class="${c.highRisk ? "warn-badge" : "soft-badge"}">${c.apy}% APY</span></td>
        <td>${c.highRisk ? '<span class="warn-badge">Alto riesgo / DeFi-CeFi</span>' : '<span class="card-subtitle">Sin garantía bancaria</span>'}</td>
        <td><span class="card-subtitle">${escHtml(c.date)} · ${escHtml(c.source)}</span></td>
      </tr>`).join("")}
    </tbody></table></div>
  </div>

  <script>
  (function() {
    const OFFICIAL_WALLETS = ${safeJson(wallets)};
    const PF_MAJOR = ${safeJson(pfMajor)};
    const PF_OTHER = ${safeJson(pfOther.slice(0, 6))};
    const LS_KEY = 'dolarahorro_custom_wallets_v1';
    const LS_EDITS = 'dolarahorro_tna_edits_v1';
    function loadCustom() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch { return []; } }
    function loadEdits() { try { return JSON.parse(localStorage.getItem(LS_EDITS) || '{}'); } catch { return {}; } }
    function esc(str) { return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function renderWalletsTable() {
      const cap = Math.max(0, Number(document.getElementById('w-cap').value || 0));
      const days = Math.max(1, Number(document.getElementById('w-days').value || 30));
      document.getElementById('w-th-days').textContent = days;
      const edits = loadEdits();
      const fmt = n => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
      const combined = [
        ...OFFICIAL_WALLETS.map(w => ({ ...w, tna: edits[w.id] !== undefined ? edits[w.id] : w.tna, edited: edits[w.id] !== undefined })),
        ...loadCustom()
      ].sort((a, b) => b.tna - a.tna);

      if (combined.length) {
        const top = combined[0];
        const effCap = top.topeNum > 0 ? Math.min(cap, top.topeNum) : cap;
        const topGain = Math.round(effCap * (Math.pow(1 + (top.tna / 100) / 365, days) - 1));
        const tea = ((Math.pow(1 + (top.tna / 100) / 365, 365) - 1) * 100).toFixed(2);
        document.getElementById('w-top-tna').textContent = top.tna + '% TNA';
        document.getElementById('w-top-name').textContent = top.name + (top.topeNum > 0 ? ' (' + top.limit + ')' : '');
        document.getElementById('w-top-gain').textContent = '+' + fmt(topGain);
        document.getElementById('w-top-tea').textContent = 'TEA est.: ' + tea + '%';
        document.getElementById('w-top-cond').textContent = (top.topeNum > 0 && cap > top.topeNum ? '⚠️ Calculado hasta el tope remunerado (' + top.limit + '). ' : '') + (top.cond || 'Tasa variable.');
      }

      document.getElementById('wallets-tbody').innerHTML = combined.map(w => {
        const tem = (w.tna / 12).toFixed(2);
        const effCap = w.topeNum > 0 ? Math.min(cap, w.topeNum) : cap;
        const gain = Math.round(effCap * (Math.pow(1 + (w.tna / 100) / 365, days) - 1));
        const capWarn = w.topeNum > 0 && cap > w.topeNum ? '<div class="card-subtitle" style="color:var(--warn-text)">Calculado hasta ' + esc(w.limit) + '</div>' : '';
        const badge = w.custom
          ? '<span class="emerald-badge">Propia</span> <button type="button" class="del-btn" data-del-id="' + esc(w.id) + '" aria-label="Eliminar tasa personalizada" title="Eliminar">✕</button>'
          : (w.edited ? '<span class="soft-badge">Editada</span>' : '<span class="card-subtitle">' + esc(w.date) + ' · ' + esc(w.source || '') + '</span>');
        return '<tr><th><strong>' + esc(w.name) + '</strong><div class="card-subtitle">' + esc(w.cond || w.type) + '</div></th>' +
          '<td><input class="inline-tna-input" type="number" step="0.1" value="' + w.tna + '" data-tna-id="' + esc(w.id) + '" aria-label="TNA editable de ' + esc(w.name) + '"> %</td>' +
          '<td><strong>' + tem + '% mes</strong><div class="card-subtitle">' + esc(w.limit) + '</div></td>' +
          '<td><strong style="color:var(--brand-color)">+' + fmt(gain) + '</strong>' + capWarn + '</td>' +
          '<td>' + badge + '</td></tr>';
      }).join('');

      document.getElementById('pf-major-tbody').innerHTML = PF_MAJOR.map(b => {
        const g = Math.round(cap * (b.tna / 100) * (days / 365));
        return '<tr><th><strong>' + esc(b.short) + '</strong><div class="card-subtitle">Banco principal · Interés simple ' + days + 'd</div></th><td><span class="emerald-badge">' + b.tna + '% TNA</span></td><td><strong>+' + fmt(g) + '</strong></td></tr>';
      }).join('');

      document.getElementById('pf-other-tbody').innerHTML = PF_OTHER.map(b => {
        const g = Math.round(cap * (b.tna / 100) * (days / 365));
        return '<tr><th>' + esc(b.short) + '<div class="card-subtitle">Entidad BCRA · Verificar cobertura SEDESA</div></th><td><span class="soft-badge">' + b.tna + '% TNA</span></td><td><strong>+' + fmt(g) + '</strong></td></tr>';
      }).join('');
    }
    document.getElementById('w-cap').addEventListener('input', renderWalletsTable);
    document.getElementById('w-days').addEventListener('input', renderWalletsTable);
    document.getElementById('days-toggle').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-days]');
      if (!btn) return;
      document.getElementById('w-days').value = btn.getAttribute('data-days');
      document.querySelectorAll('#days-toggle .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderWalletsTable();
    });
    document.getElementById('custom-wallet-form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = document.getElementById('cw-name').value.trim();
      const tna = Number(document.getElementById('cw-tna').value);
      const lim = document.getElementById('cw-limit').value.trim() || 'Personalizada';
      if (!name || isNaN(tna)) return;
      const list = loadCustom();
      list.push({ id: 'custom-' + Date.now(), name, tna, topeNum: 0, limit: lim, cond: 'Tasa ingresada manualmente por vos.', type: 'Mi Tasa Propia', currency: 'ARS', custom: true, date: 'Hoy', source: 'Usuario' });
      try { localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch {}
      document.getElementById('cw-name').value = '';
      document.getElementById('cw-tna').value = '';
      document.getElementById('cw-limit').value = '';
      renderWalletsTable();
    });
    document.getElementById('wallets-tbody').addEventListener('change', (e) => {
      const inp = e.target.closest('[data-tna-id]');
      if (!inp) return;
      const id = inp.getAttribute('data-tna-id');
      const num = Number(inp.value);
      if (isNaN(num) || num < 0) return;
      const custom = loadCustom();
      const cItem = custom.find(x => x.id === id);
      if (cItem) { cItem.tna = num; try { localStorage.setItem(LS_KEY, JSON.stringify(custom)); } catch {} }
      else { const edits = loadEdits(); edits[id] = num; try { localStorage.setItem(LS_EDITS, JSON.stringify(edits)); } catch {} }
      renderWalletsTable();
    });
    document.getElementById('wallets-tbody').addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-id]');
      if (!del) return;
      const id = del.getAttribute('data-del-id');
      try { localStorage.setItem(LS_KEY, JSON.stringify(loadCustom().filter(x => x.id !== id))); } catch {}
      renderWalletsTable();
    });
    document.getElementById('reset-wallets-btn').addEventListener('click', () => {
      try { localStorage.removeItem(LS_KEY); localStorage.removeItem(LS_EDITS); } catch {}
      renderWalletsTable();
    });
    if (loadCustom().length || Object.keys(loadEdits()).length) renderWalletsTable();
  })();
  </script>`;
  return layout({
    title: "Tasas TNA de Billeteras Virtuales y 10 Bancos Principales BCRA (Con Topes)",
    desc: "Compará billeteras remuneradas (personas humanas, con topes reales), FCI CAFCI y Plazos Fijos de los 10 mayores bancos del BCRA. Editá o cargá tu propia TNA.",
    path: "/billeteras-virtuales-hoy.html",
    nav: "billeteras",
    g1: "Tasas Reales y",
    g2: "Mi Propia TNA",
    market,
    body
  });
}

function renderNational(kind, market) {
  const { rates, wallets, pfTopMajor, pfTopAll, pfNacion, cryptoYields, recentInflation, lastInfl, inflInteranual } = market;
  const inflLabel = fmtMonthLabel(lastInfl.fecha);

  if (kind === "plazofijo") {
    // Precargamos la TNA representativa de los 10 bancos principales (ej. Provincia 21% o Nación 19.25%), no la de bancos chicos (24%)
    const defPf = pfTopMajor?.tna || 21;
    const defWal = wallets[0]?.tna || 22;
    const safeUsdt = cryptoYields.find(c => !c.highRisk)?.apy || 6.5;
    const cap0 = 1000000;
    const d0 = 30;
    const fxVar0 = 2.0; // variación esperada del dólar en 30d (%)

    const pfGain0 = Math.round(cap0 * (defPf / 100) * (d0 / 365));
    const walGain0 = Math.round(cap0 * (Math.pow(1 + (defWal / 100) / 365, d0) - 1));
    const infLoss0 = Math.round(cap0 * (Math.pow(1 + lastInfl.valor / 100, d0 / 30) - 1));
    const realDiff0 = pfGain0 - infLoss0;
    const usdInit0 = cap0 / rates.bolsa.venta;
    const breakeven0 = Math.round((cap0 + pfGain0) / usdInit0);
    const usdFinal0 = usdInit0 * Math.pow(1 + safeUsdt / 100, d0 / 365);
    const usdtArsGain0 = Math.round(usdFinal0 * rates.bolsa.venta * (1 + fxVar0 / 100) - cap0);

    const body = `
    <div class="info-note">
      <strong>Referencia realista precargada:</strong> Usamos por defecto la mejor tasa entre los <strong>10 bancos principales del BCRA (${escHtml(pfTopMajor.short)}: ${defPf}% TNA; Banco Nación: ${pfNacion.tna}% TNA)</strong> en lugar de bancos chicos (${pfTopAll.tna}% TNA). También incluimos un campo de <strong>variación esperada del dólar</strong> para no comparar pesos contra dólares asumiendo tipo de cambio congelado.
    </div>
    <div class="bento-2col">
      <div class="bento-card">
        <div class="card-header-row"><div><div class="card-title">Plazo Fijo (Interés Simple) vs. Billetera (Compuesta) vs. USD</div><div class="card-subtitle">Elegí un banco de referencia o ingresá tu propia tasa</div></div><span class="emerald-badge">Editable</span></div>
        <label class="card-subtitle" for="pf-cap">Capital inicial (ARS):</label>
        <div class="calc-input-row"><strong>ARS $</strong><input id="pf-cap" type="number" value="${cap0}" oninput="calcPF()"></div>
        <div class="segmented-toggle" style="margin:.35rem 0 .65rem" id="pf-bank-presets">
          <button type="button" class="seg-btn active" onclick="setPfTna(${defPf},this)">Líder 10 Grandes (${defPf}%)</button>
          <button type="button" class="seg-btn" onclick="setPfTna(${pfNacion.tna},this)">Banco Nación (${pfNacion.tna}%)</button>
          <button type="button" class="seg-btn" onclick="setPfTna(${pfTopAll.tna},this)">Máx. Bancos Chicos (${pfTopAll.tna}%)</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:.65rem">
          <div><label class="card-subtitle" for="pf-tna">Mi TNA Plazo Fijo (%):</label><div class="calc-input-row"><input id="pf-tna" type="number" step="0.1" value="${defPf}" oninput="calcPF()"><strong>%</strong></div></div>
          <div><label class="card-subtitle" for="wal-tna">Mi TNA Billetera (%):</label><div class="calc-input-row"><input id="wal-tna" type="number" step="0.1" value="${defWal}" oninput="calcPF()"><strong>%</strong></div></div>
          <div><label class="card-subtitle" for="inf-pct">Inflación mensual est. (%):</label><div class="calc-input-row"><input id="inf-pct" type="number" step="0.1" value="${lastInfl.valor}" oninput="calcPF()"><strong>%</strong></div></div>
          <div><label class="card-subtitle" for="fx-var">Suba esperada del dólar en el plazo (%):</label><div class="calc-input-row"><input id="fx-var" type="number" step="0.5" value="${fxVar0}" oninput="calcPF()"><strong>%</strong></div></div>
          <div><label class="card-subtitle" for="usdt-apy">APY USD/USDT (opcional, %):</label><div class="calc-input-row"><input id="usdt-apy" type="number" step="0.1" value="${safeUsdt}" oninput="calcPF()"><strong>%</strong></div></div>
          <div><label class="card-subtitle" for="pf-days">Plazo en días:</label><div class="calc-input-row"><input id="pf-days" type="number" value="${d0}" min="1" max="365" oninput="calcPF()"><strong>días</strong></div></div>
        </div>
      </div>
      <div class="bento-card">
        <div class="card-title">Resultado Estimado (<span id="pf-dlbl">${d0}</span> días)</div>
        <div class="emerald-visa-card" style="margin-top:.75rem">
          <div class="visa-top"><span>PLAZO FIJO (INTERÉS SIMPLE)</span><span id="pf-breakeven">Dólar MEP equilibrio: ${fmtArs(breakeven0)}</span></div>
          <div class="visa-label">Capital final + interés nominal</div>
          <div class="visa-amount" id="pf-res">${fmtArs(cap0 + pfGain0)} (+${fmtArs(pfGain0)})</div>
          <div class="visa-footer"><span id="pf-real">${realDiff0 >= 0 ? "Gana +" : "Pierde "}${fmtArs(Math.abs(realDiff0))} vs. IPC</span><span>MEP hoy: ${fmtArsDec(rates.bolsa.venta)}</span></div>
        </div>
        <div class="alt-row"><div><strong>Billetera Remunerada (Capitalización diaria)</strong><div class="card-subtitle">Verificar tope remunerado de cada entidad</div></div><strong id="wal-res" style="color:var(--brand-color)">+${fmtArs(walGain0)}</strong></div>
        <div class="alt-row"><div><strong>Dólar MEP + Rendimiento USD</strong><div class="card-subtitle" id="usdt-sub">Con suba cambiaria esperada de +${fxVar0}% en el período</div></div><strong id="usdt-res" style="color:var(--brand-color)">${usdtArsGain0 >= 0 ? "+" : ""}${fmtArs(usdtArsGain0)}</strong></div>
        <p class="meta-source">Nota: Plazos fijos bancarios cubiertos por garantía SEDESA hasta el límite normativo. Rendimientos en USDT/cripto no poseen garantía bancaria.</p>
        <a class="cta-full" href="/billeteras-virtuales-hoy.html">Ver Ranking de los 10 Grandes Bancos y Topes →</a>
      </div>
    </div>
    <script>
    function setPfTna(v, b) {
      document.getElementById('pf-tna').value = v;
      document.querySelectorAll('#pf-bank-presets .seg-btn').forEach(x => x.classList.remove('active'));
      if (b) b.classList.add('active');
      calcPF();
    }
    function calcPF() {
      const cap = Math.max(0, Number(document.getElementById('pf-cap').value || 0));
      const pf = Number(document.getElementById('pf-tna').value || 0);
      const wl = Number(document.getElementById('wal-tna').value || 0);
      const us = Number(document.getElementById('usdt-apy').value || 0);
      const inf = Number(document.getElementById('inf-pct').value || 0);
      const fxv = Number(document.getElementById('fx-var').value || 0);
      const d = Math.max(1, Number(document.getElementById('pf-days').value || 30));
      const f = n => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
      const mep = window.__RATES__.bolsa.venta;
      const pfGain = Math.round(cap * (pf / 100) * (d / 365));
      const walGain = Math.round(cap * (Math.pow(1 + (wl / 100) / 365, d) - 1));
      const usdInit = cap / mep;
      const usdFinal = usdInit * Math.pow(1 + Math.max(0, us) / 100, d / 365);
      const usdtArsGain = Math.round(usdFinal * mep * (1 + fxv / 100) - cap);
      const infLoss = Math.round(cap * (Math.pow(1 + inf / 100, d / 30) - 1));
      const realDiff = pfGain - infLoss;
      const breakeven = usdInit > 0 ? Math.round((cap + pfGain) / usdInit) : 0;
      document.getElementById('pf-dlbl').textContent = d;
      document.getElementById('pf-res').textContent = f(cap + pfGain) + ' (+' + f(pfGain) + ')';
      document.getElementById('pf-breakeven').textContent = 'Dólar MEP equilibrio: ' + f(breakeven);
      document.getElementById('pf-real').textContent = (realDiff >= 0 ? 'Gana +' : 'Pierde ') + f(Math.abs(realDiff)) + ' vs. IPC';
      document.getElementById('wal-res').textContent = '+' + f(walGain);
      document.getElementById('usdt-sub').textContent = 'Con variación cambiaria esperada de ' + (fxv >= 0 ? '+' : '') + fxv + '% en ' + d + 'd';
      document.getElementById('usdt-res').textContent = (usdtArsGain >= 0 ? '+' : '') + f(usdtArsGain);
    }
    </script>`;
    return layout({
      title: "Calculadora Plazo Fijo Bancos BCRA vs. Billeteras vs. Dólar (TNA Realista)",
      desc: "Simulá tu plazo fijo con la TNA de los 10 principales bancos del BCRA (Nación, Provincia, Macro, Galicia), compará contra inflación INDEC y calculá el dólar de equilibrio.",
      path: "/calculadora-plazo-fijo-vs-dolar.html",
      nav: "nacionales",
      g1: "Simulador de",
      g2: "Plazo Fijo vs. Dólar",
      market,
      body
    });
  }

  if (kind === "alquiler") {
    const inf3 = recentInflation.slice(-3).reduce((acc, x) => acc * (1 + x.valor / 100), 1);
    const pct3 = Number(((inf3 - 1) * 100).toFixed(2));
    const inf6 = recentInflation.reduce((acc, x) => acc * (1 + x.valor / 100), 1);
    const pct6 = Number(((inf6 - 1) * 100).toFixed(2));
    const cur0 = 450000;
    const next0 = Math.round(cur0 * (1 + pct3 / 100));
    const body = `<div class="bento-2col"><div class="bento-card"><div class="card-title">Calculadora de Alquiler (IPC INDEC + % Pactado)</div><div class="card-subtitle">Último IPC mensual INDEC (${inflLabel}): ${lastInfl.valor}% · Interanual: ${inflInteranual}%</div><label class="card-subtitle" for="al-cur">Alquiler actual (ARS):</label><div class="calc-input-row"><strong>ARS $</strong><input id="al-cur" type="number" value="${cur0}" oninput="calcAl()"></div><label class="card-subtitle" for="al-pct">Porcentaje de ajuste (% editable — IPC / ICL / Contrato):</label><div class="calc-input-row"><input id="al-pct" type="number" step="0.1" value="${pct3}" oninput="calcAl()"><strong>%</strong></div><div class="segmented-toggle" style="margin-top:.5rem"><button type="button" class="seg-btn active" onclick="setAl(${pct3},this)">IPC Trimestral (${pct3}%)</button><button type="button" class="seg-btn" onclick="setAl(${pct6},this)">IPC Semestral (${pct6}%)</button></div></div><div class="bento-card"><div class="emerald-visa-card"><div class="visa-top"><span>NUEVO ALQUILER ESTIMADO</span><span id="al-badge">+${pct3}%</span></div><div class="visa-label">Cuota actualizada según índice seleccionado</div><div class="visa-amount" id="al-out">${fmtArs(next0)}</div><div class="visa-footer"><span id="al-diff">Aumento: +${fmtArs(next0 - cur0)}</span><span id="al-usd">Eq. US$ ${Math.round(next0 / rates.oficial.venta)} Oficial</span></div></div><div class="alt-row"><strong>Últimos meses publicados por INDEC</strong><span>${recentInflation.slice(-3).map(x => fmtMonthLabel(x.fecha) + ': ' + x.valor + '%').join(' · ')}</span></div></div></div><script>function setAl(p,b){document.getElementById('al-pct').value=p;document.querySelectorAll('.seg-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');calcAl();}function calcAl(){const cur=Math.max(0,Number(document.getElementById('al-cur').value||0)),pct=Number(document.getElementById('al-pct').value||0),next=Math.round(cur*(1+pct/100));const f=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(n);document.getElementById('al-out').textContent=f(next);document.getElementById('al-badge').textContent='+'+pct+'%';document.getElementById('al-diff').textContent='Aumento: +'+f(next-cur);document.getElementById('al-usd').textContent='Eq. US$ '+Math.round(next/window.__RATES__.oficial.venta)+' Oficial';}</script>`;
    return layout({
      title: "Calculadora de Aumento de Alquiler por IPC INDEC Argentina",
      desc: "Calculá la actualización trimestral o semestral de tu alquiler con la inflación acumulada oficial del INDEC o tu propio porcentaje contractual.",
      path: "/calculadora-alquiler-icl-ipc.html",
      nav: "nacionales",
      g1: "Calculadora de",
      g2: "Alquileres por IPC",
      market,
      body
    });
  }

  const isAg = kind === "aguinaldo";
  const v0 = 1200000;
  const res0 = isAg ? Math.round(v0 / 2) : v0 * 12;
  const body = `<div class="bento-2col"><div class="bento-card"><div class="card-title">${isAg ? "Calculadora de Aguinaldo Proporcional (SAC)" : "Proyección Anual de Facturación Monotributo"}</div><label class="card-subtitle" for="n-in">${isAg ? "Mejor remuneración mensual del semestre (ARS):" : "Facturación mensual promedio (ARS):"}</label><div class="calc-input-row"><strong>ARS $</strong><input id="n-in" type="number" value="${v0}" oninput="calcN()"></div><label class="card-subtitle" for="n-p">${isAg ? "Meses trabajados en el semestre (1 a 6):" : "Gastos / deducción operativa propia (%):"}</label><div class="calc-input-row"><input id="n-p" type="number" value="${isAg ? 6 : 0}" min="0" max="${isAg ? 6 : 50}" oninput="calcN()"></div><div class="emerald-visa-card" style="margin-top:1rem"><div class="visa-top"><span>ESTIMACIÓN ORIENTATIVA</span><span>REFERENCIAL</span></div><div class="visa-amount" id="n-out">${fmtArs(res0)}${isAg ? "" : " / año"}</div><div class="visa-footer"><span id="n-usd">Eq. US$ ${Math.round(res0 / rates.oficial.venta)} Oficial</span><span>Oficial ${fmtArsDec(rates.oficial.venta)}</span></div></div></div><div class="bento-card"><div class="card-title">Más Calculadoras Nacionales</div><div class="link-chip-grid"><a class="link-chip" href="/calculadora-cuotas-vs-contado.html">Cuotas vs. Contado</a><a class="link-chip" href="/billeteras-virtuales-hoy.html">Billeteras y Mi TNA</a><a class="link-chip" href="/calculadora-plazo-fijo-vs-dolar.html">Plazo Fijo BCRA</a><a class="link-chip" href="/calculadora-alquiler-icl-ipc.html">Alquileres IPC</a><a class="link-chip" href="/calculadora-aguinaldo-sac.html">Aguinaldo SAC</a><a class="link-chip" href="/calculadora-monotributo-categorias.html">Monotributo</a></div></div></div><script>function calcN(){const v=Number(document.getElementById('n-in').value||0),p=Number(document.getElementById('n-p').value||0);const res=${isAg ? "Math.round((v/2)*(Math.min(6,Math.max(1,p))/6))" : "Math.round(v*12*(1-p/100))"};document.getElementById('n-out').textContent=new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(res)+(${isAg ? "''" : "' / año'"});document.getElementById('n-usd').textContent='Eq. US$ '+Math.round(res/window.__RATES__.oficial.venta)+' Oficial';}</script>`;
  return layout({
    title: isAg ? "Calculadora de Aguinaldo (SAC) Proporcional Argentina" : "Simulador de Facturación Anual Monotributo Argentina",
    desc: isAg ? "Calculá tu Sueldo Anual Complementario (SAC) completo o proporcional por meses trabajados." : "Proyectá tu facturación anualizada en pesos y dólares para controlar escalas de ARCA.",
    path: isAg ? "/calculadora-aguinaldo-sac.html" : "/calculadora-monotributo-categorias.html",
    lead: "sueldos",
    nav: "nacionales",
    g1: "Calculadora de",
    g2: isAg ? "Aguinaldo SAC" : "Monotributo",
    market,
    body
  });
}

function renderFreelance(fl, market) {
  const { rates, ratesLive } = market;
  const [slug, name, usd, fee] = fl;
  const totFee = Number((fee + 1).toFixed(1));
  const net = Math.round(usd * (1 - totFee / 100) * rates.cripto.compra);
  const netMep = Math.round(usd * (1 - totFee / 100) * rates.bolsa.compra);
  const rel = FREELANCE.filter(x => x[0] !== slug).map(x => `<a class="link-chip" href="/freelance/${x[0]}.html">${x[1]}</a>`).join("");
  const body = `<div class="bento-2col"><div class="bento-card"><div class="card-title">Simulador de Retiro desde ${escHtml(name)}</div><div class="card-subtitle">Cotizaciones DolarApi (${ratesLive ? fmtArtTime(rates.cripto.fecha) : "respaldo"}). Recordá verificar las normas de facturación E y liquidación vigentes en ARCA/BCRA para exportación de servicios.</div><div style="display:grid;grid-template-columns:1.2fr .8fr;gap:.65rem;margin-top:.5rem"><div><label class="card-subtitle" for="fl-in">Monto bruto a retirar (USD):</label><div class="calc-input-row"><strong>US$</strong><input id="fl-in" type="number" value="${usd}" min="10" oninput="calcF()"></div></div><div><label class="card-subtitle" for="fl-fee">Comisión total ruta (%):</label><div class="calc-input-row"><input id="fl-fee" type="number" step="0.1" value="${totFee}" min="0" max="25" oninput="calcF()"><strong>%</strong></div></div></div><div class="emerald-visa-card" style="margin-top:1rem"><div class="visa-top"><span>NETO ESTIMADO EN ARS</span><span id="fl-f-lbl">Comisión ${totFee}%</span></div><div class="visa-label">Referencia vía Dólar Cripto compra (${fmtArsDec(rates.cripto.compra)})</div><div class="visa-amount" id="fl-net">${fmtArs(net)}</div><div class="visa-footer"><span>${escHtml(name)}</span><span id="fl-mep">Vía MEP compra: ${fmtArs(netMep)}</span></div></div><div class="info-note" style="margin-top:.85rem"><strong>Divulgación:</strong> Enlaces informativos hacia sitios oficiales de plataformas fintech.</div><div class="alt-row"><strong>${escHtml(MON.aff.takenos.name)}</strong><a href="${MON.aff.takenos.url}" target="_blank" rel="noopener sponsored">Sitio oficial →</a></div><div class="alt-row"><strong>${escHtml(MON.aff.wallbit.name)}</strong><a href="${MON.aff.wallbit.url}" target="_blank" rel="noopener sponsored">Sitio oficial →</a></div></div><div class="bento-card"><div class="card-title">Otras Plataformas de Cobro Internacional</div><div class="link-chip-grid">${rel}</div></div></div><script>function calcF(){const u=Math.max(0,Number(document.getElementById('fl-in').value||0)),fe=Math.max(0,Number(document.getElementById('fl-fee').value||0));const f=x=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(x);const n=Math.round(u*(1-fe/100)*window.__RATES__.cripto.compra),m=Math.round(u*(1-fe/100)*window.__RATES__.bolsa.compra);document.getElementById('fl-net').textContent=f(n);document.getElementById('fl-mep').textContent='Vía MEP compra: '+f(m);document.getElementById('fl-f-lbl').textContent='Comisión '+fe.toFixed(1)+'%';}</script>`;
  return layout({
    title: `Cómo cobrar y retirar desde ${name} en Argentina: Comisiones y Tipo de Cambio`,
    desc: `Simulá cuánto recibís neto desde ${name} en pesos o vía MEP/Cripto editando el porcentaje real de comisión.`,
    path: `/freelance/${slug}.html`,
    nav: "freelance",
    lead: "freelance",
    g1: "Retiros desde",
    g2: name,
    market,
    body
  });
}

function renderUsdAmount(amt, market) {
  const { rates, ratesLive } = market;
  const ofi = Math.round(amt * rates.oficial.venta);
  const mep = Math.round(amt * rates.bolsa.venta);
  const blu = Math.round(amt * rates.blue.venta);
  const cri = Math.round(amt * rates.cripto.venta);
  const tar = Math.round(amt * rates.tarjeta.venta);
  const isCore = CORE_USD_AMOUNTS.includes(amt);
  const aChips = CORE_USD_AMOUNTS.filter(a => a !== amt).map(a => `<a class="link-chip" href="/cuanto-es/${a}-dolares-a-pesos.html">US$ ${fmtNum(a)}</a>`).join("");

  const body = `
  <div class="bento-card" style="margin-bottom:1.25rem">
    <div class="card-header-row">
      <div><div class="card-title">Conversor Interactivo USD ↔ ARS en Tiempo Real</div><div class="card-subtitle">Cambiá el monto abajo para calcular cualquier cifra al instante sin recargar la página</div></div>
      <span class="emerald-badge">4 Mercados</span>
    </div>
    <div class="calc-input-row" style="max-width:360px"><strong>US$</strong><input id="ua-in" type="number" value="${amt}" min="1" step="1" oninput="calcUA()" aria-label="Monto en dólares a convertir"></div>
    <div class="bento-3col" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">
      <div class="service-tile"><span class="card-subtitle">Dólar Oficial Venta</span><strong id="ua-of" style="font-size:1.3rem;color:var(--brand-color)">${fmtArs(ofi)}</strong><span class="meta-source">${ratesLive ? fmtArtTime(rates.oficial.fecha) : "Respaldo"}</span></div>
      <div class="service-tile"><span class="card-subtitle">Dólar MEP (Bolsa)</span><strong id="ua-mep" style="font-size:1.3rem">${fmtArs(mep)}</strong><span class="meta-source">${ratesLive ? fmtArtTime(rates.bolsa.fecha) : "Respaldo"}</span></div>
      <div class="service-tile"><span class="card-subtitle">Dólar Blue</span><strong id="ua-bl" style="font-size:1.3rem">${fmtArs(blu)}</strong><span class="meta-source">${ratesLive ? fmtArtTime(rates.blue.fecha) : "Respaldo"}</span></div>
      <div class="service-tile"><span class="card-subtitle">Dólar Cripto</span><strong id="ua-cr" style="font-size:1.3rem">${fmtArs(cri)}</strong><span class="meta-source">${ratesLive ? fmtArtTime(rates.cripto.fecha) : "Respaldo"}</span></div>
    </div>
  </div>
  <div class="bento-card" style="margin-bottom:1.25rem">
    <div class="card-title">Detalle por Tipo de Cambio para US$ <span id="ua-lbl">${fmtNum(amt)}</span></div>
    <div class="table-wrapper"><table><thead><tr><th>Tipo de Cambio</th><th>Compra</th><th>Venta</th><th>Hora Fuente</th><th>Total Venta</th></tr></thead><tbody>
      <tr><th>Dólar Oficial (cancelando resumen en USD)</th><td>${fmtArsDec(rates.oficial.compra)}</td><td>${fmtArsDec(rates.oficial.venta)}</td><td>${fmtArtTime(rates.oficial.fecha)}</td><td><strong id="tb-of" style="color:var(--brand-color)">${fmtArs(ofi)}</strong></td></tr>
      <tr><th>Dólar MEP (Bolsa)</th><td>${fmtArsDec(rates.bolsa.compra)}</td><td>${fmtArsDec(rates.bolsa.venta)}</td><td>${fmtArtTime(rates.bolsa.fecha)}</td><td id="tb-mep">${fmtArs(mep)}</td></tr>
      <tr><th>Dólar Blue</th><td>${fmtArsDec(rates.blue.compra)}</td><td>${fmtArsDec(rates.blue.venta)}</td><td>${fmtArtTime(rates.blue.fecha)}</td><td id="tb-bl">${fmtArs(blu)}</td></tr>
      <tr><th>Dólar Cripto (USDT)</th><td>${fmtArsDec(rates.cripto.compra)}</td><td>${fmtArsDec(rates.cripto.venta)}</td><td>${fmtArtTime(rates.cripto.fecha)}</td><td id="tb-cr">${fmtArs(cri)}</td></tr>
      <tr><th>Tarjeta en Pesos (Oficial + 30% anticipo ARCA)</th><td>—</td><td>${fmtArsDec(rates.tarjeta.venta)}</td><td>${fmtArtTime(rates.tarjeta.fecha)}</td><td id="tb-tj" style="color:var(--text-muted)">${fmtArs(tar)}</td></tr>
    </tbody></table></div>
  </div>
  <div class="bento-card"><div class="card-title">Montos de Referencia Frecuentes</div><div class="link-chip-grid">${aChips}</div></div>
  <script>
  function calcUA(){
    const u=Math.max(0,Number(document.getElementById('ua-in').value||0));
    const f=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(n);
    const r=window.__RATES__;
    document.getElementById('ua-lbl').textContent=new Intl.NumberFormat('es-AR').format(u);
    document.getElementById('ua-of').textContent=f(Math.round(u*r.oficial.venta));
    document.getElementById('ua-mep').textContent=f(Math.round(u*r.bolsa.venta));
    document.getElementById('ua-bl').textContent=f(Math.round(u*r.blue.venta));
    document.getElementById('ua-cr').textContent=f(Math.round(u*r.cripto.venta));
    document.getElementById('tb-of').textContent=f(Math.round(u*r.oficial.venta));
    document.getElementById('tb-mep').textContent=f(Math.round(u*r.bolsa.venta));
    document.getElementById('tb-bl').textContent=f(Math.round(u*r.blue.venta));
    document.getElementById('tb-cr').textContent=f(Math.round(u*r.cripto.venta));
    document.getElementById('tb-tj').textContent=f(Math.round(u*r.tarjeta.venta));
  }
  </script>`;
  return layout({
    title: `Cuánto son US$ ${fmtNum(amt)} a Pesos Argentinos Hoy (Oficial, MEP, Blue y Cripto)`,
    desc: `Convertí US$ ${fmtNum(amt)} a pesos argentinos hoy comparando Dólar Oficial, MEP, Blue, Cripto y Tarjeta con horario de actualización por fuente.`,
    path: `/cuanto-es/${amt}-dolares-a-pesos.html`,
    nav: "dashboard",
    g1: `US$ ${fmtNum(amt)}`,
    g2: "a Pesos Hoy",
    market,
    body,
    noindex: !isCore
  });
}

function renderLatam(countryKey, market) {
  const { latam, latamLive } = market;
  const srcNote = latamLive ? "Fuente: Open ER-API (tipo de cambio interbancario de referencia; el spread minorista puede variar)" : "Dato de respaldo";
  if (!countryKey) {
    const cards = Object.entries(latam).map(([k, v]) => `<a href="/latam/dolar-${k}-usdt.html" class="service-tile"><span class="soft-badge">${v.code} · Ref. ${v.rate}</span><strong>${v.name} (USD → ${v.code})</strong><span class="card-subtitle">${v.banks}</span></a>`).join("");
    return layout({ title: "Conversores USD en Latinoamérica (México, Colombia, Chile y Uruguay)", desc: srcNote, path: "/latam/index.html", nav: "latam", g1: "Conversores", g2: "Latinoamérica", market, body: `<div class="bento-card"><div class="card-title">Simuladores Multi-País LATAM</div><div class="card-subtitle">${srcNote}</div><div class="bento-3col">${cards}</div></div>` });
  }
  const c = latam[countryKey];
  const body = `<div class="bento-2col"><div class="bento-card"><div class="card-title">Simulador USD a ${c.code} (${c.name})</div><div class="card-subtitle">${srcNote} · Ref: ${c.rate} ${c.code}</div><div style="display:grid;grid-template-columns:1.2fr .8fr;gap:.65rem;margin-top:.5rem"><div><label class="card-subtitle" for="l-in">Monto USD:</label><div class="calc-input-row"><strong>US$</strong><input id="l-in" type="number" value="1000" oninput="calcL()"></div></div><div><label class="card-subtitle" for="l-fee">Comisión / spread (%):</label><div class="calc-input-row"><input id="l-fee" type="number" step="0.1" value="0.5" oninput="calcL()"><strong>%</strong></div></div></div><div class="emerald-visa-card" style="margin-top:1rem"><div class="visa-top"><span>${c.name.toUpperCase()}</span><span>${c.code}</span></div><div class="visa-label">Estimación neta aplicando tu comisión</div><div class="visa-amount" id="l-out">${fmtNum(1000 * 0.995 * c.rate)} ${c.code}</div><div class="visa-footer"><span>Ref. ${c.rate} ${c.code}</span><span>${c.banks}</span></div></div></div><div class="bento-card"><div class="card-title">Recursos Adicionales</div><p class="card-subtitle">Podés descargar nuestra plantilla de seguimiento multi-moneda o consultar plataformas reguladas en tu país.</p><a class="cta-full cta-outline" href="/kit-financiero-pro.html">📊 Ver Planilla Editable Multi-Moneda →</a></div></div><script>function calcL(){const u=Number(document.getElementById('l-in').value||0),fe=Number(document.getElementById('l-fee').value||0);document.getElementById('l-out').textContent=new Intl.NumberFormat('es-AR').format(Math.round(u*(1-fe/100)*${c.rate}))+' ${c.code}';}</script>`;
  return layout({ title: `Simulador USD a ${c.code} (${c.name}) — Tipo de Cambio y Spread Editable`, desc: `Convertí dólares a ${c.code} (${c.name}) ajustando el spread o comisión de retiro.`, path: `/latam/dolar-${countryKey}-usdt.html`, nav: "latam", g1: "Simulador USD a", g2: c.name, market, body });
}

function renderKit(market) {
  const body = `<div class="bento-2col"><div class="bento-card"><div class="card-title">Kit Financiero Pro Argentina 2026</div><div class="card-subtitle">Plantilla descargable para Google Sheets y Excel para organizar gastos en USD, topes de billeteras, cuotas y facturación</div><div class="emerald-visa-card" style="margin-top:1rem"><div class="visa-top"><span>PLANTILLA EDITABLE</span><span>ENTREGA AUTOMÁTICA</span></div><div class="visa-label">Archivo listo para usar + muestra gratuita en CSV</div><div class="visa-amount">$ 3.500 ARS</div><div class="visa-footer"><span>Vía Cafecito / Mercado Pago</span><span>Sin suscripción</span></div></div><a class="cta-full" href="${MON.kitUrl}" target="_blank" rel="noopener">☕ Apoyar y obtener Kit Pro en Cafecito ($3.500 ARS) →</a><a class="cta-full cta-outline" href="/descargas/planilla-pro-completa-2026.csv">Descargar Muestra CSV Gratis ↓</a></div><div class="bento-card"><div class="card-title">Qué incluye la Plantilla</div><div class="alt-row"><strong>1. Comparador Resumen en USD (Oficial/MEP) vs. ARS (+30% e IVA)</strong><span class="soft-badge">Fórmulas abiertas</span></div><div class="alt-row"><strong>2. Calculadora de Retiros Freelance con comisiones propias</strong><span class="soft-badge">Personalizable</span></div><div class="alt-row"><strong>3. Control anual de escalas de Monotributo e IPC</strong><span class="soft-badge">Editable</span></div><div class="alt-row"><strong>4. Optimizador de liquidez según topes de billeteras</strong><span class="soft-badge">TEA compuesta</span></div></div></div>`;
  return layout({ title: "Kit Financiero Pro Argentina 2026 — Planilla Editable Sheets y Excel", desc: "Plantilla descargable para control de consumos en dólares, billeteras con tope y monotributo.", path: "/kit-financiero-pro.html", nav: "kit", g1: "Plantilla", g2: "Kit Financiero Pro", market, body });
}

function renderPanel(market) {
  const { rates, ratesLive, walletsLive, pfLive, lastInfl } = market;
  const body = `<div class="bento-card"><div class="card-title">Diagnóstico Técnico de Conectividad (Uso Interno)</div><div class="alt-row"><strong>DolarApi.com</strong><span class="status-pill"><span class="status-dot"></span>${ratesLive ? fmtArtTime(rates.cripto.fecha) : "Respaldo"}</span></div><div class="alt-row"><strong>ArgentinaDatos / CAFCI</strong><span class="status-pill"><span class="status-dot"></span>${walletsLive ? "Conectado" : "Respaldo"}</span></div><div class="alt-row"><strong>BCRA Plazos Fijos</strong><span class="status-pill"><span class="status-dot"></span>${pfLive ? "Conectado" : "Respaldo"}</span></div><div class="alt-row"><strong>INDEC IPC</strong><span class="status-pill"><span class="status-dot"></span>${lastInfl.valor}% (${fmtMonthLabel(lastInfl.fecha)})</span></div></div>`;
  return layout({ title: "Estado Técnico — DólarAhorro AR", desc: "Página técnica interna de estado de fuentes.", path: "/panel-ingresos.html", nav: "legal", g1: "Estado", g2: "de Fuentes", market, body, noindex: true });
}

function renderCuotasVsContado(market, searchParams) {
  const { wallets, pfTopMajor, lastInfl, inflInteranual } = market;
  const inflVal = Number(lastInfl.valor || 2.2);
  const inflLabel = fmtMonthLabel(lastInfl.fecha);
  const defTna = Number(wallets[0]?.tna || pfTopMajor?.tna || 22);
  const topName = wallets[0]?.name || "Billetera ref.";

  const cash0 = qNum(searchParams, "contado", 500000, 100, 1e12);
  const total0 = qNum(searchParams, "total", 560000, 100, 1e12);
  const n0 = Math.round(qNum(searchParams, "cuotas", 6, 2, 36));
  const inf0 = qNum(searchParams, "inf", inflVal, 0, 100);
  const tna0 = qNum(searchParams, "tna", defTna, 0, 1000);

  // Pre-renderizado SSR exacto (descontando tanto por tasa de oportunidad mensual TEM como por inflación)
  const each0 = total0 / n0;
  const recargoPct0 = (((total0 - cash0) / cash0) * 100).toFixed(1);
  const tem0 = (tna0 / 100) / 12;
  const infRate0 = inf0 / 100;

  let vpTnaSum0 = 0;
  let vpInfSum0 = 0;
  let rowsHtml0 = "";
  for (let i = 1; i <= n0; i++) {
    const vpTna = each0 / Math.pow(1 + tem0, i);
    const vpInf = each0 / Math.pow(1 + infRate0, i);
    vpTnaSum0 += vpTna;
    vpInfSum0 += vpInf;
    const lic = ((1 - vpInf / each0) * 100).toFixed(1);
    rowsHtml0 += `<tr><th>Cuota ${i} (mes ${i})</th><td>${fmtArs(each0)}</td><td><strong>${fmtArs(vpTna)}</strong></td><td>${fmtArs(vpInf)} <span class="soft-badge">-${lic}%</span></td></tr>`;
  }
  let balance0 = cash0;
  for (let i = 1; i <= n0; i++) {
    balance0 = balance0 * (1 + tem0) - each0;
  }
  const diffVp0 = Math.round(cash0 - vpTnaSum0);
  const cuotasWins0 = vpTnaSum0 < cash0;
  const shareInit = `${cuotasWins0 ? "CONVIENEN LAS CUOTAS" : "CONVIENE CONTADO"} · Contado ${fmtArs(cash0)} vs. ${n0} cuotas (total ${fmtArs(total0)}). Valor presente financiero (TNA ${tna0}%): ${fmtArs(Math.round(vpTnaSum0))}. Simulalo acá: ${SITE_URL}/calculadora-cuotas-vs-contado.html?contado=${cash0}&total=${total0}&cuotas=${n0}&inf=${inf0}&tna=${tna0}`;

  const schemaJson = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "¿Qué tasa conviene usar para comparar cuotas vs. contado en Argentina?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Financieramente corresponde descontar las cuotas con tu tasa de costo de oportunidad en pesos (la TNA/TEM que rinde tu dinero invertido en una billetera remunerada o FCI mientras vas pagando cada resumen). Adicionalmente, el descuento por inflación mensual estimada muestra el esfuerzo real en poder adquisitivo."
        }
      },
      {
        "@type": "Question",
        name: "¿Qué datos oficiales precarga esta calculadora?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Precarga la TNA líder vigente de cuentas remuneradas/FCI (" + defTna + "% TNA) como tasa de oportunidad y el último IPC mensual publicado por INDEC (" + inflVal + "% en " + inflLabel + ", " + inflInteranual + "% interanual) como referencia de inflación."
        }
      }
    ]
  };

  const body = `
  <div class="info-note">
    <strong>Metodología financiera rigurosa:</strong> Para decidir con tu bolsillo hoy, descontamos las cuotas a fin de cada mes usando tu <strong>tasa de oportunidad financiera (TEM = TNA / 12, precargada en ${tna0}% TNA de ${escHtml(topName)})</strong> — es decir, cuánto rinde dejar el efectivo invertido mientras pagás cada cuota. En paralelo mostramos el valor real ajustado por <strong>inflación mensual estimada (referencia IPC INDEC ${inflLabel}: ${inflVal}% mensual · ${inflInteranual}% interanual)</strong>.
  </div>

  <div class="bento-2col">
    <div class="bento-card">
      <div class="card-header-row">
        <div><div class="card-title">¿Conviene Contado o Cuotas?</div><div class="card-subtitle">Todos los valores se actualizan en vivo y generan un link compartible</div></div>
        <span class="emerald-badge">Editable</span>
      </div>
      <label class="card-subtitle" for="cv-cash">Precio al contado / transferencia (ARS):</label>
      <div class="calc-input-row"><strong>ARS $</strong><input id="cv-cash" type="number" value="${cash0}" min="100" step="1000" oninput="calcCuotas()"></div>

      <label class="card-subtitle" for="cv-total">Precio total sumando todas las cuotas (ARS):</label>
      <div class="calc-input-row"><strong>ARS $</strong><input id="cv-total" type="number" value="${total0}" min="100" step="1000" oninput="calcCuotas()"></div>

      <label class="card-subtitle" for="cv-n">Cantidad de cuotas mensuales (primera cuota a 30 días):</label>
      <div class="calc-input-row"><input id="cv-n" type="number" value="${n0}" min="2" max="36" oninput="calcCuotas()"><strong>cuotas</strong></div>
      <div class="segmented-toggle" style="margin:.4rem 0 .75rem" id="cv-presets">
        ${[3, 6, 9, 12, 18].map(num => `<button type="button" class="seg-btn ${n0 === num ? "active" : ""}" onclick="setCuotas(${num},this)">${num} cuotas</button>`).join("")}
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:.65rem">
        <div><label class="card-subtitle" for="cv-tna">Tasa de oportunidad TNA (%):</label><div class="calc-input-row"><input id="cv-tna" type="number" step="0.5" value="${tna0}" oninput="calcCuotas()"><strong>%</strong></div></div>
        <div><label class="card-subtitle" for="cv-inf">Inflación mensual est. (%):</label><div class="calc-input-row"><input id="cv-inf" type="number" step="0.1" value="${inf0}" oninput="calcCuotas()"><strong>%</strong></div></div>
      </div>
    </div>

    <div class="bento-card">
      <div class="card-header-row">
        <div><div class="card-title">Veredicto por Costo de Oportunidad (TNA)</div><div class="card-subtitle">Cuotas pagaderas al cierre de cada mes</div></div>
        <span class="soft-badge" id="cv-recargo-badge">${Number(recargoPct0) >= 0 ? "+" : ""}${recargoPct0}% nominal</span>
      </div>

      <div class="emerald-visa-card" id="cv-verdict-card">
        <div class="visa-top"><span id="cv-winner">${cuotasWins0 ? "✅ CONVIENEN LAS CUOTAS" : "💵 CONVIENE CONTADO"}</span><span id="cv-cuota-val">${n0} cuotas</span></div>
        <div class="visa-label" id="cv-winner-sub">Valor presente financiero hoy (descontado a ${tna0}% TNA vs. contado ${fmtArs(cash0)})</div>
        <div class="visa-amount" id="cv-vp">${fmtArs(Math.round(vpTnaSum0))}</div>
        <div class="visa-footer"><span id="cv-diff">${cuotasWins0 ? "Ventaja financiera hoy: +" + fmtArs(diffVp0) : "Contado ahorra: +" + fmtArs(Math.abs(diffVp0))}</span><span id="cv-vp-inf">VP por IPC: ${fmtArs(Math.round(vpInfSum0))}</span></div>
      </div>

      <div class="alt-row">
        <div><strong>Saldo final invirtiendo el contado</strong><div class="card-subtitle">Dejando ${fmtArs(cash0)} al ${tna0}% TNA y pagando cada cuota</div></div>
        <strong id="cv-invest" style="color:var(--brand-color)">${balance0 >= 0 ? "Sobran +" : "Faltan "}${fmtArs(Math.abs(Math.round(balance0)))}</strong>
      </div>
      <div class="alt-row">
        <div><strong>Valor fijo de cada cuota</strong><div class="card-subtitle">Importe nominal en el resumen mensual</div></div>
        <strong id="cv-each">${fmtArs(each0)} / mes</strong>
      </div>
      <textarea id="cv-share-text" class="sr-only" readonly>${escHtml(shareInit)}</textarea>
      <div style="display:flex;gap:.55rem;margin-top:.85rem;flex-wrap:wrap;align-items:center">
        <button type="button" class="cta-full" style="flex:1;margin-top:0" onclick="shareCuotasWa()">Compartir en WhatsApp →</button>
        <span class="copy-wrap">
          <button type="button" class="cta-full cta-outline copy-btn" style="margin-top:0" command="--copy" commandfor="cv-share-text">Copiar link con cálculo</button>
          <span class="copy-tip" role="status"></span>
        </span>
      </div>
    </div>
  </div>

  <div class="bento-card">
    <div class="card-title">Cronograma Mes a Mes (Descuento Financiero TNA vs. Poder Adquisitivo IPC)</div>
    <div class="card-subtitle">Comparación de cada cuota a fin de mes descontada por tu TNA de inversión y por la inflación mensual proyectada</div>
    <div class="table-wrapper" tabindex="0" role="region" aria-label="Tabla de cuotas descontadas mes a mes">
      <table>
        <thead><tr><th>Período</th><th>Cuota Nominal</th><th>Valor Presente (TNA)</th><th>Poder Real (IPC)</th></tr></thead>
        <tbody id="cv-tbody">${rowsHtml0}</tbody>
      </table>
    </div>
  </div>

  <script>
  function setCuotas(n, btn) {
    document.getElementById('cv-n').value = n;
    document.querySelectorAll('#cv-presets .seg-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    calcCuotas();
  }
  function calcCuotas() {
    const cash = Math.max(1, Number(document.getElementById('cv-cash').value || 0));
    const total = Math.max(1, Number(document.getElementById('cv-total').value || 0));
    const n = Math.max(2, Math.min(36, Math.round(Number(document.getElementById('cv-n').value || 6))));
    const infPct = Math.max(0, Number(document.getElementById('cv-inf').value || 0));
    const tnaPct = Math.max(0, Number(document.getElementById('cv-tna').value || 0));
    const inf = infPct / 100;
    const tem = (tnaPct / 100) / 12;
    const fmt = v => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(v);

    const each = total / n;
    const recargoPct = (((total - cash) / cash) * 100).toFixed(1);
    document.getElementById('cv-recargo-badge').textContent = (Number(recargoPct) >= 0 ? '+' : '') + recargoPct + '% nominal';

    let vpTnaSum = 0;
    let vpInfSum = 0;
    let rowsHtml = '';
    for (let i = 1; i <= n; i++) {
      const vpTna = each / Math.pow(1 + tem, i);
      const vpInf = each / Math.pow(1 + inf, i);
      vpTnaSum += vpTna;
      vpInfSum += vpInf;
      const lic = ((1 - vpInf / each) * 100).toFixed(1);
      rowsHtml += '<tr><th>Cuota ' + i + ' (mes ' + i + ')</th><td>' + fmt(each) + '</td><td><strong>' + fmt(vpTna) + '</strong></td><td>' + fmt(vpInf) + ' <span class="soft-badge">-' + lic + '%</span></td></tr>';
    }

    let balance = cash;
    for (let i = 1; i <= n; i++) {
      balance = balance * (1 + tem) - each;
    }

    const diffVp = Math.round(cash - vpTnaSum);
    const cuotasWins = vpTnaSum < cash;
    const winTxt = cuotasWins ? '✅ CONVIENEN LAS CUOTAS' : '💵 CONVIENE CONTADO';
    document.getElementById('cv-winner').textContent = winTxt;
    document.getElementById('cv-cuota-val').textContent = n + ' cuotas';
    document.getElementById('cv-vp').textContent = fmt(Math.round(vpTnaSum));
    document.getElementById('cv-winner-sub').textContent = 'Valor presente financiero hoy (descontado a ' + tnaPct + '% TNA vs. contado ' + fmt(cash) + ')';
    document.getElementById('cv-diff').textContent = cuotasWins
      ? 'Ventaja financiera hoy: +' + fmt(diffVp)
      : 'Contado ahorra: +' + fmt(Math.abs(diffVp));
    document.getElementById('cv-vp-inf').textContent = 'VP por IPC: ' + fmt(Math.round(vpInfSum));
    document.getElementById('cv-each').textContent = fmt(each) + ' / mes';
    document.getElementById('cv-invest').textContent = (balance >= 0 ? 'Sobran +' : 'Faltan ') + fmt(Math.abs(Math.round(balance)));
    document.getElementById('cv-tbody').innerHTML = rowsHtml;

    const urlShare = '${SITE_URL}/calculadora-cuotas-vs-contado.html?contado=' + cash + '&total=' + total + '&cuotas=' + n + '&inf=' + infPct + '&tna=' + tnaPct;
    document.getElementById('cv-share-text').value =
      winTxt + ' · Contado ' + fmt(cash) + ' vs. ' + n + ' cuotas (total ' + fmt(total) + '). Valor presente (TNA ' + tnaPct + '%): ' + fmt(Math.round(vpTnaSum)) + '. Simulalo acá: ' + urlShare;
  }
  function shareCuotasWa() {
    const msg = document.getElementById('cv-share-text').value;
    window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }
  </script>`;
  return layout({
    title: "Calculadora Cuotas vs. Contado Argentina (Costo de Oportunidad TNA e IPC)",
    desc: "Calculá si conviene pagar al contado o en cuotas descontando con tu TNA de inversión y comparando contra el IPC del INDEC. Compartí tu resultado por link.",
    path: "/calculadora-cuotas-vs-contado.html",
    nav: "cuotas",
    g1: "Calculadora de",
    g2: "Cuotas vs. Contado",
    market,
    body,
    schemaJson
  });
}

// Página minimalista dedicada para <iframe> externo con link de atribución dofollow
function renderEmbed(market) {
  const { rates, ratesLive } = market;
  const ts = ratesLive ? fmtArtTime(rates.cripto.fecha) : "respaldo";
  return `<!DOCTYPE html><html lang="es-AR"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="noindex, follow">
<title>Cotización Dólar Hoy — ${escHtml(MON.siteName)}</title>
<style>
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#121a16);--soft:light-dark(#f4f6f5,#19241e);--txt:light-dark(#111827,#f3f7f5);--mut:light-dark(#4b5563,#b2c5ba);--brd:light-dark(rgba(17,24,39,.1),rgba(255,255,255,.12));--brand:light-dark(#0e7c44,#20b468)}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui,-apple-system,sans-serif;background:transparent;color:var(--txt);padding:4px}
.w-box{background:var(--bg);border:1px solid var(--brd);border-radius:18px;padding:14px 16px}
.w-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;font-size:13px}
.w-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
@media(max-width:520px){.w-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.w-cell{background:var(--soft);border-radius:12px;padding:9px 10px}
.w-lbl{font-size:11px;color:var(--mut);display:block}
.w-val{font-size:15px;font-weight:800;font-variant-numeric:tabular-nums}
.w-foot{display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:11.5px;color:var(--mut);flex-wrap:wrap;gap:6px}
.w-foot a{color:var(--brand);font-weight:700;text-decoration:none}
.w-foot a:hover{text-decoration:underline}
</style></head><body>
<div class="w-box">
  <div class="w-top">
    <strong>💵 Dólar Hoy en Argentina</strong>
    <span style="color:var(--mut);font-size:11.5px">Act. ${escHtml(ts)}</span>
  </div>
  <div class="w-grid">
    <div class="w-cell"><span class="w-lbl">Oficial</span><span class="w-val" style="color:var(--brand)">${fmtArsDec(rates.oficial.venta)}</span></div>
    <div class="w-cell"><span class="w-lbl">MEP</span><span class="w-val">${fmtArsDec(rates.bolsa.venta)}</span></div>
    <div class="w-cell"><span class="w-lbl">Blue</span><span class="w-val">${fmtArsDec(rates.blue.venta)}</span></div>
    <div class="w-cell"><span class="w-lbl">Cripto</span><span class="w-val">${fmtArsDec(rates.cripto.venta)}</span></div>
  </div>
  <div class="w-foot">
    <span>Tarjeta (+30% ARCA): <strong>${fmtArsDec(rates.tarjeta.venta)}</strong></span>
    <a href="${SITE_URL}/" target="_blank" rel="noopener">Simuladores en vivo por ${escHtml(MON.siteName)} ↗</a>
  </div>
</div>
</body></html>`;
}

function renderWidget(market) {
  const embedCode = `<iframe src="${SITE_URL}/embed.html" width="100%" height="175" style="border:0;border-radius:18px;overflow:hidden" loading="lazy" title="Cotización Dólar Hoy en Argentina - DólarAhorro AR"></iframe>\n<p style="font-size:12px;margin-top:4px">Fuente: <a href="${SITE_URL}/" target="_blank" rel="noopener">DólarAhorro AR — Simuladores Financieros</a></p>`;
  const body = `
  <div class="bento-card" style="margin-bottom:1.25rem">
    <div class="card-header-row">
      <div><div class="card-title">Vista Previa Real del Widget Embebible (<code>/embed.html</code>)</div><div class="card-subtitle">Diseño liviano, sin menús ni distracciones, adaptable automáticamente a modo claro y oscuro</div></div>
      <span class="emerald-badge">Gratis</span>
    </div>
    <iframe src="/embed.html" width="100%" height="175" style="border:0;border-radius:18px;overflow:hidden" title="Vista previa del widget DólarAhorro AR"></iframe>
  </div>
  <div class="bento-card">
    <div class="card-title">Insertá este Widget en tu Blog, Medio o Sitio Web</div>
    <div class="card-subtitle">Copiá y pegá este bloque HTML. Apunta a <code>/embed.html</code> (página dedicada minimalista) e incluye atribución a la fuente.</div>
    <pre id="widget-code-pre" tabindex="0" style="white-space:pre-wrap;overflow-wrap:anywhere;margin:.85rem 0;padding:1rem;background:var(--surface-soft);border-radius:14px;overflow-x:auto;font-size:.82rem;border:1px solid var(--border-color)">${escHtml(embedCode)}</pre>
    <span class="copy-wrap">
      <button type="button" class="cta-full copy-btn" style="max-width:320px;margin-top:0" command="--copy" commandfor="widget-code-pre">Copiar código HTML del Widget</button>
      <span class="copy-tip" role="status"></span>
    </span>
  </div>`;
  return layout({
    title: "Widget Gratuito de Cotización Dólar Argentina para tu Web — DólarAhorro AR",
    desc: "Insertá gratis las cotizaciones del Dólar Oficial, MEP, Blue y Cripto en vivo en tu web o blog con nuestro iframe liviano /embed.html.",
    path: "/widget.html",
    nav: "widget",
    g1: "Widget Gratis",
    g2: "para tu Web",
    market,
    body
  });
}

function renderTrustPage(slug, market) {
  const { lastInfl } = market;
  const inflLabel = fmtMonthLabel(lastInfl.fecha);
  const pages = {
    metodologia: {
      title: "Metodología, Fuentes de Datos y Fórmulas — DólarAhorro AR",
      desc: "Conocé las fuentes públicas (BCRA, INDEC, CAFCI, DolarApi), convenciones matemáticas y criterios tributarios utilizados en DólarAhorro AR.",
      path: "/metodologia.html",
      g1: "Metodología y",
      g2: "Fuentes Oficiales",
      html: `
      <div class="bento-card prose-block">
        <div class="card-subtitle">Última revisión metodológica: 24 de noviembre de 2026</div>
        <h2>1. Fuentes primarias y frecuencia de actualización</h2>
        <ul>
          <li><strong>Cotizaciones cambiarias (Oficial, MEP, CCL, Blue, Cripto y Tarjeta):</strong> consultadas cada 60 segundos vía <code>DolarApi.com</code>, mostrando en pantalla el sello horario exacto (ART) que reporta cada mercado de forma independiente.</li>
          <li><strong>Plazos Fijos bancarios:</strong> relevamiento del Régimen Informativo de Transparencia del <strong>BCRA</strong> (vía <code>ArgentinaDatos.com</code>, caché de 15 minutos). Separamos explícitamente los <strong>10 mayores bancos por volumen de depósitos</strong> de entidades medianas/compañías financieras para no sesgar las simulaciones con tasas promocionales de nicho.</li>
          <li><strong>Cuentas remuneradas y FCI Money Market:</strong> combinación de tasas reportadas y variación diaria del Valor de Cuotaparte (VCP) informada por <strong>CAFCI</strong>. Se filtran productos exclusivos para personas jurídicas (como cuentas corporativas).</li>
          <li><strong>Índice de Precios al Consumidor (IPC):</strong> serie histórica oficial publicada mensualmente por el <strong>INDEC</strong> (${inflLabel}: ${lastInfl.valor}%).</li>
        </ul>
        <h2>2. Fórmulas financieras y convenciones</h2>
        <ul>
          <li><strong>Plazo Fijo Tradicional (ARS):</strong> interés simple nominal: <code>Interés = Capital × (TNA / 100) × (días / 365)</code>.</li>
          <li><strong>Billeteras y FCI Money Market (ARS):</strong> interés compuesto diario respetando el tope máximo remunerado informado por cada entidad: <code>Ganancia = mín(Capital, Tope) × ((1 + (TNA / 100) / 365)^días − 1)</code>.</li>
          <li><strong>Rendimientos Cripto (USDT/USDC):</strong> se expresan en <strong>APY</strong> (tasa efectiva anual) cuando la fuente así lo reporta; si un proveedor informa APY en pesos, se convierte a TNA equivalente diaria para homogeneizar la tabla.</li>
          <li><strong>Cuotas vs. Contado:</strong> el veredicto principal descuenta cada cuota mensual vencida con la tasa efectiva mensual de oportunidad (<code>TEM = TNA / 12</code>) y exhibe en paralelo el descuento por inflación esperada.</li>
        </ul>
        <h2>3. Encuadre tributario de consumos en moneda extranjera (ARCA)</h2>
        <p>Tras la flexibilización cambiaria, cancelar el resumen de la tarjeta de crédito entregando <strong>dólares en cuenta (comprados al Dólar Oficial o vía Dólar MEP)</strong> antes del vencimiento (aplicando <em>stop debit</em> sobre el débito en pesos) evita la percepción del 30%.</p>
        <p>Cuando el resumen se abona en pesos, el <strong>30% de percepción de ARCA</strong> funciona como un <strong>anticipo a cuenta del Impuesto a las Ganancias o Bienes Personales</strong> (o sujeto al régimen de devolución anual para quienes no resulten alcanzados). En servicios digitales del exterior alcanzados por el <strong>21% de IVA digital</strong>, ambos porcentajes se calculan de forma aditiva sobre el importe neto de la operación (<code>Neto × (1 + 0,30 + 0,21)</code>), sin acumularse uno sobre otro.</p>
        <h2>4. Registro público de cambios (Changelog)</h2>
        <ul>
          <li><strong>24/11/2026:</strong> Incorporación de comparativa de 4 vías (Oficial en USD, MEP, Cripto y Tarjeta en ARS), separación de los 10 bancos principales del BCRA, filtro de cuentas corporativas, pre-renderizado SSR completo y páginas institucionales.</li>
          <li><strong>23/11/2026:</strong> Lanzamiento de la calculadora Cuotas vs. Contado con IPC INDEC en vivo y editor de TNA propia en navegador.</li>
        </ul>
      </div>`
    },
    sobre: {
      title: "Quiénes Somos, Independencia Editorial y Contacto — DólarAhorro AR",
      desc: "Conocé el proyecto independiente DólarAhorro AR, nuestra política de transparencia comercial y canales de contacto.",
      path: "/sobre-nosotros.html",
      g1: "Sobre el Proyecto",
      g2: "DólarAhorro AR",
      html: `
      <div class="bento-card prose-block">
        <h2>Qué es DólarAhorro AR</h2>
        <p><strong>DólarAhorro AR</strong> es una plataforma argentina independiente de calculadoras financieras abiertas y gratuitas creada para ayudar a consumidores, ahorristas, inquilinos y trabajadores independientes a comparar escenarios reales con números transparentes, topes visibles y fórmulas verificables.</p>
        <h2>Independencia editorial y divulgación comercial</h2>
        <p>Todas las tablas y comparadores del sitio ordenan sus resultados <strong>exclusivamente por criterio matemático objetivo</strong> (menor costo total en pesos o mayor tasa efectiva reportada). Ninguna entidad bancaria, billetera virtual ni exchange puede pagar para alterar su posición en nuestros rankings.</p>
        <p>Para sostener la infraestructura gratuita y sin publicidad invasiva, el proyecto ofrece una plantilla descargable opcional (<a href="/kit-financiero-pro.html">Kit Financiero Pro</a>) a través de <a href="${MON.kitUrl}" target="_blank" rel="noopener">Cafecito</a> e incluye enlaces informativos hacia plataformas financieras.</p>
        <h2>Contacto y reporte de correcciones</h2>
        <p>Si detectás una tasa intradiaria desactualizada, un tope modificado por una entidad o un error de cálculo, podés dejarnos un mensaje público o directo a través de nuestro perfil oficial verificado en <a href="${MON.kitUrl}" target="_blank" rel="noopener">cafecito.app/dolarahorrarar</a> o consultar el estado de nuestros datos abiertos en <a href="/api/cotizaciones.json">/api/cotizaciones.json</a>.</p>
      </div>`
    },
    privacidad: {
      title: "Política de Privacidad y Uso de Datos Locales — DólarAhorro AR",
      desc: "Política de privacidad de DólarAhorro AR: sin cuentas ni registro, almacenamiento local en tu navegador y cero venta de datos personales.",
      path: "/privacidad.html",
      g1: "Política de",
      g2: "Privacidad",
      html: `
      <div class="bento-card prose-block">
        <div class="card-subtitle">Vigencia: noviembre de 2026</div>
        <h2>1. Cero registro y privacidad por diseño</h2>
        <p><strong>DólarAhorro AR</strong> no exige crear cuentas, iniciar sesión ni ingresar datos identificatorios (nombre, DNI, CUIT, correo electrónico ni claves bancarias) para utilizar ninguna de sus calculadoras.</p>
        <h2>2. Almacenamiento estrictamente local (<code>localStorage</code>)</h2>
        <p>Los montos que simulás y las tasas personalizadas que agregás en la sección <em>Mi Propia TNA</em> se procesan y guardan únicamente en la memoria local de tu propio navegador (claves <code>color-scheme</code>, <code>dolarahorro_custom_wallets_v1</code> y <code>dolarahorro_tna_edits_v1</code>). Esos valores nunca se transmiten a nuestros servidores y podés borrarlos con un clic desde el botón <em>Restaurar Oficiales</em>.</p>
        <h2>3. Infraestructura y servicios externos</h2>
        <p>El sitio se sirve a través de la red global de <strong>Cloudflare Pages</strong>, que registra métricas técnicas anónimas de red (como dirección IP truncada/mitigación DDoS) para garantizar la disponibilidad del servicio. Cuando seguís un enlace externo (por ejemplo hacia Cafecito/Mercado Pago o WhatsApp), rige la política de privacidad de dicha plataforma.</p>
      </div>`
    },
    terminos: {
      title: "Términos de Uso, Descargo Financiero y Riesgos — DólarAhorro AR",
      desc: "Términos de uso, descargo de responsabilidad impositiva/financiera, alcance de garantía SEDESA y advertencias sobre criptoactivos.",
      path: "/terminos.html",
      g1: "Términos y",
      g2: "Aviso Financiero",
      html: `
      <div class="bento-card prose-block">
        <div class="card-subtitle">Vigencia: noviembre de 2026</div>
        <h2>1. Carácter estrictamente informativo y no vinculante</h2>
        <p>Toda la información, cotizaciones, tasas y simulaciones publicadas en <strong>DólarAhorro AR</strong> tienen carácter educativo y orientativo. <strong>No constituyen asesoramiento financiero, legal, contable, cambiario ni impositivo</strong>, ni oferta pública de valores negociables o criptoactivos.</p>
        <h2>2. Variabilidad de tasas, impuestos y condiciones</h2>
        <p>Las entidades bancarias, sociedades gerentes de FCI y proveedores de servicios de pago pueden modificar sus tasas TNA, topes remunerados, spreads y comisiones en cualquier momento sin previo aviso. Del mismo modo, el encuadre de percepciones de ARCA, IVA sobre servicios digitales e Ingresos Brutos/Sellos provinciales depende de la situación fiscal y domicilio de cada contribuyente. Consultá siempre con tu banco o contador matriculado antes de tomar decisiones patrimoniales.</p>
        <h2>3. Garantía de depósitos y riesgos en criptoactivos</h2>
        <p>En Argentina, únicamente los depósitos elegibles en entidades financieras autorizadas por el BCRA cuentan con cobertura del Seguro de Garantía de los Depósitos (<strong>SEDESA</strong>) hasta los topes legales vigentes. Los Fondos Comunes de Inversión (FCI) conllevan riesgo de mercado sobre el valor de la cuotaparte, y los <strong>criptoactivos o stablecoins (USDT, USDC, protocolos CeFi/DeFi) carecen por completo de garantía estatal o bancaria</strong>, pudiendo implicar la pérdida parcial o total del capital depositado.</p>
      </div>`
    }
  };
  const p = pages[slug];
  return layout({ title: p.title, desc: p.desc, path: p.path, nav: "legal", g1: p.g1, g2: p.g2, market, body: p.html });
}

function renderMarketing(market) {
  const { rates, wallets, pfTopMajor, lastInfl } = market;
  const ts = fmtArtTime(rates.cripto.fecha);
  const diffBest = Math.max(0, Math.round(100 * (rates.tarjeta.venta - rates.oficial.venta)));
  const top3 = wallets.slice(0, 3).map((w, i) => (i + 1) + ". " + w.name + ": " + w.tna + "% TNA (" + w.limit + ")").join("\n");
  const inflLabel = fmtMonthLabel(lastInfl.fecha);

  const postX = `📊 Dólar y Tasas Argentina (${ts}):\n\n💵 Oficial (pagando resumen en USD): ${fmtArsDec(rates.oficial.venta)}\n📈 Dólar MEP: ${fmtArsDec(rates.bolsa.venta)}\n💳 Tarjeta en ARS (+30% anticipo ARCA): ${fmtArsDec(rates.tarjeta.venta)} (dif. ${fmtArs(diffBest)} cada US$100)\n🏦 Top Billetera: ${wallets[0].name} (${wallets[0].tna}% TNA) | Grandes Bancos: ${pfTopMajor.short} (${pfTopMajor.tna}%)\n\nSimulador gratis 👉 ${SITE_URL}/`;
  const postWa = `📊 *Resumen Financiero Hoy (${ts})*\n\n💵 Oficial: *${fmtArsDec(rates.oficial.venta)}* | MEP: *${fmtArsDec(rates.bolsa.venta)}* | Cripto: *${fmtArsDec(rates.cripto.venta)}*\n\n🏦 *Top 3 Billeteras:*\n${top3}\n• Grandes Bancos BCRA: *${pfTopMajor.short} ${pfTopMajor.tna}% TNA*\n• IPC INDEC (${inflLabel}): *${lastInfl.valor}%*\n\n🧮 Simulá gratis:\n${SITE_URL}/`;

  const xIntent = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(postX);
  const waIntent = "https://wa.me/?text=" + encodeURIComponent(postWa);
  const tgIntent = "https://t.me/share/url?url=" + encodeURIComponent(SITE_URL + "/") + "&text=" + encodeURIComponent(postX);

  const body = `
  <div class="bento-2col">
    <div class="bento-card">
      <div class="card-title">Difusión Rápida (Herramienta Interna)</div>
      <pre id="pre-post-x" tabindex="0" style="white-space:pre-wrap;font-family:inherit;font-size:.88rem;background:var(--surface-soft);padding:1rem;border-radius:16px;border:1px solid var(--border-color);margin-top:.65rem">${escHtml(postX)}</pre>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:.5rem;margin-top:.75rem">
        <a class="cta-full" style="margin-top:0" href="${xIntent}" target="_blank" rel="noopener">Publicar en X →</a>
        <a class="cta-full cta-outline" style="margin-top:0" href="${waIntent}" target="_blank" rel="noopener">WhatsApp →</a>
        <a class="cta-full cta-outline" style="margin-top:0" href="${tgIntent}" target="_blank" rel="noopener">Telegram →</a>
      </div>
      <div style="margin-top:.65rem">
        <span class="copy-wrap">
          <button type="button" class="cta-full cta-outline copy-btn" style="margin-top:0" command="--copy" commandfor="pre-post-x">Copiar resumen</button>
          <span class="copy-tip" role="status"></span>
        </span>
      </div>
    </div>
    <div class="bento-card">
      <div class="card-title">Endpoints Públicos Automatizados</div>
      <div class="alt-row"><strong>Feed RSS 2.0</strong><a href="/feed.xml" class="emerald-badge">/feed.xml →</a></div>
      <div class="alt-row"><strong>API JSON</strong><a href="/api/cotizaciones.json" class="status-pill">/api/cotizaciones.json →</a></div>
      <div class="alt-row"><strong>Widget Embed</strong><a href="/embed.html" class="status-pill">/embed.html →</a></div>
    </div>
  </div>`;
  return layout({ title: "Herramienta Interna de Difusión — DólarAhorro AR", desc: "Uso interno.", path: "/marketing/centro-distribucion.html", nav: "legal", g1: "Difusión", g2: "Interna", market, body, noindex: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname.replace(/\/{2,}/g, "/");

    // Unificación canónica de la portada en "/"
    if (p === "/index.html") {
      return Response.redirect(SITE_URL + "/" + url.search, 301);
    }

    if (p === "/og-image.png" || (p !== "/robots.txt" && p !== "/ads.txt" && (p.endsWith(".png") || p.endsWith(".txt") || p.endsWith(".ico")) && env && env.ASSETS)) {
      if (env && env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
      const svgFallback = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#0e7c44"/><text x="80" y="300" fill="#ffffff" font-size="64" font-family="sans-serif" font-weight="bold">DólarAhorro AR</text><text x="80" y="380" fill="#e7f5ee" font-size="34" font-family="sans-serif">Simuladores financieros con datos oficiales</text></svg>`;
      return new Response(svgFallback, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" } });
    }

    if (p === "/googleb64393016b817b96.html") {
      return new Response("google-site-verification: googleb64393016b817b96.html", {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=86400" }
      });
    }

    if (p === "/robots.txt") {
      return new Response(`User-agent: *\nAllow: /\nDisallow: /api/planilla/\nDisallow: /descargas/planilla-pro-2026.xlsx\nSitemap: ${SITE_URL}/sitemap.xml\n`, {
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" }
      });
    }

    if (p === "/sitemap.xml") {
      const today = new Date().toISOString().split("T")[0];
      const staticDate = "2026-11-24";
      const latamKeys = ["mexico", "colombia", "chile", "uruguay"];
      const entries = [
        ["/", today],
        ["/calculadora-monotributo-categorias.html", today],
        ["/calculadora-sueldo-neto.html", staticDate],
        ["/calculadora-indemnizacion-despido.html", staticDate],
        ["/calculadora-vacaciones.html", staticDate],
        ["/calculadora-aguinaldo-sac.html", staticDate],
        ["/calculadora-cuotas-vs-contado.html", today],
        ["/billeteras-virtuales-hoy.html", today],
        ["/calculadora-plazo-fijo-vs-dolar.html", today],
        ["/calculadora-alquiler-icl-ipc.html", today],
        ["/kit-financiero-pro.html", staticDate],
        ...(MON.muro.enabled ? [["/muro.html", today]] : []),
        ["/metodologia.html", staticDate],
        ["/sobre-nosotros.html", staticDate],
        ["/privacidad.html", staticDate],
        ["/terminos.html", staticDate]
      ];
      const xmlBody = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(([u, d]) => `  <url><loc>${SITE_URL}${u}</loc><lastmod>${d}</lastmod></url>`).join("\n")}\n</urlset>\n`;
      return new Response(xmlBody, {
        headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" }
      });
    }

    const extra = await handleExtraRoutes(request, env || {}, url, p);
    if (extra) return extra;

    const market = await getLiveMarketData();
    const htmlH = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60" };
    const noindexH = { ...htmlH, "X-Robots-Tag": "noindex, nofollow" };
    // Páginas de plantilla (servicios USD, freelancers, montos, LATAM): útiles para el usuario, pero fuera del índice
    // para no arriesgar una penalización por contenido masivo repetido.
    const thinH = { ...htmlH, "X-Robots-Tag": "noindex, follow" };

    if (p === "/api/cotizaciones.json") {
      return new Response(JSON.stringify({ source: SITE_URL + "/", ...market }, null, 2), {
        headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=60" }
      });
    }

    if (p === "/feed.xml") {
      const todayKey = new Date().toISOString().split("T")[0];
      const pubDate = new Date().toUTCString();
      const topW = market.wallets[0] || { name: "Billetera Top", tna: 20, limit: "Ver tope" };
      const topMajor = market.pfTopMajor || { short: "Grandes Bancos", tna: 21 };
      const diff100 = Math.max(0, Math.round(100 * (market.rates.tarjeta.venta - market.rates.oficial.venta)));
      const items = [
        {
          guid: `dolar-${todayKey}`,
          title: `Dólar Oficial ${fmtArsDec(market.rates.oficial.venta)} · MEP ${fmtArsDec(market.rates.bolsa.venta)} vs. Tarjeta ${fmtArsDec(market.rates.tarjeta.venta)}`,
          link: `${SITE_URL}/`,
          desc: `Cancelar el resumen en USD al Oficial ahorra ${fmtArs(diff100)} cada US$ 100 frente a pagar en pesos (+30% anticipo ARCA recuperable).`
        },
        {
          guid: `tna-${todayKey}`,
          title: `Tasas TNA Hoy: ${topW.name} en ${topW.tna}% TNA (${topW.limit})`,
          link: `${SITE_URL}/billeteras-virtuales-hoy.html`,
          desc: `Compará cuentas remuneradas para personas humanas, FCI CAFCI y los 10 bancos principales del BCRA.`
        },
        {
          guid: `pf-${todayKey}`,
          title: `Plazo Fijo 10 Grandes Bancos (${topMajor.short}: ${topMajor.tna}% TNA) vs. IPC INDEC (${market.lastInfl.valor}%)`,
          link: `${SITE_URL}/calculadora-plazo-fijo-vs-dolar.html`,
          desc: `Simulá interés simple, dólar MEP de equilibrio y rendimiento real frente a la inflación.`
        },
        {
          guid: `cuotas-${todayKey}`,
          title: `¿Cuotas o Contado hoy? Tasa de oportunidad ${topW.tna}% TNA e IPC ${market.lastInfl.valor}%`,
          link: `${SITE_URL}/calculadora-cuotas-vs-contado.html`,
          desc: `Calculá el valor presente financiero de tus compras en cuotas y compartí el resultado por link.`
        }
      ];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n  <title>${escHtml(MON.siteName)}</title>\n  <link>${SITE_URL}/</link>\n  <description>${escHtml(MON.tagline)}</description>\n  <language>es-ar</language>\n  <lastBuildDate>${pubDate}</lastBuildDate>\n${items.map(it => `  <item>\n    <guid isPermaLink="false">${it.guid}</guid>\n    <title>${escHtml(it.title)}</title>\n    <link>${it.link}</link>\n    <pubDate>${pubDate}</pubDate>\n    <description>${escHtml(it.desc)}</description>\n  </item>`).join("\n")}\n</channel>\n</rss>`;
      return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=600" } });
    }

    if (p === "/descargas/planilla-pro-completa-2026.csv") {
      const csv = "\uFEFFServicio_Ejemplo,USD_Base,Resumen_USD_Oficial,Resumen_USD_MEP,Dolar_Cripto_Ref,Tarjeta_ARS_Mas_30,Aclaracion\n" +
        SERVICES.slice(0, 15).map(s => `"${s[1]}",${s[3]},${Math.round(s[3] * market.rates.oficial.venta)},${Math.round(s[3] * market.rates.bolsa.venta)},${Math.round(s[3] * market.rates.cripto.venta)},${Math.round(s[3] * market.rates.tarjeta.venta)},"Sumar 21% IVA digital sobre base neta si corresponde"`).join("\n");
      return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8" } });
    }

    if (p === "/") return new Response(renderHome(market, url.searchParams), { headers: htmlH });
    if (p === "/calculadora-cuotas-vs-contado.html") return new Response(renderCuotasVsContado(market, url.searchParams), { headers: htmlH });
    if (p === "/embed.html") return new Response(renderEmbed(market), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60" } });
    if (p === "/widget.html") return new Response(renderWidget(market), { headers: thinH });
    if (p === "/billeteras-virtuales-hoy.html") return new Response(renderBilleteras(market), { headers: htmlH });
    if (p === "/kit-financiero-pro.html") return new Response(renderKitPro(market, env || {}, url.searchParams), { headers: htmlH });
    if (p === "/metodologia.html") return new Response(renderTrustPage("metodologia", market), { headers: htmlH });
    if (p === "/sobre-nosotros.html") return new Response(renderTrustPage("sobre", market), { headers: htmlH });
    if (p === "/privacidad.html") return new Response(renderTrustPage("privacidad", market), { headers: htmlH });
    if (p === "/terminos.html") return new Response(renderTrustPage("terminos", market), { headers: htmlH });

    if (p === "/panel-ingresos.html") return new Response(renderPanel(market), { headers: noindexH });
    if (p === "/marketing/centro-distribucion.html") return new Response(renderMarketing(market), { headers: noindexH });

    if (p === "/calculadora-aguinaldo-sac.html") return new Response(renderNational("aguinaldo", market), { headers: htmlH });
    if (p === "/calculadora-alquiler-icl-ipc.html") return new Response(renderNational("alquiler", market), { headers: htmlH });
    if (p === "/calculadora-monotributo-categorias.html") return new Response(renderMonotributo(market, url.searchParams), { headers: htmlH });
    if (MON.muro.enabled && (p === "/muro.html" || p === "/muro")) return new Response(renderMuro(market, env), { headers: htmlH });
    if (p === "/calculadora-sueldo-neto.html") return new Response(renderLaboral("sueldo", market), { headers: htmlH });
    if (p === "/calculadora-indemnizacion-despido.html") return new Response(renderLaboral("despido", market), { headers: htmlH });
    if (p === "/calculadora-vacaciones.html") return new Response(renderLaboral("vacaciones", market), { headers: htmlH });
    if (p === "/calculadora-plazo-fijo-vs-dolar.html") return new Response(renderNational("plazofijo", market), { headers: htmlH });
    if (p === "/latam/index.html" || p === "/latam" || p === "/latam/") return new Response(renderLatam(null, market), { headers: thinH });

    const lm = p.match(/^\/latam\/dolar-(mexico|colombia|chile|uruguay)-usdt\.html$/);
    if (lm) return new Response(renderLatam(lm[1], market), { headers: thinH });

    const sm = p.match(/^\/calculadora\/([a-z0-9-]+)\.html$/);
    if (sm) {
      const found = SERVICES.find(x => x[0] === sm[1]);
      if (found) return new Response(renderService(found, market), { headers: thinH });
    }

    const fm = p.match(/^\/freelance\/([a-z0-9-]+)\.html$/);
    if (fm) {
      const found = FREELANCE.find(x => x[0] === fm[1]);
      if (found) return new Response(renderFreelance(found, market), { headers: thinH });
    }

    const am = p.match(/^\/cuanto-es\/(\d+)-dolares-a-pesos\.html$/);
    if (am) {
      const num = Math.min(1000000, Math.max(1, Number(am[1])));
      return new Response(renderUsdAmount(num, market), { headers: thinH });
    }

    return new Response(renderHome(market, url.searchParams), { status: 404, headers: noindexH });
  }
};
