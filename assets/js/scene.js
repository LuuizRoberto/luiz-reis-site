/* =========================================================================
   scene.js — Projetos como cena travada (porte do "8b. Cena agentes nas Telas"
   do Giraldi, inspirada em lp.pierre.finance):
   a seção fica sticky enquanto a página rola; a fileira de cards desliza para o lado
   e cada card sobe em cascata, girando de leve, até encaixar. Barra de progresso.
   Mesmas contas do Giraldi (measure/sceneProgress/updateScenes, SCENE_LERP).
   Sem a cena (movimento reduzido, tela baixa demais para caber = .tl-off do Giraldi):
   fica a grade normal com os cards "dados".
   ========================================================================= */
export function createProjectScene(motion, opts) {
  /* opts: { id: seção, track: seletor da fileira } — Projetos (#proj-grid) e Certificados (.cert-grid, recriada a cada aba) */
  opts = opts || { id: 'projetos', track: '#proj-grid' };
  const sec = document.getElementById(opts.id);
  const sticky = sec.querySelector('.scene-sticky');
  const bar = sec.querySelector('.scene-progress i');
  const wrapEl = sticky.querySelector('.wrap');
  let track = sec.querySelector(opts.track);
  const SCENE_LERP = 0.14;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.pow(1 - k, dt / 16.667));
  const near = (a, b, eps) => Math.abs(a - b) < (eps || 0.05);
  const st = { on: false, x: 0, over: 0, cards: [], s: [], vh: innerHeight };

  const visible = () => [].slice.call(track.children).filter(c => !c.hidden);

  function clear() {
    sec.classList.remove('is-scene');
    sec.style.removeProperty('--scene-h');
    track.style.transform = '';
    [].forEach.call(track.children, c => { c.style.transform = ''; c.style.opacity = ''; c.classList.remove('is-settled'); });
    st.on = false;
  }

  /* mede a cena; sem espaço vertical (conteúdo maior que a tela) volta para a grade */
  function measure() {
    st.vh = innerHeight;
    track = sec.querySelector(opts.track);
    if (!track) return;
    if (motion.mode.reduce || innerWidth < 761) { clear(); return; }
    /* zera os transforms antes de medir: card "lá embaixo" (translateY) conta no scrollHeight e daria falso estouro */
    track.style.transform = '';
    [].forEach.call(track.children, c => { c.style.transform = ''; c.style.opacity = ''; c.classList.remove('is-settled'); });
    sec.classList.add('is-scene');
    if (sticky.scrollHeight > sticky.clientHeight + 1) { clear(); return; }
    /* os cards ficam visíveis já (a entrada é a própria cena) e saem do observador de entradas/saídas */
    [].forEach.call(track.children, c => { motion.release(c); c.classList.remove('is-rev'); c.classList.add('is-in', 'is-done'); });
    const cards = visible();
    if (!cards.length) { clear(); return; }
    const ws = getComputedStyle(wrapEl);
    const cw = cards[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 18;
    const vis = wrapEl.clientWidth - parseFloat(ws.paddingLeft) - parseFloat(ws.paddingRight);
    const sw = cards.length * cw + (cards.length - 1) * gap;
    st.over = Math.max(0, sw - vis);
    const dist = Math.max(st.vh * 1.15, st.over * 1.35);   /* Giraldi: "cena mais curta" */
    sec.style.setProperty('--scene-h', Math.round(st.vh + dist) + 'px');
    const step = cw + gap;
    /* card i sobe quando a fileira andou o bastante para ele estar meio visível;
       os que já cabem na tela no início sobem em degraus de 5% de progresso */
    st.s = cards.map((_, i) => {
      const ph = st.over ? clamp((i * step + cw * 0.5 - vis) / st.over, 0, 1) : 0;
      return i === 0 ? 0 : Math.max(i * 0.05, 0.08 + 0.84 * ph);
    });
    st.cards = cards.map(el => ({ el, y: st.vh * 0.7, r: 0 }));
    [].forEach.call(track.children, c => { if (c.hidden) c.style.transform = ''; });
    st.on = true;
    motion.invalidate();
  }

  function progress() {
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > st.vh) return -1;
    return clamp(-r.top / Math.max(1, r.height - st.vh), 0, 1);
  }

  function update(dt) {
    if (!st.on) return false;
    const p = progress();
    if (p < 0) return false;
    let busy = false;
    const tx = -clamp((p - 0.08) / 0.84, 0, 1) * st.over;
    st.x = damp(st.x, tx, SCENE_LERP, dt);
    track.style.transform = 'translate3d(' + st.x.toFixed(1) + 'px,0,0)';
    bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    busy = !near(st.x, tx, 0.3);
    st.cards.forEach((c, i) => {
      const f = clamp((st.s[i] - p) / 0.16, 0, 1);            /* 1 = lá embaixo, 0 = no lugar */
      /* sobe reto, saindo do desfoque (animationIn do developer-monetizati), sem giro */
      const ty = f * f * st.vh * 0.55;
      c.y = damp(c.y, ty, SCENE_LERP, dt);
      const settled = ty === 0 && near(c.y, 0, 0.4);
      if (settled) { if (!c.el.classList.contains('is-settled')) { c.el.style.transform = ''; c.el.style.opacity = ''; c.el.classList.add('is-settled'); } }
      else {
        c.el.classList.remove('is-settled');
        c.el.style.transform = 'translate3d(0,' + c.y.toFixed(1) + 'px,0)';
        c.el.style.opacity = (1 - Math.min(1, c.y / (st.vh * 0.4)) * 0.9).toFixed(3);
      }
      busy = busy || !near(c.y, ty, 0.3);
    });
    return busy;
  }

  /* teclado: focar um card fora da tela leva a rolagem até o ponto em que ele aparece (Giraldi scrollToProgress) */
  sec.addEventListener('focusin', e => {
    if (!st.on) return;
    const card = e.target.closest('.fan-card, .cert-card'); if (!card || !track.contains(card)) return;
    const i = st.cards.findIndex(c => c.el === card); if (i < 0) return;
    const p = Math.min(1, Math.max(st.s[i] + 0.02, st.over ? 0.08 + 0.84 * clamp((card.offsetLeft - 40) / st.over, 0, 1) : 0));
    const top = sec.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + p * (sec.offsetHeight - st.vh), behavior: 'instant' });
    motion.invalidate();
  });
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 150); }, { passive: true });
  motion.addUpdater(update);
  /* remede quando as fontes chegam (a Fraunces muda a altura dos títulos) */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => measure());
  addEventListener('load', () => measure());

  return { measure, get on() { return st.on; } };
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.pow(1 - k, dt / 16.667));
const near = (a, b, eps) => Math.abs(a - b) < (eps || 0.05);
const easeOut = x => 1 - Math.pow(1 - x, 3);

