/* =========================================================================
   main.js — orquestra o site: idioma → render das seções → motion do DS.
   ========================================================================= */
import { detectLang, saveLang, loadDict, applyStatic, applyHead, swap, t } from './i18n.js';
import * as R from './render.js';
import { createMotion } from './motion.js';
import { createAboutScene, createContactScene } from './scene.js';

const $ = (s, c) => (c || document).querySelector(s);
const $$ = (s, c) => [].slice.call((c || document).querySelectorAll(s));
const motion = createMotion();
const reduce = motion.mode.reduce;
const aboutScene = createAboutScene(motion);
const contactScene = createContactScene(motion);
const state = { lang: 'pt', dict: null, front: null, inst: null, certMore: false };
const SECTIONS = ['sobre', 'formacao', 'experiencia', 'projetos', 'certificados', 'contato'];

/* ---------------- render completo (idioma ativo) ---------------- */
function render(swapped) {
  const d = state.dict, L = state.lang === 'pt' ? 'pt-BR' : 'en';
  applyHead(d, state.lang);
  applyStatic(d);
  R.setToolLabels(d.toolLabels);

  R.heroRole($('#hero-role'), d.hero.role, swapped);
  R.heroStack($('#hero-stack'), d.hero.stack);
  R.runlog($('#runlog'), d.hero);
  R.scrub($('#about-pitch'));
  R.stats($('#about-stats'), d.about, d.a11y, { certs: d.certificates.items.length });
  R.education($('#edu-list'), d.education, L);
  R.experience($('#exp-list'), d.experience, d.a11y);

  /* projetos: uma aba por frente (sem "Todos"); mantém a aba escolhida ao trocar de idioma */
  if (!d.projects.items.some(p => p.front === state.front)) state.front = (d.projects.items[0] || {}).front;
  R.filters($('#proj-filters'), d.projects, state.front);
  R.projects($('#proj-grid'), d.projects, d.a11y, state.front);
  setProjStatus();
  if (pd.open) R.projectDetail($('#pd-body'), d.projects, d.a11y, pd.id);

  /* certificados: mantém a aba escolhida */
  const insts = d.certificates.institutions.filter(i => d.certificates.items.some(c => c.institution === i.id));
  if (!insts.some(i => i.id === state.inst)) state.inst = insts[0] && insts[0].id;
  R.tabs($('#cert-tabs'), d.certificates, state.inst);
  R.certPanel($('#cert-panel'), d.certificates, state.inst, L, state.certMore);

  renderContact(d);
  R.marquee($('#marquee'), d.contact.marquee);
  $('#year').textContent = new Date().getFullYear();

  motion.bind(document, swapped);
  aboutScene.measure();
  contactScene.measure();
  motion.setRotator(d.hero.rotator);
}

