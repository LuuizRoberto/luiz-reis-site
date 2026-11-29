/* =========================================================================
   render.js — monta as seções a partir do JSON do idioma ativo,
   sempre com os componentes do design system (.fan-card, .jr-*, .cert-card,
   .chip, .tstack > .ti, .tk-tool, .pill). Nenhum texto fixo aqui.
   ========================================================================= */

/* Mesmas cores de marca do array ICONS do DS (já ajustadas para o fundo escuro).
   As chaves são os ids do sprite (#i-<id>) e são o que se usa em "stack" nos JSONs. */
export const TOOLS = {
  bigquery: ['BigQuery', '#669DF6'], dataform: ['Dataform', '#4285F4'], spark: ['Apache Spark', '#E25A1C'],
  python: ['Python', '#3776AB'], sql: ['SQL', '#7AA2F7'], databricks: ['Databricks', '#FF3621'],
  googlecloud: ['Google Cloud', '#4285F4'], looker: ['Looker', '#4285F4'], typescript: ['TypeScript', '#3178C6'],
  sap: ['SAP', '#0FAAFF'], powerbi: ['Power BI', '#F2C811'], excel: ['Excel', '#217346'], powerpoint: ['PowerPoint', '#B7472A'],
  vscode: ['VS Code', '#007ACC'], claude: ['Claude', '#D97757'], obsidian: ['Obsidian', '#7C3AED'], github: ['GitHub', '#E6EDF3'],
  gemini: ['Gemini', '#8E75B2'], tableau: ['Tableau', '#E97627'], streamlit: ['Streamlit', '#FF4B4B'], plotly: ['Plotly', '#3F4F75'],
  quickbooks: ['QuickBooks', '#2CA01C'], vercel: ['Vercel', '#F5F3EE'], supabase: ['Supabase', '#3FCF8E'], railway: ['Railway', '#E5E7EB'],
  r: ['R', '#276DC3'], antigravity: ['Antigravity', '#4285F4'], dax: ['DAX', '#C9CED6'], rbac: ['RBAC', '#C9CED6'],
  unity: ['Unity Catalog', '#C9CED6'], semantic: ['Camada semântica', '#C9CED6'], ai: ['IA', '#8E75B2'],
  claudecode: ['Claude Code', '#D97757'], agentplatform: ['Agent Platform', '#4285F4'], langchain: ['LangChain', '#7FD1B9'], agno: ['Agno', '#FF6B3D'], jira: ['Jira', '#2684FF']
};
/* nomes que mudam com o idioma (ex.: "semantic", "ai") vêm de toolLabels no JSON */
let LABELS = {};
export function setToolLabels(map) { LABELS = map || {}; }
const tool = id => { const tl = TOOLS[id] || [id, 'currentColor']; return [LABELS[id] || tl[0], tl[1]]; };
const FRONT_COLOR = { 'data-engineering': '#E25A1C', 'analytics-engineering': '#669DF6', 'data-analysis': '#F2C811', 'ia': '#D97757' };
const THUMBS = ['assets/img/asimov-landscape-1280.webp', 'assets/img/lumina-sunset-arc.webp', 'assets/img/sora-blocks-1080.jpg'];

export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fill = (str, vars) => String(str).replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
const pad = n => String(n).padStart(2, '0');

export function fmtMonth(iso, locale) {
  if (!iso) return '';
  const [y, m] = String(iso).split('-').map(Number);
  if (!m) return String(y);
  return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(new Date(y, m - 1, 1)).replace('.', '');
}

/* .tstack > .ti (Giraldi) */
export function stackHTML(ids, label) {
  return '<span class="tstack" role="list" aria-label="' + esc(label) + '">' + (ids || []).map(id => {
    const tl = tool(id);
    return '<span class="ti" role="listitem" title="' + esc(tl[0]) + '" style="--brand:' + tl[1] + '"><svg class="ico" aria-hidden="true"><use href="#i-' + esc(id) + '"/></svg><span class="sr-only">' + esc(tl[0]) + '</span></span>';
  }).join('') + '</span>';
}

