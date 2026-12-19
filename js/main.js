/* ============================================================
   SYNTROPY EARTH — Motion Engine
   Restrained, performant, accessible.
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- NAV: solid on scroll ---------- */
  var nav = document.querySelector('.nav');
  function onScrollNav() {
    if (!nav) return;
    if (window.scrollY > 40) nav.classList.add('nav--solid');
    else nav.classList.remove('nav--solid');
  }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------- MOBILE MENU ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.querySelector('.mobile-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        menu.classList.remove('open');
        toggle.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- SCROLL REVEALS ---------- */
  var revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- COUNT-UP STATS ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var dur = 1600, start = null;
    if (reduceMotion) { el.textContent = format(target, decimals); return; }
    function format(v, d) {
      return v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
    }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = format(target * eased, decimals);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = format(target, decimals);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = c.getAttribute('data-count'); });
  }

  /* ---------- SYNTROPY FIELD (hero canvas) ---------- */
  /* Particles drift then organise toward connection — entropy becoming order. */
  var canvas = document.getElementById('hero-canvas');
  if (canvas && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w, h, particles = [], raf = null, visible = true;
    var COUNT, LINK_DIST;

    function size() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var area = w * h;
      COUNT = Math.max(18, Math.min(64, Math.round(area / 22000)));
      LINK_DIST = w < 700 ? 90 : 130;
    }

    function makeParticles() {
      particles = [];
      for (var i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() * 1.4 + 0.6
        });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(53,107,78,0.55)';
        ctx.fill();
      }
      /* links — the "organising" effect */
      for (var a = 0; a < particles.length; a++) {
        for (var b = a + 1; b < particles.length; b++) {
          var dx = particles[a].x - particles[b].x;
          var dy = particles[a].y - particles[b].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINK_DIST) {
            var op = (1 - dist / LINK_DIST) * 0.22;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.strokeStyle = 'rgba(53,107,78,' + op + ')';
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }
      if (visible) raf = requestAnimationFrame(frame);
    }

    function startField() { if (!raf) { raf = requestAnimationFrame(frame); } }
    function stopField() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

    size(); makeParticles(); startField();

    var resizeT;
    window.addEventListener('resize', function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () { size(); makeParticles(); }, 200);
    }, { passive: true });

    /* pause when hero scrolled out of view */
    var hero = document.querySelector('.hero');
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) startField(); else stopField();
      }, { threshold: 0 }).observe(hero);
    }
    /* pause when tab hidden */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopField();
      else if (visible) startField();
    });
  }

  /* ---------- WHY: entropy → syntropy coalesce ---------- */
  var coSvg = document.getElementById('why-mark');
  if (coSvg) {
    var NS = 'http://www.w3.org/2000/svg';
    var rings = [{ r: 21, n: 11 }, { r: 15, n: 8 }, { r: 9, n: 6 }];
    var targets = [];
    rings.forEach(function (ring) {
      for (var i = 0; i < ring.n; i++) {
        var a = (i / ring.n) * Math.PI * 2 - Math.PI / 2;
        targets.push({ x: 24 + Math.cos(a) * ring.r, y: 24 + Math.sin(a) * ring.r });
      }
    });
    var dots = targets.map(function (t) {
      var d = document.createElementNS(NS, 'circle');
      d.setAttribute('r', '1');
      d.setAttribute('class', 'coalesce-dot');
      var sx = Math.random() * 48, sy = Math.random() * 48;
      d.setAttribute('cx', sx); d.setAttribute('cy', sy);
      coSvg.insertBefore(d, coSvg.firstChild);
      return { el: d, sx: sx, sy: sy, tx: t.x, ty: t.y };
    });
    var settleCoalesce = function (immediate) {
      if (immediate) {
        dots.forEach(function (o) { o.el.setAttribute('cx', o.tx); o.el.setAttribute('cy', o.ty); o.el.style.opacity = '0'; });
        coSvg.classList.add('settled');
        return;
      }
      var dur = 3400, start = null;
      dots.forEach(function (o) { o.el.style.opacity = '0.85'; });
      var stepC = function (ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        dots.forEach(function (o) {
          o.el.setAttribute('cx', o.sx + (o.tx - o.sx) * e);
          o.el.setAttribute('cy', o.sy + (o.ty - o.sy) * e);
          o.el.style.opacity = String(0.85 * (1 - p));
        });
        if (p < 1) requestAnimationFrame(stepC);
        else { dots.forEach(function (o) { o.el.style.opacity = '0'; }); coSvg.classList.add('settled'); }
      };
      requestAnimationFrame(stepC);
    };
    if (reduceMotion) { settleCoalesce(true); }
    else if ('IntersectionObserver' in window) {
      var obC = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { settleCoalesce(false); obC.unobserve(e.target); } });
      }, { threshold: 0.4 });
      obC.observe(coSvg);
    } else { settleCoalesce(true); }
  }

  /* ---------- CURRENT YEAR in footer ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* ==========================================================================
   CAVS-S and newsletter click attribution -> GTM dataLayer
   Added 26 July 2026. Pushes directly to dataLayer; gtag.js is not loaded
   on this site (GTM is injected site-wide via Netlify Snippet Injection),
   so gtag() must not be used here.
   ========================================================================== */
