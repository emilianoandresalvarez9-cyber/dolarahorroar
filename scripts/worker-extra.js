// Módulos extra del Worker: calculadora de monotributo y Muro del Dólar.
// build-worker.mjs lo concatena después de worker-src.js, así que usa layout(), escHtml(), fmtArs() y MON.

// Escala Monotributo vigente desde el 1/08/2026 (ARCA actualiza cada febrero y agosto).
// Fuente: tabla oficial ARCA replicada en fiscal.com.ar/blog/categorias-monotributo-agosto-2026.
// Columnas: [categoría, tope ingresos anuales, superficie m², energía kW anual, alquiler anual, cuota servicios, cuota venta]
const MONO_VIGENCIA = "agosto 2026 a enero 2027";
const MONO_PRECIO_UNITARIO_MAX = 716840.77;
const MONO_SCALE = [
  ["A", 12009410.45, 30, 3330, 2792886.15, 49527.18, 49527.18],
  ["B", 17595182.74, 45, 5000, 2792886.15, 56379.08, 56379.08],
  ["C", 24670494.31, 60, 6700, 3816944.41, 66020.12, 64530.58],
  ["D", 30628651.43, 85, 10000, 3816944.41, 84612.93, 82564.81],
  ["E", 36028231.33, 110, 13000, 4841002.66, 119811.45, 108267.51],
  ["F", 45151659.41, 150, 16500, 4841002.66, 150784.21, 129930.65],
  ["G", 53995798.87, 200, 20000, 5771964.69, 230312.94, 158815.05],
  ["H", 81924660.37, 200, 20000, 8378658.45, 522706.68, 317895.01],
  ["I", 91699761.90, 200, 20000, 8378658.45, 963747.86, 474992.78],
  ["J", 105012519.20, 200, 20000, 8378658.45, 1167299.76, 580793.69],
  ["K", 126610838.75, 200, 20000, 8378658.45, 1614446.04, 702103.24]
];

// Devuelve el índice de categoría (0 = A) o -1 si queda excluido del régimen.
// La categoría es la mayor que surja de cualquiera de los parámetros.
function monoCatIndex(scale, ing, sup, ene, alq) {
  let idx = 0;
  const params = [[1, ing], [2, sup], [3, ene], [4, alq]];
  for (const [col, val] of params) {
    if (!val || val <= 0) continue;
    const i = scale.findIndex(r => val <= r[col]);
    if (i === -1) return -1;
    if (i > idx) idx = i;
  }
  return idx;
}

function nextRecategorizacion(now = new Date()) {
  // Recategorización semestral: enero (sobre los 12 meses a diciembre) y julio (a junio).
  const m = now.getUTCMonth();
  const y = now.getUTCFullYear();
  if (m >= 1 && m <= 6) return `julio de ${y}`;
  return `enero de ${m === 0 ? y : y + 1}`;
}

const EXTRA_CSS = `<style>
.lead-card{background:linear-gradient(135deg,#0b3d25 0%,#0e5a35 55%,#127a47 100%);color:#f3fbf6;border-radius:var(--radius-card);padding:1.6rem;display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:1.25rem;align-items:center;box-shadow:0 16px 34px rgba(11,61,37,.28);margin-block:1.35rem}
.lead-card h2{font-size:clamp(1.2rem,2.2vw,1.5rem);font-weight:800;letter-spacing:-.02em;line-height:1.25;color:#fff}
.lead-card p{margin-block-start:.5rem;opacity:.92;line-height:1.55;font-size:.93rem}
.lead-kicker{display:inline-block;font-size:.74rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:rgba(255,255,255,.14);padding:.25rem .7rem;border-radius:var(--radius-pill);margin-block-end:.6rem}
.lead-actions{display:flex;flex-direction:column;gap:.55rem}
.lead-btn{display:inline-flex;align-items:center;justify-content:center;min-block-size:46px;padding:.8rem 1.2rem;border-radius:var(--radius-pill);font-weight:800;font-size:.93rem;background:#fff;color:#0b3d25;border:none;cursor:pointer;font-family:inherit;text-align:center}
.lead-btn:hover{background:#e7f5ee}
.lead-btn.ghost{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.45)}
.lead-btn.ghost:hover{background:rgba(255,255,255,.1)}
.lead-fine{font-size:.78rem;opacity:.8;text-align:center}
@media(max-width:760px){.lead-card{grid-template-columns:1fr;padding:1.3rem}}
.form-grid{display:grid;gap:.75rem}
.form-grid label{font-size:.85rem;font-weight:700;color:var(--text-muted)}
.form-grid input,.form-grid select,.form-grid textarea{inline-size:100%;padding:.75rem .9rem;border-radius:14px;border:1px solid var(--border-color);background:var(--surface-soft);color:var(--text-primary);font-family:inherit;font-size:.95rem}
.form-grid textarea{min-block-size:110px;resize:vertical}
.form-status{font-size:.86rem;font-weight:600;min-block-size:1.2em}
.form-status.err{color:var(--warn-text)}
.faq-item{border-block-end:1px solid var(--border-color);padding-block:.85rem}
.faq-item summary{font-weight:700;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:1rem}
.faq-item summary::after{content:"+";color:var(--brand-color);font-weight:800}
.faq-item[open] summary::after{content:"−"}
.faq-item p{margin-block-start:.5rem;color:var(--text-muted);line-height:1.6;font-size:.9rem}
.mono-result{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:.7rem;margin-block:.9rem}
.mono-kpi{background:var(--surface-soft);border:1px solid var(--border-color);border-radius:16px;padding:.8rem .95rem}
.mono-kpi span{display:block;font-size:.78rem;color:var(--text-muted);font-weight:600}
.mono-kpi strong{font-size:1.25rem;font-variant-numeric:tabular-nums}
.mono-cat-big{font-size:3.2rem;font-weight:800;line-height:1;letter-spacing:-.04em}
.mono-bar{block-size:12px;border-radius:999px;background:var(--surface-soft);border:1px solid var(--border-color);overflow:hidden;margin-block:.6rem}
.mono-bar>i{display:block;block-size:100%;background:var(--brand-color);border-radius:999px;transition:inline-size .25s ease}
.mono-alert{border-radius:14px;padding:.85rem 1rem;font-size:.88rem;line-height:1.5;font-weight:600;margin-block:.6rem}
.mono-alert.ok{background:var(--brand-soft);color:var(--brand-color)}
.mono-alert.warn{background:var(--warn-bg);color:var(--warn-text)}
tr.is-cat td{background:var(--brand-soft);font-weight:800}
.muro-wrap{position:relative;inline-size:100%;max-inline-size:1000px;margin-inline:auto;aspect-ratio:var(--muro-ar,1);border-radius:14px;overflow:hidden;border:1px solid var(--border-color);background:#fff;touch-action:none}
.muro-wrap canvas{position:absolute;inset:0;inline-size:100%;block-size:100%;image-rendering:pixelated}
.muro-sel{position:absolute;border:2px solid #0e7c44;background:rgba(14,124,68,.25);pointer-events:none;display:none}
.muro-sel.bad{border-color:#b91c1c;background:rgba(185,28,28,.25)}
.muro-tip{position:absolute;pointer-events:none;background:#111827;color:#fff;font-size:.78rem;font-weight:600;padding:.3rem .6rem;border-radius:8px;white-space:nowrap;display:none;z-index:2;transform:translate(-50%,-130%)}
.muro-toolbar{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;justify-content:space-between;margin-block-end:.8rem}
.muro-buy-on .muro-wrap{cursor:crosshair;outline:3px dashed var(--brand-color);outline-offset:3px}
.muro-list{display:flex;flex-wrap:wrap;gap:.45rem;margin-block-start:.6rem}
.muro-list a{font-size:.82rem}
.muro-list button{border:none;background:none;color:var(--text-muted);font-size:.75rem;cursor:pointer;font-family:inherit;text-decoration:underline}
.muro-preview{inline-size:100%;max-inline-size:240px;image-rendering:pixelated;border:1px solid var(--border-color);border-radius:10px;background:var(--surface-soft)}
.muro-hero-num{font-size:clamp(2rem,5vw,3.2rem);font-weight:800;letter-spacing:-.04em;line-height:1;font-variant-numeric:tabular-nums}
</style>`;