/* ---------------- hero ---------------- */
export function heroRole(el, text, swapped) {
  el.classList.toggle('is-swap', !!swapped);
  el.innerHTML = String(text).split(/\s+/).map((w, i) => '<span class="w' + (w === '·' ? ' sep' : '') + '" style="--w:' + i + '">' + esc(w) + '</span>').join(' ');
}
export function heroStack(el, ids) {
  el.innerHTML = (ids || []).map(id => { const tl = tool(id);
    return '<span class="ti" role="listitem" title="' + esc(tl[0]) + '" style="--brand:' + tl[1] + '"><svg class="ico" aria-hidden="true"><use href="#i-' + esc(id) + '"/></svg><span class="sr-only">' + esc(tl[0]) + '</span></span>'; }).join('');
}
export function runlog(el, h) {
  el.innerHTML = h.runlog.map((m, i) => '<span style="--n:' + i + '"><span class="ok">✓</span> ' + esc(m) + '</span>').join('') +
    '<span style="--n:' + h.runlog.length + '"><b>' + esc(h.runlogDone) + '</b> ' + esc(h.runlogSummary) + '</span>';
}

/* ---------------- sobre ---------------- */
export function stats(el, d, a11y, ctx) {
  /* "{certs}" no value = quantidade real de certificados (atualiza sozinho com a lista) */
  const val = v => String(v == null ? '' : v).replace('{certs}', (ctx && ctx.certs) || '');
  el.innerHTML = d.highlights.map(s => {
    if (s.tools) /* card de stack: sem número, as ferramentas em destaque (.tk-tools > .tk-tool do Giraldi) */
      return '<article class="fan-card stat stat--tools reveal"><div><b>' + esc(s.label) + '</b><p>' + esc(s.detail) + '</p></div>' +
        '<ul class="tk-tools" aria-label="' + esc(s.label) + '">' + s.tools.map(id => { const tl = tool(id);
          return '<li class="tk-tool" style="--brand:' + tl[1] + '"><svg class="ico" aria-hidden="true"><use href="#i-' + esc(id) + '"/></svg><span>' + esc(tl[0]) + '</span></li>'; }).join('') + '</ul></article>';
    const v = val(s.value);
    return '<article class="fan-card stat reveal">' +
      '<span class="v"' + countAttrs(v) + '>' + esc(v) + '</span><div><b>' + esc(s.label) + '</b><p>' + esc(s.detail) + '</p></div>' +
      (s.stack ? stackHTML(s.stack, a11y.stack) : '') + '</article>';
  }).join('');
}

/* ---------------- formação: trilho .jr-* com .fan-card ---------------- */
export function education(el, d, locale) {
  el.innerHTML = d.items.map(it => {
    const done = it.status === 'done';
    return '<li class="jr-stop reveal' + (done ? '' : ' is-now') + '" data-year="' + esc(it.endYear || it.startYear || '') + '"><span class="jr-node" aria-hidden="true"></span>' +
      '<article class="fan-card trail-overview-v2-card enter edu-card" style="--brand:' + esc(it.brand || 'var(--ui-accent)') + '"><span class="trail-overview-v2-card__shine" aria-hidden="true"></span>' +
      /* selo da instituição: logo (it.logo) ou ícone (it.icon) — mesmo estilo do .cert-seal */
      '<span class="cert-seal edu-seal" aria-hidden="true">' + (it.logo ? '<img src="' + esc(it.logo) + '" alt="" loading="lazy" decoding="async">' : '<svg class="ico"><use href="#' + esc(it.icon || 'l-graduation') + '"/></svg>') + '</span>' +
      '<div class="jr-card">' +
        '<span class="jr-when tnum">' + (it.period ? esc(it.period) + ' ' : '') + '<span class="' + (done ? 'done' : 'now') + '">' + esc(d.statusLabels[it.status] || it.status) + '</span></span>' +
        '<h3>' + esc(it.course) + '</h3><span class="jr-co">' + esc(it.institution) + '</span>' +
        (it.description ? '<p>' + esc(it.description) + '</p>' : '') +
      '</div></article></li>';
  }).join('');
}