/* =========================================================================
   SOBRE como pilha — porte do "9. Lorem ipsum dolor — números em cards" do Giraldi
   (.st-scene / .st-sticky / .st-slot / .st-shade): a seção trava, cada destaque sobe
   de baixo e assenta por cima do anterior, que encolhe e escurece. O pitch acende
   palavra por palavra junto com o progresso e o número conta quando o card chega.
   ========================================================================= */
export function createAboutScene(motion) {
  const sec = document.getElementById('sobre');
  const sticky = sec.querySelector('.st-sticky');
  const box = sec.querySelector('#about-stats');
  const pitch = sec.querySelector('#about-pitch');
  const st = { on: false, slots: [], vh: innerHeight };

  function clear() {
    sec.classList.remove('is-scene');
    sec.style.removeProperty('--st-h');
    pitch.removeAttribute('data-scrub-pinned');
    st.slots.forEach(s => { s.el.style.transform = ''; s.shade.style.opacity = ''; });
    st.on = false;
  }
  function measure() {
    st.vh = innerHeight;
    clear();
    if (motion.mode.reduce || innerWidth < 900 || innerHeight < 620) return;
    const cards = [].slice.call(box.children);
    if (cards.length < 2) return;
    sec.classList.add('is-scene');
    if (sticky.scrollHeight > sticky.clientHeight + 1) { sec.classList.remove('is-scene'); return; }
    cards.forEach(c => {
      motion.release(c); c.classList.add('is-in', 'is-done');
      if (!c.querySelector('.st-shade')) c.insertAdjacentHTML('beforeend', '<span class="st-shade" aria-hidden="true"></span>');
    });
    st.slots = cards.map((el, i) => ({ el, shade: el.querySelector('.st-shade'), y: i ? 1 : 0, counted: false, v: el.querySelector('[data-count]') }));
    const n = cards.length;
    sec.style.setProperty('--st-h', Math.round(st.vh + (n - 1) * st.vh * 0.8 + st.vh * 0.35) + 'px');
    pitch.setAttribute('data-scrub-pinned', '');
    st.on = true;
    motion.invalidate();
  }
  function update(dt) {
    if (!st.on) return false;
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > st.vh) return false;
    const pre = clamp(1 - r.top / st.vh, 0, 1);                          /* 0 = entrando · 1 = travou */
    const q = clamp(-r.top / Math.max(1, r.height - st.vh), 0, 1);       /* progresso da cena travada */
    pitch.style.setProperty('--sp', clamp(pre * 0.3 + q * 1.15, 0, 1).toFixed(3));
    const n = st.slots.length;
    /* quanto cada card já entrou (0 → 1); o 1º já está lá */
    const e = st.slots.map((_, i) => i === 0 ? 1 : easeOut(clamp((q / 0.82) * (n - 1) - (i - 1), 0, 1)));
    let busy = false;
    st.slots.forEach((s, i) => {
      s.y = damp(s.y, 1 - e[i], 0.16, dt);
      const depth = e.slice(i + 1).reduce((a, b) => a + b, 0);           /* quantos cards já estão por cima */
      const ty = s.y * 112;
      s.el.style.transform = 'translate3d(0,calc(' + ty.toFixed(2) + '% - ' + (depth * 22).toFixed(1) + 'px),0) scale(' + (1 - depth * 0.06).toFixed(4) + ')';
      s.shade.style.opacity = Math.min(0.62, depth * 0.36).toFixed(3);
      if (!s.counted && s.v && (i === 0 ? pre > 0.75 : e[i] > 0.55)) { s.counted = true; motion.countUp(s.v); }
      busy = busy || !near(s.y, 1 - e[i], 0.002);
    });
    return busy;
  }
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 150); }, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => measure());
  motion.addUpdater(update);
  return { measure };
}

