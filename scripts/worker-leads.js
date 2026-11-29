// Módulo de captación de clientes (servicios contables) para el Worker.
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

function leadHasContact() {
  return Boolean(MON.lead && (MON.lead.wa || MON.lead.email));
}

const LEAD_CSS = `<style>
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
.svc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:1rem}
.svc-card{background:var(--surface-card);border:1px solid var(--border-color);border-radius:22px;padding:1.25rem;display:flex;flex-direction:column;gap:.5rem;box-shadow:var(--card-shadow)}
.svc-card h3{font-size:1.02rem;font-weight:800}
.svc-card p{font-size:.88rem;color:var(--text-muted);line-height:1.5;flex:1}
.svc-price{font-weight:800;color:var(--brand-color);font-variant-numeric:tabular-nums}
.svc-price small{font-weight:600;color:var(--text-muted)}
.svc-link{font-weight:700;font-size:.88rem}
.steps-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:1rem;counter-reset:st}
.step-item{background:var(--surface-soft);border:1px solid var(--border-color);border-radius:20px;padding:1.1rem;counter-increment:st}
.step-item::before{content:counter(st);display:inline-flex;inline-size:30px;block-size:30px;border-radius:50%;background:var(--brand-color);color:#fff;font-weight:800;align-items:center;justify-content:center;margin-block-end:.55rem}
.step-item strong{display:block;margin-block-end:.25rem}
.step-item span{font-size:.87rem;color:var(--text-muted)}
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
</style>`;

const LEAD_COPY = {
  general: {
    kicker: "Atención contable online",
    title: "¿Preferís que un contador te lo resuelva?",
    text: "Monotributo, facturación, recategorizaciones y cobros del exterior. Te respondemos con un presupuesto claro, sin compromiso."
  },
  monotributo: {
    kicker: "Recategorización " + nextRecategorizacion(),
    title: "Revisamos tu monotributo antes de que ARCA lo haga",
    text: "Mandanos tu resultado y te decimos si estás bien categorizado, cuánto margen te queda y qué hacer si te vas a pasar."
  },
  freelance: {
    kicker: "Freelancers y exportadores de servicios",
    title: "Cobrás del exterior: hagámoslo en regla",
    text: "Alta en monotributo, Factura E, liquidación de divisas y cómo declarar Payoneer, Wise o Deel sin sorpresas."
  },
  sueldos: {
    kicker: "Empleados y autónomos",
    title: "¿Dudas con tu recibo, aguinaldo o Ganancias?",
    text: "Revisamos tu liquidación y tus deducciones de Ganancias para que no pagues de más."
  }
};

function leadCta(motivo = "general", resumen = "") {
  const c = LEAD_COPY[motivo] || LEAD_COPY.general;
  const q = new URLSearchParams({ motivo });
  if (resumen) q.set("resumen", resumen);
  return `<section class="lead-card" aria-label="Servicios contables">
    <div>
      <span class="lead-kicker">${escHtml(c.kicker)}</span>
      <h2>${escHtml(c.title)}</h2>
      <p>${escHtml(c.text)}</p>
    </div>
    <div class="lead-actions">
      <a class="lead-btn" href="/servicios.html?${q.toString()}#contacto" data-lead="${escHtml(motivo)}">Pedir presupuesto sin cargo</a>
      <a class="lead-btn ghost" href="/servicios.html">Ver servicios y precios</a>
      <span class="lead-fine">${escHtml(MON.lead.studio)} · ${escHtml(MON.lead.response || "Respuesta rápida")}</span>
    </div>
  </section>`;
}

