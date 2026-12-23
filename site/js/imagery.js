/* Imagery page: grade compare and the transmission field lab. */
(function () {
  const { $, $$, seg, whenSeen, toast } = AX;
  // full-size photos once the do/don't grid is near
  $$('img[data-src]').forEach(i => whenSeen(i, () => { i.src = i.dataset.src; }));

  // compare slider
  const cmp = $('#cmp'), r = $('#cmpR');
  r.addEventListener('input', () => cmp.style.setProperty('--x', r.value + '%'));
  seg($('#gPick'), b => { $('#cmpTop').src = `/assets/photo/grade-${b.dataset.v}.jpg`; $('#cmpLb').textContent = b.textContent; });

  // transmission field
  let fLab = null;
  const fPh = [['hero-ice', 'dark'], ['imagery-marbles', 'dark'], ['sea', 'dark'], ['voice-face', 'dark'], ['logo-cube', 'light'], ['colour-shadow', 'light'], ['type-vase', 'light'], ['apps-tower', 'dark']];
  $('#fT').innerHTML = fPh.map((p, i) => `<button data-n="${p[0]}" data-t="${p[1]}" aria-pressed="${!i}" aria-label="Use photo: ${p[0].replace(/-/g, ' ')}"><img src="/assets/photo/${p[0]}-t.jpg" alt=""></button>`).join('');
  const build = (n, tone) => {
    $('#fImg').src = `/assets/photo/${n}.jpg`; $('#fst').classList.toggle('lt', tone === 'light');
    if (!fLab) { fLab = new TField($('#fCan'), `/assets/photo/${n}.jpg`, { cell: +$('#sCell').value, mint: +$('#sMint').value, tone, lens: 1 }).live($('#fst'), { dur: 1600 }); return; }
    fLab.o.tone = tone; fLab.setSrc(`/assets/photo/${n}.jpg`).then(() => fLab.play());
  };
  whenSeen($('#fst'), () => build('hero-ice', 'dark'));
  $$('#fT button').forEach(b => b.addEventListener('click', () => { $$('#fT button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); build(b.dataset.n, b.dataset.t); }));
  $('#sCell').addEventListener('input', e => { $('#oCell').textContent = e.target.value + ' px'; if (fLab) { fLab.o.cell = +e.target.value; fLab.key = ''; fLab.redraw(); } });
  $('#sMint').addEventListener('input', e => { $('#oMint').textContent = (+e.target.value).toFixed(2); if (fLab) { fLab.o.mint = +e.target.value; fLab.redraw(); } });
  $('#sPh').addEventListener('input', e => { $('#oPh').textContent = Math.round(e.target.value * 100) + '%'; $('#fLay').style.opacity = 1 - e.target.value; });
  $('#fRe').addEventListener('click', () => fLab && fLab.play());
  $('#fSave').addEventListener('click', () => {
    if (!fLab) return; const c = $('#fCan'), o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d');
    x.fillStyle = $('#fst').classList.contains('lt') ? '#F5F6F3' : '#090B0A'; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0);
    const a = document.createElement('a'); a.download = 'alterx-transmission-field.png'; a.href = o.toDataURL('image/png'); a.click(); toast('Saved alterx-transmission-field.png');
  });
})();
