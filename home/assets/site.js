/* Scalable Studio System — revamp concept (2026-12-03). No libraries.
   The living element is the approved brass dot grid: it gathers into formation (structure forming), parts around the
   pointer and springs back (built to hold). Everything is still when the visitor asks for reduced motion. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BRASS = '166,144,68', WHITE = '255,255,255';

  /* year */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* panel icons beside a shaded box: as tall as the box, with the drawn shape's top and bottom on the box's edges
     (Ken 2026-12-04). Without this script the icon keeps its CSS size, centred beside the box. */
  var feet = document.querySelectorAll('.panel-foot');
  function fitFoot(foot) {
    var box = foot.querySelector('.callout'), icon = foot.querySelector('.big-icon');
    if (!box || !icon || icon.offsetParent === null) return;           // hidden tab or phone layout
    var h = Math.round(box.getBoundingClientRect().height);
    if (!h || Math.abs(h - (foot._h || 0)) < 1) return;
    foot._h = h;
    var y0 = Infinity, y1 = -Infinity;                                 // drawn shape in the 40-unit viewBox
    icon.querySelectorAll('path, rect').forEach(function (s) { var b = s.getBBox(); y0 = Math.min(y0, b.y); y1 = Math.max(y1, b.y + b.height); });
    var k = 40 / (y1 - y0), cy = (y0 + y1) / 2;
    icon.style.width = icon.style.height = h + 'px';
    icon.style.transform = 'translateY(' + (-(cy * h / 40 - h / 2) * k).toFixed(1) + 'px) scale(' + k.toFixed(3) + ')';
  }
  function fitAll() { feet.forEach(fitFoot); }
  if (feet.length) {
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(fitAll); feet.forEach(function (f) { ro.observe(f.querySelector('.callout')); }); }
    window.addEventListener('resize', fitAll);
    document.querySelectorAll('[role="tab"]').forEach(function (t) { t.addEventListener('click', function () { setTimeout(fitAll, 0); }); });
    fitAll();
  }

  /* frame corners draw once the page has settled */
  requestAnimationFrame(function () { setTimeout(function () { document.body.classList.add('is-ready'); }, 150); });

  /* header shrink + reading progress */
  var bar = document.querySelector('.progress span');
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.setProperty('--p', max > 0 ? (h.scrollTop / max).toFixed(4) : 0);
    document.body.classList.toggle('is-scrolled', h.scrollTop > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* mobile menu */
  var toggle = document.querySelector('.nav-toggle'), nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', open); toggle.textContent = open ? 'Close' : 'Menu';
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = 'Menu'; } });
  }

  /* reveal on scroll, step rule, counters, active nav link */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(count);
      io.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' }) : null;
  document.querySelectorAll('.reveal, [data-observe]').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });

  function count(el) {
    var to = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = to + suf; return; }
    var t0 = null;
    (function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); })(performance.now());
  }

  var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  if ('IntersectionObserver' in window && links.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id ? 'true' : 'false'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) spy.observe(s); });
  }

  /* tabs: What we build (arrow keys, Home/End, roving tabindex) */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab, p = document.getElementById(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      if (p) { p.hidden = !on; if (on) { p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); } }
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = tabs.length, j = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') j = (i + 1) % n;
      if (k === 'ArrowUp' || k === 'ArrowLeft') j = (i - 1 + n) % n;
      if (k === 'Home') j = 0; if (k === 'End') j = n - 1;
      if (j !== null) { e.preventDefault(); select(tabs[j], true); }
    });
  });

  /* the living dot grid */
  function Grid(canvas) {
    var mode = canvas.getAttribute('data-grid');               // hero | cta | page
    var onNavy = mode === 'cta';
    var color = onNavy ? WHITE : BRASS, alpha = onNavy ? 0.22 : 0.55;
    var ctx = canvas.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var dots = [], W = 0, H = 0, gap = mode === 'hero' ? 22 : 28, mouse = { x: -9999, y: -9999 }, t0 = performance.now(), running = false, visible = true;

    function build() {
      var r = canvas.getBoundingClientRect(); W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      var cols = Math.floor(W / gap), rows = Math.floor(H / gap), ox = (W - (cols - 1) * gap) / 2, oy = (H - (rows - 1) * gap) / 2;
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        var hx = ox + x * gap, hy = oy + y * gap, a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 160;
        dots.push({ hx: hx, hy: hy, x: reduce ? hx : hx + Math.cos(a) * d, y: reduce ? hy : hy + Math.sin(a) * d, vx: 0, vy: 0, ph: Math.random() * 6.28, delay: Math.random() * 600 });
      }
    }
    function frame(now) {
      if (!visible) { running = false; return; }
      ctx.clearRect(0, 0, W, H);
      var t = (now - t0) / 1000, R = mode === 'hero' ? 90 : 120;
      for (var i = 0; i < dots.length; i++) {
        var p = dots[i], born = now - t0 > p.delay;
        // spring home, breathe gently, part around the pointer
        var tx = p.hx + Math.sin(t * 0.8 + p.ph) * 1.2, ty = p.hy + Math.cos(t * 0.7 + p.ph) * 1.2;
        var dx = p.x - mouse.x, dy = p.y - mouse.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < R && dist > 0.1) { var f = (1 - dist / R) * 2.4; p.vx += dx / dist * f; p.vy += dy / dist * f; }
        if (born) { p.vx += (tx - p.x) * 0.045; p.vy += (ty - p.y) * 0.045; }
        p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy;
        // fade the edges so the grid reads as a field, not a box
        var ex = Math.min(p.hx, W - p.hx) / (W * 0.18), ey = Math.min(p.hy, H - p.hy) / (H * 0.18), edge = Math.max(0, Math.min(1, ex, ey));
        var lift = dist < R ? (1 - dist / R) : 0;
        if (mode === 'hero') { var cx = (p.hx - W / 2) / (W * 0.36), cy = (p.hy - H / 2) / (H * 0.2); edge *= Math.max(0, Math.min(1, Math.sqrt(cx * cx + cy * cy) - 0.75)); }   // clear space around the logo
        ctx.fillStyle = 'rgba(' + color + ',' + (alpha * edge * (born ? 1 : 0.25) + lift * 0.35).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6 + lift * 1.4, 0, 6.2832); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    function start() { if (!running && !reduce) { running = true; requestAnimationFrame(frame); } }
    function drawStill() { ctx.clearRect(0, 0, W, H); dots.forEach(function (p) {
      var ex = Math.min(p.hx, W - p.hx) / (W * 0.18), ey = Math.min(p.hy, H - p.hy) / (H * 0.18), edge = Math.max(0, Math.min(1, ex, ey));
      if (mode === 'hero') { var cx = (p.hx - W / 2) / (W * 0.36), cy = (p.hy - H / 2) / (H * 0.2); edge *= Math.max(0, Math.min(1, Math.sqrt(cx * cx + cy * cy) - 0.75)); }
      ctx.fillStyle = 'rgba(' + color + ',' + (alpha * edge).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(p.hx, p.hy, 1.6, 0, 6.2832); ctx.fill(); }); }

    build(); if (reduce) drawStill(); else start();
    var host = canvas.parentElement;
    host.addEventListener('pointermove', function (e) { var r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    host.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); if (reduce) drawStill(); }, 150); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }).observe(canvas);
  }
  document.querySelectorAll('canvas[data-grid]').forEach(Grid);
})();