function renderMonotributo(market, searchParams) {
  const { rates } = market;
  const act0 = searchParams && searchParams.get("act") === "venta" ? "venta" : "servicios";
  const ing0 = Math.max(0, Number(searchParams && searchParams.get("ing")) || 20000000);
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

  const resumenJs = `'Diagnóstico monotributo: '+act+', ingresos 12 meses '+f(ing)+', categoría estimada '+(idx>=0?S[idx][0]:'EXCLUIDO')+(idx>=0?', cuota '+f(act==='venta'?S[idx][6]:S[idx][5]):'')`;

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
      <button type="button" class="cta-full" id="m-send">Enviar este resultado a un contador →</button>
      <p class="meta-source">Cuota total = impuesto integrado + aporte jubilatorio (SIPA) + obra social. Es una estimación; no evalúa todas las causales de exclusión.</p>
    </div>
  </div>
  <div class="bento-card">
    <div class="card-title">Escala completa ${MONO_VIGENCIA}</div>
    <div class="table-wrapper"><table class="data-table" style="inline-size:100%;border-collapse:collapse;font-size:.86rem"><thead><tr><th>Cat.</th><th>Ingresos anuales hasta</th><th>Superficie</th><th>Energía</th><th>Alquiler anual</th><th>Cuota servicios</th><th>Cuota venta</th></tr></thead><tbody id="m-tbody">${rows}</tbody></table></div>
    <p class="meta-source">Precio unitario máximo para venta de cosas muebles: ${fmtArs(MONO_PRECIO_UNITARIO_MAX)}. Fuente: ARCA, valores desde el 1/08/2026.</p>
  </div>
  ${leadCta("monotributo")}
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
    let last='';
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
      last=${resumenJs};
    }
    ['m-ing','m-mes','m-sup','m-ene','m-alq','m-pu'].forEach(id=>$(id).addEventListener('input',calc));
    $('m-send').addEventListener('click',()=>{
      calc();
      location.href='/servicios.html?motivo=recategorizacion&resumen='+encodeURIComponent(last)+'#contacto';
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

function renderServicios(market, searchParams) {
  const L = MON.lead;
  const motivo = (searchParams && searchParams.get("motivo")) || "";
  const resumen = ((searchParams && searchParams.get("resumen")) || "").slice(0, 400);
  const selected = L.services.find(s => s[0] === motivo) ? motivo : (motivo === "monotributo" ? "recategorizacion" : motivo);

  const cards = L.services.map(([id, name, desc, price, unit]) => `<article class="svc-card">
      <h3>${escHtml(name)}</h3>
      <p>${escHtml(desc)}</p>
      ${price ? `<div class="svc-price">Desde ${fmtArs(price)} <small>${escHtml(unit)}</small></div>` : ""}
      <a class="svc-link" href="/servicios.html?motivo=${encodeURIComponent(id)}#contacto">Consultar por esto →</a>
    </article>`).join("");

  const options = L.services.map(([id, name]) => `<option value="${escHtml(id)}"${id === selected ? " selected" : ""}>${escHtml(name)}</option>`).join("") + `<option value="otro"${selected === "otro" ? " selected" : ""}>Otra consulta</option>`;

  const faqs = [
    ["¿Atienden en todo el país?", "Sí. Todo el trabajo con ARCA y los organismos provinciales se hace online, así que podemos atenderte estés donde estés."],
    ["¿Qué necesito para darme de alta en monotributo?", "CUIT, clave fiscal nivel 3, CBU de una cuenta a tu nombre y saber qué actividad vas a hacer. Si no tenés clave fiscal te guiamos para sacarla."],
    ["¿Puedo cambiar de contador si ya tengo uno?", "Sí. Nos delegás el servicio en ARCA desde tu clave fiscal y nosotros seguimos desde ahí, sin perder el historial."],
    ["¿Cuánto tardan en responder?", L.response || "Respondemos en el día hábil."]
  ];

  const body = `
  <section class="lead-card" style="margin-block-start:0">
    <div>
      <span class="lead-kicker">${escHtml(L.city || "Atención online")}</span>
      <h2>Tu monotributo, tus facturas y tus cobros del exterior, en orden y sin vueltas</h2>
      <p>Usás nuestras calculadoras gratis para saber dónde estás parado. Cuando necesitás que alguien lo resuelva, lo hacemos nosotros: ${escHtml(L.studio)}${L.pro ? ", " + escHtml(L.pro) : ""}${L.matricula ? " (" + escHtml(L.matricula) + ")" : ""}.</p>
    </div>
    <div class="lead-actions">
      <a class="lead-btn" href="#contacto">Pedir presupuesto</a>
      <a class="lead-btn ghost" href="/calculadora-monotributo-categorias.html">Hacer el diagnóstico gratis</a>
    </div>
  </section>
  <h2 class="card-title" style="font-size:1.25rem;margin-block:1.6rem .9rem">Servicios</h2>
  <div class="svc-grid">${cards}</div>
  <div class="bento-card" style="margin-block:1.35rem">
    <div class="card-title" style="margin-block-end:.9rem">Cómo trabajamos</div>
    <div class="steps-row">
      <div class="step-item"><strong>Nos contás tu caso</strong><span>Por WhatsApp o mail, con el resultado de la calculadora si lo tenés.</span></div>
      <div class="step-item"><strong>Te pasamos un presupuesto cerrado</strong><span>Sabés cuánto vas a pagar antes de empezar.</span></div>
      <div class="step-item"><strong>Nos delegás el acceso en ARCA</strong><span>Sin compartir tu clave fiscal.</span></div>
      <div class="step-item"><strong>Te avisamos antes de cada vencimiento</strong><span>Cuotas, recategorizaciones y declaraciones juradas.</span></div>
    </div>
  </div>
  <div class="bento-2col" id="contacto">
    <div class="bento-card">
      <div class="card-title">Pedí tu presupuesto</div>
      <div class="card-subtitle">Te respondemos ${L.wa ? "por WhatsApp" : "por mail"}. No compartas tu clave fiscal por este medio.</div>
      <form class="form-grid" id="lead-form" style="margin-top:1rem" novalidate>
        <div><label for="lf-name">Nombre</label><input id="lf-name" name="name" autocomplete="name" required maxlength="80"></div>
        <div><label for="lf-svc">¿Qué necesitás?</label><select id="lf-svc" name="svc">${options}</select></div>
        <div><label for="lf-msg">Contanos tu situación</label><textarea id="lf-msg" name="msg" maxlength="1000" placeholder="Ej.: soy diseñador, cobro por Payoneer y nunca me inscribí.">${escHtml(resumen)}</textarea></div>
        <button type="submit" class="cta-full">${L.wa ? "Enviar por WhatsApp" : "Enviar por mail"}</button>
        <div class="form-status" id="lf-status" role="status"></div>
      </form>
    </div>
    <div class="bento-card">
      <div class="card-title">Preguntas frecuentes</div>
      ${faqs.map(([q, a]) => `<details class="faq-item"><summary>${escHtml(q)}</summary><p>${escHtml(a)}</p></details>`).join("")}
    </div>
  </div>
  <script>
  (function(){
    const WA=${JSON.stringify(L.wa)}, MAIL=${JSON.stringify(L.email)}, STUDIO=${JSON.stringify(L.studio)};
    const form=document.getElementById('lead-form'), st=document.getElementById('lf-status');
    form.addEventListener('submit',function(e){
      e.preventDefault();
      const nEl=document.getElementById('lf-name'), sEl=document.getElementById('lf-svc');
      const name=nEl.value.trim(), svc=sEl.options[sEl.selectedIndex].text, msg=document.getElementById('lf-msg').value.trim();
      if(!name){st.className='form-status err';st.textContent='Poné tu nombre para que sepamos a quién responder.';nEl.focus();return;}
      const text='Hola '+STUDIO+', soy '+name+'. Consulta: '+svc+'.'+(msg?' '+msg:'')+' (vía calculadoras)';
      if(WA){window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(text),'_blank','noopener');st.className='form-status';st.textContent='Abrimos WhatsApp con tu mensaje listo para enviar.';}
      else if(MAIL){location.href='mailto:'+MAIL+'?subject='+encodeURIComponent('Consulta: '+svc)+'&body='+encodeURIComponent(text);st.className='form-status';st.textContent='Abrimos tu correo con el mensaje listo.';}
      else{st.className='form-status err';st.textContent='El contacto todavía no está configurado. Volvé a intentarlo más tarde.';}
    });
  })();
  </script>`;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AccountingService",
        name: L.studio,
        url: SITE_URL + "/servicios.html",
        areaServed: "AR",
        ...(L.email ? { email: L.email } : {}),
        ...(L.wa ? { telephone: "+" + L.wa } : {}),
        makesOffer: L.services.map(([, name, desc, price]) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name, description: desc },
          ...(price ? { priceSpecification: { "@type": "PriceSpecification", minPrice: price, priceCurrency: "ARS" } } : {})
        }))
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))
      }
    ]
  };

  return layout({
    title: `Contador online para Monotributo y Freelancers — ${L.studio}`,
    desc: "Alta y abono de monotributo, recategorizaciones, Factura E para freelancers que cobran del exterior, Ganancias y Bienes Personales. Presupuesto sin cargo.",
    path: "/servicios.html",
    nav: "contador",
    g1: "Servicios",
    g2: "contables",
    market,
    body,
    schemaJson: schema
  });
}