(function () {
  window.dataLayer = window.dataLayer || [];
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[data-cavs],a[data-newsletter],a[data-cavs-exit]') : null;
    if (!a) return;
    if (a.hasAttribute('data-cavs')) {
      window.dataLayer.push({
        event: 'cavs_start_click',
        cavs_placement: a.getAttribute('data-cavs'),
        page_path: window.location.pathname
      });
    } else if (a.hasAttribute('data-newsletter')) {
      window.dataLayer.push({
        event: 'newsletter_click',
        newsletter_placement: a.getAttribute('data-newsletter'),
        page_path: window.location.pathname
      });
    } else if (a.hasAttribute('data-cavs-exit')) {
      window.dataLayer.push({
        event: 'cavs_exit_click',
        cavs_exit_target: a.getAttribute('data-cavs-exit'),
        page_path: window.location.pathname
      });
    }
  }, true);
})();

/* ==========================================================================
   Shared prompt: CAVS-S scorecard + newsletter
   Added 26 July 2026. Built here rather than pasted into each page so the
   markup lives in one place. Runs on the homepage, services, the thinking
   index and the articles. Triggers on scroll depth, not on a named element,
   because services and thinking have no #founder anchor.
   ========================================================================== */
(function () {
  var NEWSLETTER = 'https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7267182407571644416';
  var LINKEDIN   = 'https://www.linkedin.com/in/abhijithmagal';
  var YOUTUBE    = 'https://www.youtube.com/@abhijithmagal';
  var KEY        = 'sePromptDismissed';
  var TRIGGER_AT = 0.40;   /* fraction of scrollable height */

  var path = window.location.pathname.replace(/\/+$/, '') || '/';
  var eligible = (path === '/' || path === '/services' || path === '/thinking' ||
                  path.indexOf('/thinking/') === 0);
  if (!eligible) return;
  if (document.body.classList.contains('v11')) return;   /* 1.1 pages carry their own calls to action */
  if (path.indexOf('/climate-access') === 0) return;

  try { if (sessionStorage.getItem(KEY) === '1') return; } catch (e) {}

  var el = document.createElement('div');
  el.id = 'se-prompt';
  el.setAttribute('role', 'complementary');
  el.setAttribute('aria-label', 'A free first step and the newsletter');
  el.innerHTML =
    '<button class="sp-close" type="button" aria-label="Dismiss">&times;</button>' +
    (/section-135|implementing-partner/.test(path)
      ? '<p class="sp-eyebrow">Free &middot; runs in your browser</p>' +
        '<p class="sp-head">Still reading?</p>' +
        '<p class="sp-body">Will this year\u2019s CSR money still be yours on 31 March? The calculator runs the commencement test on every project and returns what is spent, what is protected, and what is at risk.</p>' +
        '<a class="sp-btn" href="/tools/unspent-csr-funds-calculator/" data-cavs="prompt">Check your unspent CSR position &rarr;</a>'
      : '<p class="sp-eyebrow">Free &middot; one page back</p>' +
        '<p class="sp-head">What did last summer\u2019s heat do to your own people?</p>' +
        '<p class="sp-body">Send one register for one site from last summer, with names and ID numbers removed. One page comes back: the days that crossed the heat line, beside the days you lost.</p>' +
        '<a class="sp-btn" href="/book/" data-ev="prompt_lookback">Ask for a free look-back &rarr;</a>') +
    '<hr class="sp-rule">' +
    '<p class="sp-eyebrow-2">Stay connected</p>' +
    '<p class="sp-body-2">Entropy Unplugged, fortnightly on LinkedIn. One click, no email address changes hands.</p>' +
    '<a class="sp-btn-2" href="' + NEWSLETTER + '" target="_blank" rel="noopener" data-newsletter="prompt">Subscribe on LinkedIn &rarr;</a>' +
    '<p class="sp-follow">' +
      '<a href="' + LINKEDIN + '" target="_blank" rel="noopener">LinkedIn</a>' +
      '<a href="' + YOUTUBE + '" target="_blank" rel="noopener">YouTube</a>' +
      '<a href="/thinking/">Thinking</a>' +
    '</p>';

  document.body.appendChild(el);

  var shown = false;
  function reveal() {
    if (shown) return;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (h <= 0) return;
    if ((window.scrollY || window.pageYOffset) / h < TRIGGER_AT) return;
    shown = true;
    el.classList.add('visible');
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'se_prompt_shown', page_path: path });
    window.removeEventListener('scroll', onScroll);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { reveal(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  el.querySelector('.sp-close').addEventListener('click', function () {
    el.classList.remove('visible');
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'se_prompt_dismissed', page_path: path });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && el.classList.contains('visible')) {
      el.querySelector('.sp-close').click();
    }
  });
})();

