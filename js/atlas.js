/* Syntropy Earth -- India Climate Health Atlas, the place page.
   Added 18 December 2026. Reads places.json (56 places, one value a day,
   1 January to 16 November 2026) from the folder named in data-src on
   #a-root, and draws: the place sentence, six figures, the year by month,
   a calendar of days, the year-by-year count and ten cities side by side.
   Counting rules are written on the page under "How far to trust this page". */
(function () {
const root = document.getElementById('a-root');
if (!root) return;
const DOTS = {"lat0":37.25,"lon0":68.0,"step":0.5,"rows":["000000000000000000000000000000000000000000000000000000000000","000000000000111100000000000000000000000000000000000000000000","000000000011111110000000000000000000000000000000000000000000","000000000001111111100111100000000000000000000000000000000000","000000000000111111111111100000000000000000000000000000000000","000000000000111111111111100000000000000000000000000000000000","000000000001111111111111000000000000000000000000000000000000","000000000000111111111110000000000000000000000000000000000000","000000000000111111111110000000000000000000000000000000000000","000000000000001111111111000000000000000000000000000000000000","000000000000000111111000000000000000000000000000000000000000","000000000000001111111100000000000000000000000000000000000000","000000000000001111111110000000000000000000000000000000000000","000000000000011111111111100000000000000000000000000000000000","000000000000111111111111111000000000000000000000000000000000","000000000001111111111111100000000000000000000000000000000000","000000000001111111111111100000000000000000000000000000001000","000000000111111111111111100000000000000000000000000011111100","000000000111111111111111111000000000000000000000000111111110","000001011111111111111111111110000000000001000000111111111110","000011111111111111111111111111111100000001000000011111111010","000011111111111111111111111111111111000001110111111111100000","000001111111111111111111111111111111111110111111111111100000","000001111111111111111111111111111111111110001111111111100000","000000111111111111111111111111111111111111000111111111000000","000000011111111111111111111111111111111110000000011111000000","000101111111111111111111111111111111111111000000111110000000","011111111111111111111111111111111111111111000001111000000000","001111111111111111111111111111111111111111000001011000000000","000001111111111111111111111111111111111111000000011000000000","001111111111111111111111111111111111111111100000001000000000","000111111011111111111111111111111111111100100000000000000000","000011111011111111111111111111111111110000000000000000000000","000000100011111111111111111111111111110000000000000000000000","000000000011111111111111111111111111110000000000000000000000","000000000011111111111111111111111111000000000000000000000000","000000000011111111111111111111111100000000000000000000000000","000000000011111111111111111111111100000000000000000000000000","000000000011111111111111111111111000000000000000000000000000","000000000001111111111111111111100000000000000000000000000000","000000000001111111111111111111000000000000000000000000000000","000000000001111111111111111110000000000000000000000000000000","000000000001111111111111111000000000000000000000000000000000","000000000000111111111111101000000000000000000000000000000000","000000000000111111111111100000000000000000000000000000000000","000000000000011111111111100000000000000000000000000000000000","000000000000011111111111100000000000000000000000000000000000","000000000000001111111111100000000000000000000000000000000000","000000000000001111111111100000000000000000000000001000000000","000000000000001111111111100000000000000000000000000000000000","000000000000000111111111100000000000000000000000000000000000","000000000000000111111111000000000000000000000000000000000000","000000000000000011111111000000000000000000000000000000000000","000000000000000011111111000000000000000000000000010000000000","000000000000000001111110000000000000000000000000000000000000","000000000000000001111110000000000000000000000000000000000000","000000000000000001111100000000000000000000000000000000000000","000000000000000000111000000000000000000000000000000000000000","000000000000000000010000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000000000000000","000000000000000000000000000000000000000000000000000000000000"]};
const MN = ['January','February','March','April','May','June','July','August','September','October','November'];
const MS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov'];
const WD = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const D0 = Date.UTC(2026, 0, 1), ND = 320;
const DAYS = [...Array(ND)].map((_, i) => { const d = new Date(D0 + i * 864e5); return { i, m: d.getUTCMonth(), d: d.getUTCDate(), wd: d.getUTCDay() }; });
const $ = id => document.getElementById(id);
const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
const deg = x => f1(x) + '\u00B0C';
const days = n => n + (n === 1 ? ' day' : ' days');
const nights = n => n + (n === 1 ? ' night' : ' nights');
const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-');
const AIR = [[30,'a1','Good'],[60,'a2','Satisfactory'],[90,'a3','Moderate'],[120,'a4','Poor'],[250,'a5','Very poor'],[1e9,'a6','Severe']];
const TOP = [['Bengaluru','plateau'],['Chennai','coast'],['Kolkata','coast'],['Mumbai','coast'],['New Delhi','north'],['Bhopal','inland'],['Ahmedabad','inland'],['Kota','inland'],['Kochi','coast'],['Lucknow','north']];
let P = [], cur = null, lens = 'heat', month = null, day = null;

function val(a, i, div) { const v = a[i]; return v <= -900 ? null : v / div; }
function airCat(pm) { if (pm == null) return null; for (const a of AIR) if (pm <= a[0]) return a; }
function heatCat(p, i) {
  const h = val(p.h, i, 10), w = val(p.w, i, 10);
  const hot = !p.hold && h != null && h >= p.own, forty = h != null && h >= 40, st = w != null && w >= 31;
  if ((hot || forty) && st) return 'both'; if (st) return 'sticky'; if (forty) return 'forty'; if (hot) return 'hot'; return 'usual';
}
const LENS = {
  heat: { cat: heatCat, v: (p, i) => val(p.h, i, 10), order: ['usual','hot','forty','sticky','both'], flag: c => c !== 'usual',
    legend: p => [['usual','An ordinary day','for ' + p.n + '.'],
      ['hot','Hot for here','The afternoon reached ' + deg(p.own) + ' or more. Only 5 days in 100 used to be that hot in ' + p.n + '.'],
      ['forty','40\u00B0C or more','The level at which India starts to call a heatwave on the plains.'],
      ['sticky','Sticky heat','Heat and damp air together reached the level where hard outdoor work needs long breaks, even in shade.'],
      ['both','Hot and sticky','The two together. The hardest kind of day for the body.']].filter(l => !(p.hold && l[0] === 'hot')) },
  night: { cat: (p, i) => { const l = val(p.l, i, 10); return l == null ? 'none' : (l >= p.nown ? 'hot' : 'usual'); }, v: (p, i) => val(p.l, i, 10), order: ['usual','hot','none'], flag: c => c === 'hot',
    legend: p => [['usual','An ordinary night','for ' + p.n + '.'],
      ['hot','A warm night','It never got cooler than ' + deg(p.nown) + '. Only 5 nights in 100 used to stay that warm in ' + p.n + '.']] },
  air: { cat: (p, i) => { const a = p.pm ? airCat(val(p.pm, i, 1)) : null; return a ? a[1] : 'none'; }, v: (p, i) => p.pm ? val(p.pm, i, 1) : null, order: ['a1','a2','a3','a4','a5','a6','none'], flag: c => ['a4','a5','a6'].includes(c),
    legend: p => AIR.map((a, k) => [a[1], a[2], k === 0 ? 'Fine dust at 30 or less.' : (k === 5 ? 'Fine dust above 250.' : 'Fine dust from ' + (AIR[k - 1][0] + 1) + ' to ' + a[0] + '.')]).concat([['none','No reading','The monitor did not report enough hours that day.']]) }
};
const idxOfMonth = m => DAYS.filter(d => d.m === m).map(d => d.i);
function count(p, fn) { let n = 0; for (let i = 0; i < ND; i++) if (fn(i)) n++; return n; }
function stat(p) {
  const raw = count(p, i => val(p.h, i, 10) >= p.own);
  return { raw, hot: p.hold ? null : raw, f: count(p, i => val(p.h, i, 10) >= 40),
    st: count(p, i => { const w = val(p.w, i, 10); return w != null && w >= 31; }),
    wn: count(p, i => { const l = val(p.l, i, 10); return l != null && l >= p.nown; }),
    pmn: p.pm ? count(p, i => val(p.pm, i, 1) != null) : 0,
    pm: p.pm ? count(p, i => { const v = val(p.pm, i, 1); return v != null && v > 90; }) : 0 };
}

function drawQuick() { $('a-quick').innerHTML = TOP.filter(t => P.find(p => p.n === t[0])).map(t => `<button class="a-chip" data-n="${t[0]}" aria-pressed="${!!cur && cur.n === t[0]}">${t[0]}</button>`).join(''); }
$('a-quick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const p = P.find(x => x.n === b.dataset.n); if (p) choose(p); } });

function drawMap() {
  const s = DOTS, sx = 300 / ((s.rows[0].length) * s.step), k = sx * s.step; let g = '';
  s.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '1') g += `<circle class="a-land" cx="${(x * k + k / 2).toFixed(1)}" cy="${(y * k + k / 2).toFixed(1)}" r="${(k * .36).toFixed(2)}"/>`; });
  const xy = p => [((p.lo - s.lon0 + s.step / 2) / s.step * k), ((s.lat0 + s.step / 2 - p.la) / s.step * k)];
  P.forEach((p, j) => { const [x, y] = xy(p); g += `<circle class="a-pl${p === cur ? ' on' : ''}" data-j="${j}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${p === cur ? 4.2 : 2.6}"><title>${p.n}</title></circle>`; });
  if (cur) { const [x, y] = xy(cur); const right = x < 200; g += `<circle class="a-ring" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/><text class="a-maplabel" x="${(x + (right ? 12 : -12)).toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="${right ? 'start' : 'end'}">${cur.n}</text>`; }
  $('a-map').innerHTML = g;
}
$('a-map').addEventListener('click', e => { const j = e.target.getAttribute && e.target.getAttribute('data-j'); if (j != null) choose(P[+j]); });

