/* Downloads page: everything is listed from data.js, which the build writes. */
(function () {
  const { $, $$, copy } = AX, D = window.AXDATA;
  const L = D.logos;
  if (D.kitMB) $('#kitSize').textContent = D.kitMB + ' MB';
  $('#kitFacts').innerHTML = `<div><b>${Object.keys(L).length}</b><span>logo files</span></div><div><b>${D.photos.length}</b><span>photos</span></div><div><b>3</b><span>token formats</span></div><div><b>1</b><span>reel</span></div>`;

  const logo = [
    ['alterx-lockup-glass.png', 'Horizontal · glass', '#090B0A'], ['alterx-lockup-black.png', 'Horizontal · black', '#F5F6F3'], ['alterx-lockup-white.png', 'Horizontal · white', '#171D19'],
    ['alterx-stacked-glass.png', 'Stacked · glass', '#090B0A'], ['alterx-stacked-black.png', 'Stacked · black', '#F5F6F3'], ['alterx-stacked-white.png', 'Stacked · white', '#171D19'],
    ['alterx-mark-glass.png', 'Mark · glass', '#090B0A'], ['alterx-mark-black.png', 'Mark · black', '#F5F6F3'], ['alterx-mark-white.png', 'Mark · white', '#171D19'],
    ['alterx-wordmark-paper-mint.png', 'Wordmark · paper, mint X', '#090B0A'], ['alterx-wordmark-ink.png', 'Wordmark · ink', '#F5F6F3'], ['alterx-app-icon-1024.png', 'App icon · 1024', '#E6E9E7'], ['alterx-app-mark.png', 'App mark · small', '#191919'],
  ];
  $('#logoFiles').innerHTML = logo.map(([f, n, bg]) => { const s = L[f] || [0, 0], u = '/assets/logo/' + f;
    return `<div class="file"><div class="pv ${bg === '#F5F6F3' ? 'ln' : ''}" style="background:${bg}"><img src="${u}" alt="" loading="lazy" ${f.includes('app-icon') ? 'style="border-radius:22.5%"' : ''}></div>
    <div class="meta"><b>${n}</b><span>PNG · ${s[0]} × ${s[1]}</span></div><div class="row"><a class="btn sm" href="${u}" download>Download</a><button class="btn sm" data-copy="${location.origin + u}" data-msg="Link">Copy link</button></div></div>`; }).join('');

  const files = { css: ['alterx-tokens.css', D.files.css], json: ['alterx-tokens.json', D.files.json], tailwind: ['alterx.tailwind.js', D.files.tailwind] };
  let cur = 'css';
  const show = k => { cur = k; $('#tokOut').textContent = files[k][1]; $('#tokDl').href = '/downloads/tokens/' + files[k][0]; $('#tokDl').setAttribute('download', files[k][0]); $$('#tokList button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === k))); };
  $$('#tokList button').forEach(b => b.addEventListener('click', () => show(b.dataset.v)));
  $('#tokCopy').addEventListener('click', () => copy(files[cur][1], files[cur][0]));
  show('css');

  $('#fontList').innerHTML = D.fonts.map(([n, w, use, by, lic, url]) => `<div class="font"><span class="lab">${use}</span><div class="sp" style="font-family:'${n}';font-weight:500;${n === 'Azeret Mono' ? 'font-size:clamp(34px,3.6vw,52px);' : ''}">${n}</div>
    <dl><dt>Weights</dt><dd class="num">${w}</dd><dt>Foundry</dt><dd>${by}</dd><dt>Licence</dt><dd>${lic}</dd></dl><a class="btn sm" href="${url}" target="_blank" rel="noopener">Get ${n} ↗</a></div>`).join('');

  const credit = Object.fromEntries(D.credits.map(c => [c[0], c]));
  $('#photoList').innerHTML = D.photos.map(n => { const c = credit[n], name = c ? c[1] : 'Grade · ' + n.replace('grade-', ''), big = n.startsWith('grade-') ? '900' : '1800';
    return `<div class="photo"><a href="/assets/photo/${n}.jpg" download="alterx-${n}.jpg"><img src="/assets/photo/${n}-t.jpg" data-src="/assets/photo/${n}.jpg" alt="${name}" loading="lazy"><div><b>${name}</b><span>JPG · ${big} px</span></div></a></div>`; }).join('');
  $$('#photoList img').forEach(i => AX.whenSeen(i, () => { i.src = i.dataset.src; }));
  $('#cred').innerHTML = D.credits.map(c => `<li>${c[1]} <span>by</span> <a class="link" href="https://unsplash.com/photos/${c[3]}" target="_blank" rel="noopener">${c[2]}</a></li>`).join('');
})();
