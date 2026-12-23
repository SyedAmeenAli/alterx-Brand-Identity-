/* Motion page: replayed mark states, spring plot, field build and gather, timing cards. */
(function () {
  const { $, $$, seg, reduce, whenSeen } = AX;

  /* 1. four states, each a deterministic replay through AlterMark.simulate */
  const scripts = {   // pointer at time t (s) in a W x H stage; loop length in seconds; still frame for reduced motion
    idle: { len: 4.5, still: 1.1, at: (t, W, H) => ({ x: W / 2, y: H / 2, over: false, down: false }) },
    hover: { len: 4, still: 1.4, at: (t, W, H) => { const a = t / 4 * Math.PI * 2 - 1.2; return { x: W / 2 + Math.cos(a) * W * .3, y: H / 2 + Math.sin(a) * H * .3, over: true, down: false }; } },
    press: { len: 2.4, still: 1.2, at: (t, W, H) => ({ x: W * .66, y: H * .4, over: true, down: t > .5 && t < 2.1 }) },
    release: { len: 3, still: 1.05, at: (t, W, H) => ({ x: W * .62, y: H * .58, over: true, down: t > .2 && t < .8 }) },
  };
  $$('.state canvas').forEach(c => {
    const sc = scripts[c.dataset.state], ptr = c.parentElement.querySelector('.ptr');
    let m; try { m = new AlterMark(c, { src: '/assets/img/mark.png', size: .5 }); } catch (e) { return; }
    let vis = false;
    new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; }).observe(c);
    const frame = t => {
      const W = c.clientWidth, H = c.clientHeight, pAt = tt => sc.at(tt, W, H);
      m.simulate(pAt, t, 120);
      const p = pAt(t); ptr.style.transform = `translate(${p.x}px,${p.y}px)`; ptr.classList.toggle('on', p.over); ptr.classList.toggle('dn', p.down);
    };
    m.ready.then(() => {
      if (reduce) { frame(sc.still); new ResizeObserver(() => frame(sc.still)).observe(c); return; }
      const t0 = performance.now();
      const loop = now => { requestAnimationFrame(loop); if (!vis || document.hidden) return; frame((Math.max(0, now - t0) / 1000) % sc.len); };
      requestAnimationFrame(loop);
    });
  });

  /* 2. spring plot */
  const svg = $('#spPlot');
  const sim = (k, c, T = 1.2, dt = 1 / 240) => { let x = 0, v = 0; const pts = []; for (let t = 0; t <= T + 1e-9; t += dt) { pts.push([t, x]); v += ((1 - x) * k - v * c) * dt; x += v * dt; } return pts; };
  const stats = (k, c) => { const p = sim(k, c, 4); let peak = 0, settle = 0; p.forEach(([t, x]) => { peak = Math.max(peak, x); if (Math.abs(x - 1) > .02) settle = t; }); return { over: Math.max(0, peak - 1), settle, z: c / (2 * Math.sqrt(k)) }; };
  let K = 102, C = 12;
  const X = t => 48 + t / 1.2 * 572, Y = v => 250 - v * 160;
  const plot = () => {
    const pts = sim(K, C);
    let h = '<g class="grid">';
    [0, .2, .4, .6, .8, 1, 1.2].forEach(t => { h += `<line x1="${X(t)}" y1="20" x2="${X(t)}" y2="250"/><text x="${X(t)}" y="272" text-anchor="middle">${t.toFixed(1)} s</text>`; });
    h += '</g>';
    h += `<line class="axis" x1="48" y1="250" x2="620" y2="250"/><line class="target" x1="48" y1="${Y(1)}" x2="620" y2="${Y(1)}"/><text x="40" y="${Y(1) + 3}" text-anchor="end">1.0</text><text x="40" y="253" text-anchor="end">0</text>`;
    h += `<path class="curve" d="${pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(Math.min(p[1], 1.4)).toFixed(1)).join(' ')}"/><circle class="ball" id="spDot" r="6" cx="${X(0)}" cy="${Y(0)}"/>`;
    svg.innerHTML = h;
    const s = stats(K, C);
    $('#oK').textContent = K; $('#oC').textContent = (+C).toFixed(1);
    $('#rOv').textContent = (s.over * 100).toFixed(1) + '%'; $('#rSt').textContent = Math.round(s.settle * 1000) + ' ms'; $('#rZ').textContent = s.z.toFixed(2);
  };
  let raf = 0;
  const play = () => {
    cancelAnimationFrame(raf); const pts = sim(K, C, 1.2, 1 / 240), ball = $('#spBall'), dot = $('#spDot'), track = $('#spTrack');
    const place = x => { const w = track.clientWidth - 40; ball.style.transform = `translateX(${20 + x * w}px)`; };
    if (reduce) { place(1); return; }
    const t0 = performance.now();
    const go = now => { const t = Math.max(0, Math.min(1.2, (now - t0) / 1000)), p = pts[Math.min(pts.length - 1, Math.round(t * 240))]; place(p[1]); dot.setAttribute('cx', X(p[0])); dot.setAttribute('cy', Y(Math.min(p[1], 1.4))); if (t < 1.2) raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go);
  };
  seg($('#spPre'), b => { [K, C] = b.dataset.v.split(',').map(Number); $('#sK').value = K; $('#sC').value = C; plot(); play(); });
  $('#sK').addEventListener('input', e => { K = +e.target.value; plot(); });
  $('#sC').addEventListener('input', e => { C = +e.target.value; plot(); });
  $('#spPlay').addEventListener('click', play);
  plot(); whenSeen($('#spTrack'), play, '0px');

  /* 3. field build and gather */
  let fm = null, g = 0, gRaf = 0;
  whenSeen($('#fmSt'), () => { fm = new TField($('#fmCan'), '/assets/photo/hero-ice.jpg', { cell: 10, mint: .74, lens: 1 }).live($('#fmSt'), { dur: 1400 }); });
  const gather = to => {
    if (!fm) return; cancelAnimationFrame(gRaf); const from = g, t0 = performance.now(), D = reduce ? 0 : 900;
    const go = now => { const k = D ? Math.max(0, Math.min(1, (now - t0) / D)) : 1, e = k * k * (3 - 2 * k); g = from + (to - from) * e; fm.draw({ reveal: 1, gather: g, lens: 0 }); if (k < 1) gRaf = requestAnimationFrame(go); };
    gRaf = requestAnimationFrame(go);
  };
  $('#fmBuild').addEventListener('click', () => { if (!fm) return; cancelAnimationFrame(gRaf); g = 0; fm.play(); });
  $('#fmGather').addEventListener('click', () => gather(1));
  $('#fmScatter').addEventListener('click', () => gather(0));

  /* 4. timing cards */
  const T = [['Fast', 200, 'Hover, colour and border changes.'], ['Base', 350, 'Toggles, menus, segmented controls.'], ['Slow', 900, 'Photo zoom on hover, large moves.'], ['Field', 1400, 'The transmission field build.']];
  $('#tiCards').innerHTML = T.map(([n, ms, u]) => `<div class="tcard" tabindex="0"><span class="lab">${n}</span><b>${ms} ms</b><p>${u}</p><div class="bar"><i style="transition:width ${ms}ms cubic-bezier(.2,.8,.2,1)"></i></div></div>`).join('');
  const run = el => { const i = el.querySelector('i'); const tr = i.style.transition; i.style.transition = 'none'; i.style.width = '0'; void i.offsetWidth; i.style.transition = tr; i.style.width = '100%'; };
  $$('.tcard').forEach(c => { c.addEventListener('mouseenter', () => run(c)); c.addEventListener('focus', () => run(c)); });
  $('#tiPlay').addEventListener('click', () => $$('.tcard').forEach(run));

  /* 5. reduced motion */
  $('#rmNow').textContent = reduce ? 'Reduce motion is on' : 'Reduce motion is off';
})();
