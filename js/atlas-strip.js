/* Syntropy Earth -- the India Climate Health Atlas strip on the home page.
   Added 18 December 2026. Reads the ten cities from the JSON block
   #atlas-ten in the page and redraws the card when a city is chosen.
   Without this file the page still shows Bengaluru, written into the HTML. */
(function () {
  var root = document.querySelector('[data-atlas-strip]');
  var src = document.getElementById('atlas-ten');
  if (!root || !src) return;
  var D;
  try { D = JSON.parse(src.textContent); } catch (e) { return; }
  var NAMES = { u: 'usual', h: 'hot', f: 'forty', s: 'sticky', b: 'both' };
  var q = function (k) { return root.querySelector('[data-a="' + k + '"]'); };
  var days = function (n) { return n + (n === 1 ? ' day' : ' days'); };
  var slug = function (s) { return s.toLowerCase().replace(/[^a-z]+/g, '-'); };

  function sentence(p) {
    var s = p.hold
      ? 'In <b>' + p.n + '</b>, the count of days hotter than ' + p.n + ' is used to is <b class="a-k">being checked</b>. Two weather records disagree for 2026, so no number is shown yet.'
      : p.hot
      ? 'In <b>' + p.n + '</b>, <b class="a-k">' + days(p.hot) + '</b> in 2026 were hotter than ' + p.n + ' is used to. A usual year has about ' + p.usual + '.'
      : 'In <b>' + p.n + '</b>, no day in 2026 was hotter than ' + p.n + ' is used to. A usual year has about ' + p.usual + '.';
    if (p.f) s += ' <b class="a-k">' + days(p.f) + '</b> reached 40\u00B0C or more.';
    s += p.st
      ? ' <b class="a-k">' + days(p.st) + '</b> had sticky heat, when heat and damp air together make hard outdoor work unsafe without long breaks.'
      : ' No day reached the sticky-heat level.';
    return s;
  }
  function figs(p) {
    var f = [p.hold ? ['', 'Hot for ' + p.n, '<small>being checked</small>', ''] : ['hot', 'Hot for ' + p.n, p.hot, ''], ['forty', 'At 40\u00B0C or more', p.f, ''], ['sticky', 'Sticky heat', p.st, '']];
    f.push(p.pmn ? ['a4', 'Days of poor air', p.pm, ' <small>of ' + p.pmn + '</small>'] : ['', 'Air', '<small>not joined yet</small>', '']);
    return f.map(function (x) {
      return '<div class="a-fig"><b>' + x[2] + x[3] + '</b><span>' + (x[0] ? '<i class="a-dot a-c-' + x[0] + '"></i>' : '') + x[1] + '</span></div>';
    }).join('');
  }
  function stripe(p) {
    var g = '', i = 0, n = p.c.length;
    while (i < n) {
      var c = p.c.charAt(i), j = i;
      while (j < n && p.c.charAt(j) === c) j++;
      g += '<rect class="a-c-' + NAMES[c] + '" x="' + i + '" y="0" width="' + (j - i + 0.05) + '" height="10"/>';
      i = j;
    }
    return g;
  }
  function draw(p) {
    q('name').textContent = p.n;
    q('where').textContent = p.s + ' \u00B7 ' + p.where + ' \u00B7 ' + p.el.toLocaleString('en-IN') + ' m above the sea';
    q('say').innerHTML = sentence(p);
    q('figs').innerHTML = figs(p);
    var sv = q('stripe');
    sv.innerHTML = stripe(p);
    sv.setAttribute('aria-label', p.n + ', 1 January to 16 November 2026: ' + p.f + ' days at 40 degrees or more, ' + p.st + ' sticky-heat days' + (p.hold ? '' : ', ' + p.hot + ' days hot for ' + p.n));
    var a = q('open');
    a.setAttribute('href', a.getAttribute('data-base') + '#' + slug(p.n));
    a.firstChild.nodeValue = 'Open ' + p.n + ' in the Atlas ';
    Array.prototype.forEach.call(root.querySelectorAll('.a-chip'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-n') === p.n ? 'true' : 'false');
    });
  }
  root.querySelector('.a-cities').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.a-chip') : null;
    if (!b) return;
    for (var k = 0; k < D.length; k++) if (D[k].n === b.getAttribute('data-n')) { draw(D[k]); break; }
  });
})();
