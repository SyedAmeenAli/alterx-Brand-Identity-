/* Home: the living mark, large, and the chapter index. */
(function () {
  const { $, reduce } = AX, D = window.AXDATA;
  const hero = $('#hero');
  try { AX.liveMark($('#heroMark'), hero, { size: .62, follow: .16 }); } catch (e) { }
  $('#idx').innerHTML = D.pages.map(([s, t, ph, line], i) => `<a href="/${s}/" class="${i < 2 || i > 4 ? 'big' : ''}">
    <div class="im"><img src="/assets/photo/${ph}.jpg" alt="" loading="${i < 2 ? 'eager' : 'lazy'}"></div>
    <div class="meta"><span class="lab">${String(i + 1).padStart(2, '0')}</span><span class="lab">${s === 'downloads' ? 'Files' : 'Chapter'}</span></div>
    <h3>${t}</h3><p>${line}</p></a>`).join('');
})();