/* =========================================================================
   CONTATO como cena — porte do "12b. Contato como cena" do Giraldi ("Invista" do Pierre):
   um círculo pequeno sobe de baixo crescendo, vira retângulo arredondado e cresce até
   o painel inteiro; com o painel aberto, título, texto e cards chegam (classes .enter do void-03).
   Aqui sem travar a seção: o progresso é a entrada do painel na tela.
   ========================================================================= */
export function createContactScene(motion) {
  const ct = document.getElementById('ct-panel');
  const st = { on: false, open: false, c: 0, W: 0, H: 0, vh: innerHeight };
  function measure() {
    st.vh = innerHeight;
    st.on = !motion.mode.reduce;
    ct.classList.toggle('is-scene', st.on);
    if (!st.on) { ct.style.clipPath = ''; ct.classList.add('is-open'); return; }
    st.W = ct.offsetWidth; st.H = ct.offsetHeight;
    motion.invalidate();
  }
  function update(dt) {
    if (!st.on) return false;
    const r = ct.getBoundingClientRect();
    if (r.bottom < 0 || r.top > st.vh) return false;
    const tc = clamp((st.vh - r.top) / (st.vh * 0.78), 0, 1);
    st.c = damp(st.c, tc, 0.14, dt);
    const W = st.W, H = st.H, c = st.c;
    const a = easeOut(clamp(c / 0.32, 0, 1));             /* fase 1: círculo sobe crescendo */
    const b = easeOut(clamp((c - 0.28) / 0.72, 0, 1));    /* fase 2: vira o painel */
    const d = 14 + 130 * a;
    const w = d + (W - d) * b, h = d + (H - d) * b;
    const cy = (H - d / 2 - 24) - ((H - d / 2 - 24) - H * 0.5) * (a * 0.35 + b * 0.65);
    const rad = (d / 2) + (40 - d / 2) * b;
    const top = cy - h / 2, left = (W - w) / 2;
    ct.style.clipPath = 'inset(' + Math.max(0, top).toFixed(1) + 'px ' + left.toFixed(1) + 'px ' + Math.max(0, H - top - h).toFixed(1) + 'px ' + left.toFixed(1) + 'px round ' + rad.toFixed(1) + 'px)';
    if (!st.open && c > 0.72) {
      st.open = true;
      ct.querySelectorAll('.enter').forEach(el => el.classList.remove('is-done'));
      ct.classList.add('is-open');
    }
    return !near(st.c, tc, 0.001);
  }
  addEventListener('resize', () => measure(), { passive: true });
  motion.addUpdater(update);
  return { measure };
}
