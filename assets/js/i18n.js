/* =========================================================================
   i18n.js — textos do site vêm de assets/i18n/{pt,en}.json.
   - [data-i18n="a.b.c"]            → textContent
   - [data-i18n-attr="alt:a.b;aria-label:c.d"] → atributos
   Idioma inicial: ?lang= → localStorage('lr-lang') → navegador (pt* → pt, resto → en).
   ========================================================================= */
const LS_KEY = 'lr-lang';
export const LANGS = ['pt', 'en'];
const cache = new Map();

export function detectLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem(LS_KEY); if (LANGS.includes(s)) return s; } catch (e) { /* storage bloqueado */ }
  const nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  return /^pt\b/i.test(nav) ? 'pt' : 'en';
}

export function saveLang(lang) { try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* ok */ } }

export async function loadDict(lang) {
  if (cache.has(lang)) return cache.get(lang);
  const res = await fetch('assets/i18n/' + lang + '.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('i18n: não foi possível carregar ' + lang + '.json (' + res.status + ')');
  const dict = await res.json();
  cache.set(lang, dict);
  return dict;
}

/* lê "a.b.c" no dicionário; {n} e {name} são substituídos por vars */
export function t(dict, key, vars) {
  let v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), dict);
  if (v == null) { console.warn('i18n: chave ausente', key); return ''; }
  if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  return v;
}

export function applyStatic(dict, root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(dict, el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-attr]').forEach(el => {
    el.dataset.i18nAttr.split(';').forEach(pair => {
      const [attr, key] = pair.split(':').map(s => s.trim());
      if (attr && key) el.setAttribute(attr, t(dict, key));
    });
  });
}

function setMeta(sel, value) { const m = document.querySelector(sel); if (m) m.setAttribute('content', value); }

export function applyHead(dict, lang) {
  const m = dict.meta;
  document.documentElement.lang = m.lang;
  document.title = m.title;
  setMeta('meta[name="description"]', m.description);
  setMeta('meta[property="og:title"]', m.ogTitle);
  setMeta('meta[property="og:description"]', m.ogDescription);
  setMeta('meta[property="og:locale"]', m.ogLocale);
  setMeta('meta[property="og:locale:alternate"]', lang === 'pt' ? 'en_US' : 'pt_BR');
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
}

const wait = ms => new Promise(r => setTimeout(r, ms));
/* fade + blur nos textos (classes .i18n-out / .i18n-in no style.css), sem recarregar */
export async function swap(apply, reduce) {
  const html = document.documentElement;
  if (reduce) { apply(); return; }
  html.classList.add('i18n-out');
  await wait(200);
  apply();
  void document.body.offsetWidth;
  html.classList.replace('i18n-out', 'i18n-in');
  await wait(360);
  html.classList.remove('i18n-in');
}