/* ---------------- contato: links, CV no idioma ativo, copiar e-mail ---------------- */
function renderContact(d) {
  const c = d.contact;
  $('#ct-email-text').textContent = c.email;
  $('#ct-email-link').href = 'mailto:' + c.email;
  $('#mail-cta').href = 'mailto:' + c.email;
  ['#ct-linkedin', '#ft-linkedin'].forEach(s => { $(s).href = c.linkedinUrl; });
  ['#ct-github', '#ft-github'].forEach(s => { $(s).href = c.githubUrl; });
  $('#ct-phone').href = c.phoneUrl; $('#ct-phone-text').textContent = c.phoneDisplay;
  $('#ct-phone').setAttribute('aria-label', c.phoneLabel + ' ' + c.phoneDisplay);
  ['#cv-link', '#ft-cv'].forEach(s => { const a = $(s); a.href = c.cvUrl; a.setAttribute('download', c.cvFile); });
}
async function copyEmail() {
  const d = state.dict, email = d.contact.email, card = $('#ct-email'), tip = $('#copy-tip');
  try { await navigator.clipboard.writeText(email); }
  catch (e) { /* fallback para navegadores sem Clipboard API */
    const ta = document.createElement('textarea'); ta.value = email; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  tip.textContent = d.contact.copied; tip.classList.add('is-on'); card.classList.add('is-copied');
  clearTimeout(copyEmail.t);
  copyEmail.t = setTimeout(() => { tip.classList.remove('is-on'); card.classList.remove('is-copied'); }, 1800);
}

/* ---------------- projetos: troca de aba por clique — cards atuais saem e os da frente nova sobem um por um ---------------- */
function setProjStatus() {
  const d = state.dict.projects, n = d.items.filter(p => p.front === state.front).length;
  $('#proj-status').textContent = t(state.dict, 'projects.labels.status', { n, front: d.fronts[state.front] || '' });
}
function riseCards(cards) {
  cards.forEach((c, i) => {
    motion.release(c);
    c.style.setProperty('--i', i);
    c.classList.add('is-in', 'is-done', 'cert-rise');
    setTimeout(() => c.classList.remove('cert-rise'), 1100 + i * 120);
  });
}
function selectFront(front, focus) {
  state.front = front;
  $$('#proj-filters [data-front]').forEach(b => { const on = b.dataset.front === front; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
    if (on) { if (focus) b.focus(); b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } });
  setProjStatus();
  const grid = $('#proj-grid'), token = (selectFront.t = (selectFront.t || 0) + 1);
  const draw = () => {
    if (token !== selectFront.t) return;
    R.projects(grid, state.dict.projects, state.dict.a11y, front);
    riseCards($$('.fan-card', grid));
    motion.bind(grid);
  };
  const old = $$('.fan-card', grid);
  if (reduce || !old.length) { draw(); return; }
  old.forEach((c, i) => { c.style.setProperty('--i', i); c.classList.add('cert-leave'); });
  setTimeout(draw, 220);
}

/* ---------------- certificados: "Ver mais" — os extras sobem um por um; "Ver menos" recolhe ---------------- */
function toggleCertMore(btn) {
  const panel = $('#cert-panel'), extras = $$('.cert-card.is-extra', panel), L = state.dict.certificates.labels;
  state.certMore = btn.getAttribute('aria-expanded') !== 'true';
  btn.setAttribute('aria-expanded', String(state.certMore));
  btn.querySelector('.pill-label > span').textContent = state.certMore ? L.less : t(state.dict, 'certificates.labels.more', { n: extras.length });
  if (state.certMore) {
    extras.forEach(c => { c.hidden = false; });
    riseCards(extras);
  } else {
    extras.forEach(c => { c.hidden = true; c.classList.remove('cert-rise'); });
    /* recolheu: garante que o botão continue à vista */
    const r = btn.getBoundingClientRect();
    if (r.top < 80 || r.bottom > innerHeight) btn.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }
}

/* ---------------- projetos: painel de detalhe (<dialog> nativo: foco preso, Esc fecha) ---------------- */
const pd = { open: false, id: null, from: null };
function openProject(id, from) {
  const dlg = $('#proj-dialog');
  if (!R.projectDetail($('#pd-body'), state.dict.projects, state.dict.a11y, id)) return;
  pd.open = true; pd.id = id; pd.from = from || document.activeElement;
  $('#pd-close').setAttribute('aria-label', state.dict.projects.labels.close);
  dlg.classList.remove('is-closing');
  document.documentElement.classList.add('is-locked');
  dlg.showModal();
  $('#pd-scroll').scrollTop = 0;
  $('#pd-close').focus();
}
function closeProject() {
  const dlg = $('#proj-dialog');
  if (!pd.open) return;
  pd.open = false;
  const done = () => { dlg.close(); dlg.classList.remove('is-closing'); document.documentElement.classList.remove('is-locked'); if (pd.from && pd.from.isConnected) pd.from.focus({ preventScroll: true }); };
  if (reduce) { done(); return; }
  dlg.classList.add('is-closing');
  setTimeout(done, 240);
}

/* ---------------- certificados: abas acessíveis (setas, Home, End) ---------------- */
function selectTab(id, focus) {
  state.inst = id;
  $$('#cert-tabs .tab').forEach(b => { const on = b.dataset.inst === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
    if (on) { if (focus) b.focus(); b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } });
  const panel = $('#cert-panel'), token = (selectTab.t = (selectTab.t || 0) + 1);
  const draw = () => {
    if (token !== selectTab.t) return;            /* cliques rápidos: só a última aba desenha */
    state.certMore = false;   /* aba nova começa recolhida */
    R.certPanel(panel, state.dict.certificates, id, state.lang === 'pt' ? 'pt-BR' : 'en', false);
    /* sem esperar a rolagem: os cards novos sobem um por um (animationIn com stagger) */
    $$('.cert-card', panel).forEach((c, i) => {
      motion.release(c);
      c.style.setProperty('--i', i);
      c.classList.add('is-in', 'is-done', 'cert-rise');
      setTimeout(() => c.classList.remove('cert-rise'), 1100 + i * 120);
    });
    motion.bind(panel);
  };
  const old = $$('.cert-card', panel);
  if (reduce || !old.length) { draw(); return; }
  old.forEach((c, i) => { c.style.setProperty('--i', i); c.classList.add('cert-leave'); });
  setTimeout(draw, 220);
}

/* ---------------- menu móvel (hambúrguer animado) ---------------- */
function setMenu(open) {
  const btn = $('#menu-btn'), nav = $('#mnav'), html = document.documentElement;
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', t(state.dict, open ? 'a11y.menuClose' : 'a11y.menuOpen'));
  nav.classList.toggle('is-open', open); nav.setAttribute('aria-hidden', String(!open));
  html.classList.toggle('is-locked', open);
  $$('a, button', nav).forEach(el => { el.tabIndex = open ? 0 : -1; });
  motion.syncHeader();
  if (open) setTimeout(() => { const a = $('a', nav); if (a) a.focus(); }, 60); else btn.focus({ preventScroll: true });
}

/* ---------------- troca de idioma ---------------- */
async function setLang(lang, user) {
  if (lang === state.lang && state.dict) return;
  if (user) saveLang(lang);
  const dict = await loadDict(lang);
  await swap(() => { state.lang = lang; state.dict = dict; render(true); }, reduce);
}

/* ---------------- eventos ---------------- */
function wire() {
  document.addEventListener('click', e => {
    const lb = e.target.closest('[data-lang]'); if (lb) { setLang(lb.dataset.lang, true); return; }
    const chip = e.target.closest('#proj-filters [data-front]');
    if (chip) { if (chip.dataset.front !== state.front) selectFront(chip.dataset.front); return; }
    const more = e.target.closest('[data-cert-more]'); if (more) { toggleCertMore(more); return; }
    const det = e.target.closest('[data-project]'); if (det) { openProject(det.dataset.project, det); return; }
    if (e.target.closest('#pd-close') || e.target === $('#proj-dialog')) { closeProject(); return; }
    const tab = e.target.closest('#cert-tabs .tab'); if (tab) { if (tab.dataset.inst !== state.inst) selectTab(tab.dataset.inst); return; }
    if (e.target.closest('#copy-btn')) { copyEmail(); return; }
    if (e.target.closest('#menu-btn')) { setMenu($('#menu-btn').getAttribute('aria-expanded') !== 'true'); return; }
    if (e.target.closest('#mnav a')) setMenu(false);
  });
  $('#proj-filters').addEventListener('keydown', e => {
    const tabs = $$('#proj-filters [data-front]'), i = tabs.findIndex(b => b.dataset.front === state.front);
    const go = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (go == null) return;
    e.preventDefault();
    selectFront(tabs[(go + tabs.length) % tabs.length].dataset.front, true);
  });
  /* Esc nativo do <dialog> passa pelo fechamento animado */
  $('#proj-dialog').addEventListener('cancel', e => { e.preventDefault(); closeProject(); });
  $('#cert-tabs').addEventListener('keydown', e => {
    const tabs = $$('#cert-tabs .tab'), i = tabs.findIndex(b => b.dataset.inst === state.inst);
    const go = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (go == null) return;
    e.preventDefault();
    selectTab(tabs[(go + tabs.length) % tabs.length].dataset.inst, true);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('is-locked')) setMenu(false); });
  matchMedia('(min-width: 861px)').addEventListener('change', m => { if (m.matches) setMenu(false); });
  $$('#mnav a, #mnav button').forEach(el => { el.tabIndex = -1; });
}

/* ---------------- boot ---------------- */
/* pede a Fraunces e a Inter já no início, em paralelo com o JSON (não espera o render) */
const fontsReady = document.fonts
  ? Promise.all([document.fonts.load('600 1em Fraunces'), document.fonts.load('500 1em Inter')]).catch(() => {})
  : Promise.resolve();

async function boot() {
  document.documentElement.classList.replace('no-js', 'js');
  state.lang = detectLang();
  try { state.dict = await loadDict(state.lang); }
  catch (err) { console.error(err); state.lang = 'pt'; state.dict = await loadDict('pt'); }
  wire();
  render(false);
  motion.watchSections(SECTIONS);
  /* coreografia do hero começa com as fontes prontas (como no DS) */
  const go = () => requestAnimationFrame(() => motion.start(state.dict.hero.rotator));   /* 1 frame com o layout pronto antes de soltar */
  Promise.race([fontsReady, new Promise(r => setTimeout(r, 1800))]).then(go);
}
boot();