function renderMonotributo(market, searchParams) {
  const { rates } = market;
  const act0 = searchParams && searchParams.get("act") === "venta" ? "venta" : "servicios";
  const ing0 = Math.round(qNum(searchParams, "ing", 20000000, 0, 1e12));
  const idx0 = monoCatIndex(MONO_SCALE, ing0, 0, 0, 0);
  const cat0 = idx0 >= 0 ? MONO_SCALE[idx0] : null;
  const cuota0 = cat0 ? (act0 === "venta" ? cat0[6] : cat0[5]) : 0;
  const pct0 = cat0 ? Math.min(100, (ing0 / cat0[1]) * 100) : 100;
  const proxima = nextRecategorizacion();

  const rows = MONO_SCALE.map((r, i) => `<tr data-i="${i}"${i === idx0 ? ' class="is-cat"' : ""}><td><strong>${r[0]}</strong></td><td>${fmtArs(r[1])}</td><td>${r[2]} m²</td><td>${fmtNum(r[3])} kW</td><td>${fmtArs(r[4])}</td><td>${fmtArs(r[5])}</td><td>${fmtArs(r[6])}</td></tr>`).join("");

  const faqs = [
    ["¿Cómo se define mi categoría de monotributo?", "Por el mayor de cuatro parámetros: ingresos brutos de los últimos 12 meses, superficie del local, energía eléctrica consumida y alquileres pagados. Si cualquiera supera el tope de una categoría, pasás a la siguiente."],
    ["¿Cuándo tengo que recategorizarme?", `Dos veces por año, en enero y en julio, tomando los últimos 12 meses. La próxima es en ${proxima}. Si no lo hacés y corresponde, ARCA puede recategorizarte de oficio y cobrarte la diferencia con intereses.`],
    ["¿Qué pasa si supero el tope de la categoría K?", `Quedás excluido del monotributo y pasás a Responsable Inscripto (IVA y Ganancias). Con la escala vigente, el tope de K es ${fmtArs(MONO_SCALE[10][1])} anuales.`],
    ["¿Los freelancers que cobran del exterior pueden estar en monotributo?", "Sí. Se factura con Factura E (exportación de servicios) y esos ingresos cuentan para la categoría igual que los locales."],
    ["¿Este cálculo reemplaza el de un contador?", "No. Es una estimación orientativa con la escala oficial. Las exclusiones por cantidad de actividades, gastos o depósitos bancarios no se pueden evaluar acá."]
  ];

  const body = `
  <div class="info-note"><strong>Escala vigente ${MONO_VIGENCIA}.</strong> ARCA la actualiza cada febrero y agosto por inflación. La próxima recategorización es en <strong>${proxima}</strong>.</div>
  <div class="bento-2col">
    <div class="bento-card">
      <div class="card-header-row"><div><div class="card-title">Diagnóstico de categoría</div><div class="card-subtitle">Completá lo que sepas. Los campos opcionales se pueden dejar en cero.</div></div><span class="emerald-badge">Gratis</span></div>
      <div class="segmented-toggle" role="group" aria-label="Tipo de actividad" id="m-act">
        <button type="button" class="seg-btn${act0 === "servicios" ? " active" : ""}" data-act="servicios" aria-pressed="${act0 === "servicios"}">Servicios</button>
        <button type="button" class="seg-btn${act0 === "venta" ? " active" : ""}" data-act="venta" aria-pressed="${act0 === "venta"}">Venta de productos</button>
      </div>
      <label class="card-subtitle" for="m-ing" style="display:block;margin-top:.8rem">Ingresos facturados en los últimos 12 meses (ARS):</label>
      <div class="calc-input-row"><strong>ARS $</strong><input id="m-ing" type="number" min="0" step="10000" value="${ing0}" inputmode="numeric"></div>
      <label class="card-subtitle" for="m-mes">Facturación mensual que esperás de acá en adelante (ARS, opcional):</label>
      <div class="calc-input-row"><strong>ARS $</strong><input id="m-mes" type="number" min="0" step="10000" value="0" inputmode="numeric"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.6rem">
        <div><label class="card-subtitle" for="m-sup">Superficie del local (m²)</label><div class="calc-input-row"><input id="m-sup" type="number" min="0" value="0"></div></div>
        <div><label class="card-subtitle" for="m-ene">Energía anual (kW)</label><div class="calc-input-row"><input id="m-ene" type="number" min="0" value="0"></div></div>
        <div><label class="card-subtitle" for="m-alq">Alquiler anual (ARS)</label><div class="calc-input-row"><input id="m-alq" type="number" min="0" value="0"></div></div>
        <div id="m-pu-wrap"${act0 === "venta" ? "" : " hidden"}><label class="card-subtitle" for="m-pu">Precio unitario más alto (ARS)</label><div class="calc-input-row"><input id="m-pu" type="number" min="0" value="0"></div></div>
      </div>
    </div>
    <div class="bento-card" aria-live="polite">
      <div class="card-title">Tu resultado</div>
      <div style="display:flex;align-items:flex-end;gap:1rem;margin-top:.75rem">
        <div><span class="card-subtitle">Categoría estimada</span><div class="mono-cat-big" id="m-cat">${cat0 ? cat0[0] : "—"}</div></div>
        <div style="flex:1"><span class="card-subtitle" id="m-pct-l">Usás el ${pct0.toFixed(0)}% del tope de tu categoría</span><div class="mono-bar"><i id="m-bar" style="inline-size:${pct0.toFixed(1)}%"></i></div></div>
      </div>
      <div class="mono-result">
        <div class="mono-kpi"><span>Cuota mensual total</span><strong id="m-cuota">${fmtArs(cuota0)}</strong></div>
        <div class="mono-kpi"><span>Margen antes de subir</span><strong id="m-margen">${cat0 ? fmtArs(cat0[1] - ing0) : "—"}</strong></div>
        <div class="mono-kpi"><span>Equivalente en USD oficial</span><strong id="m-usd">US$ ${fmtNum(cuota0 / rates.oficial.venta)}</strong></div>
      </div>
      <div id="m-alerts"></div>
      <button type="button" class="cta-full cta-outline" id="m-send">Copiar link con mi resultado</button>
      <span class="form-status" id="m-send-st" role="status"></span>
      <p class="meta-source">Cuota total = impuesto integrado + aporte jubilatorio (SIPA) + obra social. Es una estimación; no evalúa todas las causales de exclusión.</p>
    </div>
  </div>
  <div class="bento-card">
    <div class="card-title">Escala completa ${MONO_VIGENCIA}</div>
    <div class="table-wrapper"><table class="data-table" style="inline-size:100%;border-collapse:collapse;font-size:.86rem"><thead><tr><th>Cat.</th><th>Ingresos anuales hasta</th><th>Superficie</th><th>Energía</th><th>Alquiler anual</th><th>Cuota servicios</th><th>Cuota venta</th></tr></thead><tbody id="m-tbody">${rows}</tbody></table></div>
    <p class="meta-source">Precio unitario máximo para venta de cosas muebles: ${fmtArs(MONO_PRECIO_UNITARIO_MAX)}. Fuente: ARCA, valores desde el 1/08/2026.</p>
  </div>
  <div class="bento-card">
    <div class="card-title">Preguntas frecuentes</div>
    ${faqs.map(([q, a]) => `<details class="faq-item"><summary>${escHtml(q)}</summary><p>${escHtml(a)}</p></details>`).join("")}
  </div>
  <script>
  (function(){
    const S=${JSON.stringify(MONO_SCALE)}, PU=${MONO_PRECIO_UNITARIO_MAX};
    ${monoCatIndex.toString()}
    const $=id=>document.getElementById(id);
    const f=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(n);
    let act='${act0}';
    document.querySelectorAll('#m-act .seg-btn').forEach(b=>b.addEventListener('click',()=>{
      act=b.dataset.act;
      document.querySelectorAll('#m-act .seg-btn').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b);});
      $('m-pu-wrap').hidden=act!=='venta';
      calc();
    }));
    function calc(){
      const ing=Math.max(0,Number($('m-ing').value||0)), mes=Math.max(0,Number($('m-mes').value||0));
      const sup=Number($('m-sup').value||0), ene=Number($('m-ene').value||0), alq=Number($('m-alq').value||0), pu=Number($('m-pu').value||0);
      const idx=monoCatIndex(S,ing,sup,ene,alq);
      const alerts=[];
      document.querySelectorAll('#m-tbody tr').forEach(tr=>tr.classList.toggle('is-cat',Number(tr.dataset.i)===idx));
      if(idx<0){
        $('m-cat').textContent='—';
        $('m-cuota').textContent='No aplica';$('m-margen').textContent='—';$('m-usd').textContent='—';
        $('m-bar').style.inlineSize='100%';$('m-pct-l').textContent='Superás los topes del régimen';
        alerts.push(['warn','Con estos datos quedás excluido del monotributo y te corresponde ser Responsable Inscripto. Conviene planificar el pase antes de que lo detecte ARCA.']);
      }else{
        const r=S[idx], cuota=act==='venta'?r[6]:r[5], pct=Math.min(100,ing/r[1]*100);
        $('m-cat').textContent=r[0];
        $('m-cuota').textContent=f(cuota);
        $('m-margen').textContent=f(Math.max(0,r[1]-ing));
        $('m-usd').textContent='US$ '+new Intl.NumberFormat('es-AR').format(Math.round(cuota/window.__RATES__.oficial.venta));
        $('m-bar').style.inlineSize=pct.toFixed(1)+'%';
        $('m-pct-l').textContent='Usás el '+pct.toFixed(0)+'% del tope de ingresos de tu categoría';
        if(idx>0&&ing<=S[idx-1][1]) alerts.push(['warn','Tu categoría la define la superficie, la energía o el alquiler, no tus ingresos. Revisá si podés reducir ese parámetro.']);
        if(pct>=85&&idx<S.length-1) alerts.push(['warn','Estás cerca del tope: con '+f(r[1]-ing)+' más de facturación pasás a la categoría '+S[idx+1][0]+'.']);
        if(mes>0){
          const yearly=mes*12, pIdx=monoCatIndex(S,yearly,sup,ene,alq);
          if(pIdx<0) alerts.push(['warn','Al ritmo de '+f(mes)+' por mes vas a facturar '+f(yearly)+' al año y quedarías fuera del monotributo.']);
          else if(pIdx>idx) alerts.push(['warn','Al ritmo de '+f(mes)+' por mes vas a terminar en la categoría '+S[pIdx][0]+' (cuota '+f(act==='venta'?S[pIdx][6]:S[pIdx][5])+').']);
          else alerts.push(['ok','Al ritmo de '+f(mes)+' por mes seguís dentro de la categoría '+r[0]+'.']);
        }
        if(act==='venta'&&pu>PU) alerts.push(['warn','Vendés productos de más de '+f(PU)+' por unidad: eso es causal de exclusión del monotributo.']);
        if(!alerts.length) alerts.push(['ok','Con estos datos estás dentro de la categoría '+r[0]+'.']);
      }
      $('m-alerts').innerHTML=alerts.map(a=>'<div class="mono-alert '+a[0]+'">'+a[1]+'</div>').join('');
    }
    ['m-ing','m-mes','m-sup','m-ene','m-alq','m-pu'].forEach(id=>$(id).addEventListener('input',calc));
    $('m-send').addEventListener('click',async()=>{
      const u=location.origin+location.pathname+'?act='+act+'&ing='+Math.round(Number($('m-ing').value||0));
      try{await navigator.clipboard.writeText(u);$('m-send-st').textContent='Link copiado. Compartilo o guardalo.';}
      catch{$('m-send-st').textContent=u;}
    });
    calc();
  })();
  </script>`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))
  };

  return layout({
    title: `Calculadora de Categoría de Monotributo ${MONO_VIGENCIA} (Escala ARCA)`,
    desc: `Calculá tu categoría de monotributo con la escala vigente ${MONO_VIGENCIA}: cuota mensual, margen hasta el próximo tope y alerta de exclusión. Gratis y con datos oficiales de ARCA.`,
    path: "/calculadora-monotributo-categorias.html",
    nav: "monotributo",
    g1: "¿Qué categoría de",
    g2: "monotributo te toca?",
    market,
    body,
    schemaJson: schema
  });
}


