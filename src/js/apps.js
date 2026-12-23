/* Applications page: the field post, signature builder, reel. */
(function () {
  const { $, copy, whenSeen } = AX;
  whenSeen($('#postField'), () => new TField($('#postField'), '/assets/photo/imagery-marbles.jpg', { cell: 9, mint: .72, lens: 1 }).live($('#postField').parentElement));

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const html = () => {
    const n = esc($('#sgN').value), r = esc($('#sgR').value), e = esc($('#sgE').value), src = location.origin + '/assets/logo/alterx-mark-black.png';
    return `<table cellpadding="0" cellspacing="0" style="font-family:Chillax,Helvetica,Arial,sans-serif;color:#090B0A"><tr><td style="padding-right:12px;vertical-align:top"><img src="${src}" width="24" height="20" alt="AlterX"></td><td style="font-size:14px;line-height:1.5"><b style="font-weight:500">${n}</b> · ${r}, AlterX<br><span style="color:#58635D">alterx.dev · ${e}</span></td></tr></table>`;
  };
  const draw = () => { $('#sigOut').innerHTML = html(); };
  ['#sgN', '#sgR', '#sgE'].forEach(s => $(s).addEventListener('input', draw));
  $('#sgCopy').addEventListener('click', () => copy(html(), 'Signature HTML'));
  draw();

  const v = $('#reel video');
  $('#reelPlay').addEventListener('click', () => { v.preload = 'auto'; v.play().catch(() => { }); v.scrollIntoView({ block: 'nearest', behavior: AX.reduce ? 'auto' : 'smooth' }); });
})();
