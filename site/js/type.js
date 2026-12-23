/* Typography page: tester, scale, counter. */
(function () {
  const { $, $$, seg, copy, reduce, whenSeen } = AX, D = window.AXDATA;
  const T = { face: 'Chillax', w: '500', size: 96, track: -3, line: 1 };
  const out = $('#tOut');
  const fmtT = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%';
  const css = () => `font: ${T.w} ${T.size}px/${(+T.line).toFixed(2)} "${T.face}"; letter-spacing: ${(T.track / 100).toFixed(2)}em;`;
  const upd = () => {
    const sz = Math.min(T.size, Math.max(12, Math.floor(innerWidth * .2)));
    out.style.fontFamily = `"${T.face}"`; out.style.fontWeight = T.w; out.style.fontSize = (innerWidth < 760 ? Math.min(T.size, sz) : T.size) + 'px';
    out.style.letterSpacing = (T.track / 100) + 'em'; out.style.lineHeight = T.line;
    out.style.fontVariantNumeric = T.face === 'Switzer' ? 'tabular-nums' : 'normal';
    $('#oTS').textContent = T.size + ' px'; $('#oTT').textContent = fmtT(T.track); $('#oTL').textContent = (+T.line).toFixed(2); $('#tCss').textContent = css();
  };
  seg($('#tFace'), b => { T.face = b.dataset.v; upd(); });
  seg($('#tW'), b => { T.w = b.dataset.v; upd(); });
  $('#tSize').addEventListener('input', e => { T.size = +e.target.value; upd(); });
  $('#tTrack').addEventListener('input', e => { T.track = +e.target.value; upd(); });
  $('#tLine').addEventListener('input', e => { T.line = +e.target.value; upd(); });
  $('#tCopy').addEventListener('click', () => copy(css(), 'CSS'));
  $('#tReset').addEventListener('click', () => {
    Object.assign(T, { face: 'Chillax', w: '500', size: 96, track: -3, line: 1 }); out.textContent = 'Every run, on the record.';
    $('#tSize').value = 96; $('#tTrack').value = -3; $('#tLine').value = 1;
    $$('#tFace button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === 'Chillax'))); $$('#tW button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === '500'))); upd();
  });
  out.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); });
  addEventListener('resize', upd);
  upd();

  // scale
  $('#scaleT').innerHTML = D.type.map(([role, face, w, dsk, mob, tr, lh, note]) => {
    const px = Math.min(dsk, 120), track = tr === '0' ? 0 : parseFloat(tr.replace('−', '-')) / 100;
    const sample = face === 'Azeret Mono' ? (role === 'Label' ? 'CHAPTER 03 · TYPOGRAPHY' : '--ax-mint: #35EFC0;') : face === 'Switzer' ? '1,800 px · 24 s · 14.8°' : role === 'Body' || role === 'Small' ? 'Keep 1u clear on every side of the mark.' : 'Glass on ink';
    return `<div class="scale-row"><div class="r">${role}<small>${note}</small></div><div class="r num">${dsk} / ${mob}<small>${face} ${w} · ${tr} · ${lh}</small></div>
      <div class="s" style="font-family:'${face}';font-weight:${w};font-size:clamp(${Math.min(px, mob)}px,${(px / 14.4).toFixed(2)}vw,${px}px);letter-spacing:${track}em;line-height:1.1;${face === 'Switzer' ? 'font-variant-numeric:tabular-nums;' : ''}">${sample}</div></div>`;
  }).join('');

  // counter: the same number set twice
  const a = $('#cntA'), b = $('#cntB');
  whenSeen(a, () => {
    if (reduce) { a.textContent = b.textContent = '1,284.50'; return; }
    let t0 = performance.now();
    const tick = now => { const k = (Math.max(0, now - t0) / 6000) % 1, v = (k * 1999.99).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); a.textContent = v; b.textContent = v; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
})();