/* ---------------- experiência: .jr-grid com ano ---------------- */
export function experience(el, d, a11y) {
  el.innerHTML = d.items.map(it =>
    '<li class="jr-stop reveal' + (it.current ? ' is-now' : '') + '" data-year="' + esc(it.startYear) + '"><span class="jr-node" aria-hidden="true"></span>' +
      '<div class="jr-card enter">' +
        '<span class="jr-when tnum">' + esc(it.period) + (it.current ? ' <span class="now">' + esc(d.currentLabel) + '</span>' : '') + '</span>' +
        '<h3>' + esc(it.role) + '</h3>' +
        '<span class="jr-meta"><span class="jr-co">' + (it.logo ? '<img class="co-logo" src="' + esc(it.logo) + '" alt="' + esc(it.company) + '" loading="lazy" decoding="async">' : esc(it.company)) + '</span>' + (it.location ? '<span>' + esc(it.location) + '</span>' : '') + '</span>' +
        (it.summary ? '<p>' + esc(it.summary) + '</p>' : '') +
        ((it.achievements || []).length ? '<ul class="jr-wins" data-stagger>' + it.achievements.map(a => '<li class="reveal">' + esc(a) + '</li>').join('') + '</ul>' : '') +
        ((it.stack || []).length ? stackHTML(it.stack, a11y.stack) : '') +
      '</div></li>').join('');
}

