#!/usr/bin/env python3
"""Gera o currículo em PDF (PT e EN) a partir do conteúdo do site.

Lê assets/i18n/pt.json e en.json (as mesmas fontes do site), os ícones do sprite do index.html
e a foto web, monta um HTML A4 de 2 páginas e imprime com o Chromium do Playwright.

Uso (na raiz do projeto, precisa de internet para as fontes do Google Fonts):
    python3 tools/cv/build_cv.py            # gera assets/cv/luiz-reis-cv-pt.pdf e -en.pdf
    python3 tools/cv/build_cv.py --html     # também salva o HTML ao lado do PDF, para conferir

O conteúdo vem do JSON. Só os textos curtos que não existem no site (resumo condensado, rótulos
das seções, agrupamento da stack) ficam em TEXT, abaixo.
"""
import base64, html, json, re, sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'assets' / 'cv'
esc = html.escape

TEXT = {
    'pt': {
        'lang': 'pt-BR', 'file': 'luiz-reis-cv-pt.pdf',
        'summary': 'Sou formado em Ciências Econômicas pela FECAP e trabalho com dados há mais de 5 anos, todos na Avenue. Comecei como analista, criando dashboards e métricas para o negócio. Depois fui para engenharia de dados, construindo pipelines de ingestão de bancos de dados, APIs e CRMs. Hoje sou Analytics Engineer, trabalho com modelagem, camada semântica e arquitetura de dados e tenho conduzido os estudos e painéis de performance da Avenue. Também participei de projetos de IA, como modelos de churn e classificação de atendimentos com IA generativa.',
        'sec': {'about': 'Resumo', 'exp': 'Experiência', 'lineage': 'linhagem da carreira', 'proj': 'Projetos selecionados',
                'stack': 'Stack', 'certs': 'Certificações', 'edu': 'Formação'},
        'kpi': [('anos com dados', '5+'), ('certificações', None), ('projetos reais', None), ('frentes de dados', '3')],
        'stackGroups': [('Cloud & Lakehouse', ['googlecloud', 'bigquery', 'databricks', 'spark']),
                        ('Transformação', ['sql', 'python', 'dataform']),
                        ('BI & Semântica', ['looker', 'semantic', 'powerbi', 'streamlit']),
                        ('IA', ['agentplatform', 'langchain', 'agno', 'claudecode'])],
        'certNote': 'todas com credencial verificável em luizreis.com.br',
        'highlightCerts': 'Destaques',
        'present': 'atual', 'site': 'Portfólio completo, projetos em detalhe e credenciais em',
        'months': ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
    },
    'en': {
        'lang': 'en', 'file': 'luiz-reis-cv-en.pdf',
        'summary': 'I have a degree in Economics from FECAP and have been working with data for more than 5 years, all of them at Avenue. I started as an analyst, building dashboards and metrics for the business teams. Then I moved to data engineering, building ingestion pipelines from databases, APIs and CRMs. Today I am an Analytics Engineer, working on data modeling, the semantic layer and data architecture, and I have been leading Avenue’s performance studies and dashboards. I have also worked on AI projects, such as churn models and support ticket classification with generative AI.',
        'sec': {'about': 'Summary', 'exp': 'Experience', 'lineage': 'career lineage', 'proj': 'Selected projects',
                'stack': 'Stack', 'certs': 'Certifications', 'edu': 'Education'},
        'kpi': [('years in data', '5+'), ('certifications', None), ('real projects', None), ('data fronts', '3')],
        'stackGroups': [('Cloud & Lakehouse', ['googlecloud', 'bigquery', 'databricks', 'spark']),
                        ('Transformation', ['sql', 'python', 'dataform']),
                        ('BI & Semantics', ['looker', 'semantic', 'powerbi', 'streamlit']),
                        ('AI', ['agentplatform', 'langchain', 'agno', 'claudecode'])],
        'certNote': 'all with a verifiable credential at luizreis.com.br',
        'highlightCerts': 'Highlights',
        'present': 'present', 'site': 'Full portfolio, detailed projects and credentials at',
        'months': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    },
}
# cores das frentes (as do site, escurecidas onde o papel claro pedia contraste)
FRONT = {'data-engineering': '#E25A1C', 'analytics-engineering': '#3F7FE0', 'data-analysis': '#B58900', 'ia': '#D97757'}
# cores de marca para papel claro (no site, algumas foram clareadas para o fundo preto)
BRAND = {'bigquery': '#4285F4', 'dataform': '#4285F4', 'spark': '#E25A1C', 'python': '#3776AB', 'sql': '#3F6FD8',
         'databricks': '#FF3621', 'googlecloud': '#4285F4', 'looker': '#4285F4', 'powerbi': '#C9A100',
         'streamlit': '#FF4B4B', 'semantic': '#5B6461', 'agentplatform': '#4285F4', 'langchain': '#1C3C3C',
         'agno': '#FF6B3D', 'claudecode': '#D97757', 'jira': '#2684FF', 'github': '#24292F'}
