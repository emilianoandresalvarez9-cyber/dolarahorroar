// Static site generator for the English niche-calculator site. Usage: node build.mjs  → ./dist
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { CALCS, GROUPS } from "./calculators.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, "site.json"), "utf8"));
const BASE = SITE.url.replace(/\/+$/, "");
const ADS = /^ca-pub-\d{10,20}$/.test(SITE.adsenseClient || "") ? SITE.adsenseClient : "";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const today = new Date().toISOString().slice(0, 10);
// lastmod = date of the last commit (or, if uncommitted/no git, the file's mtime) of the source that defines the page.
function lastmod(file) {
  const f = path.join(ROOT, file);
  try {
    const dirty = execFileSync("git", ["status", "--porcelain", "--", f], { cwd: ROOT, encoding: "utf8" }).trim();
    const d = dirty ? "" : execFileSync("git", ["log", "-1", "--format=%cs", "--", f], { cwd: ROOT, encoding: "utf8" }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  } catch {}
  try { return fs.statSync(f).mtime.toISOString().slice(0, 10); } catch { return today; }
}

const CSS = `
:root{--paper:#fbfcfd;--grid:#e4ecf3;--ink:#1e2b36;--graphite:#586673;--rule:#cbd5de;--tape:#f5c518;--tape-deep:#d9a90a;--tape-ink:#2a2200;--field:#ffffff;--focus:#1f6fb2;
color-scheme:light}
@media (prefers-color-scheme:dark){:root{--paper:#141b21;--grid:#1d2730;--ink:#e7edf2;--graphite:#9aa8b4;--rule:#2f3c47;--field:#0f151a;--focus:#7fb8e6}}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{font-family:"Public Sans",system-ui,sans-serif;font-size:17px;line-height:1.6;color:var(--ink);background-color:var(--paper);
background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:24px 24px}
a{color:inherit;text-decoration-color:var(--tape-deep);text-decoration-thickness:2px;text-underline-offset:3px}
a:hover{text-decoration-color:currentColor}
:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.wrap{max-width:1080px;margin:0 auto;padding:0 16px}
.site-head{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:18px 0}
.brand{display:inline-flex;align-items:center;gap:.6rem;text-decoration:none;font-family:"Barlow Condensed",sans-serif;font-weight:700;font-size:1.6rem;letter-spacing:.01em}
.brand-mark{width:34px;height:34px;border-radius:8px;background:var(--tape);display:grid;place-items:center;box-shadow:inset 0 -4px 0 var(--tape-deep)}
.brand-mark svg{display:block}
.site-head nav a{font-weight:600;font-size:.95rem}
h1,h2,h3{font-family:"Barlow Condensed",sans-serif;line-height:1.1;letter-spacing:.005em}
h1{font-size:clamp(2.2rem,5vw,3.4rem);font-weight:700;margin:12px 0 10px}
h2{font-size:1.75rem;font-weight:700;margin:2.2rem 0 .6rem}
h3{font-size:1.25rem;font-weight:600}
.lead{font-size:1.1rem;color:var(--graphite);max-width:62ch}
.crumbs{font-size:.88rem;color:var(--graphite);margin-top:8px}
.crumbs a{color:var(--graphite)}
/* tape measure strip */
.tape{position:relative;background:var(--tape);color:var(--tape-ink);border-radius:6px;box-shadow:inset 0 -6px 0 var(--tape-deep),0 2px 0 rgba(0,0,0,.08);overflow:hidden}
.tape::before{content:"";position:absolute;left:0;right:0;top:0;height:22px;
background-image:repeating-linear-gradient(90deg,var(--tape-ink) 0 2px,transparent 2px 60px),repeating-linear-gradient(90deg,var(--tape-ink) 0 1px,transparent 1px 15px),repeating-linear-gradient(90deg,var(--tape-ink) 0 1px,transparent 1px 7.5px);
background-size:100% 22px,100% 13px,100% 7px;background-repeat:no-repeat;opacity:.85}
.tape-inner{position:relative;padding:34px 22px 22px}
.tape-label{font-weight:600;font-size:.95rem}
.tape-value{font-family:"Barlow Condensed",sans-serif;font-weight:700;font-size:clamp(2.6rem,7vw,3.6rem);line-height:1;font-variant-numeric:tabular-nums;margin-top:4px}
.calc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;margin-top:22px;align-items:start}
@media (max-width:820px){.calc{grid-template-columns:1fr}}
.panel{background:var(--field);border:1px solid var(--rule);border-radius:10px;padding:20px}
.field{display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center;padding:10px 0;border-bottom:1px dashed var(--rule)}
.field:last-child{border-bottom:0}
.field label{grid-column:1/-1;font-weight:600;font-size:.95rem}
.field input,.field select{width:100%;font:inherit;font-variant-numeric:tabular-nums;padding:10px 12px;border:1px solid var(--rule);border-radius:6px;background:var(--paper);color:var(--ink);min-height:44px}
.field .unit{font-size:.9rem;color:var(--graphite);min-width:3.2em}
.results{position:sticky;top:16px}
.results dl{margin-top:16px;display:grid;grid-template-columns:1fr auto;gap:0}
.results dt,.results dd{padding:9px 0;border-bottom:1px solid var(--rule);font-variant-numeric:tabular-nums}
.results dt{color:var(--graphite)}
.results dd{font-weight:700;text-align:right}
.note{font-size:.88rem;color:var(--graphite);margin-top:12px}
article.prose{max-width:68ch;margin-top:12px}
article.prose p{margin:.85rem 0}
.faq details{border-bottom:1px solid var(--rule);padding:12px 0;max-width:68ch}
.faq summary{cursor:pointer;font-weight:600;list-style-position:inside}
.faq p{margin-top:.5rem;color:var(--graphite)}
.related{display:flex;flex-wrap:wrap;gap:10px 18px;margin-top:8px}
.related a{font-weight:600}
.vin{margin-top:28px;max-width:720px}
.vin h2{margin-top:0}
.vin-row{display:flex;flex-wrap:wrap;gap:10px;align-items:end}
.vin-row .field{flex:1 1 240px;border:0;padding:0}
.vin-row input{text-transform:uppercase;letter-spacing:.06em}
.btn{font:inherit;font-weight:700;min-height:44px;padding:10px 18px;border-radius:6px;border:0;background:var(--tape);color:var(--tape-ink);box-shadow:inset 0 -4px 0 var(--tape-deep);cursor:pointer}
#vin-out{margin-top:14px}
#vin-out .verdict{font-family:"Barlow Condensed",sans-serif;font-weight:700;font-size:1.45rem;line-height:1.2}
#vin-out p{margin:.4rem 0}
/* home */
.hero{padding:26px 0 8px}
.hero h1{max-width:16ch}
.hero-tape{margin-top:22px}
.hero-tape .tape-inner{display:flex;flex-wrap:wrap;gap:6px 26px;align-items:baseline}
.hero-tape .tape-value{font-size:clamp(1.6rem,4vw,2.2rem)}
.groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:8px 36px;margin-top:10px}
.group h2{font-size:1.35rem;margin:1.6rem 0 .3rem;padding-bottom:6px;border-bottom:3px solid var(--tape)}
.group ul{list-style:none}
.group li{border-bottom:1px solid var(--rule)}
.group li a{display:block;padding:10px 0;text-decoration:none;font-weight:600}
.group li a span{display:block;font-weight:400;font-size:.9rem;color:var(--graphite)}
.group li a:hover{color:var(--focus)}
.site-foot{margin-top:56px;padding:22px 0 40px;border-top:1px solid var(--rule);font-size:.9rem;color:var(--graphite);display:flex;flex-wrap:wrap;gap:8px 20px}
@media (prefers-reduced-motion:no-preference){.tape-value.bump{animation:bump .25s ease-out}@keyframes bump{from{transform:translateY(3px);opacity:.6}to{transform:none;opacity:1}}}
`;

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Public+Sans:wght@400;600;700&display=swap" rel="stylesheet">`;
const MARK = `<span class="brand-mark" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 20 20"><path d="M2 14h16M5 14v-4M9 14V7M13 14v-4M17 14V7" stroke="#2a2200" stroke-width="2" stroke-linecap="round" fill="none"/></svg></span>`;

function page({ title, desc, pathname, body, schema = [], noindex = false }) {
  const canonical = BASE + pathname;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${noindex ? `<meta name="robots" content="noindex">` : `<link rel="canonical" href="${canonical}">`}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}"><meta property="og:site_name" content="${esc(SITE.name)}">
<meta name="theme-color" content="#f5c518"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Crect width='20' height='20' rx='4' fill='%23f5c518'/%3E%3Cpath d='M2 14h16M5 14v-4M9 14V7M13 14v-4M17 14V7' stroke='%232a2200' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E">
${FONTS}<style>${CSS}</style>
${schema.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join("")}
${ADS ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}" crossorigin="anonymous"></script>` : ""}
</head><body><div class="wrap">
<header class="site-head"><a class="brand" href="/">${MARK}${esc(SITE.name)}</a><nav><a href="/#calculators">All calculators</a></nav></header>
<main>${body}</main>
<footer class="site-foot"><span>© ${new Date().getFullYear()} ${esc(SITE.name)}</span><a href="/about.html">About</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></footer>
</div></body></html>`;
}

function fieldHtml(i) {
  if (i.type === "select") {
    return `<div class="field"><label for="f-${i.id}">${esc(i.label)}</label><select id="f-${i.id}" data-k="${i.id}">${i.options.map(([v, l]) => `<option value="${v}"${v === i.value ? " selected" : ""}>${esc(l)}</option>`).join("")}</select><span class="unit"></span></div>`;
  }
  return `<div class="field"><label for="f-${i.id}">${esc(i.label)}</label><input id="f-${i.id}" data-k="${i.id}" type="number" inputmode="decimal" min="0" step="${i.step}" value="${i.value}"><span class="unit">${esc(i.unit || "")}</span></div>`;
}

const RUNTIME = `const fmt=(n,d)=>Number.isFinite(n)?(Math.abs(n)<0.5*Math.pow(10,-d)?0:n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d}):"–";const ceil=n=>Number.isFinite(n)?Math.ceil(n-1e-9)+0:NaN;const show=x=>typeof x==="number"?(Number.isFinite(x)?x.toLocaleString("en-US"):"–"):x;`;

function calcPage(c) {
  const group = GROUPS.find(([g]) => g === c.group);
  const related = CALCS.filter((x) => x.slug !== c.slug && x.group === c.group);
  const others = CALCS.filter((x) => x.slug !== c.slug && x.group !== c.group).slice(0, 6 - Math.min(related.length, 3));
  const body = `
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">${esc(SITE.name)}</a> / <a href="/#${c.group}">${esc(group[1])}</a></nav>
  <h1>${esc(c.name)}</h1>
  <p class="lead">${esc(c.desc)}</p>
  <section class="calc" aria-label="Calculator">
    <form class="panel" id="calc-form" onsubmit="return false">${c.inputs.map(fieldHtml).join("")}</form>
    <div class="results" aria-live="polite">
      <div class="tape"><div class="tape-inner"><div class="tape-label" id="r-main-label">Result</div><div class="tape-value" id="r-main">–</div></div></div>
      <dl id="r-list"></dl>
      <p class="note">${esc(c.note || "Estimates for planning and shopping. Check product labels and local building codes before you buy.")}</p>
    </div>
  </section>
  ${c.extra || ""}
  <article class="prose"><h2>How it works</h2>${c.body.map((p) => `<p>${esc(p)}</p>`).join("")}</article>
  <section class="faq"><h2>Questions</h2>${c.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
  <section><h2>Related calculators</h2><div class="related">${[...related, ...others].map((x) => `<a href="/${x.slug}.html">${esc(x.name)}</a>`).join("")}</div></section>
  <script>(function(){${RUNTIME}
    const els=[...document.querySelectorAll("[data-k]")];
    function run(v){${c.compute}}
    let last="";
    function update(){
      const v={};els.forEach(e=>{v[e.dataset.k]=Math.max(0,Number(e.value)||0);});
      let out;try{out=run(v);}catch(e){out=[{label:"Result",value:"–",main:true}];}
      const main=out.find(o=>o.main)||out[0];
      document.getElementById("r-main-label").textContent=main.label;
      const m=document.getElementById("r-main");
      if(m.textContent!==show(main.value)){m.textContent=show(main.value);m.classList.remove("bump");void m.offsetWidth;m.classList.add("bump");}
      document.getElementById("r-list").innerHTML=out.filter(o=>o!==main).map(o=>"<dt>"+o.label+"</dt><dd>"+show(o.value)+"</dd>").join("");
    }
    els.forEach(e=>e.addEventListener("input",update));update();
  })();</script>`;
  const schema = [
    { "@context": "https://schema.org", "@type": "WebApplication", name: c.name, description: c.desc, url: `${BASE}/${c.slug}.html`, applicationCategory: "UtilitiesApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE.name, item: BASE + "/" },
      { "@type": "ListItem", position: 2, name: c.name, item: `${BASE}/${c.slug}.html` }] }
  ];
  return page({ title: c.title, desc: c.desc, pathname: `/${c.slug}.html`, body, schema });
}

function homePage() {
  const body = `
  <section class="hero">
    <h1>Know how much to buy before you drive to the store.</h1>
    <p class="lead">${CALCS.length} free calculators for concrete, paint, tile, lumber, resin and more. Type your measurements, get quantities in the units the store sells.</p>
    <div class="tape hero-tape"><div class="tape-inner"><span class="tape-label">A 10 × 10 ft patio, 4 in thick, plus 10% extra, needs</span><span class="tape-value">1.36 yd³</span><span class="tape-label">or 62 bags of 80 lb concrete</span></div></div>
  </section>
  <section id="calculators" class="groups" aria-label="Calculators">
    ${GROUPS.map(([g, label]) => {
      const items = CALCS.filter((c) => c.group === g);
      if (!items.length) return "";
      return `<div class="group" id="${g}"><h2>${esc(label)}</h2><ul>${items.map((c) => `<li><a href="/${c.slug}.html">${esc(c.name)}<span>${esc(c.short)}</span></a></li>`).join("")}</ul></div>`;
    }).join("")}
  </section>`;
  return page({
    title: `${SITE.name}: Free Material Calculators for Home and DIY Projects`,
    desc: `Free calculators for concrete, gravel, paint, tile, drywall, lumber, roofing, pools, epoxy and the new 2025–2028 tax deductions. Quantities in seconds.`,
    pathname: "/",
    body,
    schema: [{ "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: BASE + "/" }]
  });
}

function textPage(slug, title, paras, desc) {
  return page({ title: `${title} | ${SITE.name}`, desc, pathname: `/${slug}.html`,
    body: `<h1>${esc(title)}</h1><article class="prose">${paras.map((p) => `<p>${p}</p>`).join("")}</article>` });
}

const contact = SITE.contactEmail ? `You can reach us at <a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>.` : "";
const pages = {
  "index.html": homePage(),
  "about.html": textPage("about", "About", [
    `${esc(SITE.name)} is a small collection of calculators for home improvement, gardening and hobby projects. Each one turns measurements into the quantities stores actually sell: cubic yards, bags, gallons, boxes, rolls and board feet.`,
    "The formulas are standard industry rules of thumb, explained on every page so you can check the math yourself. Results are estimates for planning; always confirm with product labels and local building codes.", contact],
    `About ${SITE.name}: free calculators that turn your measurements into the quantities stores sell, with the formulas explained.`),
  "privacy.html": textPage("privacy", "Privacy policy", [
    "We don't ask for an account or collect personal information. Calculations run entirely in your browser and the numbers you type are never sent to us.",
    "We use privacy-friendly analytics to count page views without cookies.",
    "Third-party vendors, including Google, may use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads based on your visits to this site and/or other sites on the Internet. You may opt out of personalized advertising by visiting <a href=\"https://www.google.com/settings/ads\">Google Ads Settings</a> or <a href=\"https://www.aboutads.info/choices/\">aboutads.info</a>.", contact],
    `How ${SITE.name} handles your data: calculations run in your browser, no accounts, cookie-free analytics and ad cookies.`),
  "terms.html": textPage("terms", "Terms of use", [
    "The calculators on this site are provided free of charge, as is, for general information. They produce estimates and are not professional engineering, construction or financial advice.",
    "Material needs vary with product, site conditions and workmanship. Confirm quantities with your supplier and follow manufacturer instructions and local codes. We are not liable for decisions made using these estimates.", contact],
    `Terms of use for the free ${SITE.name} calculators: estimates for planning, not professional or tax advice.`),
  "404.html": page({ title: `Page not found | ${SITE.name}`, desc: "Page not found.", pathname: "/404.html", noindex: true, body: `<h1>That page isn't here.</h1><p class="lead">Try one of the <a href="/#calculators">calculators</a>.</p>` })
};
for (const c of CALCS) pages[`${c.slug}.html`] = calcPage(c);

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
for (const [f, html] of Object.entries(pages)) fs.writeFileSync(path.join(DIST, f), html);
const srcOf = (c) => (c.group === "tax" ? "tax-calcs.mjs" : "calculators.mjs");
const maxDate = (...d) => d.sort().at(-1);
const urls = [
  ["/", maxDate(lastmod("build.mjs"), lastmod("calculators.mjs"), lastmod("tax-calcs.mjs"))],
  ...CALCS.map((c) => [`/${c.slug}.html`, maxDate(lastmod("build.mjs"), lastmod(srcOf(c)))]),
  ...["/about.html", "/privacy.html", "/terms.html"].map((u) => [u, lastmod("build.mjs")])
];
fs.writeFileSync(path.join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `  <url><loc>${BASE}${u}</loc><lastmod>${d}</lastmod></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
if (ADS) fs.writeFileSync(path.join(DIST, "ads.txt"), `google.com, ${ADS.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`);
fs.writeFileSync(path.join(DIST, "_headers"), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
// Archivos que se copian tal cual (verificación de Google Search Console, etc.)
const STATIC = path.join(ROOT, "static");
if (fs.existsSync(STATIC)) for (const f of fs.readdirSync(STATIC)) fs.copyFileSync(path.join(STATIC, f), path.join(DIST, f));
console.log(`Built ${Object.keys(pages).length} pages into dist/`);
