// home.js — index.html only: header state, hero spotlight, services scroll story with micro-demos.
// Loaded after i18n.js / interactions.js / main.js.
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function t(key, fallback) { var v = window.VT_I18N ? window.VT_I18N.t(key) : key; return v === key ? fallback : v; }
  function i18n(key, fallback) { return '<span data-i18n="' + key + '">' + t(key, fallback) + '</span>'; }

  // ── Micro-demos: built from templates, each plays once per activation (no loops) ──
  function qrCells() {
    var out = '', seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    function finder(r, c) {
      function box(r0, c0) { return r >= r0 && r < r0 + 3 && c >= c0 && c < c0 + 3; }
      return box(0, 0) || box(0, 6) || box(6, 0);
    }
    for (var r = 0; r < 9; r++) for (var c = 0; c < 9; c++) {
      var on = finder(r, c) || rnd() > 0.5;
      out += '<span' + (on ? ' class="on" style="--dl:' + (rnd() * 0.8).toFixed(2) + 's"' : '') + '></span>';
    }
    return out;
  }
  var DEMOS = {
    web: function () { return '<i class="d-bar"></i><i class="d-hero"></i><i class="d-c d-c1"></i><i class="d-c d-c2"></i><i class="d-c d-c3"></i>'; },
    cal: function () {
      var times = ['9:00', '10:30', '12:00', '14:00', '16:30'], busy = [1, 3, 7, 11, 14], h = '';
      for (var i = 0; i < 15; i++) h += '<span class="' + (busy.indexOf(i) > -1 ? 'busy' : '') + (i === 6 ? ' pick' : '') + '">' + times[i % 5] + '</span>';
      return '<div class="d-grid">' + h + '</div><i class="d-toast">' + i18n('demo.booked', '✓ Programare confirmată · joi, 10:30') + '</i>';
    },
    seo: function () { return '<i class="d-row d-r1"><b>1</b><span></span></i><i class="d-row d-r2"><b>2</b><span></span></i><i class="d-row d-you"><b>★</b>' + i18n('demo.yoursite', 'afacerea-ta.ro') + '</i>'; },
    ads: function () { return '<div class="d-bars"><span></span><span></span><span></span><span></span><span></span><span></span></div><i class="d-kpi"><b data-count="38" data-prefix="+">0</b><small>' + i18n('demo.calls', 'apeluri din reclame') + '</small></i>'; },
    photo: function () {
      return '<i class="d-set"></i><i class="d-stand"></i><i class="d-soft"></i><i class="d-beam"></i><i class="d-cast"></i>' +
        '<i class="d-bottle"><i class="d-bl"></i><i class="d-hl"></i></i><i class="d-box"></i>' +
        '<i class="d-hud"><span><b>' + i18n('demo.shoot', 'Ședință foto de produs') + '</b>ISO 100 · f/8</span><span class="d-shut"></span></i><i class="d-flash"></i>';
    },
    it: function () {
      return '<i class="d-line d-l1">' + i18n('demo.backup', 'Backup server') + ' <em>OK</em></i><i class="d-line d-l2">' + i18n('demo.av', 'Antivirus actualizat') + ' <em>OK</em></i>' +
        '<i class="d-line d-l3">' + i18n('demo.wifi', 'Rețea Wi-Fi') + ' <em>OK</em></i><i class="d-prog"></i><i class="d-ok">' + i18n('demo.allok', '✓ Totul funcționează') + '</i>';
    },
    qr: function () {
      return '<div class="d-qr">' + qrCells() + '</div><div class="d-phone"><b>' + i18n('demo.menu', 'Meniu') + '</b>' +
        '<p>' + i18n('demo.m1', 'Ciorbă') + '<span>22 lei</span></p><p>' + i18n('demo.m2', 'Papanași') + '<span>19 lei</span></p><p>' + i18n('demo.m3', 'Limonadă') + '<span>14 lei</span></p></div>';
    },
    cctv: function () { return '<i class="d-room"></i><i class="d-cone"></i><i class="d-cam"></i><i class="d-rec">REC</i><i class="d-ts">CAM 01 · 23:14:07</i>'; },
    home: function () { return '<i class="d-bulb"></i><i class="d-bl">' + i18n('demo.living', 'Living: aprins') + '</i><div class="d-thermo"><b data-count="22" data-from="19" data-suffix="°">19°</b><small>' + i18n('demo.heat', 'Încălzire pornită') + '</small><i class="d-tbar"></i></div>'; }
  };

  function count(el) {
    var to = +el.dataset.count, from = +(el.dataset.from || 0), pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + to + suf; return; }
    var t0 = null;
    function step(now) {
      if (!t0) t0 = now;
      var p = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(from + (to - from) * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function play(el) {
    el.classList.remove('play');
    void el.offsetWidth;
    el.classList.add('play');
    el.querySelectorAll('[data-count]').forEach(count);
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Header: transparent over the hero, solid after scrolling
    var hdr = document.querySelector('.site-header');
    function onScroll() { if (hdr) hdr.classList.toggle('solid', window.scrollY > 40); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Hero spotlight follows the pointer
    var hero = document.querySelector('.h-hero');
    if (hero && !reduce && matchMedia('(hover: hover)').matches) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    }

    // Services story: one stage slot per step, scaled to fill the stage
    var stage = document.getElementById('stage'), prog = document.getElementById('stage-prog');
    var steps = document.querySelectorAll('#steps li');
    if (!stage || !steps.length) return;
    steps.forEach(function (li) {
      var k = li.dataset.k, key = li.querySelector('h3').getAttribute('data-i18n');
      stage.insertAdjacentHTML('beforeend',
        '<div class="slot" data-k="' + k + '" aria-hidden="true"><div class="scale"><div class="demo demo-' + k + '">' + DEMOS[k]() + '</div></div>' +
        '<span class="label" data-i18n="' + key + '">' + li.querySelector('h3').textContent + '</span></div>');
      prog.insertAdjacentHTML('beforeend', '<i></i>');
    });
    var bars = prog.querySelectorAll('i');

    function fit() {
      var small = window.innerWidth < 980, k = Math.min((stage.clientWidth - (small ? 32 : 80)) / 300, (stage.clientHeight - (small ? 50 : 90)) / 170);
      stage.querySelectorAll('.scale').forEach(function (s) { s.style.transform = 'scale(' + k.toFixed(3) + ')'; });
    }
    fit();
    window.addEventListener('resize', fit);

    var current = null;
    function activate(k) {
      if (k === current) return;
      current = k;
      var idx = [].findIndex.call(steps, function (li) { return li.dataset.k === k; });
      steps.forEach(function (li) { li.classList.toggle('on', li.dataset.k === k); });
      bars.forEach(function (b, i) { b.className = i < idx ? 'done' : i === idx ? 'on' : ''; });
      stage.querySelectorAll('.slot').forEach(function (s) {
        var on = s.dataset.k === k;
        s.classList.toggle('on', on);
        if (on) play(s.querySelector('.demo'));
      });
    }
    // The "reading line": mid-screen on desktop, lower on phones where the stage sits on top
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) activate(e.target.dataset.k); }); },
        { rootMargin: window.innerWidth < 980 ? '-62% 0px -30% 0px' : '-45% 0px -45% 0px' });
      steps.forEach(function (li) { io.observe(li); });
    }
    activate(steps[0].dataset.k);
    // Replay the current demo when the stage is hovered
    stage.addEventListener('mouseenter', function () { var on = stage.querySelector('.slot.on .demo'); if (on) play(on); });
  });
})();