function drawHead() {
  const p = cur, x = p.x;
  let s = p.hold ? `In <b>${p.n}</b>, the count of days hotter than ${p.n} is used to is <b class="a-k">being checked</b>. Two weather records disagree for 2026: one counts ${x.raw} days, the other ${p.chk}. No number is shown until a weather station settles it.`
        : x.hot ? `In <b>${p.n}</b>, <b class="a-k">${days(x.hot)}</b> in 2026 were hotter than ${p.n} is used to. A usual year has about ${p.usual}.`
               : `In <b>${p.n}</b>, no day in 2026 was hotter than ${p.n} is used to. A usual year has about ${p.usual}.`;
  if (x.f) s += ` <b class="a-k">${days(x.f)}</b> reached 40\u00B0C or more.`;
  s += x.st ? ` <b class="a-k">${days(x.st)}</b> had sticky heat, when heat and damp air together make hard outdoor work unsafe without long breaks.` : ` No day reached the sticky-heat level.`;
  if (p.pm) s += ` The air was poor or worse on <b class="a-k">${x.pm} of ${x.pmn}</b> measured days.`;
  const meta = [p.s]; if (p.el != null) meta.push(p.el.toLocaleString('en-IN') + ' m above the sea'); meta.push(Math.abs(p.la).toFixed(2) + '\u00B0 N, ' + p.lo.toFixed(2) + '\u00B0 E');
  $('a-placehead').innerHTML = `<h2>${p.n}</h2><span class="a-where">${meta.join(' \u00B7 ')}</span><p class="a-say">${s}</p>`;
}
function drawTiles() {
  const p = cur, x = p.x; let hi = -99, hd = 0; for (let i = 0; i < ND; i++) { const h = val(p.h, i, 10); if (h != null && h > hi) { hi = h; hd = i; } }
  const T = [
    ['', 'Hottest day', deg(hi), `${DAYS[hd].d} ${MN[DAYS[hd].m]}`],
    p.hold ? ['', 'Days hot for here', '<small>Being checked</small>', `Our record counts ${x.raw}. NASA's record counts ${p.chk}. Neither is shown as the answer yet.`]
           : ['hot', 'Days hot for here', x.hot, `${deg(p.own)} or more, ${p.n}'s own line. A usual year has about ${p.usual}.`],
    ['forty', 'Days at 40\u00B0C or more', x.f, 'India\u2019s heatwave level for the plains.'],
    ['sticky', 'Sticky-heat days', x.st, 'Heat and damp air together at the level where hard outdoor work needs long breaks.'],
    ['hot', 'Warm nights', x.wn, `Nights that never got cooler than ${deg(p.nown)}. A usual year has about ${p.nusual}.`]];
  if (p.pm) T.push(['a4', 'Days of poor air', `${x.pm} <small>of ${x.pmn}</small>`, `Poor, very poor or severe at the monitor at ${p.aq.n.split(',')[0]}, ${Math.round(p.aq.km)} km away.`]);
  else T.push(['', 'Air', '<small>Not joined yet</small>', 'No public air monitor with 2026 readings is linked to this place yet.']);
  $('a-tiles').innerHTML = T.map(t => `<div class="a-tile"><div class="a-lab">${t[0] ? `<i class="a-dot a-c-${t[0]}"></i>` : ''}${t[1]}</div><div class="a-num">${t[2]}</div><div class="a-why">${t[3]}</div></div>`).join('');
}
function drawMonths() {
  const p = cur, L = LENS[lens]; let h = '';
  for (let m = 0; m < 11; m++) {
    const ix = idxOfMonth(m), c = {}; ix.forEach(i => { const k = L.cat(p, i); c[k] = (c[k] || 0) + 1; });
    const fl = ix.filter(i => L.flag(L.cat(p, i))).length;
    const seg = L.order.filter(k => c[k]).map(k => `<i class="a-c-${k}" style="height:${c[k] * 4.6}px${k === 'none' ? ';background:repeating-linear-gradient(45deg,rgba(21,27,30,.18) 0 2px,transparent 2px 5px)' : ''}"></i>`).join('');
    h += `<button class="a-mbtn" data-m="${m}" aria-pressed="${m === month}" aria-label="${MN[m]}: ${fl} flagged days"><span class="a-cnt">${fl || ''}</span><span class="a-stack">${seg}</span><span class="a-mn">${MS[m]}</span></button>`;
  }
  $('a-months').innerHTML = h;
  $('a-legend').innerHTML = L.legend(p).map(l => `<div><i class="a-dot a-c-${l[0]}"></i><span><b>${l[1]}.</b> ${l[2]}</span></div>`).join('')
    + (lens === 'air' && p.pm ? `<div><span class="a-sub" style="font-size:13.5px">Fine dust (PM2.5) is counted in micrograms in a cubic metre of air, averaged over the day. India's daily limit is 60. The names are the Central Pollution Control Board's, for fine dust alone.</span></div>` : '');
}
$('a-months').addEventListener('click', e => { const b = e.target.closest('.a-mbtn'); if (b) { month = +b.dataset.m; day = null; drawMonths(); drawDetail(); } });

