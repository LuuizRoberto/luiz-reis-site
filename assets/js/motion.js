/* =========================================================================
   motion.js — motor de animação do design system (assets/design_system.html),
   portado para módulo ES6. Mesmos nomes e constantes do DS:
   Giraldi: um único loop rAF (wake/tick/damp), spotlight + parallax, tilt 3D,
   botões magnéticos, header .is-bar/.is-away, timeline .jr-*.
   Fernando: .drift, scroll-reveal (.line-mask, .rule-draw, .img-wipe).
   brain003: typewriter (rotator). Novo (DS): onda do nome (updateName).
   Diferenças do DS: bind(root) para conteúdo renderizado depois (i18n),
   timeline genérica ([data-jr]) e typewriter reiniciável.
   ========================================================================= */
export function createMotion() {
  const doc = document.documentElement;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => [].slice.call((c || document).querySelectorAll(s));
  const mode = {
    fine: matchMedia('(hover: hover) and (pointer: fine)').matches,
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches
  };

  /* ---------- Giraldi: estado do ponteiro + um único loop rAF ---------- */
  const P = { x: innerWidth / 2, y: innerHeight / 2, seen: false };
  let vw = innerWidth;
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.pow(1 - k, dt / 16.667));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const near = (a, b, eps) => Math.abs(a - b) < (eps || 0.05);

  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    P.x = e.clientX; P.y = e.clientY; P.seen = true; wake();
  }, { passive: true });

  let rectsDirty = true;
  const invalidate = () => { rectsDirty = true; wake(); };
  addEventListener('scroll', invalidate, { passive: true });
  addEventListener('resize', () => { vw = innerWidth; invalidate(); }, { passive: true });

  let raf = 0, last = 0;
  const updaters = [];   /* cenas externas (scene.js) entram no mesmo loop rAF */
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0;
    const dt = Math.min(64, now - last || 16.7); last = now;
    if (rectsDirty) readRects();
    let busy = false;
    busy = updateHero(dt, now) || busy;
    busy = updateTilt(dt) || busy;
    busy = updateMagnets(dt) || busy;
    busy = updateName(dt) || busy;
    updaters.forEach(fn => { busy = fn(dt) || busy; });
    if (busy) wake();
  }

  /* ---------- HERO: spotlight + parallax (data-depth) ---------- */
  const heroEl = $('.hero');
  const hero = { el: heroEl, rect: null, visible: true, lit: false, spot: $('.stage-spot', heroEl), sx: 0, sy: 0,
    layers: $$('[data-depth]', heroEl).map(el => ({ el, depth: +el.dataset.depth, x: 0, y: 0 })) };
  const heroIn = $('#hero-in');
  const SPOT = 310, SPOT_LERP = 0.16, PARALLAX_LERP = 0.07;
  new IntersectionObserver(en => {
    hero.visible = en[0].isIntersecting;
    heroEl.classList.toggle('is-vis', hero.visible);
    if (hero.visible) wake();
  }).observe(heroEl);

  /* nome (DS): letras perto do cursor sobem e trocam de tom — --p por letra, com amortecimento */
  const chars = $$('.hero .lr-solid .lr-ch').map(el => ({ el, cx: 0, cy: 0, p: 0 }));
  let nameR = 0;

  function readRects() {
    rectsDirty = false;
    hero.rect = heroEl.getBoundingClientRect();
    magnets = magnets.filter(m => m.el.isConnected);
    magnets.forEach(m => {
      const r = m.el.getBoundingClientRect();
      m.cx = r.left + r.width / 2 - m.x; m.cy = r.top + r.height / 2 - m.y;
      m.radius = Math.max(r.width, r.height) / 2 + 48;
    });
    if (tilt.active) tilt.rect = tilt.active.box.getBoundingClientRect();
    /* offsets (não getBoundingClientRect): ignoram o transform da entrada; a âncora é a .lr-word (position: relative) */
    if (hero.visible) chars.forEach(ch => { const w = ch.el.parentNode.getBoundingClientRect();
      ch.cx = w.left + ch.el.offsetLeft + ch.el.offsetWidth / 2; ch.cy = w.top + ch.el.offsetTop + ch.el.offsetHeight * 0.55; });
    nameR = chars.length ? chars[0].el.offsetHeight * 1.15 : 0;
  }

  function updateHero(dt, now) {
    if (!hero.visible || !hero.rect) return false;
    const r = hero.rect;
    /* sem cursor (toque ou ainda parado): o foco passeia sozinho numa Lissajous lenta */
    const autoMode = !mode.fine || !P.seen;
    let tx, ty;
    if (autoMode) {
      const t = now / 1000;
      tx = r.left + r.width * (0.42 + 0.26 * Math.sin(t * 0.45));
      ty = r.top + r.height * (0.40 + 0.14 * Math.sin(t * 0.71 + 1.2));
    } else { tx = P.x; ty = P.y; }
    const lx = tx - r.left, ly = ty - r.top;
    const on = autoMode || (lx >= 0 && lx <= r.width && ly >= 0 && ly <= r.height);
    if (on !== hero.lit) { hero.lit = on; heroEl.classList.toggle('is-lit', on); }
    const k = mode.reduce ? 1 : SPOT_LERP;
    hero.sx = damp(hero.sx, lx, k, dt); hero.sy = damp(hero.sy, ly, k, dt);
    hero.spot.style.transform = 'translate3d(' + (hero.sx - SPOT).toFixed(1) + 'px,' + (hero.sy - SPOT).toFixed(1) + 'px,0)';
    let busy = !near(hero.sx, lx, 0.2) || !near(hero.sy, ly, 0.2);
    /* Fernando .drift: --mx/--my de -0.5 a 0.5 */
    heroIn.style.setProperty('--mx', (clamp(lx / r.width, 0, 1) - 0.5).toFixed(3));
    heroIn.style.setProperty('--my', (clamp(ly / r.height, 0, 1) - 0.5).toFixed(3));
    if (mode.reduce) return busy;
    const nx = clamp((tx / vw - 0.5) * 2, -1, 1), ny = clamp((ly / r.height - 0.5) * 2, -1, 1);
    hero.layers.forEach(l => {
      const x = nx * l.depth, y = ny * l.depth * 0.6;
      l.x = damp(l.x, x, PARALLAX_LERP, dt); l.y = damp(l.y, y, PARALLAX_LERP, dt);
      l.el.style.transform = 'translate3d(' + l.x.toFixed(2) + 'px,' + l.y.toFixed(2) + 'px,0)';
      busy = busy || !near(l.x, x) || !near(l.y, y);
    });
    return busy || autoMode;
  }

  function updateName(dt) {
    if (!chars.length || !hero.visible || mode.reduce || !mode.fine || !heroEl.classList.contains('is-go')) return false;
    let busy = false;
    chars.forEach(ch => {
      let tp = 0;
      if (P.seen && nameR) { const d = Math.hypot(P.x - ch.cx, (P.y - ch.cy) * 1.4); tp = Math.pow(clamp(1 - d / nameR, 0, 1), 1.6); }
      let p = damp(ch.p, tp, 0.16, dt);
      if (near(p, tp, 0.002)) p = tp;
      if (p !== ch.p) { ch.p = p; ch.el.style.setProperty('--p', p.toFixed(3)); busy = true; }
    });
    return busy;
  }

  /* ---------- Giraldi: tilt 3D + brilho ---------- */
  const TILT_MAX = 7, TILT_LERP = 0.12;
  const tilt = { active: null, rect: null, live: new Set() };
  function bindTilt(root) {
    $$('[data-tilt]', root).forEach(card => {
      if (card.dataset.tiltBound) return; card.dataset.tiltBound = '1';
      const s = { el: card, box: $('[data-tilt-box]', card), glare: $('[data-tilt-glare]', card), rx: 0, ry: 0, gx: 0, gy: 0, hover: false };
      card.addEventListener('pointerenter', e => {
        if (e.pointerType === 'touch' || !mode.fine || mode.reduce) return;
        s.hover = true; tilt.active = s; tilt.live.add(s); card.classList.add('is-hover');
        s.box.style.willChange = 'transform'; s.box.style.transition = 'none'; invalidate();
      });
      card.addEventListener('pointerleave', () => { s.hover = false; if (tilt.active === s) tilt.active = null; card.classList.remove('is-hover'); wake(); });
    });
  }
  function updateTilt(dt) {
    if (!tilt.live.size) return false;
    let busy = false;
    tilt.live.forEach(s => {
      let trx = 0, tryy = 0, tgx = s.gx, tgy = s.gy;
      if (s.hover && tilt.active === s && tilt.rect) {
        const r = tilt.rect, px = clamp((P.x - r.left) / r.width, 0, 1), py = clamp((P.y - r.top) / r.height, 0, 1);
        trx = (0.5 - py) * 2 * TILT_MAX; tryy = (px - 0.5) * 2 * TILT_MAX;
        tgx = (px - 0.5) * r.width; tgy = (py - 0.5) * r.height;
      }
      s.rx = damp(s.rx, trx, TILT_LERP, dt); s.ry = damp(s.ry, tryy, TILT_LERP, dt);
      s.gx = damp(s.gx, tgx, 0.2, dt); s.gy = damp(s.gy, tgy, 0.2, dt);
      const moving = !near(s.rx, trx, 0.01) || !near(s.ry, tryy, 0.01) || !near(s.gx, tgx, 0.3) || !near(s.gy, tgy, 0.3);
      s.box.style.transform = 'rotateX(' + s.rx.toFixed(3) + 'deg) rotateY(' + s.ry.toFixed(3) + 'deg)';
      if (s.glare) s.glare.style.transform = 'translate3d(' + s.gx.toFixed(1) + 'px,' + s.gy.toFixed(1) + 'px,0)';
      if (!s.hover && !moving) { s.box.style.transform = ''; s.box.style.willChange = ''; s.box.style.transition = ''; tilt.live.delete(s); }
      else busy = true;
    });
    return busy;
  }

  /* ---------- Giraldi: botões magnéticos ---------- */
  const MAG_MAX = 10, MAG_PULL = 0.28, MAG_LERP = 0.15;
  let magnets = [];
  function bindMagnets(root) {
    $$('[data-magnetic]', root).forEach(el => {
      if (magnets.some(m => m.el === el)) return;
      magnets.push({ el, label: $('.pill-label', el), x: 0, y: 0, cx: 0, cy: 0, radius: 120 });
    });
    invalidate();
  }
  function updateMagnets(dt) {
    if (!mode.fine || mode.reduce || !P.seen) return false;
    let busy = false;
    magnets.forEach(m => {
      const dx = P.x - m.cx, dy = P.y - m.cy, inRange = Math.hypot(dx, dy) < m.radius;
      const tx = inRange ? clamp(dx * MAG_PULL, -MAG_MAX, MAG_MAX) : 0, ty = inRange ? clamp(dy * MAG_PULL, -MAG_MAX, MAG_MAX) : 0;
      m.x = damp(m.x, tx, MAG_LERP, dt); m.y = damp(m.y, ty, MAG_LERP, dt);
      if (near(m.x, 0, 0.01) && near(m.y, 0, 0.01) && !inRange) { if (m.el.style.transform) { m.el.style.transform = ''; m.label.style.transform = ''; } return; }
      m.el.style.transform = 'translate3d(' + m.x.toFixed(2) + 'px,' + m.y.toFixed(2) + 'px,0)';
      m.label.style.transform = 'translate3d(' + (m.x * 0.4).toFixed(2) + 'px,' + (m.y * 0.4).toFixed(2) + 'px,0)';
      busy = busy || !near(m.x, tx) || !near(m.y, ty);
    });
    return busy;
  }

  /* ---------- Header: .is-bar / .is-away + progresso (Giraldi) + trilhos .jr-* ---------- */
  const hdr = $('#hdr'), hdrBar = $('.hdr-progress i', hdr);
  let lastY = scrollY, hdrTick = false;
  function syncHeader() {
    hdrTick = false;
    activatePassed();
    const y = scrollY, max = Math.max(1, doc.scrollHeight - innerHeight);
    const bar = y > 12, away = y > 480 && y > lastY + 2 && !doc.classList.contains('is-locked');
    hdrBar.style.transform = 'scaleX(' + Math.min(1, y / max).toFixed(4) + ')';
    hdr.classList.toggle('is-bar', bar || doc.classList.contains('is-locked'));
    if (Math.abs(y - lastY) > 2) { hdr.classList.toggle('is-away', away); lastY = y; }
    /* trilho da timeline (DS: #jr) — aqui, qualquer [data-jr] perto da tela */
    $$('[data-jr]').forEach(jr => {
      const r = jr.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const p = clamp((innerHeight * 0.7 - r.top) / r.height, 0, 1); jr.style.setProperty('--jr', p.toFixed(3));
      const yr = $('[data-jr-year]', jr); if (!yr) return;
      const stops = $$('.jr-stop', jr); let cur = stops[0];
      stops.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.6) cur = s; });
      /* Giraldi .jr-year span.roll: o ano novo sobe (yearIn) */
      if (cur && yr.dataset.y !== cur.dataset.year) { yr.dataset.y = cur.dataset.year; yr.innerHTML = '<span class="roll">' + cur.dataset.year + '</span>'; }
    });
    /* seção que chegou: acende a divisa (.is-seen) */
    $$('.sec').forEach(sec => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      /* troca de seção (Lumina/developer-monetizati): ao chegar, a divisa acende e corre uma luz por ela */
      if (!sec.classList.contains('is-seen') && r.top < innerHeight * 0.82) sec.classList.add('is-seen');
      else if (sec.classList.contains('is-seen') && r.top > innerHeight) sec.classList.remove('is-seen');   /* subiu de volta: rearma */
    });
    /* novo: foco da timeline — o item no meio da tela acende (--fz 1), os outros recuam */
    $$('.jr-stop').forEach(st => {
      const r = st.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      /* item alto (vários bullets): aceso enquanto qualquer parte dele cruza a faixa central da tela */
      const mid = innerHeight * 0.5, band = innerHeight * 0.18;
      const d = (r.top <= mid + band && r.bottom >= mid - band) ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid)) / mid;
      st.style.setProperty('--fz', (mode.reduce ? 1 : 1 - clamp(d / 0.55, 0, 1)).toFixed(3));
    });
    /* Asimov hero-video-fade/expand (lá via animation-timeline: scroll()): ao sair do hero o texto sobe e apaga,
       a foto cresce de leve e o fundo desce mais devagar. Aqui por --hx (0→1), funciona em qualquer navegador. */
    if (!mode.reduce && y < innerHeight * 1.3) heroEl.style.setProperty('--hx', clamp(y / (innerHeight * 0.9), 0, 1).toFixed(3));
    /* novo: texto que "acende" palavra por palavra conforme a rolagem (--sp 0→1 no [data-scrub]) */
    $$('[data-scrub]').forEach(el => {
      if (el.hasAttribute('data-scrub-pinned')) return;   /* dentro de cena travada: quem escreve é o scene.js */
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const p = mode.reduce ? 1 : clamp((innerHeight * 0.88 - r.top) / (r.height + innerHeight * 0.42), 0, 1);
      el.style.setProperty('--sp', p.toFixed(3));
    });
  }
  addEventListener('scroll', () => { if (!hdrTick) { hdrTick = true; requestAnimationFrame(syncHeader); } }, { passive: true });

  /* ---------- realce da seção ativa na nav (Fernando #ds-side → [data-nav]) ---------- */
  function watchSections(ids) {
    const sio = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting) return;
        $$('[data-nav]').forEach(a => a.setAttribute('data-active', String(a.dataset.nav === e.target.id)));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach(id => { const s = document.getElementById(id); if (s) sio.observe(s); });
  }

  /* ---------- scroll-reveal (um IO só, como no DS) ----------
     .animate-on-scroll/.animate-fade-in → .animate (Asimov/sora) · .enter → .active (void-03) · resto → .is-in (Giraldi/Fernando).
     Filhos de [data-stagger] que entram juntos recebem --i 0,1,2… (Giraldi), contado por lote do IO. */
  function countUp(el, instant) {
    const n = +el.dataset.count, suf = el.dataset.suffix || '';
    if (instant || mode.reduce || !n) { el.textContent = n + suf; return; }
    const t0 = performance.now(), dur = 1300;
    (function f(now) { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(n * e) + suf; if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function reveal(t, instant, i) {
    if (t.classList.contains('animate-fade-in') || t.classList.contains('animate-on-scroll')) t.classList.add('animate');
    else if (t.classList.contains('enter')) t.classList.add('active');
    else t.classList.add('is-in');
    /* depois da entrada, volta às transições curtas do componente (hover, filtro) */
    t.classList.remove('is-rev');
    if (t.matches('.reveal, .enter')) { clearTimeout(t._doneT); if (instant) t.classList.add('is-done'); else t._doneT = setTimeout(() => t.classList.add('is-done'), 1700 + (i || 0) * 140); }
    $$('[data-count]', t).forEach(c => countUp(c, instant));
  }
  const shown = t => t.classList.contains('is-in') || t.classList.contains('active') || t.classList.contains('animate');
  /* efeito inverso (novo): saiu da tela → volta ao estado escondido, deslocado para o lado por onde saiu
     (data-from="top" | "bottom"); ao voltar, entra vindo daquele lado. .is-rev = saída rápida, sem stagger */
  function hide(t, fromTop) {
    clearTimeout(t._doneT);
    t.dataset.from = fromTop ? 'top' : 'bottom';
    t.classList.add('is-rev');
    t.classList.remove('is-in', 'active', 'animate', 'is-done');
  }
  /* void-03 activatePassedEntrances: o que já passou do ponto de entrada (pulo por âncora, rolagem rápida) entra também */
  const pending = new Set();
  function activatePassed() {
    if (!pending.size) return;
    let k = 0;
    pending.forEach(t => {
      if (!t.isConnected) { pending.delete(t); return; }
      if (t.getBoundingClientRect().top < innerHeight * 0.92) {
        pending.delete(t);
        const p = t.parentElement; let i = 0;
        if (p && p.hasAttribute('data-stagger')) { i = Math.min(k++, 6); t.style.setProperty('--i', i); }
        reveal(t, false, i);
      }
    });
  }
  const io = new IntersectionObserver(es => {
    let k = 0;
    es.forEach(en => {
      const t = en.target;
      if (!en.isIntersecting) {
        /* só esconde o que já entrou e saiu de vez da área observada (não o que ainda nem apareceu).
           Por baixo, a área acaba a 92% da tela: a saída acontece à vista — é o "efeito inverso" */
        if (!mode.reduce && shown(t) && !pending.has(t)) {
          const r = en.boundingClientRect, rb = en.rootBounds;
          if (r.bottom <= (rb ? rb.top : 0)) hide(t, true);
          else if (r.top >= (rb ? rb.bottom : innerHeight * 0.92)) hide(t, false);
        }
        return;
      }
      if (shown(t) || en.intersectionRatio < 0.12) return;
      const p = t.parentElement;
      let i = 0;
      if (p && p.hasAttribute('data-stagger')) { i = Math.min(k++, 6); t.style.setProperty('--i', i); }
      reveal(t, false, i);
      pending.delete(t);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: [0, 0.12] });
  function observeReveal(root, instant) {
    /* .img-wipe dentro de um .reveal é revelado pelo pai (.is-in .img-wipe): o próprio clip-path 100% zera a área que o IO enxerga */
    $$('.reveal, .enter, .line-mask, .rule-draw, .img-wipe, .animate-fade-in, .animate-on-scroll', root).forEach(el => {
      if (el.closest('.hero') || el.dataset.revealBound) return;
      if (el.classList.contains('img-wipe') && el.closest('.reveal')) return;
      /* .enter-clip (palavra em teal) com clip-path fechado tem área 0 e o IO nunca a vê: quem revela é o título (.line-mask/.enter) */
      if (el.classList.contains('enter-clip') && el.parentElement.closest('.line-mask, .enter')) return;
      el.dataset.revealBound = '1';
      /* troca de idioma: o que já está na tela (ou acima dela) aparece pronto, sem repetir a entrada */
      if (instant && el.getBoundingClientRect().top < innerHeight) { reveal(el, true); io.observe(el); return; }
      io.observe(el); pending.add(el);
    });
  }

  /* ---------- brain003: typewriter (reiniciável) ---------- */
  let rot = { token: 0, words: null, el: null };
  function rotator(el, words) {
    if (!el || !words || !words.length) return;
    const token = ++rot.token;
    if (mode.reduce) { el.textContent = words[0]; return; }
    let w = 0, c = words[0].length, del = true;
    el.textContent = words[0];
    (function step() {
      if (token !== rot.token) return;
      const cur = words[w];
      if (!del) { c++; el.textContent = cur.slice(0, c); if (c >= cur.length) { setTimeout(() => { del = true; step(); }, 1600); return; } setTimeout(step, 90); }
      else { c--; el.textContent = cur.slice(0, Math.max(c, 0)) || '​'; if (c <= 0) { del = false; w = (w + 1) % words.length; setTimeout(step, 350); return; } setTimeout(step, 45); }
    })();
  }

  /* ---------- coreografia do hero (DS start()) ---------- */
  let started = false;
  function start(words) {
    rot.words = words; rot.el = $('#rotator');
    if (started) return; started = true;
    rot.el.textContent = words[0];
    invalidate();
    heroEl.classList.add('is-go');
    $$('.hero .rule-draw, .hero .fx-curtain, .hero .fx-glass').forEach(r => r.classList.add('is-in'));
    /* card de query entra depois que a cortina passa */
    setTimeout(() => { $('#portrait').classList.add('is-resolved'); }, mode.reduce ? 0 : 1250);
    $$('.hero .animate-on-scroll').forEach(r => r.classList.add('animate'));
    setTimeout(() => { heroEl.classList.add('is-flow'); wake(); }, mode.reduce ? 0 : 2300);
    setTimeout(() => { rotator(rot.el, rot.words); }, mode.reduce ? 0 : 3200);
    syncHeader();
    wake();
  }
  /* troca de idioma: o typewriter recomeça com as palavras novas */
  function setRotator(words) {
    rot.words = words;
    if (started) rotator(rot.el, words); else if (rot.el) rot.el.textContent = words[0];
  }

  /* cenas assumem um elemento: sai do IO e da fila do activatePassed */
  function release(el) { io.unobserve(el); pending.delete(el); el.dataset.revealBound = '1'; }
  function bind(root, instant) { bindTilt(root); bindMagnets(root); observeReveal(root, instant); syncHeader(); }

  return { start, bind, setRotator, watchSections, syncHeader, mode, invalidate, addUpdater: fn => updaters.push(fn), release, countUp };
}