/* ---------------- projetos: abas por frente (Asimov .course-catalog__tab) + card + painel de detalhe ---------------- */
export function filters(el, d, active) {
  const counts = d.items.reduce((o, p) => (o[p.front] = (o[p.front] || 0) + 1, o), {});
  const fronts = Object.keys(d.fronts).filter(f => counts[f]);
  el.innerHTML = fronts.map(f => {
    const on = f === active;
    return '<button class="course-catalog__tab enter" type="button" role="tab" id="ptab-' + esc(f) + '" data-front="' + esc(f) + '" aria-controls="proj-grid" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '"' +
      (FRONT_COLOR[f] ? ' style="--catalog-category-color:' + FRONT_COLOR[f] + '"' : '') + '><span class="course-catalog__tab-dot" aria-hidden="true"></span>' + esc(d.fronts[f]) +
      ' <span class="course-catalog__tab-count tnum">' + counts[f] + '</span></button>';
  }).join('');
}
export function projects(el, d, a11y, front) {
  const L = d.labels;
  el.setAttribute('aria-labelledby', 'ptab-' + front);
  el.innerHTML = d.items.filter(p => p.front === front).map((p, i) => {
    const brand = (TOOLS[(p.stack || [])[0]] || [0, FRONT_COLOR[p.front] || '#14B8A6'])[1];
    /* Asimov .trail-overview-v2-card: vidro, borda em degradê, linha de luz no topo; variantes dark/light/glow em rodízio */
    return '<article class="fan-card trail-overview-v2-card reveal" data-accent-variant="' + ['dark', 'light', 'glow'][i % 3] + '" data-front="' + esc(p.front) + '" style="--brand:' + brand + '" aria-labelledby="pj-' + esc(p.id) + '"><span class="trail-overview-v2-card__shine" aria-hidden="true"></span><span class="trail-overview-v2-card__grid" aria-hidden="true"></span>' +
      '<div class="pc-body">' +
      '<div class="fc-thumb img-wipe" style="--d:' + (i % 3) * 120 + 'ms"><img src="' + esc(p.image || THUMBS[i % THUMBS.length]) + '" alt="" loading="lazy" decoding="async"></div>' +
      '<div class="fc-top"><span class="k">' + pad(i + 1) + ' · ' + esc(d.fronts[p.front] || p.front) + '</span>' + stackHTML(p.stack, a11y.stack) + '</div>' +
      '<h3 id="pj-' + esc(p.id) + '">' + esc(p.title) + '</h3><p>' + esc(p.summary) + '</p>' +
      '<p class="pc-impact"><span>' + esc(L.impact) + '</span>' + esc(p.impact) + '</p>' +
      '<div class="fc-foot fc-links"><button class="pill pill-xs pill-line pill-brand" type="button" data-project="' + esc(p.id) + '" aria-haspopup="dialog" aria-label="' + esc(fill(L.ariaDetails, { name: p.title })) + '">' +
        '<span class="pill-shine" aria-hidden="true"></span><span class="pill-label">' + esc(L.details) + ' <span class="arr" aria-hidden="true">→</span></span></button></div>' +
    '</div></article>';
  }).join('');
}
/* conteúdo do painel (dialog) — tudo vem de projects.items[].detail */
export function projectDetail(el, d, a11y, id) {
  const p = d.items.find(x => x.id === id); if (!p) return null;
  const L = d.labels, x = p.detail || {};
  const list = arr => '<ul class="pd-list">' + (arr || []).map((s, i) => '<li style="--i:' + i + '">' + esc(s) + '</li>').join('') + '</ul>';
  const sec = (title, body) => body ? '<section class="pd-sec"><h4>' + esc(title) + '</h4>' + body + '</section>' : '';
  el.innerHTML =
    '<header class="pd-head">' +
      '<p class="pd-k">' + esc(d.fronts[p.front] || p.front) + '</p>' +
      '<h3 class="pd-title" id="pd-title">' + esc(p.title) + '</h3>' +
      '<p class="pd-sum">' + esc(p.summary) + '</p>' +
      '<dl class="pd-meta">' +
        (x.role ? '<div><dt>' + esc(L.role) + '</dt><dd>' + esc(x.role) + '</dd></div>' : '') +
        (x.period ? '<div><dt>' + esc(L.period) + '</dt><dd>' + esc(x.period) + '</dd></div>' : '') +
        '<div><dt>' + esc(L.stack) + '</dt><dd>' + stackHTML(p.stack, a11y.stack) + '</dd></div>' +
      '</dl>' +
    '</header>' +
    '<p class="pd-impact"><span>' + esc(L.impact) + '</span>' + esc(p.impact) + '</p>' +
    '<div class="pd-grid">' +
      sec(L.context, x.context ? '<p>' + esc(x.context) + '</p>' : '') +
      sec(L.problem, x.problem ? '<p>' + esc(x.problem) + '</p>' : '') +
      sec(L.solution, x.solution ? '<p>' + esc(x.solution) + '</p>' : '') +
    '</div>' +
    sec(L.steps, x.steps && x.steps.length ? '<ol class="pd-steps">' + x.steps.map((s, i) => '<li style="--i:' + i + '"><span class="tnum">' + pad(i + 1) + '</span>' + esc(s) + '</li>').join('') + '</ol>' : '') +
    sec(L.results, x.results && x.results.length ? list(x.results) : '') +
    (x.learnings ? '<blockquote class="pd-learn"><span>' + esc(L.learnings) + '</span>' + esc(x.learnings) + '</blockquote>' : '');
  return p;
}