function bestMonth() { const p = cur, L = LENS[lens]; let b = 0, bn = -1, bt = -1e9; for (let m = 0; m < 11; m++) { const ix = idxOfMonth(m); const n = ix.filter(i => L.flag(L.cat(p, i))).length; const vs = ix.map(i => L.v(p, i)).filter(v => v != null); const t = vs.length ? vs.reduce((a, x) => a + x, 0) / vs.length : -1e9; if (n > bn || (n === bn && t > bt)) { b = m; bn = n; bt = t; } } return b; }
function drawDetail() {
  const p = cur, L = LENS[lens];
  if (lens === 'air' && !p.pm) { $('a-detail').innerHTML = `<h3>No air readings joined for ${p.n} yet</h3><p>Air on this page comes from the pollution control boards' own monitors, through a public archive. 32 of the 56 places have one within 15 km with readings for 2026. Try Bengaluru, New Delhi, Chennai, Kolkata or Mumbai.</p>`; $('a-years').innerHTML = ''; return; }
  const ix = idxOfMonth(month), vs = ix.map(i => L.v(p, i)).filter(v => v != null), avg = vs.length ? vs.reduce((a, x) => a + x, 0) / vs.length : null;
  const fl = ix.filter(i => L.flag(L.cat(p, i))).length, part = month === 10 ? ' (1st to 16th)' : '';
  let line = '';
  if (lens === 'heat') line = `Afternoon highs averaged <b>${deg(avg)}</b>. A usual ${MN[month]} in ${p.n} averages ${deg(p.norm[month])}. <b>${days(fl)}</b> of ${ix.length} crossed a line.`;
  if (lens === 'night') line = `The coolest point of the night averaged <b>${deg(avg)}</b>. <b>${nights(fl)}</b> of ${ix.length} never got cooler than ${deg(p.nown)}.`;
  if (lens === 'air') line = avg == null ? `The monitor reported no full days this month.` : `Fine dust averaged <b>${Math.round(avg)}</b> on the ${vs.length} measured days. India's daily limit is 60. <b>${days(fl)}</b> were poor or worse.`;
  if (day == null || DAYS[day].m !== month) { let b = ix[0], bv = -1e9; ix.forEach(i => { const v = L.v(p, i); if (v != null && v > bv) { bv = v; b = i; } }); day = b; }
  const first = (DAYS[ix[0]].wd + 6) % 7;
  let cal = ['M','T','W','T','F','S','S'].map(x => `<div class="a-wd">${x}</div>`).join('') + '<div></div>'.repeat(first);
  ix.forEach(i => { const v = L.v(p, i), c = L.cat(p, i); cal += `<button class="a-c-${c}" data-i="${i}" aria-pressed="${i === day}" aria-label="${DAYS[i].d} ${MN[month]}"><span class="a-dn">${DAYS[i].d}</span><span class="a-v">${v == null ? '\u00B7' : Math.round(v)}</span></button>`; });
  let rows = [];
  if (lens === 'air') { const c = {}; ix.forEach(i => { const k = L.cat(p, i); c[k] = (c[k] || 0) + 1; }); rows = AIR.filter(a => c[a[1]]).map(a => [a[2], c[a[1]], 'a-c-' + a[1]]); if (c.none) rows.push(['No reading', c.none, 'a-c-usual']); }
  else { const lo = Math.floor(Math.min(...vs) / 2) * 2, hi = Math.floor(Math.max(...vs) / 2) * 2; for (let b = hi; b >= lo; b -= 2) { const n = vs.filter(v => v >= b && v < b + 2).length; if (n) rows.push([`${b} to ${b + 1}.9\u00B0C`, n, '']); } }
  const mx = Math.max(...rows.map(r => r[1]), 1);
  const bars = rows.map(r => `<div class="a-row"><span>${r[0]}</span><span><span class="a-bar ${r[2]}" style="width:${Math.max(3, r[1] / mx * 100)}%"></span></span><span class="a-n">${lens === 'night' ? nights(r[1]) : days(r[1])}</span></div>`).join('');
  $('a-detail').innerHTML = `<h3>${MN[month]} 2026 in ${p.n}${part}</h3><p>${line}</p>
   <div class="a-two"><div><div class="a-cal" id="a-cal">${cal}</div><p class="a-sub">${lens === 'heat' ? 'The number is the afternoon high in \u00B0C.' : lens === 'night' ? 'The number is the coolest point of the night in \u00B0C.' : 'The number is fine dust for the day.'} Tap a day.</p></div>
   <div><div class="a-day" id="a-day"></div><span class="a-lab a-gap">${lens === 'air' ? 'How many days at what level' : lens === 'night' ? 'How many nights at what temperature' : 'How many days at what temperature'}</span><div class="a-bars">${bars}</div></div></div>`;
  drawDay(); drawYears();
}
$('a-detail').addEventListener('click', e => { const b = e.target.closest('#a-cal button'); if (b) { day = +b.dataset.i; document.querySelectorAll('#a-cal button').forEach(x => x.setAttribute('aria-pressed', x === b)); drawDay(); } });
function drawDay() {
  const p = cur, i = day, d = DAYS[i], h = val(p.h, i, 10), l = val(p.l, i, 10), rh = val(p.rh, i, 1), w = val(p.w, i, 10), pm = p.pm ? val(p.pm, i, 1) : null, c = heatCat(p, i), a = airCat(pm);
  const V = { usual: `An ordinary day for ${p.n}.`, hot: `Hotter than ${p.n} is used to.`, forty: `A day at 40\u00B0C or more.`, sticky: `A sticky-heat day.`, both: `Hot and sticky. The hardest kind of day.` };
  let v = V[c]; if (l != null && l >= p.nown) v += ' The night stayed warm too.';
  $('a-day').innerHTML = `<span class="a-lab">${WD[d.wd]} ${d.d} ${MN[d.m]}</span><div class="a-verdict"><i class="a-dot a-c-${c}"></i>${v}</div>
   <dl><dt>Afternoon high</dt><dd>${h == null ? 'no reading' : deg(h)}</dd><dt>Coolest at night</dt><dd>${l == null ? 'no reading' : deg(l)}</dd><dt>Humidity</dt><dd>${rh == null ? 'no reading' : rh + '%'}</dd>
   <dt>Sticky-heat level</dt><dd>${w == null ? 'no estimate this day' : f1(w) + (w >= 31 ? ' (over the line of 31)' : ' (line is 31)')}</dd>
   <dt>Air, fine dust</dt><dd>${p.pm ? (pm == null ? 'no reading' : Math.round(pm) + ', ' + a[2]) : 'not joined yet'}</dd></dl>`;
}
function ord(n) { return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); }
function drawYears() {
  const p = cur; if (lens === 'air') { $('a-years').innerHTML = ''; return; }
  if (lens === 'heat' && p.hold) { $('a-years').innerHTML = `<p class="a-sub">The year-by-year count for ${p.n} is held back while its 2026 count is checked.</p>`; return; }
  const a = lens === 'heat' ? p.yc : p.nyc, u = lens === 'heat' ? p.usual : p.nusual, mx = Math.max(...a, 1), W = 480, H = 96, bw = W / 24;
  let g = ''; a.forEach((n, k) => { const hh = n / mx * (H - 26); g += `<rect class="a-yb${k === 23 ? ' now' : ''}" x="${(k * bw + 2).toFixed(1)}" y="${(H - 14 - hh).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${Math.max(hh, 1).toFixed(1)}" rx="2"><title>${2003 + k}: ${n}</title></rect>`; });
  const uy = H - 14 - u / mx * (H - 26);
  g += `<line class="a-yl" x1="0" x2="${W}" y1="${uy.toFixed(1)}" y2="${uy.toFixed(1)}"/><text class="a-yt" x="2" y="${H - 2}">2003</text><text class="a-yt" x="${W - 2}" y="${H - 2}" text-anchor="end">2026</text><text class="a-yt" x="${W / 2}" y="${H - 2}" text-anchor="middle">2014</text>`;
  const rank = a.filter(n => n > a[23]).length + 1;
  $('a-years').innerHTML = `<span class="a-lab">${lens === 'heat' ? 'Days hot for here' : 'Warm nights'}, every year since 2003 (to 16 November each year)</span><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Count for each year from 2003 to 2026">${g}</svg>
   <p class="a-sub">2026 is the orange bar: ${a[23]}, the ${rank === 1 ? 'highest' : ord(rank) + ' highest'} of the 24 years. The dotted line is a usual year, about ${u}.</p>`;
}