CERT_HIGHLIGHTS = ['databricks', 'google']   # instituições cujos cursos aparecem por nome


GLOBE = ('<symbol id="l-globe" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" '
         'stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></g></symbol>')


def symbols(ids):
    src = (ROOT / 'index.html').read_text()
    out = [GLOBE]
    for i in ids:
        i = i if i[:2] in ('i-', 'l-') else 'i-' + i
        m = re.search(r'<symbol id="%s".*?</symbol>' % re.escape(i), src, re.S)
        if m: out.append(m.group(0))
    grad = re.search(r'<linearGradient id="g-antigravity".*?</linearGradient>', src, re.S)
    return '<svg width="0" height="0" style="position:absolute"><defs>%s</defs>%s</svg>' % (grad.group(0) if grad else '', ''.join(out))


def ico(tid, label=None, size=''):
    return ('<span class="ti%s" style="--b:%s" title="%s"><svg><use href="#i-%s"/></svg></span>'
            % (size, BRAND.get(tid, '#5B6461'), esc(label or tid), tid))


def build(lang):
    T = TEXT[lang]
    d = json.loads((ROOT / 'assets' / 'i18n' / f'{lang}.json').read_text())
    labels = {**{k: k for k in BRAND}, **d.get('toolLabels', {})}
    tl = {'googlecloud': 'Google Cloud', 'bigquery': 'BigQuery', 'databricks': 'Databricks', 'spark': 'Apache Spark',
          'sql': 'SQL', 'python': 'Python', 'dataform': 'Dataform', 'looker': 'Looker', 'powerbi': 'Power BI',
          'streamlit': 'Streamlit', 'agentplatform': 'Agent Platform', 'langchain': 'LangChain', 'agno': 'Agno',
          'claudecode': 'Claude Code', 'semantic': labels.get('semantic', 'Semantic layer')}
    c = d['contact']
    exp = d['experience']['items']
    projects = [p for p in d['projects']['items'] if not p.get('placeholder')]
    certs = d['certificates']
    inst = {i['id']: i['name'] for i in certs['institutions']}
    count = Counter(x['institution'] for x in certs['items'])
    fronts = d['projects']['fronts']
    edu = d['education']['items']

    kpis = []
    for lab, val in T['kpi']:
        if val is None: val = str(len(certs['items'])) if 'cert' in lab else str(len(projects))
        kpis.append(f'<div class="kpi"><b>{esc(val)}</b><span>{esc(lab)}</span></div>')

    photo = base64.b64encode((ROOT / 'assets/img/luiz-reis-800.jpg').read_bytes()).decode()
    stack_ids = ['bigquery', 'dataform', 'sql', 'python', 'spark', 'databricks']

    # ---- experiência: linhagem (DAG horizontal) + cards
    chain = list(reversed(exp))
    dag = ''.join(
        f'<div class="node{" now" if e.get("current") else ""}"><i></i><b>{esc(e["role"])}</b><span>{esc(e["period"].split("–")[0].strip())}</span></div>'
        for e in chain)
    jobs = ''
    for e in exp:
        if not e.get('summary') and not e.get('achievements'): continue   # cargo sem descrição (estágio) fica só na linhagem
        ach = ''.join(f'<li>{esc(a)}</li>' for a in e.get('achievements', []))
        jobs += (f'<article class="job{" now" if e.get("current") else ""}"><div class="dot"></div>'
                 f'<header><h3>{esc(e["role"])}</h3><span class="when">{esc(e["company"])} · {esc(e["period"])}</span></header>'
                 + (f'<p class="jsum">{esc(e["summary"])}</p>' if e.get('summary') else '')
                 + (f'<ul>{ach}</ul>' if ach else '') + '</article>')

    # ---- projetos por frente
    proj = ''
    for fid in ['data-engineering', 'analytics-engineering', 'data-analysis', 'ia']:
        ps = [p for p in projects if p['front'] == fid]
        if not ps: continue
        items = ''.join(f'<li><b>{esc(p["title"])}</b><span>{esc(p["impact"])}</span></li>' for p in ps)
        proj += f'<div class="front" style="--f:{FRONT[fid]}"><h4><i></i>{esc(fronts[fid])}</h4><ul>{items}</ul></div>'

    stack = ''.join(
        f'<div class="sg"><h4>{esc(g)}</h4><div class="chips">'
        + ''.join(f'<span class="chip">{ico(t, tl.get(t))}{esc(tl.get(t, t))}</span>' for t in ids) + '</div></div>'
        for g, ids in T['stackGroups'])

    cert_bars = ''.join(
        f'<div class="cb"><span>{esc(inst[k])}</span><em style="--w:{v / max(count.values()):.3f}"></em><b>{v}</b></div>'
        for k, v in count.most_common())
    hl = []
    for k in CERT_HIGHLIGHTS:
        names = [x['name'] for x in certs['items'] if x['institution'] == k]
        hl += names[:5] if k == 'databricks' else names[:3]
    cert_hl = ''.join(f'<li>{esc(n)}</li>' for n in hl)

    edu_html = ''.join(f'<div class="edu"><b>{esc(e["course"])}</b><span>{esc(e["institution"])}</span><em>{esc(e["period"])}</em></div>' for e in edu)

    li = c['linkedinUrl']; gh = c['githubUrl']
    contacts = [
        (f'mailto:{c["email"]}', c['email'], 'l-mail'),
        (c.get('phoneUrl', '#'), c['phoneDisplay'], 'l-phone'),
        (li, 'LinkedIn', 'l-linkedin'),
        (gh, 'GitHub', 'i-github'),
        ('https://luizreis.com.br', 'luizreis.com.br', 'l-globe'),
    ]
    contacts_html = ''.join(f'<a class="cbtn" href="{esc(h)}"><svg><use href="#{ic}"/></svg>{esc(t)}</a>' for h, t, ic in contacts)
    S = T['sec']

    return f'''<!doctype html><html lang="{T['lang']}"><head><meta charset="utf-8">
<title>Luiz Reis · CV</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>{symbols(set(BRAND) | set(stack_ids) | {'claude', 'l-mail', 'l-phone', 'l-linkedin'})}
<section class="page p1">
  <header class="hero">
    <div class="glow"></div><div class="rays"></div>
    <div class="hero-copy">
      <p class="eyebrow"><i></i>{esc(d['hero']['eyebrow'])}</p>
      <h1>Luiz <span>Reis</span></h1>
      <p class="role">{esc(d['hero']['role'])}</p>
      <nav class="contacts">{contacts_html}</nav>
    </div>
    <figure class="portrait"><img src="data:image/jpeg;base64,{photo}" alt=""></figure>
    <div class="qcard"><code><em>SELECT</em> * <em>FROM</em> mart_luiz_reis</code>
      <dl><dt>{esc(d['hero']['query']['roleLabel'])}</dt><dd>{esc(d['hero']['query']['roleValue'])}</dd>
      <dt>{esc(d['hero']['query']['focusLabel'])}</dt><dd>{esc(d['hero']['query']['focusValue'])}</dd>
      <dt>{esc(d['hero']['query']['stackLabel'])}</dt><dd class="qs">{''.join(ico(t, tl.get(t), ' sm') for t in stack_ids)}</dd></dl>
      <p class="fresh"><i></i>{esc(d['hero']['query']['status'])}</p></div>
  </header>
  <div class="body">
    <section class="about"><h2><span>01</span>{S['about']}</h2><p>{esc(T['summary'])}</p>
      <div class="kpis">{''.join(kpis)}</div></section>
    <section class="exp"><h2><span>02</span>{S['exp']}</h2>
      <p class="mini">{S['lineage']}</p><div class="dag">{dag}</div>
      <div class="jobs">{jobs}</div></section>
  </div>
  <footer class="pf"><span>Luiz Reis · {esc(d['hero']['role'])}</span><span>01 / 02</span></footer>
</section>
<section class="page p2">
  <div class="body">
    <section class="proj"><h2><span>03</span>{S['proj']}</h2><div class="fronts">{proj}</div></section>
    <div class="cols">
      <section class="stack"><h2><span>04</span>{S['stack']}</h2>{stack}</section>
      <section class="certs"><h2><span>05</span>{S['certs']}</h2>
        <p class="big"><b>{len(certs['items'])}</b> <span>{esc(T['certNote'])}</span></p>
        <div class="cbars">{cert_bars}</div>
        <p class="mini">{esc(T['highlightCerts'])}</p><ul class="hl">{cert_hl}</ul></section>
    </div>
    <section class="edus"><h2><span>06</span>{S['edu']}</h2><div class="edu-row">{edu_html}</div></section>
  </div>
</section>
</body></html>'''