/* ---------- v3: no-js flag ---------- */
document.documentElement.classList.remove('no-js');
if (document.body) document.body.classList.remove('no-js');

/* ---------- v3: hero obligation selector ---------- */
(function () {
  var chips = document.querySelectorAll('.chip[data-sub]');
  var sub = document.getElementById('hero-sub');
  var cta2 = document.getElementById('hero-cta-2');
  if (!chips.length || !sub || !cta2) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      c.setAttribute('aria-pressed', 'true');
      var apply = function () {
        sub.textContent = c.getAttribute('data-sub');
        cta2.textContent = c.getAttribute('data-cta2');
        cta2.setAttribute('href', c.getAttribute('data-href2'));
        sub.classList.remove('is-swapping');
      };
      if (reduce) { apply(); return; }
      sub.classList.add('is-swapping');
      setTimeout(apply, 220);
      if (window.dataLayer) { window.dataLayer.push({ event: 'hero_obligation', obligation: c.textContent.trim() }); }
    });
  });
})();

/* ---------- v3: how-it's-built stepper ---------- */
(function () {
  var root = document.getElementById('stepper');
  if (!root) return;
  var tabs = Array.prototype.slice.call(root.querySelectorAll('.step-tab'));
  var panels = Array.prototype.slice.call(root.querySelectorAll('.step-panel'));
  var current = 0;
  function show(i) {
    current = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, k) {
      var on = k === current;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    panels.forEach(function (p, k) { if (k === current) p.removeAttribute('hidden'); else p.setAttribute('hidden', ''); });
  }
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { show(k); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { show(current + 1); tabs[current].focus(); }
      if (e.key === 'ArrowLeft') { show(current - 1); tabs[current].focus(); }
    });
  });
  root.querySelectorAll('.step-nav button').forEach(function (b) {
    b.addEventListener('click', function () { show(current + parseInt(b.getAttribute('data-dir'), 10)); });
  });
  show(0);
})();

/* ---------- resources dropdown toggle (parent is not a link) ---------- */
(function () {
  document.querySelectorAll('.nav-drop-toggle').forEach(function (t) {
    var wrap = t.parentNode;
    t.addEventListener('click', function (e) {
      e.preventDefault();
      var open = wrap.classList.toggle('is-open');
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) { wrap.classList.remove('is-open'); t.setAttribute('aria-expanded', 'false'); } });
    t.addEventListener('keydown', function (e) { if (e.key === 'Escape') { wrap.classList.remove('is-open'); t.setAttribute('aria-expanded', 'false'); } });
  });
})();
