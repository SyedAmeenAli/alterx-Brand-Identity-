/* Logo page: construction layers, the living mark, playground, misuse. */
(function () {
  const { $, $$, seg, toast, lum, ratio, whenSeen, reduce } = AX;

  /* construction grid: 1u squares */
  { const g = $('#grd'), NS = 'http://www.w3.org/2000/svg';
    const ln = (x1, y1, x2, y2) => { const l = document.createElementNS(NS, 'line'); [['x1', x1], ['y1', y1], ['x2', x2], ['y2', y2]].forEach(([k, v]) => l.setAttribute(k, v)); g.append(l); };
    for (let i = -1; i <= 11; i++) ln(i * 34.75, -55.6, i * 34.75, 333.6);
    for (let j = -1; j <= 9; j++) ln(-67.8, j * 34.75, 406.8, j * 34.75); }
  seg($('#consT'), (b, on) => { $('#cons').dataset.l = on.join(' '); });

  /* living mark */
  let lm = null;
  const st = $('#lstage'), cur = $('#lcur');
  whenSeen(st, () => {
    try { lm = AX.liveMark($('#lmark'), st, { size: .52 }); } catch (e) { return; }
    if (lm.still) { $('#demo').addEventListener('click', () => toast('Reduced motion is on, so the mark stays still')); return; }
    st.addEventListener('pointermove', e => { const r = st.getBoundingClientRect(); cur.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; st.classList.add('over'); });
    st.addEventListener('pointerleave', () => st.classList.remove('over', 'down'));
    st.addEventListener('pointerdown', () => st.classList.add('down'));
    addEventListener('pointerup', () => st.classList.remove('down'));
    const tg = [0, 1, 2, 3].map(i => $('#tg' + i));
    const tags = () => {
      if (lm.s && lm.pointer) { const s = lm.s, p = lm.pointer, rip = s.time - s.rip[2] < .6;
        tg[0].classList.toggle('on', !p.over); tg[1].classList.toggle('on', p.over && !p.down && !rip); tg[2].classList.toggle('on', p.down); tg[3].classList.toggle('on', rip && !p.down); }
      requestAnimationFrame(tags);
    };
    tags();
    // a scripted demo for touch screens: enter, circle, dart, press, release, leave (4.2 s)
    let demo = 0;
    $('#demo').addEventListener('click', () => {
      if (reduce) { toast('Reduced motion is on, so the mark stays still'); return; }
      const p = lm.pointer, W = st.clientWidth, H = st.clientHeight, t0 = performance.now(); cancelAnimationFrame(demo);
      const path = t => {
        if (t < .4) return [W * .9, H * .2, false, false];
        if (t < 2.2) { const a = (t - .4) / 1.8 * Math.PI * 2; return [W / 2 + Math.cos(a) * W * .26, H / 2 + Math.sin(a) * H * .28, true, false]; }
        if (t < 2.6) { const k = (t - 2.2) / .4; return [W / 2 + W * .26 - k * W * .5, H / 2 - k * H * .05, true, false]; }
        if (t < 3.3) return [W * .3 + 40, H * .45, true, t > 2.8 && t < 3.15];
        if (t < 4.2) return [W * .32, H * .45, true, false];
        return [W / 2, H / 2, false, false];
      };
      const run = now => { const t = (now - t0) / 1000, [x, y, o, d] = path(t); p.x = x; p.y = y; p.over = o; p.down = d; st.classList.toggle('over', o); st.classList.toggle('down', d); cur.style.transform = `translate(${x}px,${y}px)`; if (t < 4.3) demo = requestAnimationFrame(run); else st.classList.remove('over'); };
      demo = requestAnimationFrame(run);
    });
  });
  const sl = [['sReach', 'oReach', v => lm.params.reachAmt = v, v => (+v).toFixed(2)], ['sFollow', 'oFollow', v => lm.o.follow = v, v => (+v).toFixed(2)], ['sSquash', 'oSquash', v => lm.params.pressScale = v, v => (+v).toFixed(2)], ['sSpring', 'oSpring', v => lm.params.stiff = v, v => v], ['sChroma', 'oChroma', v => lm.params.chroma = v, v => (+v).toFixed(1)]];
  sl.forEach(([s, o, f, fmt]) => $('#' + s).addEventListener('input', e => { if (lm) f(+e.target.value); $('#' + o).textContent = fmt(e.target.value); }));
  $('#lReset').addEventListener('click', () => { [['sReach', .26], ['sFollow', .2], ['sSquash', .84], ['sSpring', 170], ['sChroma', 1]].forEach(([id, v]) => { const el = $('#' + id); el.value = v; el.dispatchEvent(new Event('input')); }); toast('Back to spec'); });

  /* playground */
  const pg = { kind: 'lockup', ver: 'auto', size: 360, bg: '#090B0A', photo: 'sea', light: false, img: null };
  const photos = [['sea', 0], ['hero-ice', 0], ['dl-wave', 0], ['apps-tower', 0], ['logo-cube', 1], ['colour-shadow', 1], ['type-vase', 1], ['grade-mint', 0]];
  const swatches = ['#090B0A', '#171D19', '#2A302C', '#35EFC0', '#A5ADA8', '#E6E9E7', '#F5F6F3', '#FFFFFF'];
  $('#pgT').innerHTML = photos.map(([n]) => `<button data-n="${n}" aria-pressed="${n === 'sea'}" aria-label="Photo: ${n.replace(/-/g, ' ')}"><img src="/assets/photo/${n}-t.jpg" alt=""></button>`).join('');
  $('#pgS').innerHTML = swatches.map(h => `<button data-h="${h}" aria-pressed="false" style="background:${h}" aria-label="Background ${h}" title="${h}"></button>`).join('');
  const minW = { lockup: 120, stacked: 80, mark: 24 }, natW = { lockup: 974, stacked: 527, mark: 339 };
  const draw = () => {
    const bgImg = $('#pgBg'), box = $('#pgs');
    if (pg.photo || pg.img) { bgImg.src = pg.img || `/assets/photo/${pg.photo}.jpg`; bgImg.hidden = false; box.style.background = '#090B0A'; }
    else { bgImg.hidden = true; bgImg.removeAttribute('src'); box.style.background = pg.bg; }
    const auto = pg.light ? 'black' : 'glass', ver = pg.ver === 'auto' ? auto : pg.ver;
    $('#pgL').src = `/assets/logo/alterx-${pg.kind}-${ver}.png`;
    $('#pgL').style.width = pg.size + 'px';
    $('#oSize').textContent = pg.size + ' px';
    const names = { lockup: 'Horizontal', stacked: 'Stacked', mark: 'Mark' };
    $('#pgRead').textContent = `${names[pg.kind]} · ${ver} · ${pg.size} px`;
    const checks = [];
    checks.push(pg.size >= minW[pg.kind] ? [1, `Size is above the ${minW[pg.kind]} px minimum.`] : [0, `Too small: the ${names[pg.kind].toLowerCase()} needs ${minW[pg.kind]} px or more.`]);
    if (ver === 'glass') checks.push(pg.light ? [0, 'Glass on a light background loses its edges. Use flat black.'] : [1, 'Glass on a dark background: the hero version.']);
    if (ver === 'black') checks.push(pg.light ? [1, 'Flat black on a light background.'] : [0, 'Flat black on a dark background has too little contrast. Use glass or white.']);
    if (ver === 'white') checks.push(pg.light ? [0, 'Flat white on a light background has too little contrast. Use flat black.'] : [1, 'Flat white on a dark background: fine for print and small sizes.']);
    if (pg.size > natW[pg.kind]) checks.push([0, `Larger than the ${natW[pg.kind]} px master. It will soften; ask for a larger export.`]);
    $('#pgChecks').innerHTML = checks.map(([ok, t]) => `<div class="check ${ok ? 'ok' : 'bad'}"><i></i><span>${t}</span></div>`).join('');
  };
  const press = (sel, el) => $$(sel).forEach(x => x.setAttribute('aria-pressed', String(x === el)));
  $$('#pgT button').forEach(b => b.addEventListener('click', () => { press('#pgT button,#pgS button', b); pg.photo = b.dataset.n; pg.img = null; pg.light = !!photos.find(p => p[0] === b.dataset.n)[1]; draw(); }));
  $$('#pgS button').forEach(b => b.addEventListener('click', () => { press('#pgT button,#pgS button', b); pg.photo = null; pg.img = null; pg.bg = b.dataset.h; pg.light = lum(pg.bg) > .18; draw(); }));
  $('#pgC').addEventListener('input', e => { press('#pgT button,#pgS button', null); pg.photo = null; pg.img = null; pg.bg = e.target.value; pg.light = lum(pg.bg) > .18; draw(); });
  let url = null;
  const useFile = f => { if (!f || !f.type.startsWith('image/')) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f); press('#pgT button,#pgS button', null);
    // measure the photo's brightness to pick the version
    const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (d[i] * .2126 + d[i + 1] * .7152 + d[i + 2] * .0722) / 255; pg.light = s / 256 > .5; pg.photo = null; pg.img = url; draw(); }; im.src = url; };
  $('#pgF').addEventListener('change', e => useFile(e.target.files[0]));
  $('#pgs').addEventListener('dragover', e => e.preventDefault());
  $('#pgs').addEventListener('drop', e => { e.preventDefault(); useFile(e.dataTransfer.files[0]); });
  seg($('#pgKind'), b => { pg.kind = b.dataset.v; if (pg.kind === 'mark' && pg.size > 339) { pg.size = 200; $('#sSize').value = 200; } draw(); });
  seg($('#pgVer'), b => { pg.ver = b.dataset.v; draw(); });
  $('#sSize').addEventListener('input', e => { pg.size = +e.target.value; draw(); });
  const fit = () => { const max = Math.floor($('#pgs').clientWidth * .88); $('#sSize').max = Math.max(160, Math.min(640, max)); if (pg.size > +$('#sSize').max) { pg.size = +$('#sSize').max; $('#sSize').value = pg.size; draw(); } };
  new ResizeObserver(fit).observe($('#pgs'));
  draw();

  /* misuse */
  const L = '/assets/logo/alterx-mark-glass.png', LB = '/assets/logo/alterx-mark-black.png';
  const mis = [
    ['Rotate it', 'It already leans 14.8°.', L, 'transform:rotate(38deg)', ''],
    ['Stretch it', 'Keep 1.22 : 1.', L, 'transform:scaleX(1.5)', ''],
    ['Recolour the glass', 'Glass, black or white only.', L, 'filter:hue-rotate(150deg) saturate(2)', ''],
    ['Add a shadow', 'No shadows, glows or bevels.', L, 'filter:drop-shadow(10px 14px 6px rgba(0,0,0,.95))', 'background:#2A302C'],
    ['Outline it', 'It is a solid form.', L, 'filter:brightness(0) invert(1);opacity:.18;outline:2px solid #F5F6F3;outline-offset:6px', ''],
    ['Put glass on light', 'Use flat black on light.', L, '', 'background:#F5F6F3', 'lt'],
    ['Crop it', 'Show all four arms.', L, 'transform:scale(2.3) translate(18%,14%)', ''],
    ['Use a busy photo', 'One subject, dark, calm.', LB, '', '', 'lt', '/assets/photo/ooh-ivy-t.jpg'],
  ];
  $('#mis').innerHTML = mis.map(m => `<figure><div class="b ${m[5] || ''}" style="${m[4]}">${m[6] ? `<img class="p" src="${m[6].replace('-t.jpg', '.jpg')}" alt="" loading="lazy">` : ''}<img class="l" src="${m[2]}" alt="" style="${m[3]}" loading="lazy"></div><figcaption><div>Do not ${m[0].toLowerCase()}<br><span>${m[1]}</span></div></figcaption></figure>`).join('');
})();
