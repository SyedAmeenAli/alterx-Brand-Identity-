/* Colour page: palette, proportion, tokens, contrast, app palette. All values come from data.js. */
(function () {
  const { $, $$, copy, lum, ratio } = AX, D = window.AXDATA;
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const hsl = h => { let [r, g, b] = rgb(h).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let H = 0, S = 0;
    if (mx !== mn) { const d = mx - mn; S = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); H = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H *= 60; }
    return `${Math.round(H)} ${Math.round(S * 100)}% ${Math.round(l * 100)}%`; };
  const on = h => lum(h) > .18 ? '#090B0A' : '#F5F6F3';
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  $('#pal').innerHTML = D.palette.map(([n, h, u], i) => `<button class="sw ${i < 2 ? 'k' : ''} ${h === '#F5F6F3' || h === '#FFFFFF' ? 'ln' : ''}" data-copy="${h}" style="background:${h};color:${on(h)}" aria-label="${n}, ${h}. Copy hex">
    <b>${n}</b><div><p class="u">${u}</p><div class="v"><span>${h}</span><span>RGB ${rgb(h).join(' ')}</span><span>HSL ${hsl(h)}</span></div></div></button>`).join('');

  const hexOf = n => D.palette.find(p => p[0] === n)[1];
  $('#prop').innerHTML = D.proportion.map(([n, p]) => { const h = hexOf(n); return `<div style="flex:${p};background:${h};color:${h === '#35EFC0' ? '#090B0A' : on(h)}" title="${n} ${p}%"><b>${p}%</b><span>${n}</span></div>`; }).join('');

  const v = t => '--' + t.replace('/', '-');
  const cell = h => `<button class="chip" data-copy="${h}"><span class="dot" style="background:${h}"></span>${h}</button>`;
  $('#tokT tbody').innerHTML = D.tokens.map(t => `<tr><td>${t[0]}</td><td><button class="chip" data-copy="var(${v(t[0])})" data-msg="${v(t[0])}">${v(t[0])}</button></td><td>${cell(t[1])}</td><td>${cell(t[2])}</td></tr>`).join('');
  $('#cpCss').addEventListener('click', () => copy(D.files.css, 'CSS tokens'));

  const pairs = [['Ink', 'Paper'], ['Muted', 'Paper'], ['Mint ink', 'Paper'], ['Mint', 'Paper'], ['Paper', 'Ink'], ['Mid', 'Ink'], ['Mint', 'Ink'], ['Mint', 'Graphite'], ['Ink', 'Mint']];
  const named = Object.fromEntries(D.palette.map(p => [p[0], p[1]])); named.Muted = '#58635D';
  const badge = (ok, t) => `<span class="badge ${ok ? 'ok' : ''}">${ok ? 'Pass' : 'Fail'}${t ? ' ' + t : ''}</span>`;
  $('#conT tbody').innerHTML = pairs.map(([a, b]) => { const r = ratio(named[a], named[b]);
    return `<tr><td><span class="dot" style="background:${named[a]}"></span>${a} <code class="muted">${named[a]}</code></td><td><span class="dot" style="background:${named[b]}"></span>${b} <code class="muted">${named[b]}</code></td><td class="num"><b>${r.toFixed(2)}:1</b></td><td>${badge(r >= 4.5, r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : '')}</td><td>${badge(r >= 3, r >= 4.5 ? 'AAA' : r >= 3 ? 'AA' : '')}</td></tr>`; }).join('');

  // pair checker
  const opts = Object.entries(named).map(([n, h]) => `<option value="${h}">${n} · ${h}</option>`).join('');
  $('#cFg').innerHTML = opts; $('#cBg').innerHTML = opts; $('#cFg').value = '#090B0A'; $('#cBg').value = '#F5F6F3';
  const nameOf = h => Object.keys(named).find(k => named[k] === h);
  const check = () => { const f = $('#cFg').value, b = $('#cBg').value, r = ratio(f, b), P = $('#cPrev');
    P.style.background = b; P.style.color = f; $('#cRatio').textContent = r.toFixed(2) + ':1'; $('#cLab').textContent = `${nameOf(f)} on ${nameOf(b)}`;
    const rows = [[r >= 4.5, 'Body text, AA (4.5:1)'], [r >= 7, 'Body text, AAA (7:1)'], [r >= 3, 'Large text and icons (3:1)']];
    $('#cRes').innerHTML = rows.map(([ok, t]) => `<div class="check ${ok ? 'ok' : 'bad'}"><i></i><span>${ok ? 'Passes' : 'Fails'}: ${t}</span></div>`).join('');
  };
  ['#cFg', '#cBg'].forEach(s => $(s).addEventListener('change', check));
  $('#cSwap').addEventListener('click', () => { const a = $('#cFg').value; $('#cFg').value = $('#cBg').value; $('#cBg').value = a; check(); });
  check();

  $('#appPal').innerHTML = D.app.map(([n, h, css]) => `<button data-copy="${h}" aria-label="${n}, ${h}. Copy hex"><i style="background:${h}"></i><span><b>${n}</b><br><code>${h} · ${css}</code></span></button>`).join('');
})();