// ───────────────────────── AdSense (opcional) ─────────────────────────
function adsenseHead() {
  const c = MON.ads && MON.ads.adsenseClient;
  if (!c || !/^ca-pub-\d{10,20}$/.test(c)) return "";
  return `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${c}" crossorigin="anonymous"></script>`;
}

// ───────────────────────── El Muro del Dólar ─────────────────────────
// Grilla de píxeles a la venta: 1 píxel = MON.muro.usdPerPixel dólares al tipo de cambio oficial del día.
// Requiere en Cloudflare Pages: KV binding MURO, secreto MP_ACCESS_TOKEN (Mercado Pago) y ADMIN_TOKEN.
// Claves KV:
//   blk:<id>   bloque publicado (valor vacío, todo en metadata para listar sin lecturas extra)
//   img:<id>   imagen PNG/JPEG en data URL
//   res:<id>   reserva temporal (TTL 1 h) con el rectángulo en metadata
//   ord:<id>   orden completa (permanente) para auditoría y reintentos
//   rep:<id>   cantidad de denuncias

const MURO_RES_TTL = 3600;
const MURO_IMG_MAX = 300000; // bytes de data URL

function muroPromo() {
  const M = MON.muro;
  return `<section class="lead-card" aria-label="${escHtml(M.name)}">
    <div>
      <span class="lead-kicker">Nuevo · ${escHtml(M.name)}</span>
      <h2>1 píxel = ${M.usdPerPixel === 1 ? "1 dólar" : M.usdPerPixel + " dólares"}. Dejá tu marca en el muro argentino.</h2>
      <p>Comprá un pedazo de ${fmtNum(M.width * M.height)} píxeles, subí tu logo y poné el link que quieras. Queda para siempre y se paga con Mercado Pago al dólar oficial del día.</p>
    </div>
    <div class="lead-actions">
      <a class="lead-btn" href="/muro.html">Ver el muro</a>
      <a class="lead-btn ghost" href="/muro.html#comprar">Comprar píxeles</a>
    </div>
  </section>`;
}

function jsonRes(obj, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extraHeaders } });
}

