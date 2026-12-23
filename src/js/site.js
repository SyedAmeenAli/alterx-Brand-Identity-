/* Shared behaviour for every page: theme switch, mobile menu, copy and toast. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const root = document.documentElement;

  // theme
  const setTheme = t => {
    root.dataset.theme = t;
    try { localStorage.setItem('ax-theme', t); } catch (e) { }
    $$('.tbtn').forEach(b => b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'));
    document.dispatchEvent(new CustomEvent('ax-theme', { detail: t }));
  };
  $$('.tbtn').forEach(b => b.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark')));
  setTheme(root.dataset.theme || 'light');

  // mobile menu
  const mb = $('.mbtn'), mn = $('.mnav');
  if (mb && mn) {
    const close = () => { mn.classList.remove('open'); document.body.classList.remove('menu-open'); mb.setAttribute('aria-expanded', 'false'); mb.querySelector('span').textContent = 'Menu'; };
    mb.addEventListener('click', () => {
      const open = !mn.classList.contains('open');
      mn.classList.toggle('open', open); document.body.classList.toggle('menu-open', open);
      mb.setAttribute('aria-expanded', String(open)); mb.querySelector('span').textContent = open ? 'Close' : 'Menu';
    });
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    matchMedia('(min-width:1101px)').addEventListener('change', close);
  }

  // toast and copy
  const toast = m => { const t = $('#toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1800); };
  const copy = (txt, m) => {
    const ok = () => toast(m || 'Copied');
    const fallback = () => {
      const a = document.createElement('textarea'); a.value = txt; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0'; document.body.append(a); a.select();
      try { document.execCommand('copy'); ok(); } catch (e) { toast('Copy blocked by the browser'); } a.remove();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (b) copy(b.dataset.copy, (b.dataset.msg || b.dataset.copy) + ' copied'); });

  // segmented controls: a helper pages use
  const seg = (el, fn) => {
    $$('button', el).forEach(b => b.addEventListener('click', () => {
      if (el.dataset.multi != null) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      else $$('button', el).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      fn(b, $$('button[aria-pressed=true]', el).map(x => x.dataset.v));
    }));
  };

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // contrast helpers
  const lum = h => { const n = parseInt(h.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  // run a callback the first time an element scrolls into view
  const whenSeen = (el, fn, m) => { if (!el) return; const o = new IntersectionObserver((es, ob) => { if (es.some(e => e.isIntersecting)) { ob.disconnect(); fn(); } }, { rootMargin: m || '200px' }); o.observe(el); };

  // the living mark, or with reduced motion a single still frame of it (mark.js itself is left exactly as it is)
  const liveMark = (canvas, target, opts) => {
    const m = new AlterMark(canvas, Object.assign({ src: '/assets/img/mark.png' }, opts));
    if (!reduce) return m.live(target);
    const still = () => m.simulate(() => ({ x: canvas.clientWidth / 2, y: canvas.clientHeight / 2, over: false, down: false }), 0);
    m.ready.then(() => { still(); new ResizeObserver(still).observe(canvas); });
    m.still = true; return m;
  };
  window.AX = { $, $$, toast, copy, seg, reduce, lum, ratio, whenSeen, liveMark };
})();