/* ---------------- certificados: abas + .cert-card ---------------- */
export function tabs(el, d, active) {
  el.innerHTML = d.institutions.map(inst => {
    const n = d.items.filter(c => c.institution === inst.id).length;
    if (!n) return '';
    const on = inst.id === active;
    return '<button class="tab course-catalog__tab enter" type="button" role="tab" id="tab-' + esc(inst.id) + '" data-inst="' + esc(inst.id) + '" aria-controls="cert-panel" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" style="--brand:' + esc(inst.brand) + '">' +
      '<span class="cert-seal" aria-hidden="true"><svg class="ico"><use href="#' + esc(inst.icon) + '"/></svg></span>' + esc(inst.name) +
      ' <span class="course-catalog__tab-count cnt tnum" aria-label="' + esc(fill(d.labels.countAria, { n })) + '">' + n + '</span></button>';
  }).join('');
}
export const CERT_LIMIT = 8;   /* quantos certificados aparecem antes do "Ver mais" */
export function certPanel(el, d, instId, locale, expanded) {
  const inst = d.institutions.find(i => i.id === instId) || d.institutions[0];
  const L = d.labels;
  const btn = (url, label, aria) => url ? '<a class="pill pill-xs pill-line pill-brand" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(aria) + '"><span class="pill-shine" aria-hidden="true"></span><span class="pill-label">' + esc(label) + ' <svg class="ico ico-ext" aria-hidden="true"><use href="#l-external"/></svg></span></a>' : '';
  el.setAttribute('aria-labelledby', 'tab-' + inst.id);
  el.innerHTML = '<div class="cert-grid" data-stagger>' + d.items.filter(c => c.institution === inst.id).map((c, i) =>
    '<article class="cert-card trail-overview-v2-card reveal' + (i >= CERT_LIMIT ? ' is-extra' : '') + '"' + (i >= CERT_LIMIT && !expanded ? ' hidden' : '') + ' style="--brand:' + esc(inst.brand) + ';--card-tone:' + esc(inst.brand) + ';--n:' + i + '"><span class="trail-overview-v2-card__shine" aria-hidden="true"></span>' +
      '<div class="cert-top"><span class="cert-seal" aria-hidden="true"><svg class="ico"><use href="#' + esc(inst.icon) + '"/></svg></span><span class="cert-kind tnum">' + esc(fmtMonth(c.date, locale)) + '</span></div>' +
      '<h3>' + esc(c.name) + '</h3><p class="cert-org">' + esc(inst.name) + '</p>' +
      '<p class="cert-meta">' + '<span>' + esc(L.completed) + ' <b>' + esc(fmtMonth(c.date, locale)) + '</b></span>' +
        (c.hours ? '<span><b>' + esc(fill(L.hours, { n: c.hours })) + '</b></span>' : '') +
        (c.credentialId ? '<span>' + esc(L.credentialId) + ' <b>' + esc(c.credentialId) + '</b></span>' : '') + '</p>' +
      '<div class="cert-bar" style="--p:100%"><i></i></div>' +
      ((c.credentialUrl || c.certificateUrl) ? '<div class="cert-actions">' +
        btn(c.credentialUrl, L.credential, fill(L.ariaCredential, { name: c.name })) +
        btn(c.certificateUrl, L.certificate, fill(L.ariaCertificate, { name: c.name })) + '</div>' : '') +
    '</article>').join('') + '</div>' + moreBtn(d, inst, expanded);
}
function moreBtn(d, inst, expanded) {
  const n = d.items.filter(c => c.institution === inst.id).length - CERT_LIMIT;
  if (n <= 0) return '';
  const L = d.labels;
  return '<div class="cert-more"><button class="pill pill-line pill-brand" type="button" data-cert-more aria-expanded="' + !!expanded + '" style="--brand:' + esc(inst.brand) + '">' +
    '<span class="pill-shine" aria-hidden="true"></span><span class="pill-label"><span>' + esc(expanded ? L.less : fill(L.more, { n })) + '</span> <span class="arr" aria-hidden="true">↓</span></span></button></div>';
}

/* "6+" → data-count="6" data-suffix="+" (conta de 0 até o número quando o card entra) */
function countAttrs(v) { const m = String(v).match(/^(\d+)(.*)$/); return m ? ' data-count="' + m[1] + '" data-suffix="' + esc(m[2]) + '"' : ''; }

/* texto que acende com a rolagem: uma .sw por palavra, --k = posição (0→1) */
export function scrub(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w, i) => '<span class="sw" style="--k:' + (i / words.length).toFixed(3) + '">' + esc(w) + '</span>').join(' ');
}

/* ---------------- contato / rodapé ---------------- */
export function marquee(el, ids) {
  const chips = ids.map(id => { const tl = tool(id);
    return '<span class="tk-tool" style="--brand:' + tl[1] + '"><svg class="ico" aria-hidden="true"><use href="#i-' + esc(id) + '"/></svg><span>' + esc(tl[0]) + '</span></span>'; }).join('');
  el.innerHTML = chips + chips; /* duplicada para o loop -50% (DS) */
}