CSS = r'''
@page { size: A4; margin: 0; }
:root { --paper:#FBFAF7; --ink:#101614; --ink2:#46504D; --ink3:#7A8481; --line:#E4E1DA; --teal:#0D9488; --teal2:#14B8A6; --tealL:#2DD4BF;
  --display:'Fraunces', Georgia, serif; --sans:'Inter', system-ui, sans-serif; --mono:'JetBrains Mono', ui-monospace, monospace; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: var(--paper); color: var(--ink); font: 400 8.6pt/1.45 var(--sans); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
a { color: inherit; text-decoration: none; }
.page { width: 210mm; height: 297mm; position: relative; overflow: hidden; page-break-after: always; display: flex; flex-direction: column; }
.page:last-child { page-break-after: auto; }
.body { padding: 0 14mm; flex: 1; min-height: 0; overflow: hidden; }

/* ---------- cabeçalho escuro (o hero do site) ---------- */
.hero { position: relative; height: 74mm; background: #050505; color: #F5F3EE; padding: 9mm 14mm 0; overflow: hidden; display: grid; grid-template-columns: 1fr 50mm; gap: 8mm; }
.glow { position: absolute; inset: 0; background: radial-gradient(60% 90% at 78% 30%, rgba(20,184,166,.32), transparent 62%), radial-gradient(50% 70% at 10% 110%, rgba(13,148,136,.28), transparent 60%); }
.rays { position: absolute; inset: 0; opacity: .5; background: repeating-linear-gradient(115deg, transparent 0 22px, rgba(94,234,212,.06) 22px 23px); mask-image: radial-gradient(70% 80% at 70% 40%, #000, transparent 75%); }
.hero-copy { position: relative; z-index: 1; display: flex; flex-direction: column; }
.eyebrow { font: 500 6.6pt var(--mono); letter-spacing: .22em; text-transform: uppercase; color: #A1A1AA; display: flex; align-items: center; gap: 8px; }
.eyebrow i { width: 26px; height: 1px; background: #52525B; position: relative; }
.eyebrow i::after { content: ''; position: absolute; right: -9px; top: -3px; width: 7px; height: 7px; border-radius: 50%; background: var(--tealL); box-shadow: 0 0 8px var(--tealL); }
.eyebrow i { margin-right: 10px; }
h1 { font: 600 50pt/1 var(--display); letter-spacing: -.02em; margin-top: 5mm; white-space: nowrap; }
h1 span { color: var(--tealL); text-shadow: 0 0 22px rgba(45,212,191,.35); }
.role { font: 500 11.5pt var(--sans); margin-top: 3mm; color: #F5F3EE; }
.contacts { margin-top: auto; margin-bottom: 7mm; display: flex; flex-wrap: wrap; gap: 2mm; max-width: 94mm; }
.cbtn { display: inline-flex; align-items: center; gap: 1.8mm; height: 6.6mm; padding: 0 3mm 0 2.4mm; border-radius: 99px; font: 500 7.2pt var(--sans); color: #F5F3EE;
  background: rgba(255,255,255,.05); border: 1px solid rgba(45,212,191,.38); box-shadow: inset 0 1px rgba(255,255,255,.06); }
.cbtn svg { width: 3.4mm; height: 3.4mm; color: var(--tealL); flex: none; }
.portrait { position: relative; z-index: 1; height: 57mm; border-radius: 6mm; overflow: hidden; align-self: start; box-shadow: 0 0 0 1px rgba(255,255,255,.08), 0 0 40px rgba(20,184,166,.25); }
.portrait img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; display: block; }
.qcard { position: absolute; z-index: 2; right: 40mm; top: 39mm; width: 56mm; background: rgba(15,15,16,.86); border: 1px solid rgba(255,255,255,.12); border-radius: 3mm; padding: 2.6mm 3mm; font: 400 6.4pt/1.5 var(--mono); color: #E4E4E7; backdrop-filter: blur(6px); }
.qcard code { display: block; font: 500 6.6pt var(--mono); padding-bottom: 1.6mm; border-bottom: 1px dashed rgba(255,255,255,.18); margin-bottom: 1.6mm; }
.qcard em { color: var(--tealL); font-style: normal; }
.qcard dl { display: grid; grid-template-columns: 12mm 1fr; row-gap: .8mm; align-items: center; }
.qcard dt { color: #71717A; } .qcard dd { font-family: var(--sans); font-size: 6.8pt; }
.qs { display: flex; gap: 1mm; }
.fresh { margin-top: 1.4mm; color: #A1A1AA; display: flex; align-items: center; gap: 4px; }
.fresh i { width: 5px; height: 5px; border-radius: 50%; background: #22C55E; }

/* ícones (sprite do site) */
.ti { --b: #5B6461; width: 5.4mm; height: 5.4mm; border-radius: 50%; display: inline-grid; place-items: center; background: color-mix(in srgb, var(--b) 14%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--b) 40%, transparent); color: var(--b); flex: none; }
.ti svg { width: 58%; height: 58%; }
.ti.sm { width: 4.6mm; height: 4.6mm; }
.qcard .ti { background: color-mix(in srgb, var(--b) 22%, #0F0F10); }

/* ---------- seções ---------- */
h2 { font: 600 15pt/1 var(--display); letter-spacing: -.01em; display: flex; align-items: baseline; gap: 3mm; margin: 5mm 0 2.6mm; }
h2 span { font: 500 6.6pt var(--mono); color: var(--teal); letter-spacing: .14em; }
h2::after { content: ''; flex: 1; height: 1px; background: var(--line); transform: translateY(-3px); }
.mini { font: 500 6.2pt var(--mono); text-transform: uppercase; letter-spacing: .18em; color: var(--ink3); margin-bottom: 2mm; }
.about p { color: var(--ink2); font-size: 8.6pt; line-height: 1.5; text-align: justify; hyphens: none; }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); margin-top: 2.4mm; border: 1px solid var(--line); border-radius: 2.5mm; background: #fff; }
.kpi { padding: 2mm 3.4mm; display: flex; align-items: baseline; gap: 2mm; }
.kpi + .kpi { border-left: 1px solid var(--line); }
.kpi b { font: 600 17pt/1 var(--display); color: var(--teal); }
.kpi span { font-size: 7.4pt; color: var(--ink2); line-height: 1.2; }

/* linhagem da carreira: DAG horizontal */
.dag { display: grid; grid-template-columns: repeat(4, 1fr); position: relative; margin-bottom: 3mm; }
.dag::before { content: ''; position: absolute; left: 2.2mm; right: 12%; top: 2.2mm; height: 1.5px; background: linear-gradient(90deg, #C9CED6, var(--teal2)); }
.node { position: relative; padding-top: 6.5mm; padding-right: 2mm; }
.node i { position: absolute; left: 0; top: 0; width: 4.4mm; height: 4.4mm; border-radius: 50%; background: var(--paper); border: 1.5px solid #9AA3A0; }
.node.now i { border-color: var(--teal2); background: var(--teal2); box-shadow: 0 0 0 3px rgba(20,184,166,.18); }
.node b { display: block; font-weight: 600; font-size: 7.6pt; line-height: 1.25; }
.node span { font: 400 6.6pt var(--mono); color: var(--ink3); }

.jobs { position: relative; padding-left: 5mm; }
.jobs::before { content: ''; position: absolute; left: 1.1mm; top: 1.5mm; bottom: 1mm; width: 1px; background: var(--line); }
.job { position: relative; margin-bottom: 2.4mm; break-inside: avoid; }
.job .dot { position: absolute; left: -5mm; top: 1.2mm; width: 2.4mm; height: 2.4mm; border-radius: 50%; background: #C9CED6; }
.job.now .dot { background: var(--teal2); box-shadow: 0 0 0 2.5px rgba(20,184,166,.2); }
.job header { display: flex; align-items: baseline; gap: 3mm; }
.job h3 { font: 600 9.6pt var(--sans); }
.when { font: 400 6.8pt var(--mono); color: var(--ink3); white-space: nowrap; }
.jsum { color: var(--ink2); margin-top: .4mm; font-size: 8.2pt; line-height: 1.4; }
.job ul { margin-top: 1.2mm; columns: 2; column-gap: 7mm; list-style: none; }
.job li { position: relative; padding-left: 3mm; margin-bottom: .8mm; break-inside: avoid; color: var(--ink2); font-size: 7.6pt; line-height: 1.35; }
.jsum, .job li, .front li span { text-align: justify; hyphens: none; }   /* justificado, sem hífen, como o Resumo e o Sobre do site */
.job li::before { content: ''; position: absolute; left: 0; top: .62em; width: 1.4mm; height: 1px; background: var(--teal); }

.pf { padding: 0 14mm 5mm; display: flex; justify-content: space-between; font: 400 6.4pt var(--mono); color: var(--ink3); }

/* ---------- página 2 ---------- */
.p2 .body { padding-top: 4mm; }
.fronts { display: grid; gap: 2.4mm; }
.front { border: 1px solid var(--line); border-left: 2.5px solid var(--f); border-radius: 2.5mm; padding: 2.2mm 3.6mm; background: #fff; break-inside: avoid; }
.front h4 { font: 500 6.6pt var(--mono); text-transform: uppercase; letter-spacing: .16em; color: var(--f); display: flex; align-items: center; gap: 2mm; margin-bottom: 1.6mm; }
.front h4 i { width: 2mm; height: 2mm; border-radius: 50%; background: var(--f); }
.front ul { list-style: none; display: grid; gap: 1.1mm; }
.front li b { display: block; font-weight: 600; font-size: 8.4pt; }
.front li span { color: var(--ink2); font-size: 7.7pt; line-height: 1.35; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 9mm; }
.sg { margin-bottom: 2.2mm; }
.sg h4 { font: 500 6.2pt var(--mono); text-transform: uppercase; letter-spacing: .16em; color: var(--ink3); margin-bottom: 1.4mm; }
.chips { display: flex; flex-wrap: wrap; gap: 1.3mm; }
.chip { display: inline-flex; align-items: center; gap: 1.4mm; padding: .5mm 2.2mm .5mm .5mm; border: 1px solid var(--line); border-radius: 99px; background: #fff; font-size: 7.6pt; font-weight: 500; }
.chip .ti { width: 4.6mm; height: 4.6mm; }
.big { display: flex; align-items: baseline; gap: 2.4mm; margin-bottom: 2.4mm; }
.big b { font: 600 24pt/1 var(--display); color: var(--teal); }
.big span { font-size: 7.4pt; color: var(--ink2); line-height: 1.3; }
.cbars { display: grid; gap: 1mm; margin-bottom: 2.6mm; }
.cb { display: grid; grid-template-columns: 34mm 1fr 5mm; align-items: center; gap: 2mm; font-size: 7.6pt; }
.cb em { height: 2mm; border-radius: 1mm; background: linear-gradient(90deg, var(--teal), var(--tealL)); width: calc(var(--w) * 100%); }
.cb b { font: 500 7.4pt var(--mono); text-align: right; }
.hl { list-style: none; columns: 1; }
.hl li { font-size: 7.5pt; color: var(--ink2); padding-left: 3mm; position: relative; margin-bottom: .5mm; }
.hl li::before { content: '✓'; position: absolute; left: 0; color: var(--teal); font-size: 6.6pt; }
.edu-row { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
.edu { border: 1px solid var(--line); border-radius: 2.5mm; padding: 2.8mm 3.6mm; background: #fff; display: grid; gap: .4mm; }
.edu b { font-weight: 600; font-size: 8.6pt; } .edu span { color: var(--ink2); font-size: 7.8pt; }
.edu em { font: 400 6.8pt var(--mono); color: var(--ink3); font-style: normal; }

.runlog { margin: 0 14mm 7mm; padding-top: 3mm; border-top: 1px solid var(--line); display: flex; justify-content: space-between; align-items: center; gap: 6mm; font: 400 6.6pt var(--mono); color: var(--ink3); }
.runlog div { white-space: nowrap; } .runlog > span { text-align: right; }
.runlog div span { color: var(--teal); margin-right: 3mm; }
.runlog div b { color: var(--ink); font-weight: 500; }
.runlog a { color: var(--teal); }
'''


def main():
    from playwright.sync_api import sync_playwright
    keep_html = '--html' in sys.argv
    with sync_playwright() as p:
        b = p.chromium.launch()
        for lang in ('pt', 'en'):
            src = build(lang)
            tmp = OUT / f'_cv-{lang}.html'
            tmp.write_text(src)
            pg = b.new_page()
            pg.goto(tmp.as_uri(), wait_until='networkidle')
            pg.evaluate('document.fonts.ready')
            over = pg.evaluate('''[...document.querySelectorAll('.page')].map(p => {
                const b = p.querySelector('.body'); return Math.round(b.scrollHeight - b.clientHeight); })''')
            pg.pdf(path=str(OUT / TEXT[lang]['file']), format='A4', print_background=True, prefer_css_page_size=True)
            print(lang, '->', TEXT[lang]['file'], '| estouro por página (px, >0 = não coube):', over)
            pg.close()
            if not keep_html: tmp.unlink()
        b.close()


if __name__ == '__main__':
    main()