function stripe(p) {
  let g = '', i = 0; while (i < ND) { const c = heatCat(p, i); let j = i; while (j < ND && heatCat(p, j) === c) j++; g += `<rect class="a-c-${c}" x="${i}" y="0" width="${j - i + 0.05}" height="10"/>`; i = j; }
  return `<svg class="a-stripe" viewBox="0 0 ${ND} 10" preserveAspectRatio="none" role="img" aria-label="${p.n}: ${p.x.f} days at 40 degrees or more, ${p.x.st} sticky-heat days${p.hold ? '' : ', ' + p.x.hot + ' days hot for ' + p.n}">${g}</svg>`;
}
function drawSide() {
  const G = [['coast','On the coast'],['north','Northern plains'],['inland','West and centre, inland'],['plateau','Southern plateau']];
  const T = TOP.map(t => { const p = P.find(x => x.n === t[0]); return p ? { p, g: t[1] } : null; }).filter(Boolean);
  const axis = `<div class="a-side-axis"><div class="a-axis" aria-hidden="true">${MS.map(m => `<span>${m.charAt(0)}</span>`).join('')}</div></div>`;
  $('a-side').innerHTML = G.map(g => `<div class="a-grp"><span class="a-lab">${g[1]}</span>${T.filter(t => t.g === g[0]).map(t => `<div class="a-srow"><span class="a-nm"><a href="#${slug(t.p.n)}">${t.p.n}</a></span>${stripe(t.p)}<span class="a-ct">${t.p.x.f} at 40\u00B0C \u00B7 ${t.p.x.st} sticky \u00B7 ${t.p.hold ? 'hot for here being checked' : t.p.x.hot + ' hot for here'}</span></div>`).join('')}</div>`).join('') + axis;
  const r = (g, k) => { const a = T.filter(t => t.g === g).map(t => t.p.x[k]); const lo = Math.min(...a), hi = Math.max(...a); return lo === hi ? '' + lo : lo + ' to ' + hi; };
  const coast40 = Math.max(...T.filter(t => t.g === 'coast').map(t => t.p.x.f)), bl = T.find(t => t.g === 'plateau').p;
  $('a-finding').innerHTML = `<p><b>On the coast</b>, ${coast40 === 0 ? 'no city reached 40\u00B0C on a single day' : 'the cities had ' + r('coast', 'f') + ' days at 40\u00B0C'}, and they had ${r('coast', 'st')} days of sticky heat.</p>
   <p><b>On the northern plains</b>, people got both, one after the other: ${r('north', 'f')} days at 40\u00B0C or more, then ${r('north', 'st')} sticky days in the rains.</p>
   <p><b>Inland in the west and centre</b>, the heat was dry: ${r('inland', 'f')} days at 40\u00B0C or more.</p>
   <p><b>${bl.n}</b> had ${bl.x.f === 0 && bl.x.st === 0 ? 'neither' : bl.x.f + ' and ' + bl.x.st}, and still had ${days(bl.x.hot)} hotter than it is used to.</p>
   <p>One number for all of India would be wrong for every one of them.</p>`;
}
function drawTrust() {
  const p = cur, s = p.st; const L = [];
  if (p.hold) L.push(`<b>${p.n}'s count of hot-for-here days is held back.</b> Our record counts ${p.x.raw} such days in 2026. NASA's independent daily record counts ${p.chk}. A gap that wide means one of the two is wrong for this place, so the page shows neither as the answer. The count returns once 2026 weather-station files are published and settle it.`);
  if (s.b != null) { const lowhigh = s.b < 0 ? 'lower' : 'higher';
    L.push(Math.abs(s.b) < 0.05 ? `<b>${p.n}'s afternoon highs</b> were checked against the weather station at ${s.n}, ${s.km} km away. Through 2024 and 2025 our source matched it on average, so nothing is adjusted.`
      : `<b>${p.n}'s afternoon highs</b> were checked against the weather station at ${s.n}, ${s.km} km away. Through 2024 and 2025 our source read ${f1(Math.abs(s.b))}\u00B0C ${lowhigh} than the station on average, so every high on this page is ${s.b < 0 ? 'raised' : 'lowered'} by ${f1(Math.abs(s.b))}\u00B0C.`); }
  else L.push(`<b>${p.n} has no weather station within 30 km</b> in the public station files (the nearest is ${s.n}, ${s.km} km away). The highs here are not adjusted and may read low on the hottest days.`);
  L.push(`<b>Afternoon highs</b> come from a public daily record on a 5 km grid (CHIRTS-ERA5, Climate Hazards Center, University of California). We compared it with 194 Indian weather stations for every day of 2024. On average it matched to within 0.2\u00B0C. On the hottest days it read about 1.1\u00B0C low, which is why each place is tied to its own station.`);
  L.push(`<b>"Hot for here"</b> means as hot as the hottest 5 days in 100 that this place saw from 2003 to 2020. It is a way of comparing a place with itself. It is not a medical threshold.`);
  L.push(`<b>A second check on every place.</b> We counted the hot-for-here days of 2026 again from NASA's independent daily record. For 51 of the 56 places the two counts are within 15 days of each other, and the usual gap is 5 days.${p.hold ? '' : ` For ${p.n}, our record counts ${p.x.hot} and NASA's counts ${p.chk}.`} The five places that differ by more (Guwahati, Hyderabad, Mangaluru, Mumbai, Panaji) show no count until station files settle it. The 40\u00B0C and sticky-heat counts have not had this second check yet.`);
  L.push(`<b>Why every place has its own line.</b> No single temperature marks a heatwave everywhere. C40 Cities' 2026 workbook on communicating extreme heat asks each city to say which temperatures are no longer normal there. "Hot for here" does that for every place on this page.`);
  L.push(`<b>Sticky heat</b> is an estimate of heat and humidity together, in shade (wet bulb globe temperature), from the same record. The line of 31 is the top band used in workplace heat guidance. The estimate is missing for 30 September, 21 to 31 October and after 13 November.`);
  L.push(`<b>Night temperatures and humidity</b> come from NASA's public daily record, which sees the country in squares about 50 km wide${p.nb != null ? ', tied to the same station' : ''}. These are the least exact numbers on the page: tested against station nights in 2025, they were within 1.5\u00B0C about two times in three.`);
  if (p.pm) L.push(`<b>Air</b> is the daily average of fine dust (PM2.5) at the pollution control board's monitor at ${p.aq.n}, ${Math.round(p.aq.km)} km from the centre, read from the public OpenAQ archive. A day counts only if the monitor reported 16 hours or more. The official air quality index also counts other pollutants, so it can be worse than shown here.`);
  else L.push(`<b>Air</b> is not joined for ${p.n} yet. No pollution control board monitor within 15 km had 2026 readings in the public archive we can reach.`);
  L.push(`<b>Still to come:</b> the days after 16 November, every pincode in India, Bengaluru ward by ward, and a check against 2026 station files once they are published.`);
  $('a-trust').innerHTML = L.map(x => `<li>${x}</li>`).join('');
  $('a-bridge').textContent = `This page shows what the year was like in ${p.n}. It cannot show what those days did to the people you answer for: the children in your school, the workers on your site, the families in your programme. Most heat plans count what went out: the alerts, the water points, the posters. Few count what changed for the people. That count is our work.`;
}
function drawAll() { drawQuick(); drawMap(); drawHead(); drawTiles(); month = bestMonth(); day = null; drawMonths(); drawDetail(); drawTrust(); }
function choose(p, quiet) { cur = p; $('a-select').value = p.n; if (!quiet) { try { history.replaceState(null, '', '#' + slug(p.n)); } catch (e) { location.hash = slug(p.n); } } drawAll(); }
['heat','night','air'].forEach(k => $('a-lens-' + k).addEventListener('click', () => { lens = k; ['heat','night','air'].forEach(j => $('a-lens-' + j).setAttribute('aria-pressed', j === k)); month = bestMonth(); day = null; drawMonths(); drawDetail(); }));
$('a-select').addEventListener('change', e => { const p = P.find(x => x.n === e.target.value); if (p) choose(p); });
const fromHash = () => { const h = location.hash.replace('#', ''); return P.find(x => slug(x.n) === h); };
window.addEventListener('hashchange', () => { const p = fromHash(); if (p && p !== cur) { choose(p, true); const t = $('a-top'); if (t && t.scrollIntoView) t.scrollIntoView(); } });
fetch(root.getAttribute('data-src')).then(r => r.json()).then(d => {
  P = d; P.forEach(p => { p.x = stat(p); });
  const by = {}; P.forEach(p => (by[p.s] = by[p.s] || []).push(p));
  $('a-select').innerHTML = Object.keys(by).sort().map(s => `<optgroup label="${s}">${by[s].map(p => `<option>${p.n}</option>`).join('')}</optgroup>`).join('');
  drawSide();
  choose(fromHash() || P.find(p => p.n === 'Bengaluru') || P[0], true);
}).catch(() => { $('a-placehead').innerHTML = '<p class="a-load">The place data did not load. Reload the page to try again.</p>'; });
})();