function muroRectOk(r) {
  const M = MON.muro;
  const ints = [r.x, r.y, r.w, r.h].every(n => Number.isInteger(n));
  return ints && r.w >= M.cell && r.h >= M.cell && r.x >= 0 && r.y >= 0 &&
    r.x % M.cell === 0 && r.y % M.cell === 0 && r.w % M.cell === 0 && r.h % M.cell === 0 &&
    r.x + r.w <= M.width && r.y + r.h <= M.height;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

async function kvListAll(kv, prefix) {
  const out = [];
  let cursor;
  do {
    const page = await kv.list({ prefix, cursor });
    out.push(...page.keys);
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return out;
}

async function muroBlocks(kv) {
  if (!kv) return [];
  const keys = await kvListAll(kv, "blk:");
  return keys.map(k => ({ id: k.name.slice(4), ...(k.metadata || {}) })).filter(b => Number.isInteger(b.x));
}

function muroPriceArs(rect, oficial) {
  return Math.round(rect.w * rect.h * MON.muro.usdPerPixel * oficial);
}

function muroCleanUrl(u) {
  try {
    const x = new URL(String(u || "").trim());
    if (x.protocol !== "https:" && x.protocol !== "http:") return "";
    return x.toString().slice(0, 300);
  } catch { return ""; }
}

async function mpFetch(env, pathName, init = {}) {
  const r = await fetch("https://api.mercadopago.com" + pathName, {
    ...init,
    headers: { "Authorization": "Bearer " + env.MP_ACCESS_TOKEN, "Content-Type": "application/json", ...(init.headers || {}) }
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("Mercado Pago " + r.status + ": " + (data.message || "error"));
  return data;
}

// Verifica un pago contra la API de Mercado Pago y, si está aprobado, publica el bloque.
async function muroConfirmPayment(env, paymentId) {
  const kv = env.MURO;
  const pay = await mpFetch(env, "/v1/payments/" + encodeURIComponent(paymentId));
  const ref = String(pay.external_reference || "");
  if (!/^[a-z0-9]{8,32}$/.test(ref)) return { ok: false, reason: "sin referencia" };
  const ordRaw = await kv.get("ord:" + ref);
  if (!ordRaw) return { ok: false, reason: "orden inexistente" };
  const ord = JSON.parse(ordRaw);
  if (ord.status === "publicado") return { ok: true, id: ref, already: true };
  if (pay.status !== "approved") {
    ord.status = "pago_" + pay.status;
    await kv.put("ord:" + ref, JSON.stringify(ord));
    return { ok: false, reason: pay.status };
  }
  if (Number(pay.transaction_amount) + 1 < ord.priceArs || (pay.currency_id && pay.currency_id !== "ARS")) {
    ord.status = "monto_incorrecto";
    await kv.put("ord:" + ref, JSON.stringify(ord));
    return { ok: false, reason: "monto" };
  }
  const blocks = await muroBlocks(kv);
  if (blocks.some(b => rectsOverlap(b, ord.rect))) {
    ord.status = "conflicto_reembolsar";
    ord.paymentId = String(paymentId);
    await kv.put("ord:" + ref, JSON.stringify(ord));
    return { ok: false, reason: "conflicto" };
  }
  const img = await kv.get("img:" + ref);
  if (img) await kv.put("img:" + ref, img); // quita el TTL de la reserva
  await kv.put("blk:" + ref, "", { metadata: { ...ord.rect, t: ord.title, u: ord.url, d: new Date().toISOString().slice(0, 10) } });
  ord.status = "publicado";
  ord.paymentId = String(paymentId);
  ord.paidAt = new Date().toISOString();
  await kv.put("ord:" + ref, JSON.stringify(ord));
  await kv.delete("res:" + ref);
  return { ok: true, id: ref };
}

async function handleExtraRoutes(request, env, url, p) {
  if (p === "/ads.txt") {
    const c = MON.ads && MON.ads.adsenseClient;
    if (!c) return new Response("", { status: 404 });
    return new Response(`google.com, ${c.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  if (p.startsWith("/api/planilla/") || p === "/descargas/planilla-pro-2026.xlsx") return handleKitRoutes(request, env, url, p);
  if (!p.startsWith("/api/muro/")) return null;
  if (!MON.muro.enabled) return jsonRes({ error: "no encontrado" }, 404);

  const kv = env.MURO;
  const M = MON.muro;
  const salesOpen = Boolean(kv && env.MP_ACCESS_TOKEN);

  try {
    if (p === "/api/muro/estado") {
      const blocks = await muroBlocks(kv);
      const visible = blocks.filter(b => !b.hid).map(b => ({ id: b.id, x: b.x, y: b.y, w: b.w, h: b.h, t: b.t, u: b.u, d: b.d }));
      const sold = blocks.reduce((a, b) => a + b.w * b.h, 0);
      let reserved = [];
      if (kv) reserved = (await kvListAll(kv, "res:")).map(k => k.metadata).filter(Boolean);
      return jsonRes({ blocks: visible, reserved, soldPx: sold, totalPx: M.width * M.height, salesOpen }, 200, { "Cache-Control": "public, max-age=15" });
    }

    const im = p.match(/^\/api\/muro\/img\/([a-z0-9]{8,32})$/);
    if (im) {
      const meta = kv ? await kv.getWithMetadata("blk:" + im[1]) : null;
      if (!meta || meta.value === null || (meta.metadata && meta.metadata.hid)) return new Response("", { status: 404 });
      const data = await kv.get("img:" + im[1]);
      const m = data && data.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!m) return new Response("", { status: 404 });
      const bin = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0));
      return new Response(bin, { headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" } });
    }

    if (p === "/api/muro/reservar" && request.method === "POST") {
      if (!salesOpen) return jsonRes({ error: "Las ventas todavía no están abiertas." }, 503);
      const body = await request.json().catch(() => null);
      if (!body) return jsonRes({ error: "Datos inválidos." }, 400);
      const rect = { x: Number(body.x), y: Number(body.y), w: Number(body.w), h: Number(body.h) };
      if (!muroRectOk(rect)) return jsonRes({ error: "La zona elegida no es válida." }, 400);
      const title = String(body.title || "").trim().slice(0, 60);
      const link = muroCleanUrl(body.url);
      const img = String(body.img || "");
      if (!title) return jsonRes({ error: "Poné un nombre o texto para tu bloque." }, 400);
      if (!link) return jsonRes({ error: "El link tiene que empezar con https://" }, 400);
      if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > MURO_IMG_MAX) return jsonRes({ error: "La imagen no es válida o es muy pesada." }, 400);
      if (body.acepto !== true) return jsonRes({ error: "Tenés que aceptar las reglas del muro." }, 400);

      const blocks = await muroBlocks(kv);
      const reserved = (await kvListAll(kv, "res:")).map(k => k.metadata).filter(Boolean);
      if (blocks.some(b => rectsOverlap(b, rect)) || reserved.some(r => rectsOverlap(r, rect))) {
        return jsonRes({ error: "Esa zona ya está vendida o reservada. Elegí otra." }, 409);
      }

      const market = await getLiveMarketData();
      const oficial = market.rates.oficial.venta;
      const priceArs = muroPriceArs(rect, oficial);
      const id = (crypto.randomUUID().replace(/-/g, "")).slice(0, 20);
      const origin = url.origin;
      const pref = await mpFetch(env, "/checkout/preferences", {
        method: "POST",
        body: JSON.stringify({
          items: [{ id: "muro-" + id, title: `${M.name}: ${rect.w}x${rect.h} píxeles`, quantity: 1, unit_price: priceArs, currency_id: "ARS" }],
          external_reference: id,
          back_urls: { success: origin + "/api/muro/volver", failure: origin + "/muro.html?pago=error", pending: origin + "/muro.html?pago=pendiente" },
          auto_return: "approved",
          notification_url: origin + "/api/muro/webhook",
          statement_descriptor: "MURO DOLAR",
          expires: true,
          expiration_date_to: new Date(Date.now() + MURO_RES_TTL * 1000).toISOString()
        })
      });
      const ord = { id, rect, title, url: link, priceArs, oficial, createdAt: new Date().toISOString(), status: "pendiente" };
      await kv.put("ord:" + id, JSON.stringify(ord));
      await kv.put("img:" + id, img, { expirationTtl: MURO_RES_TTL * 24 });
      await kv.put("res:" + id, "", { expirationTtl: MURO_RES_TTL, metadata: rect });
      return jsonRes({ id, priceArs, checkout: pref.init_point });
    }

    if (p === "/api/muro/webhook") {
      if (!salesOpen) return jsonRes({ ok: false }, 503);
      let pid = url.searchParams.get("data.id") || url.searchParams.get("id");
      let type = url.searchParams.get("type") || url.searchParams.get("topic");
      if (request.method === "POST") {
        const b = await request.json().catch(() => ({}));
        pid = pid || (b.data && b.data.id) || b.id;
        type = type || b.type || b.topic;
      }
      if (type && type !== "payment") return jsonRes({ ok: true, ignored: type });
      if (!pid || !/^\d{1,20}$/.test(String(pid))) return jsonRes({ ok: true, ignored: "sin id" });
      const r = await muroConfirmPayment(env, pid);
      return jsonRes(r);
    }

    if (p === "/api/muro/volver") {
      const pid = url.searchParams.get("payment_id") || url.searchParams.get("collection_id");
      if (salesOpen && pid && /^\d{1,20}$/.test(pid)) {
        const r = await muroConfirmPayment(env, pid).catch(() => ({ ok: false }));
        if (r.ok) return Response.redirect(url.origin + "/muro.html?pago=ok&id=" + r.id, 302);
      }
      return Response.redirect(url.origin + "/muro.html?pago=pendiente", 302);
    }

    if (p === "/api/muro/denunciar" && request.method === "POST") {
      if (!kv) return jsonRes({ ok: false }, 503);
      const b = await request.json().catch(() => ({}));
      const id = String(b.id || "");
      if (!/^[a-z0-9]{8,32}$/.test(id)) return jsonRes({ ok: false }, 400);
      const ip = request.headers.get("CF-Connecting-IP") || "x";
      const seenKey = "rps:" + id + ":" + ip;
      if (await kv.get(seenKey)) return jsonRes({ ok: true });
      await kv.put(seenKey, "1", { expirationTtl: 86400 * 30 });
      const n = Number(await kv.get("rep:" + id) || 0) + 1;
      await kv.put("rep:" + id, String(n));
      if (n >= M.reportsToHide) {
        const cur = await kv.getWithMetadata("blk:" + id);
        if (cur && cur.value !== null) await kv.put("blk:" + id, "", { metadata: { ...(cur.metadata || {}), hid: 1 } });
      }
      return jsonRes({ ok: true });
    }

    if (p === "/api/muro/admin") {
      const tok = url.searchParams.get("token") || "";
      if (!env.ADMIN_TOKEN || tok.length < 16 || tok !== env.ADMIN_TOKEN) return jsonRes({ error: "no autorizado" }, 401);
      const accion = url.searchParams.get("accion");
      const id = url.searchParams.get("id") || "";
      if ((accion === "ocultar" || accion === "mostrar") && /^[a-z0-9]{8,32}$/.test(id)) {
        const cur = await kv.getWithMetadata("blk:" + id);
        if (!cur || cur.value === null) return jsonRes({ error: "no existe" }, 404);
        const meta = { ...(cur.metadata || {}) };
        if (accion === "ocultar") meta.hid = 1; else { delete meta.hid; await kv.delete("rep:" + id); }
        await kv.put("blk:" + id, "", { metadata: meta });
        return jsonRes({ ok: true, id, accion });
      }
      if (accion === "reintentar" && /^\d{1,20}$/.test(url.searchParams.get("payment_id") || "")) {
        return jsonRes(await muroConfirmPayment(env, url.searchParams.get("payment_id")));
      }
      const blocks = await muroBlocks(kv);
      const ords = await Promise.all((await kvListAll(kv, "ord:")).map(async k => JSON.parse(await kv.get(k.name) || "{}")));
      const ingresos = ords.filter(o => o.status === "publicado").reduce((a, o) => a + (o.priceArs || 0), 0);
      return jsonRes({ ingresosArs: ingresos, bloques: blocks, ordenes: ords.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))) });
    }

    return jsonRes({ error: "no encontrado" }, 404);
  } catch (err) {
    return jsonRes({ error: "Error interno. Probá de nuevo en un rato.", detail: String(err && err.message || err).slice(0, 200) }, 500);
  }
}

function renderMuro(market, env) {
  const M = MON.muro;
  const oficial = market.rates.oficial.venta;
  const pxArs = M.usdPerPixel * oficial;
  const minArs = Math.round(M.cell * M.cell * pxArs);
  const salesOpen = Boolean(env && env.MURO && env.MP_ACCESS_TOKEN);
  const faqs = [
    ["¿Cuánto cuesta?", `Cada píxel vale ${M.usdPerPixel === 1 ? "1 dólar" : M.usdPerPixel + " dólares"} al tipo de cambio oficial del día (hoy ${fmtArsDec(oficial)}). Se vende en bloques de ${M.cell}x${M.cell} píxeles, así que el bloque más chico cuesta ${fmtArs(minArs)}.`],
    ["¿Cuánto tiempo queda publicado?", "Para siempre, mientras exista el sitio. No hay renovaciones ni cuotas."],
    ["¿Qué puedo poner?", "Tu logo, tu foto, un dibujo o lo que quieras, con un texto corto y un link. No se permite contenido ilegal, sexual, violento, discriminatorio, estafas ni marcas ajenas sin permiso."],
    ["¿Cómo pago?", "Con Mercado Pago: tarjeta, dinero en cuenta o efectivo. Cuando el pago se acredita, tu bloque aparece solo, sin esperar a nadie."],
    ["¿Qué pasa si denuncian mi bloque?", `Si varias personas lo denuncian, se oculta hasta que se revise. Si cumple las reglas, vuelve a aparecer.`]
  ];
  const body = `
  <div class="bento-2col">
    <div class="bento-card">
      <span class="soft-badge">1 píxel = ${M.usdPerPixel === 1 ? "1 dólar" : M.usdPerPixel + " dólares"} oficial</span>
      <h2 class="card-title" style="font-size:1.35rem;margin-block:.7rem .4rem">Un millón de píxeles para dejar tu marca en internet argentina</h2>
      <p class="card-subtitle">Elegí un lugar, subí tu imagen y poné tu link. Se paga una sola vez y queda para siempre.</p>
      <div class="mono-result">
        <div class="mono-kpi"><span>Precio por píxel hoy</span><strong>${fmtArsDec(pxArs)}</strong></div>
        <div class="mono-kpi"><span>Bloque mínimo (${M.cell}x${M.cell})</span><strong>${fmtArs(minArs)}</strong></div>
      </div>
    </div>
    <div class="bento-card">
      <span class="card-subtitle">Píxeles vendidos</span>
      <div class="muro-hero-num" id="mu-sold">0</div>
      <div class="mono-bar"><i id="mu-bar" style="inline-size:0%"></i></div>
      <div class="card-subtitle" id="mu-left">Quedan ${fmtNum(M.width * M.height)} píxeles libres</div>
      ${salesOpen ? `<a class="cta-full" href="#comprar" id="mu-go">Comprar mis píxeles</a>` : `<div class="notice-box">Las ventas abren muy pronto. Mientras tanto podés elegir tu lugar.</div>`}
    </div>
  </div>
  <div id="mu-flash"></div>
  <div class="bento-card" id="muro-card">
    <div class="muro-toolbar">
      <div class="card-title">${escHtml(M.name)}</div>
      <div class="segmented-toggle"><button type="button" class="seg-btn active" id="mu-mode-ver" aria-pressed="true">Ver</button><button type="button" class="seg-btn" id="mu-mode-buy" aria-pressed="false">Elegir mi lugar</button></div>
    </div>
    <div class="muro-wrap" id="mu-wrap" style="--muro-ar:${M.width}/${M.height}">
      <canvas id="mu-canvas" width="${M.width}" height="${M.height}" aria-label="Muro de píxeles con los bloques comprados" role="img"></canvas>
      <div class="muro-sel" id="mu-sel"></div>
      <div class="muro-tip" id="mu-tip"></div>
    </div>
    <p class="meta-source">En modo "Elegir mi lugar", arrastrá sobre una zona libre para seleccionarla. Tocá un bloque comprado para visitar su link.</p>
    <div class="muro-list" id="mu-list" aria-label="Bloques publicados"></div>
  </div>
  <div class="bento-2col" id="comprar">
    <div class="bento-card">
      <div class="card-title">Tu bloque</div>
      <div class="card-subtitle" id="mu-selinfo">Todavía no elegiste un lugar. Tocá "Elegir mi lugar" y arrastrá sobre el muro.</div>
      <form class="form-grid" id="mu-form" style="margin-top:1rem" novalidate>
        <div><label for="mu-title">Nombre o texto (aparece al pasar el mouse)</label><input id="mu-title" maxlength="60" required placeholder="Ej.: Panadería La Esquina"></div>
        <div><label for="mu-url">Link</label><input id="mu-url" type="url" required placeholder="https://"></div>
        <div><label for="mu-file">Imagen (se ajusta sola al tamaño elegido)</label><input id="mu-file" type="file" accept="image/png,image/jpeg,image/webp"></div>
        <label style="display:flex;gap:.5rem;align-items:flex-start;font-weight:500"><input type="checkbox" id="mu-ok" style="inline-size:auto;margin-top:.2rem"> Acepto las reglas del muro: nada ilegal, sexual, violento, discriminatorio ni engañoso. Si lo denuncian, se oculta.</label>
        <button type="submit" class="cta-full" id="mu-pay" ${salesOpen ? "" : "disabled"}>${salesOpen ? "Pagar con Mercado Pago" : "Ventas cerradas por ahora"}</button>
        <div class="form-status" id="mu-st" role="status"></div>
      </form>
    </div>
    <div class="bento-card">
      <div class="card-title">Vista previa</div>
      <canvas id="mu-prev" class="muro-preview" width="10" height="10" style="margin-top:.8rem"></canvas>
      <div class="mono-result">
        <div class="mono-kpi"><span>Tamaño</span><strong id="mu-size">—</strong></div>
        <div class="mono-kpi"><span>Píxeles</span><strong id="mu-px">—</strong></div>
        <div class="mono-kpi"><span>Total a pagar</span><strong id="mu-price">—</strong></div>
      </div>
      <p class="meta-source">Precio calculado al dólar oficial de hoy (${fmtArsDec(oficial)}). Se cobra en pesos por Mercado Pago.</p>
    </div>
  </div>
  <div class="bento-card">
    <div class="card-title">Preguntas frecuentes</div>
    ${faqs.map(([q, a]) => `<details class="faq-item"><summary>${escHtml(q)}</summary><p>${escHtml(a)}</p></details>`).join("")}
  </div>
  <script>
  (function(){
    const W=${M.width},H=${M.height},C=${M.cell},PX=${pxArs},OPEN=${salesOpen};
    const $=id=>document.getElementById(id);
    const f=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(n);
    const nf=n=>new Intl.NumberFormat('es-AR').format(n);
    const cv=$('mu-canvas'),ctx=cv.getContext('2d'),wrap=$('mu-wrap'),sel=$('mu-sel'),tip=$('mu-tip');
    let blocks=[],reserved=[],buy=false,rect=null,drag=null,imgData='';
    const ov=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
    function drawBase(){
      ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#eef3f0';
      for(let y=0;y<H;y+=C*10)for(let x=0;x<W;x+=C*10)if(((x+y)/(C*10))%2===0)ctx.fillRect(x,y,C*10,C*10);
      ctx.fillStyle='rgba(234,179,8,.35)';reserved.forEach(r=>ctx.fillRect(r.x,r.y,r.w,r.h));
    }
    function draw(){
      drawBase();
      blocks.forEach(b=>{
        ctx.fillStyle='#d1d5db';ctx.fillRect(b.x,b.y,b.w,b.h);
        const im=new Image();im.onload=()=>ctx.drawImage(im,b.x,b.y,b.w,b.h);im.src='/api/muro/img/'+b.id;
      });
    }
    function load(){
      fetch('/api/muro/estado').then(r=>r.json()).then(s=>{
        blocks=s.blocks||[];reserved=s.reserved||[];
        $('mu-sold').textContent=nf(s.soldPx);
        $('mu-bar').style.inlineSize=Math.max(.4,s.soldPx/s.totalPx*100)+'%';
        $('mu-left').textContent='Quedan '+nf(s.totalPx-s.soldPx)+' píxeles libres de '+nf(s.totalPx);
        $('mu-list').innerHTML=blocks.length?blocks.map(b=>'<span><a href="'+encodeURI(b.u)+'" target="_blank" rel="nofollow sponsored noopener">'+esc(b.t)+'</a> <button type="button" data-rep="'+b.id+'">denunciar</button></span>').join(''):'<span class="card-subtitle">Todavía no hay bloques. El primero queda arriba de todo en la historia del muro.</span>';
        draw();
      }).catch(()=>{drawBase();});
    }
    function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
    function pos(e){const r=wrap.getBoundingClientRect();return{x:Math.max(0,Math.min(W-1,(e.clientX-r.left)/r.width*W)),y:Math.max(0,Math.min(H-1,(e.clientY-r.top)/r.height*H))};}
    function hit(p){return blocks.find(b=>p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h);}
    function setMode(on){buy=on;document.getElementById('muro-card').classList.toggle('muro-buy-on',on);$('mu-mode-buy').classList.toggle('active',on);$('mu-mode-ver').classList.toggle('active',!on);$('mu-mode-buy').setAttribute('aria-pressed',on);$('mu-mode-ver').setAttribute('aria-pressed',!on);}
    $('mu-mode-buy').onclick=()=>setMode(true);$('mu-mode-ver').onclick=()=>setMode(false);
    const go=$('mu-go');if(go)go.addEventListener('click',()=>setMode(true));
    function showSel(){
      if(!rect){sel.style.display='none';return;}
      const bad=blocks.some(b=>ov(b,rect))||reserved.some(b=>ov(b,rect));
      sel.style.display='block';sel.classList.toggle('bad',bad);
      sel.style.left=rect.x/W*100+'%';sel.style.top=rect.y/H*100+'%';sel.style.width=rect.w/W*100+'%';sel.style.height=rect.h/H*100+'%';
      const px=rect.w*rect.h;
      $('mu-size').textContent=rect.w+'x'+rect.h;$('mu-px').textContent=nf(px);$('mu-price').textContent=f(Math.round(px*PX));
      $('mu-selinfo').textContent=bad?'Esa zona choca con un bloque vendido o reservado. Elegí otra.':'Elegiste '+rect.w+'x'+rect.h+' píxeles en la posición '+rect.x+','+rect.y+'.';
      rect.bad=bad;renderPrev();
    }
    wrap.addEventListener('pointerdown',e=>{
      const p=pos(e);
      if(!buy){const b=hit(p);if(b)window.open(b.u,'_blank','noopener');return;}
      wrap.setPointerCapture(e.pointerId);drag={x:Math.floor(p.x/C)*C,y:Math.floor(p.y/C)*C};
      rect={x:drag.x,y:drag.y,w:C,h:C};showSel();
    });
    wrap.addEventListener('pointermove',e=>{
      const p=pos(e);
      if(drag){
        const x2=Math.floor(p.x/C)*C,y2=Math.floor(p.y/C)*C;
        rect={x:Math.min(drag.x,x2),y:Math.min(drag.y,y2),w:Math.abs(x2-drag.x)+C,h:Math.abs(y2-drag.y)+C};showSel();return;
      }
      const b=hit(p);const r=wrap.getBoundingClientRect();
      if(b){tip.textContent=b.t;tip.style.display='block';tip.style.left=(e.clientX-r.left)+'px';tip.style.top=(e.clientY-r.top)+'px';}else tip.style.display='none';
    });
    const end=()=>{if(drag){drag=null;}};
    wrap.addEventListener('pointerup',end);wrap.addEventListener('pointercancel',end);wrap.addEventListener('pointerleave',()=>{tip.style.display='none';});
    let srcImg=null;
    $('mu-file').addEventListener('change',e=>{
      const file=e.target.files[0];if(!file)return;
      const im=new Image();im.onload=()=>{srcImg=im;renderPrev();};im.src=URL.createObjectURL(file);
    });
    function renderPrev(){
      const pv=$('mu-prev');
      if(!rect){return;}
      pv.width=rect.w;pv.height=rect.h;const c=pv.getContext('2d');
      c.fillStyle='#e5e7eb';c.fillRect(0,0,rect.w,rect.h);
      if(srcImg){
        const s=Math.max(rect.w/srcImg.width,rect.h/srcImg.height),dw=srcImg.width*s,dh=srcImg.height*s;
        c.imageSmoothingQuality='high';c.drawImage(srcImg,(rect.w-dw)/2,(rect.h-dh)/2,dw,dh);
        imgData=pv.toDataURL('image/png');
        if(imgData.length>${MURO_IMG_MAX})imgData=pv.toDataURL('image/jpeg',.85);
      }
    }
    wrap.addEventListener('keydown',()=>{});
    document.addEventListener('click',e=>{
      const id=e.target&&e.target.getAttribute&&e.target.getAttribute('data-rep');if(!id)return;
      fetch('/api/muro/denunciar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})}).then(()=>{e.target.textContent='denunciado';e.target.disabled=true;});
    });
    $('mu-form').addEventListener('submit',async e=>{
      e.preventDefault();const st=$('mu-st');st.className='form-status err';
      if(!OPEN){st.textContent='Las ventas todavía no están abiertas.';return;}
      if(!rect){st.textContent='Primero elegí tu lugar en el muro.';setMode(true);$('muro-card').scrollIntoView({behavior:'smooth'});return;}
      if(rect.bad){st.textContent='La zona elegida no está libre.';return;}
      if(!imgData){st.textContent='Subí una imagen.';return;}
      if(!$('mu-ok').checked){st.textContent='Tenés que aceptar las reglas del muro.';return;}
      st.className='form-status';st.textContent='Preparando el pago…';$('mu-pay').disabled=true;
      try{
        const r=await fetch('/api/muro/reservar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({x:rect.x,y:rect.y,w:rect.w,h:rect.h,title:$('mu-title').value,url:$('mu-url').value,img:imgData,acepto:true})});
        const d=await r.json();
        if(!r.ok||!d.checkout)throw new Error(d.error||'No se pudo iniciar el pago.');
        location.href=d.checkout;
      }catch(err){st.className='form-status err';st.textContent=err.message;$('mu-pay').disabled=false;load();}
    });
    const q=new URLSearchParams(location.search).get('pago');
    const msgs={ok:['ok','¡Listo! Tu bloque ya está publicado en el muro.'],pendiente:['warn','Tu pago está pendiente. Cuando Mercado Pago lo acredite, el bloque aparece solo.'],error:['warn','El pago no se completó. Podés intentarlo de nuevo.']};
    if(msgs[q])$('mu-flash').innerHTML='<div class="mono-alert '+msgs[q][0]+'">'+msgs[q][1]+'</div>';
    load();
  })();
  </script>`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))
  };
  return layout({
    title: `${M.name}: 1 píxel = ${M.usdPerPixel === 1 ? "1 dólar" : M.usdPerPixel + " dólares"} · Comprá tu lugar en internet argentina`,
    desc: `Un millón de píxeles a la venta, a ${M.usdPerPixel === 1 ? "1 dólar" : M.usdPerPixel + " dólares"} oficial cada uno. Subí tu logo, poné tu link y pagá con Mercado Pago. Queda para siempre.`,
    path: "/muro.html",
    nav: "muro",
    g1: M.name,
    g2: "1 píxel = 1 dólar",
    market,
    body,
    schemaJson: schema
  });
}

// ───────────────────────── Planilla Pro con entrega automática ─────────────────────────
// Con MP_ACCESS_TOKEN: cobro por Mercado Pago y descarga inmediata verificando el pago contra la API.
// Sin token: el botón lleva al checkout configurado (Cafecito).

const KIT_FILE = "planilla-pro-2026.xlsx";
const KIT_SHEETS = [
  ["Monotributo", "Cargás lo facturado mes a mes y te dice tu categoría, la cuota, cuánto margen te queda y si estás cerca del tope."],
  ["Gastos en USD", "Tus suscripciones en dólares y cuánto pagás con tarjeta en pesos, con dólares MEP o con tarjeta cripto."],
  ["Plazo fijo vs. billetera", "Rendimiento de cada opción contra la inflación y el dólar MEP de equilibrio."],
  ["Presupuesto mensual", "Ingresos, gastos, ahorro del mes y cuánto representa en dólares."],
  ["Cotizaciones", "Cargás el dólar del día una vez y todas las hojas se recalculan."]
];

function kitPromo() {
  return `<section class="lead-card" aria-label="Planilla Pro">
    <div>
      <span class="lead-kicker">Planilla Pro 2026 · Excel y Google Sheets</span>
      <h2>Monotributo, gastos en dólares y ahorro, en una sola planilla</h2>
      <p>Te dice tu categoría de monotributo, cuánto pagás de verdad por tus suscripciones en USD y dónde rinde más tu plata. Pago único de ${fmtArs(MON.kit.price)}, descarga inmediata.</p>
    </div>
    <div class="lead-actions">
      <a class="lead-btn" href="/kit-financiero-pro.html">Ver qué incluye</a>
      <a class="lead-btn ghost" href="/api/planilla/comprar" rel="nofollow">Comprar ahora</a>
    </div>
  </section>`;
}

async function kitVerifyPayment(env, pid) {
  if (!env.MP_ACCESS_TOKEN || !/^\d{1,20}$/.test(String(pid || ""))) return false;
  try {
    const pay = await mpFetch(env, "/v1/payments/" + encodeURIComponent(pid));
    return pay.status === "approved" && String(pay.external_reference || "").startsWith("pl") &&
      Number(pay.transaction_amount) + 1 >= MON.kit.price && (!pay.currency_id || pay.currency_id === "ARS");
  } catch { return false; }
}

async function handleKitRoutes(request, env, url, p) {
  const origin = url.origin;
  if (p === "/api/planilla/comprar") {
    if (!env.MP_ACCESS_TOKEN) return Response.redirect(MON.kitUrl, 302);
    try {
      const ref = "pl" + crypto.randomUUID().replace(/-/g, "").slice(0, 18);
      const pref = await mpFetch(env, "/checkout/preferences", {
        method: "POST",
        body: JSON.stringify({
          items: [{ id: "planilla-pro-2026", title: MON.kit.title.slice(0, 120), quantity: 1, unit_price: MON.kit.price, currency_id: "ARS" }],
          external_reference: ref,
          back_urls: { success: origin + "/api/planilla/volver", failure: origin + "/kit-financiero-pro.html?pago=error", pending: origin + "/kit-financiero-pro.html?pago=pendiente" },
          auto_return: "approved",
          statement_descriptor: "PLANILLA PRO"
        })
      });
      return Response.redirect(pref.init_point, 303);
    } catch {
      return Response.redirect(origin + "/kit-financiero-pro.html?pago=error", 302);
    }
  }
  if (p === "/api/planilla/volver") {
    const pid = url.searchParams.get("payment_id") || url.searchParams.get("collection_id") || "";
    const ok = await kitVerifyPayment(env, pid);
    return Response.redirect(origin + "/kit-financiero-pro.html?" + (ok ? "pago=ok&pid=" + pid : "pago=pendiente"), 302);
  }
  if (p === "/descargas/" + KIT_FILE) {
    const ok = await kitVerifyPayment(env, url.searchParams.get("pid"));
    if (!ok) return Response.redirect(origin + "/kit-financiero-pro.html?pago=invalido", 302);
    const bin = Uint8Array.from(atob(PLANILLA_B64), c => c.charCodeAt(0));
    return new Response(bin, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${KIT_FILE}"`,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex"
      }
    });
  }
  return jsonRes({ error: "no encontrado" }, 404);
}

function renderKitPro(market, env, searchParams) {
  const pago = searchParams.get("pago") || "";
  const pid = (searchParams.get("pid") || "").replace(/\D/g, "").slice(0, 20);
  const mp = Boolean(env.MP_ACCESS_TOKEN);
  const flash = {
    ok: `<div class="mono-alert ok">¡Gracias por tu compra! <a href="/descargas/${KIT_FILE}?pid=${pid}" style="text-decoration:underline">Descargá tu Planilla Pro acá</a>. Guardá este link: sirve para volver a descargarla cuando quieras.</div>`,
    pendiente: `<div class="mono-alert warn">Tu pago está pendiente. Cuando Mercado Pago lo acredite, volvé a esta página desde el link del comprobante para descargar.</div>`,
    error: `<div class="mono-alert warn">El pago no se completó. Podés intentarlo de nuevo.</div>`,
    invalido: `<div class="mono-alert warn">No pudimos verificar ese pago. Si ya pagaste, usá el link que te llevó a esta página después del pago.</div>`
  }[pago] || "";
  const body = `
  ${flash}
  <div class="bento-2col">
    <div class="bento-card">
      <span class="soft-badge">Excel · Google Sheets · LibreOffice</span>
      <h2 class="card-title" style="font-size:1.35rem;margin-block:.7rem .4rem">${escHtml(MON.kit.title)}</h2>
      <p class="card-subtitle">Completás las celdas amarillas y el resto se calcula solo. Incluye la escala de monotributo vigente ${MONO_VIGENCIA}.</p>
      <div class="emerald-visa-card" style="margin-top:1rem">
        <div class="visa-top"><span>PAGO ÚNICO</span><span>DESCARGA INMEDIATA</span></div>
        <div class="visa-amount">${fmtArs(MON.kit.price)}</div>
        <div class="visa-footer"><span>${mp ? "Mercado Pago: tarjeta, dinero en cuenta o efectivo" : "Vía Cafecito"}</span><span>Sin suscripción</span></div>
      </div>
      ${pago === "ok" && pid ? `<a class="cta-full" href="/descargas/${KIT_FILE}?pid=${pid}">Descargar mi planilla ↓</a>` : `<a class="cta-full" href="/api/planilla/comprar" rel="nofollow">${escHtml(MON.kit.cta || "Comprar")}</a>`}
      <a class="cta-full cta-outline" href="/descargas/planilla-pro-completa-2026.csv">Descargar muestra gratis (CSV)</a>
    </div>
    <div class="bento-card">
      <div class="card-title">Qué incluye</div>
      ${KIT_SHEETS.map(([n, d]) => `<div class="alt-row" style="align-items:flex-start"><div><strong>${escHtml(n)}</strong><div class="card-subtitle">${escHtml(d)}</div></div></div>`).join("")}
    </div>
  </div>
  <div class="bento-card">
    <div class="card-title">Preguntas frecuentes</div>
    <details class="faq-item"><summary>¿Cómo la recibo?</summary><p>Apenas Mercado Pago aprueba el pago, volvés a esta página con el botón de descarga. El link queda guardado para descargarla otra vez.</p></details>
    <details class="faq-item"><summary>¿Funciona en el celular?</summary><p>Sí, abriéndola con Google Sheets o la app de Excel.</p></details>
    <details class="faq-item"><summary>¿Se actualiza?</summary><p>La escala de monotributo cambia cada febrero y agosto. Con el mismo link de compra podés descargar la versión actualizada.</p></details>
  </div>`;
  return layout({
    title: "Planilla Pro Argentina 2026: Monotributo, Gastos en USD y Presupuesto (Excel y Sheets)",
    desc: `Planilla para Excel y Google Sheets con control de categoría de monotributo ${MONO_VIGENCIA}, costo real de suscripciones en dólares, plazo fijo vs. billetera y presupuesto mensual. Descarga inmediata.`,
    path: "/kit-financiero-pro.html",
    nav: "kit",
    g1: "Planilla Pro",
    g2: "Argentina 2026",
    market,
    body,
    schemaJson: {
      "@context": "https://schema.org",
      "@type": "Product",
      name: MON.kit.title,
      description: "Planilla para Excel y Google Sheets: monotributo, gastos en USD, plazo fijo vs. billetera y presupuesto mensual.",
      url: SITE_URL + "/kit-financiero-pro.html",
      brand: { "@type": "Organization", name: MON.siteName },
      offers: { "@type": "Offer", price: String(MON.kit.price), priceCurrency: "ARS", availability: "https://schema.org/InStock", url: SITE_URL + "/kit-financiero-pro.html" }
    }
  });
}

// ───────────────────────── Calculadoras laborales (LCT) ─────────────────────────
// Fórmulas estables de la Ley de Contrato de Trabajo; no dependen de datos mensuales.

function laboralFaq(items) {
  return `<div class="bento-card"><div class="card-title">Preguntas frecuentes</div>${items.map(([q, a]) => `<details class="faq-item"><summary>${escHtml(q)}</summary><p>${escHtml(a)}</p></details>`).join("")}</div>`;
}

function laboralLinks(current) {
  const links = [
    ["/calculadora-sueldo-neto.html", "Sueldo neto"],
    ["/calculadora-indemnizacion-despido.html", "Indemnización por despido"],
    ["/calculadora-vacaciones.html", "Vacaciones"],
    ["/calculadora-aguinaldo-sac.html", "Aguinaldo"],
    ["/calculadora-monotributo-categorias.html", "Monotributo"]
  ].filter(([h]) => h !== current);
  return `<div class="bento-card"><div class="card-title">Otras calculadoras laborales</div><div class="link-chip-grid">${links.map(([h, l]) => `<a class="link-chip" href="${h}">${l}</a>`).join("")}</div></div>`;
}

const LABORAL_JS_FMT = `const $=id=>document.getElementById(id);const f=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}).format(Math.round(n));const num=id=>Math.max(0,Number($(id).value||0));`;

function renderLaboral(kind, market) {
  if (kind === "sueldo") {
    const faqs = [
      ["¿Cuánto me descuentan del sueldo bruto?", "Como empleado en relación de dependencia te descuentan 11% de jubilación, 3% de PAMI (Ley 19.032) y 3% de obra social: 17% en total. Si estás afiliado al sindicato puede haber una cuota sindical extra, normalmente entre 2% y 3%."],
      ["¿Qué es el tope de aportes?", "ARCA fija cada mes una base imponible máxima. Si tu bruto la supera, los aportes se calculan solo hasta ese tope. Si sabés el valor vigente, cargalo en el campo opcional."],
      ["¿Y el impuesto a las Ganancias?", "Si tu sueldo supera el mínimo no imponible, el empleador también te retiene Ganancias. Esta calculadora no lo incluye porque depende de tus deducciones personales."],
      ["¿El aguinaldo tiene descuentos?", "Sí, el aguinaldo tiene los mismos aportes del 17%. Podés calcularlo en la calculadora de aguinaldo."]
    ];
    const body = `
    <div class="bento-2col">
      <div class="bento-card">
        <div class="card-title">Datos de tu sueldo</div>
        <label class="card-subtitle" for="s-bruto" style="display:block;margin-top:.7rem">Sueldo bruto mensual (ARS):</label>
        <div class="calc-input-row"><strong>ARS $</strong><input id="s-bruto" type="number" min="0" step="1000" value="1500000" inputmode="numeric"></div>
        <label class="card-subtitle" for="s-sind">Cuota sindical (%, 0 si no estás afiliado):</label>
        <div class="calc-input-row"><input id="s-sind" type="number" min="0" max="10" step="0.5" value="0"><strong>%</strong></div>
        <label class="card-subtitle" for="s-tope">Tope de base imponible vigente (ARS, opcional):</label>
        <div class="calc-input-row"><strong>ARS $</strong><input id="s-tope" type="number" min="0" step="1000" value="0" inputmode="numeric"></div>
      </div>
      <div class="bento-card" aria-live="polite">
        <div class="card-title">Lo que cobrás</div>
        <div class="emerald-visa-card" style="margin-top:.75rem"><div class="visa-top"><span>SUELDO NETO ESTIMADO</span><span>POR MES</span></div><div class="visa-amount" id="s-neto">—</div><div class="visa-footer"><span id="s-pct">—</span><span id="s-usd">—</span></div></div>
        <div class="alt-row"><span>Jubilación (11%)</span><strong id="s-jub">—</strong></div>
        <div class="alt-row"><span>PAMI, Ley 19.032 (3%)</span><strong id="s-pami">—</strong></div>
        <div class="alt-row"><span>Obra social (3%)</span><strong id="s-os">—</strong></div>
        <div class="alt-row"><span>Cuota sindical</span><strong id="s-sin">—</strong></div>
        <p class="meta-source">No incluye la retención de Ganancias ni descuentos particulares de tu recibo.</p>
      </div>
    </div>
    ${laboralLinks("/calculadora-sueldo-neto.html")}
    ${laboralFaq(faqs)}
    <script>(function(){${LABORAL_JS_FMT}
      function calc(){const b=num('s-bruto'),t=num('s-tope'),base=t>0?Math.min(b,t):b,sp=num('s-sind')/100;
        const jub=base*.11,pami=base*.03,os=base*.03,sin=b*sp,neto=b-jub-pami-os-sin;
        $('s-jub').textContent='- '+f(jub);$('s-pami').textContent='- '+f(pami);$('s-os').textContent='- '+f(os);$('s-sin').textContent=sin?'- '+f(sin):'$ 0';
        $('s-neto').textContent=f(neto);$('s-pct').textContent=b?('Descuentos: '+((1-neto/b)*100).toFixed(1)+'%'):'—';
        $('s-usd').textContent='US$ '+new Intl.NumberFormat('es-AR').format(Math.round(neto/window.__RATES__.oficial.venta))+' oficial';}
      ['s-bruto','s-sind','s-tope'].forEach(id=>$(id).addEventListener('input',calc));calc();})();</script>`;
    return layout({
      title: "Calculadora de Sueldo Neto Argentina: de Bruto a Neto (Descuentos 17%)",
      desc: "Pasá tu sueldo bruto a neto: jubilación 11%, PAMI 3%, obra social 3% y cuota sindical opcional. Con tope de aportes y equivalente en dólares.",
      path: "/calculadora-sueldo-neto.html", nav: "laboral", g1: "Calculadora de", g2: "sueldo neto", market, body,
      schemaJson: { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
    });
  }

  if (kind === "vacaciones") {
    const faqs = [
      ["¿Cuántos días de vacaciones me corresponden?", "Según la antigüedad al 31 de diciembre: 14 días corridos con menos de 5 años, 21 días de 5 a 10 años, 28 días de 10 a 20 años y 35 días con más de 20 años (art. 150 de la LCT)."],
      ["¿Cómo se pagan las vacaciones?", "Cada día de vacaciones se paga dividiendo el sueldo mensual por 25, no por 30 (art. 155 de la LCT). Por eso el mes en que te tomás vacaciones cobrás un poco más."],
      ["¿Y si trabajé menos de medio año?", "Si no trabajaste al menos la mitad de los días hábiles del año, te corresponde 1 día de vacaciones cada 20 días trabajados (art. 153 de la LCT)."],
      ["¿Cuándo me las tienen que pagar?", "Al comienzo de las vacaciones, antes de que empiecen (art. 155 de la LCT)."]
    ];
    const body = `
    <div class="bento-2col">
      <div class="bento-card">
        <div class="card-title">Tus datos</div>
        <label class="card-subtitle" for="v-sueldo" style="display:block;margin-top:.7rem">Sueldo bruto mensual (ARS):</label>
        <div class="calc-input-row"><strong>ARS $</strong><input id="v-sueldo" type="number" min="0" step="1000" value="1500000" inputmode="numeric"></div>
        <label class="card-subtitle" for="v-ant">Antigüedad al 31 de diciembre (años):</label>
        <div class="calc-input-row"><input id="v-ant" type="number" min="0" max="60" step="1" value="3"><strong>años</strong></div>
        <label class="card-subtitle" for="v-dias">Días que te vas a tomar (dejá vacío para usar todos):</label>
        <div class="calc-input-row"><input id="v-dias" type="number" min="0" max="35" step="1" placeholder="Todos"><strong>días</strong></div>
      </div>
      <div class="bento-card" aria-live="polite">
        <div class="card-title">Resultado</div>
        <div class="mono-result">
          <div class="mono-kpi"><span>Días que te corresponden</span><strong id="v-corr">—</strong></div>
          <div class="mono-kpi"><span>Valor de cada día</span><strong id="v-dia">—</strong></div>
        </div>
        <div class="emerald-visa-card"><div class="visa-top"><span>PAGO DE VACACIONES</span><span>BRUTO</span></div><div class="visa-amount" id="v-total">—</div><div class="visa-footer"><span id="v-plus">—</span><span>Sueldo ÷ 25</span></div></div>
        <p class="meta-source">Montos brutos: se les aplican los mismos descuentos que al sueldo.</p>
      </div>
    </div>
    ${laboralLinks("/calculadora-vacaciones.html")}
    ${laboralFaq(faqs)}
    <script>(function(){${LABORAL_JS_FMT}
      function calc(){const s=num('v-sueldo'),a=num('v-ant');const corr=a<5?14:a<10?21:a<20?28:35;
        const raw=$('v-dias').value;const d=raw===''?corr:Math.min(corr,num('v-dias'));
        const dia=s/25,total=dia*d,normal=s/30*d;
        $('v-corr').textContent=corr+' días';$('v-dia').textContent=f(dia);$('v-total').textContent=f(total);
        $('v-plus').textContent='+'+f(total-normal)+' vs. días comunes';}
      ['v-sueldo','v-ant','v-dias'].forEach(id=>$(id).addEventListener('input',calc));calc();})();</script>`;
    return layout({
      title: "Calculadora de Vacaciones Argentina: Días y Cuánto Cobrás (Sueldo ÷ 25)",
      desc: "Calculá cuántos días de vacaciones te corresponden por antigüedad y cuánto cobrás: cada día vale el sueldo dividido 25, según la Ley de Contrato de Trabajo.",
      path: "/calculadora-vacaciones.html", nav: "laboral", g1: "Calculadora de", g2: "vacaciones", market, body,
      schemaJson: { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
    });
  }

  // despido
  const faqs = [
    ["¿Cómo se calcula la indemnización por antigüedad?", "Un sueldo por cada año trabajado o fracción mayor a 3 meses, tomando la mejor remuneración mensual, normal y habitual del último año (art. 245 de la LCT). Nunca puede ser menor a un sueldo."],
    ["¿Qué entra en la mejor remuneración?", "Los conceptos que se pagan todos los meses. No se incluyen el aguinaldo, las vacaciones ni los premios que no son mensuales."],
    ["¿Existe un tope?", "Sí: la base no puede superar 3 veces el promedio del convenio colectivo. Pero el tope nunca puede reducir la base por debajo del 67% de tu mejor remuneración. Si conocés el tope de tu convenio, cargalo."],
    ["¿Qué es el preaviso?", "Si te despiden sin avisarte con anticipación, te deben 1 mes de sueldo con hasta 5 años de antigüedad y 2 meses con más de 5 años. En período de prueba son 15 días y no hay indemnización por antigüedad."],
    ["¿Qué es la integración del mes de despido?", "Si te despiden sin preaviso antes de fin de mes, te pagan los días que faltan para completar ese mes."],
    ["¿Cambió algo con la reforma laboral de 2026?", "La reforma redefinió qué conceptos entran en la base y creó un Fondo de Asistencia Laboral. Parte de sus cambios estuvo suspendida por una medida cautelar, así que conviene confirmar tu caso con un abogado laboralista. La estructura del cálculo (años, preaviso e integración) es la misma."]
  ];
  const today = new Date();
  const iso = d => d.toISOString().slice(0, 10);
  const ingreso0 = new Date(Date.UTC(today.getUTCFullYear() - 4, 2, 1));
  const body = `
  <div class="bento-2col">
    <div class="bento-card">
      <div class="card-title">Datos del despido</div>
      <label class="card-subtitle" for="d-sueldo" style="display:block;margin-top:.7rem">Mejor sueldo bruto mensual del último año (ARS):</label>
      <div class="calc-input-row"><strong>ARS $</strong><input id="d-sueldo" type="number" min="0" step="1000" value="1500000" inputmode="numeric"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.6rem">
        <div><label class="card-subtitle" for="d-in">Fecha de ingreso</label><div class="calc-input-row"><input id="d-in" type="date" value="${iso(ingreso0)}"></div></div>
        <div><label class="card-subtitle" for="d-out">Fecha de despido</label><div class="calc-input-row"><input id="d-out" type="date" value="${iso(today)}"></div></div>
      </div>
      <label class="card-subtitle" for="d-tope">Tope del convenio (ARS, opcional):</label>
      <div class="calc-input-row"><strong>ARS $</strong><input id="d-tope" type="number" min="0" step="1000" value="0" inputmode="numeric"></div>
      <label style="display:flex;gap:.5rem;align-items:center;margin-top:.6rem;font-size:.9rem"><input type="checkbox" id="d-prev"> Me avisaron con preaviso</label>
      <label style="display:flex;gap:.5rem;align-items:center;margin-top:.4rem;font-size:.9rem"><input type="checkbox" id="d-prueba"> Estaba en período de prueba</label>
      <label style="display:flex;gap:.5rem;align-items:center;margin-top:.4rem;font-size:.9rem"><input type="checkbox" id="d-vac" checked> No me tomé las vacaciones de este año</label>
    </div>
    <div class="bento-card" aria-live="polite">
      <div class="card-title">Liquidación final estimada</div>
      <div class="emerald-visa-card" style="margin-top:.75rem"><div class="visa-top"><span>TOTAL BRUTO ESTIMADO</span><span id="d-anios">—</span></div><div class="visa-amount" id="d-total">—</div><div class="visa-footer"><span id="d-usd">—</span><span>Despido sin causa</span></div></div>
      <div id="d-rows"></div>
      <p class="meta-source">Estimación orientativa. No incluye multas, horas extra adeudadas ni intereses. Ante un despido, consultá con un abogado laboralista o el Ministerio de Trabajo antes de firmar.</p>
    </div>
  </div>
  ${laboralLinks("/calculadora-indemnizacion-despido.html")}
  ${laboralFaq(faqs)}
  <script>(function(){${LABORAL_JS_FMT}
    const DAY=86400000;
    function calc(){
      const s=num('d-sueldo'),tope=num('d-tope');
      const a=new Date($('d-in').value+'T00:00:00Z'),b=new Date($('d-out').value+'T00:00:00Z');
      if(isNaN(a)||isNaN(b)||b<a){$('d-rows').innerHTML='<div class="mono-alert warn">Revisá las fechas.</div>';$('d-total').textContent='—';return;}
      let y=b.getUTCFullYear()-a.getUTCFullYear(),m=b.getUTCMonth()-a.getUTCMonth(),dd=b.getUTCDate()-a.getUTCDate();
      if(dd<0)m--; if(m<0){y--;m+=12;}
      const restoD=(b-new Date(Date.UTC(a.getUTCFullYear()+y,a.getUTCMonth()+m,a.getUTCDate())))/DAY;
      const anios=y+((m>3||(m===3&&restoD>0))?1:0);
      const prueba=$('d-prueba').checked,prev=$('d-prev').checked;
      const base=tope>0?Math.max(Math.min(s,tope),s*.67):s;
      const rows=[];
      const indem=prueba?0:Math.max(1,anios)*base;
      if(!prueba)rows.push(['Indemnización por antigüedad ('+Math.max(1,anios)+(Math.max(1,anios)===1?' sueldo':' sueldos')+')',indem]);
      const dm=new Date(Date.UTC(b.getUTCFullYear(),b.getUTCMonth()+1,0)).getUTCDate(),dia=b.getUTCDate();
      let preav=0,integ=0;
      if(!prev){
        const totalAnt=(b-a)/DAY/365.25;
        preav=prueba?s/2:(totalAnt>5?2*s:s);
        rows.push(['Preaviso ('+(prueba?'15 días':totalAnt>5?'2 meses':'1 mes')+')',preav]);
        rows.push(['Aguinaldo sobre preaviso',preav/12]);
        if(dia<dm){integ=s/dm*(dm-dia);rows.push(['Integración mes de despido ('+(dm-dia)+' días)',integ]);rows.push(['Aguinaldo sobre integración',integ/12]);}
      }
      const mStart=new Date(Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),1)),diasMes=Math.round((b-(a>mStart?a:mStart))/DAY)+1;
      rows.push(['Días trabajados del mes ('+diasMes+')',s/dm*diasMes]);
      const semStart=new Date(Date.UTC(b.getUTCFullYear(),b.getUTCMonth()<6?0:6,1));
      const semEnd=new Date(Date.UTC(b.getUTCFullYear(),b.getUTCMonth()<6?6:12,1));
      const semDays=(semEnd-semStart)/DAY,from=a>semStart?a:semStart;
      const diasSem=Math.max(0,(b-from)/DAY+1);
      rows.push(['Aguinaldo proporcional del semestre',s/2*Math.min(1,diasSem/semDays)]);
      if($('d-vac').checked){
        const antDic=(Date.UTC(b.getUTCFullYear(),11,31)-a)/DAY/365.25;
        const corr=antDic<=5?14:antDic<=10?21:antDic<=20?28:35;
        const yStart=new Date(Date.UTC(b.getUTCFullYear(),0,1)),fromY=a>yStart?a:yStart;
        const diasY=(b-fromY)/DAY+1;
        const vac=s/25*corr*Math.min(1,diasY/365);
        rows.push(['Vacaciones no gozadas proporcionales',vac]);rows.push(['Aguinaldo sobre vacaciones',vac/12]);
      }
      const total=rows.reduce((t,r)=>t+r[1],0);
      $('d-rows').innerHTML=(tope>0&&s>tope?'<div class="mono-alert warn">Se aplicó el tope del convenio con el piso del 67%: base '+f(base)+'.</div>':'')+rows.map(r=>'<div class="alt-row"><span>'+r[0]+'</span><strong>'+f(r[1])+'</strong></div>').join('');
      $('d-total').textContent=f(total);$('d-anios').textContent=y+' años y '+m+' meses';
      $('d-usd').textContent='US$ '+new Intl.NumberFormat('es-AR').format(Math.round(total/window.__RATES__.oficial.venta))+' oficial';
    }
    ['d-sueldo','d-in','d-out','d-tope','d-prev','d-prueba','d-vac'].forEach(id=>$(id).addEventListener('input',calc));calc();
  })();</script>`;
  return layout({
    title: "Calculadora de Indemnización por Despido 2026: Liquidación Final Sin Causa",
    desc: "Calculá tu indemnización por despido sin causa: antigüedad (art. 245), preaviso, integración del mes, aguinaldo y vacaciones proporcionales. Con tope de convenio y piso del 67%.",
    path: "/calculadora-indemnizacion-despido.html", nav: "laboral", g1: "Calculadora de", g2: "indemnización por despido", market, body,
    schemaJson: { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
  });
}
