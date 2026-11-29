/* luizreis.com.br — cópia do adaptador Asimov (assets/components/backgrounds/js/aurora.js).
 * Mudanças (todas marcadas "novo"): caminhos da cena/runtime, dpi por orçamento de pixels, sobe só depois
 * da entrada do hero, roda só com >15% visível e mobile-lite (sem WebGL no celular/toque).
 *
 * Original local Unicorn Studio scene, with a portable lifecycle adapter.
 * AsimovAurora.mount(element) -> { refresh(), pause(bool), destroy() }
 * No remote project ID, CDN, dependency on the main app or build step. */
(function () {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const instances = new Map();
  const scripts = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function loadScript(relative) {
    if (scripts.has(relative)) return scripts.get(relative);
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(relative, base).href;
      script.onload = resolve;
      script.onerror = () => { script.remove(); scripts.delete(relative); reject(new Error('Local Aurora asset unavailable')); };
      document.head.append(script);
    });
    scripts.set(relative, promise);
    return promise;
  }
  // Same HSV-based tint as src/lib/aura-accent-tint.ts in the original project.
  function accentFilter(hex) {
    const raw = hex.trim().replace('#', '');
    if (!/^[\da-f]{6}$/i.test(raw)) return;
    const [r, g, b] = [0, 2, 4].map(i => parseInt(raw.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
    const saturation = max === 0 ? 0 : delta / max;
    let hue = 0;
    if (delta) hue = max === r ? ((g - b) / delta + (g < b ? 6 : 0)) * 60 : max === g ? ((b - r) / delta + 2) * 60 : ((r - g) / delta + 4) * 60;
    const rotate = ((hue - 275 + 540) % 360) - 180;
    return `hue-rotate(${Math.round(rotate)}deg) saturate(${Math.round(Math.min(100, 40 + saturation * 60))}%) brightness(${(0.86 + max * 0.14).toFixed(2)})`;
  }
  /* novo (desempenho, 29/11/2026): a cena é fixa e cobre a tela inteira, então o custo por quadro cresce com a
     área desenhada. Com dpi 1.5 numa tela Retina de 1440×900 eram 2160×1350 px a 60 fps, e a rolagem caía para
     ~30 fps. O orçamento de ~1,3 milhão de pixels dá dpi 1 em 1440×900 e menos em monitores maiores, e mantém
     60 fps. Como o chuvisco é feito de riscos suaves, a diferença de nitidez não aparece. */
  function auraDpi() {
    const area = Math.max(1, innerWidth * innerHeight);
    return Math.max(0.6, Math.min(1, Math.sqrt(1.3e6 / area)));
  }
  /* novo (desempenho): espera a página carregar + ~1,8 s (fim da entrada do nome e da foto) + um momento ocioso */
  const afterIntro = new Promise(resolve => {
    const go = () => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(resolve, { timeout: 800 }) : resolve()), 1800);
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  });
  function mount(root) {
    if (instances.has(root)) return instances.get(root);
    root.classList.add('aura-background');
    root.setAttribute('aria-hidden', 'true');
    const host = document.createElement('div');
    host.className = 'aura-background__scene';
    root.append(host);
    /* (a pausa durante a rolagem foi removida: como no site do Asimov, a cena roda enquanto se rola) */
    let scene, booting = false, failed = false, disposed = false, paused = false, visible = false;
    const canRun = () => !disposed && !paused && !reduced.matches && !document.hidden && visible && root.clientWidth > 0 && root.clientHeight > 0;
    function status(value) {
      if (root.dataset.auraStatus === value || disposed) return;
      root.dataset.auraStatus = value;
      root.dispatchEvent(new CustomEvent('asimov:aurora-status', { bubbles: true }));
    }
    async function boot() {
      if (scene || booting || failed || !canRun()) return;
      booting = true;
      status('loading');
      let blob;
      try {
        /* novo (desempenho): a cena só sobe depois da entrada do hero, num momento ocioso. Montar a cena
           custa ~120 ms de thread principal e GPU, e no meio da entrada do nome isso dava tranco */
        await afterIntro;
        if (!canRun()) return;
        /* novo: os dois arquivos ficam em assets/js/vendor/ e só baixam aqui (desktop, hero visível) */
        await loadScript('vendor/aura-scene.js');
        await loadScript('vendor/unicornStudio.umd.js');
        if (!canRun()) return;
        blob = URL.createObjectURL(new Blob([JSON.stringify(window.AsimovAuraScene)], { type: 'application/json' }));
        const mounted = await window.UnicornStudio.addScene({
          element: host, filePath: blob, scale: 1, dpi: auraDpi(), fps: 60, /* novo (desempenho): dpi por orçamento de pixels, ver auraDpi() */
          fixed: getComputedStyle(root).position === 'fixed', lazyLoad: false, production: true,
          interactivity: { mouse: { disabled: true } }
        });
        if (disposed) { mounted.destroy(); return; }
        scene = mounted;
        root.dataset.auraReady = 'true';
      } catch {
        failed = true;
        root.dataset.auraReady = 'false';
        host.replaceChildren();
      } finally {
        if (blob) URL.revokeObjectURL(blob);
        booting = false;
        if (!disposed) sync();
      }
    }
    function sync() {
      if (disposed) return;
      const running = canRun();
      if (scene) scene.paused = !running;
      if (reduced.matches) status('static');
      else if (failed) status('fallback');
      else if (scene) status(running ? 'running' : 'paused');
      else if (booting) status('loading');
      else { status(running ? 'loading' : 'idle'); if (running) void boot(); }
    }
    function refresh() {
      const filter = accentFilter(getComputedStyle(root).getPropertyValue('--ui-accent'));
      if (filter) root.style.setProperty('--aura-filter', filter);
      if (scene && root.clientWidth && root.clientHeight) scene.resize();
    }
    const resize = new ResizeObserver(() => { refresh(); sync(); });
    /* novo: só roda com mais de 15% do hero visível */
    const intersection = new IntersectionObserver(entries => { visible = entries[0].intersectionRatio > .15; sync(); }, { threshold: [0, .15, .3] });
    resize.observe(root);
    intersection.observe(root);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    const api = {
      refresh,
      pause(value = true) { paused = Boolean(value); sync(); },
      destroy() {
        disposed = true;
        resize.disconnect();
        intersection.disconnect();
        reduced.removeEventListener('change', sync);
        document.removeEventListener('visibilitychange', sync);
        scene?.destroy();
        host.remove();
        instances.delete(root);
        delete root.dataset.auraReady;
        delete root.dataset.auraStatus;
      }
    };
    instances.set(root, api);
    refresh();
    sync();
    return api;
  }
  window.AsimovAurora = { mount, instances };
  /* novo — mobile-lite (como o data-mobile-lite do overview do Asimov): no celular/toque não sobe WebGL,
     fica só o degradê de fallback do .aura-background::before */
  /* sem WebGL2 com GPU de verdade (bloqueada, desligada ou só renderização por software) a cena só geraria erros
     ou travaria a rolagem: cai no mesmo fallback (o runtime também usa failIfMajorPerformanceCaveat) */
  const gl2 = (() => { try { return !!document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); } catch (e) { return false; } })();
  /* ?aura=force monta a cena mesmo assim (teste em headless/software) */
  const force = /[?&]aura=force\b/.test(location.search);
  const lite = !force && (!gl2 || matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)').matches);
  document.querySelectorAll('[data-aura]').forEach(el => {
    if (lite) { el.classList.add('aura-background', 'aura-background--mobile-lite'); el.setAttribute('aria-hidden', 'true'); }
    else mount(el);
  });
})();
