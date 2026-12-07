// site99.js — „Site la 99 lei” page: live preview, wizard, payment proof upload.
// Loaded after i18n.js / interactions.js / main.js, only on site-99.html.
(function () {
  var CONFIG = {
    // Google Apps Script web app URL (Deploy → Web app). Empty = form shows the "couldn't send" error.
    endpoint: 'https://script.google.com/macros/s/AKfycbzZ8wFRqnUW_oW-5FbOo5PUX5H1KuyrgSQZBKQ9LcvxV-LggCaUhZLeK3Ah-p3MVHSGuQ/exec',
    iban: 'RO86BTRLRONCRT0CY8413501',
    bank: 'Banca Transilvania',
    maxBytes: 5 * 1024 * 1024
  };

  var IMG_W = [1400, 800, 500, 500];
  function img(id, w) { return 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=' + w + '&q=75'; }

  // Preview presets. Deliberately Romanian in both UI languages: it shows a Romanian business's site.
  var P = {
    restaurant: { label: 'Restaurant / cafenea', color: '#b45309', name: 'Bistro Central', title: 'Mâncare gătită azi, din ingrediente locale',
      tag: 'Prânz zilnic, cine cu prietenii și evenimente private, în centrul orașului.', cta: 'Rezervă o masă', servicesTitle: 'Te așteptăm la masă',
      services: [['Meniul zilei', 'Supă, fel principal și desert, de luni până vineri.'], ['Evenimente', 'Botezuri, aniversări și mese de firmă, până la 60 de persoane.'], ['Livrare', 'Comanzi la telefon și ajunge cald în 40 de minute.']],
      quote: 'Cea mai bună ciorbă din oraș, și te servesc mereu cu zâmbetul pe buze.', author: 'Andreea M., recenzie Google', hours: 'Zilnic, 10–23', closing: 'Rezervă-ți masa pentru weekend',
      img: ['1517248135467-4c7edcad34c4', '1504674900247-0877df9cc836', '1414235077428-338989a2e8c0', '1554118811-1e0d58224f24'] },
    salon: { label: 'Salon / beauty', color: '#be185d', name: 'Studio Aura', title: 'Păr, unghii și machiaj, la tine în cartier',
      tag: 'Stiliste cu experiență, produse profesionale și programări fără așteptare.', cta: 'Programează-te', servicesTitle: 'Servicii',
      services: [['Coafură', 'Tuns, vopsit, balayage și coafuri de eveniment.'], ['Manichiură', 'Semipermanentă, gel și întreținere.'], ['Machiaj', 'De zi, de seară și pentru mirese.']],
      quote: 'Am ieșit de acolo cu exact culoarea pe care o voiam. Revin sigur.', author: 'Ioana P., recenzie Google', hours: 'Luni–Sâmbătă, 9–20', closing: 'Fă-ți programarea în 30 de secunde',
      img: ['1560066984-138dadb4c035', '1522337360788-8b13dee7a37e', '1604654894610-df63bc536371', '1487412947147-5cebf100ffc2'] },
    constructii: { label: 'Construcții / renovări', color: '#ca8a04', name: 'Renova Construct', title: 'Renovări la cheie, cu termen scris în contract',
      tag: 'Băi, bucătării și apartamente complete. Deviz clar înainte să începem.', cta: 'Cere o ofertă', servicesTitle: 'Ce facem',
      services: [['Renovări complete', 'Apartamente și case, de la demolare la curățenia finală.'], ['Băi și bucătării', 'Instalații, faianță, mobilier montat.'], ['Finisaje', 'Glet, zugrăveli, parchet și tâmplărie.']],
      quote: 'Au terminat baia cu două zile înainte de termen și au lăsat totul curat.', author: 'Mihai D., recenzie Google', hours: 'Luni–Vineri, 8–18', closing: 'Spune-ne ce vrei să renovezi',
      img: ['1504307651254-35680f356dfd', '1484154218962-a197022b5858', '1503387762-592deb58ef4e', '1581858726788-75bc0f6a952d'] },
    auto: { label: 'Service auto', color: '#dc2626', name: 'Auto Expert', title: 'Diagnoză și reparații auto, cu piese garantate',
      tag: 'Îți spunem prețul înainte să ne apucăm și îți arătăm piesele schimbate.', cta: 'Programează mașina', servicesTitle: 'Servicii',
      services: [['Diagnoză', 'Computerizată, pentru toate mărcile.'], ['Revizii', 'Ulei, filtre și verificare completă.'], ['Frâne și suspensie', 'Piese originale sau echivalente, cu garanție.']],
      quote: 'Corecți și rapizi. Mi-au spus exact ce trebuie schimbat și ce mai poate aștepta.', author: 'Radu T., recenzie Google', hours: 'Luni–Vineri, 8–17', closing: 'Programează-ți mașina azi',
      img: ['1487754180451-c456f719a1fc', '1492144534655-ae79c964c9d7', '1486262715619-67b85e0b08d3', '1530046339160-ce3e530c7d2f'] },
    clinica: { label: 'Clinică / cabinet', color: '#0d9488', name: 'Clinica Zâmbet', title: 'Tratamente dentare fără grabă și fără durere',
      tag: 'Medici cu experiență, aparatură modernă și plan de tratament explicat pe înțelesul tău.', cta: 'Fă o programare', servicesTitle: 'Tratamente',
      services: [['Consultație', 'Evaluare completă și radiografie digitală.'], ['Albire', 'Rezultate vizibile într-o singură ședință.'], ['Implanturi', 'Plan clar, costuri cunoscute de la început.']],
      quote: 'Mi-era frică de dentist. Aici a fost prima dată când n-am simțit nimic.', author: 'Elena S., recenzie Google', hours: 'Luni–Vineri, 9–19', closing: 'Programează o consultație',
      img: ['1629909613654-28e377c37b09', '1588776814546-1ffcf47267a5', '1606811971618-4486d14f3f99', '1519494026892-80bbd2d6fd0d'] },
    fitness: { label: 'Sală de sport', color: '#16a34a', name: 'Forma Gym', title: 'Antrenamente cu antrenor, la orice nivel',
      tag: 'Abonamente flexibile, clase de grup și program adaptat ție.', cta: 'Prima ședință gratuită', servicesTitle: 'Programe',
      services: [['Personal training', 'Plan de antrenament și nutriție doar pentru tine.'], ['Clase de grup', 'Functional, pilates și spinning.'], ['Acces liber', 'Aparate noi, deschis de dimineața până seara.']],
      quote: 'În 3 luni am slăbit 8 kg, iar antrenorii chiar țin la progresul tău.', author: 'Cristian V., recenzie Google', hours: 'Zilnic, 6–22', closing: 'Vino la o ședință gratuită',
      img: ['1534438327276-14e5300c3a48', '1517836357463-d25dfeac3438', '1571019614242-c5c5dee9f50b', '1540497077202-7c8a3999166f'] },
    atelier: { label: 'Magazin / atelier', color: '#7c3aed', name: 'Atelierul Mariei', title: 'Croitorie și retușuri, gata în 48 de ore',
      tag: 'Tivuri, fermoare, ajustări și haine lucrate la comandă, pe măsura ta.', cta: 'Sună acum', servicesTitle: 'Ce facem',
      services: [['Retușuri', 'Tivuri, fermoare, ajustări pe corp.'], ['La comandă', 'Rochii, costume și ținute de eveniment.'], ['Urgențe', 'Retușuri în aceeași zi, la cerere.']],
      quote: 'Mi-a refăcut rochia de nuntă în două zile. Impecabil.', author: 'Laura C., recenzie Google', hours: 'Luni–Vineri, 9–18', closing: 'Adu-ne hainele, de restul ne ocupăm noi',
      img: ['1556905055-8f358a7a47b2', '1445205170230-053b83016050', '1558769132-cb1aea458c5e', '1490481651871-ab68de25d43d'] },
    altceva: { label: 'Altceva', color: '#2563eb', name: 'Afacerea ta', title: 'Spune-ne în câteva cuvinte cu ce te ocupi',
      tag: 'Aici apare ce trebuie să știe un client nou despre tine.', cta: 'Contactează-ne', servicesTitle: 'Ce oferim',
      services: [['Serviciul 1', 'O descriere scurtă și clară.'], ['Serviciul 2', 'Ce primește clientul și de ce contează.'], ['Serviciul 3', 'Încă un motiv să te aleagă pe tine.']],
      quote: 'Profesioniști, rapizi și corecți. Recomand cu încredere.', author: 'Un client mulțumit', hours: 'Luni–Vineri, 9–17', closing: 'Hai să discutăm',
      img: ['1497366216548-37526070297c', '1522071820081-009f0129c71c', '1497215728101-856f4ea42174', '1556761175-5973dc0f32e7'] }
  };
  var COLORS = ['#2563eb', '#0d9488', '#16a34a', '#ca8a04', '#b45309', '#dc2626', '#be185d', '#7c3aed', '#0f172a'];
  var STYLE_NAMES = { modern: 'Modern', elegant: 'Elegant', bold: 'Îndrăzneț' };

  function $(id) { return document.getElementById(id); }
  function t(key) { return window.VT_I18N ? window.VT_I18N.t(key) : key; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store(key, value) { try { if (value === undefined) return localStorage.getItem(key); if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch (e) { return null; } }

  // Order code: random, without look-alike characters, kept across reloads so it still matches a transfer already made.
  function newCode() {
    var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '', buf = new Uint8Array(6);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    for (var i = 0; i < 6; i++) out += abc[buf[i] % abc.length];
    return 'VT-' + out;
  }

  // Where the order came from, sent with it and shown in the order email + sheet.
  // ?from= is on our own links to this page (nav, hero, preturi); utm_source is on links in posts and ads;
  // otherwise the referring site, "site" for another page of varatech.ro, or "direct".
  // The first real source is kept until an order is sent, like the order code, so a later direct visit doesn't overwrite it.
  function orderSource() {
    var src = '', p;
    try { p = new URLSearchParams(location.search); src = p.get('from') || p.get('utm_source') || ''; } catch (e) { /* very old browser */ }
    if (!src && document.referrer) {
      try {
        var host = new URL(document.referrer).hostname.replace(/^www\./, '');
        src = host === location.hostname.replace(/^www\./, '') ? 'site' : host;
      } catch (e) { /* unparsable referrer */ }
    }
    src = String(src).toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 40);
    var saved = store('o99-src');
    if (saved) return saved;
    if (src) store('o99-src', src);
    return src || 'direct';
  }

  // Romanian CUI checksum (control key 753217532).
  function validCui(raw) {
    var d = String(raw).toUpperCase().replace(/^RO/, '').replace(/\s/g, '');
    if (!/^\d{2,10}$/.test(d)) return false;
    var ctrl = +d.slice(-1), body = d.slice(0, -1);
    while (body.length < 9) body = '0' + body;
    var key = '753217532', sum = 0;
    for (var i = 0; i < 9; i++) sum += +body[i] * +key[i];
    var r = (sum * 10) % 11;
    return (r === 10 ? 0 : r) === ctrl;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var form = $('o99-form');
    if (!form) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var site = $('o99-site');
    var st = { ind: 'restaurant', style: 'modern', color: null, type: 'pf', file: null };

    // ── Payment details ──
    var code = store('o99-code');
    if (!/^VT-[A-Z0-9]{6}$/.test(code || '')) { code = newCode(); store('o99-code', code); }
    $('o99-code').textContent = code;
    var source = orderSource();
    $('o99-iban').textContent = CONFIG.iban.replace(/(.{4})/g, '$1 ').trim();
    $('o99-iban').dataset.raw = CONFIG.iban;
    $('o99-bank').textContent = CONFIG.bank;

    document.querySelectorAll('.o99-copy').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var src = $(btn.dataset.copy), text = src.dataset.raw || src.textContent;
        var done = function () {
          btn.textContent = t('o99.copied');
          setTimeout(function () { btn.textContent = t('o99.copy'); }, 1600);
        };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () {});
        else {
          var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (e) {}
          ta.remove();
        }
      });
    });

    // ── Live preview ──
    function val(id) { return $(id).value.trim(); }
    function slug(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
    function bind(key, text) { site.querySelectorAll('[data-bind="' + key + '"]').forEach(function (el) { el.textContent = text; }); }

    function render(fade) {
      var p = P[st.ind];
      var name = val('o99-biz') || p.name;
      bind('name', name);
      bind('title', val('o99-what') || p.title);
      bind('tag', val('o99-tagline') || p.tag);
      bind('cta', p.cta); bind('servicesTitle', p.servicesTitle); bind('quote', p.quote); bind('author', p.author);
      bind('hours', p.hours); bind('closing', p.closing); bind('year', new Date().getFullYear());
      bind('phone', val('o99-phone') || '0740 123 456');
      bind('reviews', String(80 + name.length * 7));
      $('pv-url').textContent = (slug(name) || 'afacerea-ta') + '.ro';
      $('o99-services').innerHTML = p.services.map(function (s) {
        return '<div class="s-card"><i class="s-dot"></i><b class="s-ct">' + esc(s[0]) + '</b><p>' + esc(s[1]) + '</p></div>';
      }).join('');
      ['img-hero', 'img-g1', 'img-g2', 'img-g3'].forEach(function (id, i) {
        var src = img(p.img[i], IMG_W[i]);
        if ($(id).getAttribute('src') !== src) $(id).src = src;
      });
      var c = st.color || p.color;
      site.style.setProperty('--c', c);
      site.dataset.style = st.style;
      document.querySelectorAll('#o99-swatches button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.c === c)); });
      if (fade && !reduce) { site.classList.remove('fade'); void site.offsetWidth; site.classList.add('fade'); }
    }

    function setPlaceholders() {
      var p = P[st.ind];
      $('o99-biz').placeholder = p.name; $('o99-what').placeholder = p.title; $('o99-tagline').placeholder = p.tag;
    }

    var inds = $('o99-industries');
    inds.innerHTML = Object.keys(P).map(function (k) {
      return '<button type="button" data-ind="' + k + '" aria-pressed="' + (k === st.ind) + '" data-i18n="o99.ind.' + k + '">' + esc(t('o99.ind.' + k)) + '</button>';
    }).join('');
    inds.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      st.ind = b.dataset.ind;
      inds.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      setPlaceholders();
      $('o99-screen').scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      render(true);
    });

    var sw = $('o99-swatches');
    sw.innerHTML = COLORS.map(function (c) { return '<button type="button" data-c="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join('');
    sw.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.color = b.dataset.c; render(false); });

    document.querySelectorAll('.o99-styles button').forEach(function (b) {
      b.addEventListener('click', function () {
        st.style = b.dataset.style;
        document.querySelectorAll('.o99-styles button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        render(true);
      });
    });

    ['o99-biz', 'o99-what', 'o99-tagline', 'o99-phone'].forEach(function (id) { $(id).addEventListener('input', function () { render(false); }); });

    var device = $('o99-device');
    document.querySelectorAll('.o99-toggle button').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.o99-toggle button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        device.classList.toggle('phone', b.dataset.dev === 'phone');
      });
    });
    // ── Full-screen preview (phones): the in-page preview doesn't scroll, tapping it opens the whole site.
    // The phone's Back button closes it (history entry) instead of leaving the page.
    var phoneMq = window.matchMedia('(max-width:980px)'), screen = $('o99-screen'), opener = null;
    function isFull() { return device.classList.contains('full'); }
    function openFull() {
      if (isFull() || !phoneMq.matches) return;
      opener = document.activeElement;
      device.classList.add('full');
      document.documentElement.style.overflow = 'hidden';
      try { history.pushState({ o99pv: 1 }, ''); } catch (e) {}
      $('o99-full-close').focus({ preventScroll: true });
    }
    function closeFull(fromHistory) {
      if (!isFull()) return;
      device.classList.remove('full');
      document.documentElement.style.overflow = '';
      screen.scrollTop = 0;
      if (!fromHistory && history.state && history.state.o99pv) history.back();
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    }
    $('o99-full-open').addEventListener('click', openFull);
    $('o99-full-close').addEventListener('click', function () { closeFull(false); });
    screen.addEventListener('click', function () { if (!isFull()) openFull(); });
    window.addEventListener('popstate', function () { closeFull(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeFull(false); });
    if (phoneMq.addEventListener) phoneMq.addEventListener('change', function () { if (!phoneMq.matches) closeFull(false); });
    document.querySelectorAll('.o99-see-pv').forEach(function (b) { b.addEventListener('click', openFull); });

    window.addEventListener('load', function () {
      Object.keys(P).forEach(function (k) { P[k].img.forEach(function (id, i) { new Image().src = img(id, IMG_W[i]); }); });
    });

    // ── Client type (individual / company) ──
    function setType(type) {
      st.type = type;
      form.querySelectorAll('.o99-seg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.type === type)); });
      form.querySelectorAll('[data-for]').forEach(function (row) {
        var on = row.dataset.for === type;
        row.hidden = !on;
        row.querySelectorAll('input').forEach(function (i) { i.required = on; });
      });
    }
    form.querySelectorAll('.o99-seg button').forEach(function (b) { b.addEventListener('click', function () { setType(b.dataset.type); }); });
    setType('pf');

    $('o99-cui').addEventListener('input', function () { this.setCustomValidity(!this.value.trim() || validCui(this.value) ? '' : t('o99.err.cui')); });

    // ── Payment proof file ──
    var fileInput = $('o99-file'), drop = $('o99-drop');
    var OK_TYPES = /^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/;
    var OK_EXT = /\.(jpe?g|png|webp|heic|heif|pdf)$/i;
    function showError(msg) { var e = $('o99-error'); e.textContent = msg; e.hidden = !msg; }
    function setFile(f) {
      showError('');
      st.file = null;
      drop.querySelector('.o99-drop-empty').hidden = false;
      drop.querySelector('.o99-drop-file').hidden = true;
      if (!f) return;
      if (!OK_TYPES.test(f.type) && !OK_EXT.test(f.name)) { fileInput.value = ''; showError(t('o99.err.file')); return; }
      if (f.size > CONFIG.maxBytes) { fileInput.value = ''; showError(t('o99.err.size')); return; }
      st.file = f;
      var thumb = $('o99-thumb');
      if (/^image\/(jpeg|png|webp)$/.test(f.type)) { thumb.src = URL.createObjectURL(f); thumb.hidden = false; } else { thumb.removeAttribute('src'); thumb.hidden = true; }
      $('o99-fname').textContent = f.name + ' (' + (f.size < 1048576 ? Math.max(1, Math.round(f.size / 1024)) + ' KB' : (f.size / 1048576).toFixed(1) + ' MB') + ')';
      drop.querySelector('.o99-drop-empty').hidden = true;
      drop.querySelector('.o99-drop-file').hidden = false;
    }
    fileInput.addEventListener('change', function () { setFile(fileInput.files[0]); });
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) {
      var f = e.dataTransfer && e.dataTransfer.files[0];
      if (!f) return;
      try { fileInput.files = e.dataTransfer.files; } catch (err) {}
      setFile(f);
    });

    // ── Steps ──
    var steps = form.querySelectorAll('.o99-step'), pills = form.querySelectorAll('.o99-progress li');
    function validateStep(n) {
      var fields = steps[n].querySelectorAll('input:not([type=file]), textarea');
      for (var i = 0; i < fields.length; i++) {
        var f = fields[i];
        if (f.closest('[hidden]') || f.closest('.o99-hp')) continue;
        if (!f.checkValidity()) { f.classList.add('o99-invalid'); f.reportValidity(); f.focus(); return false; }
        f.classList.remove('o99-invalid');
      }
      if (n === 3 && !st.file) { showError(t('o99.err.noFile')); fileInput.focus(); return false; }
      return true;
    }
    form.addEventListener('input', function (e) { if (e.target.checkValidity && e.target.checkValidity()) e.target.classList.remove('o99-invalid'); });

    function go(n) {
      steps.forEach(function (s, i) { s.classList.toggle('on', i === n); });
      pills.forEach(function (p, i) { p.className = i < n ? 'done' : i === n ? 'on' : ''; });
      var top = form.getBoundingClientRect().top;
      if (top < 70) form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      var first = steps[n].querySelector('input:not([type=hidden]):not([type=file]), textarea, button');
      if (first && n > 0) first.focus({ preventScroll: true });
    }
    form.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = +b.dataset.go, current = [].indexOf.call(steps, form.querySelector('.o99-step.on'));
        if (target > current && !validateStep(current)) return;
        go(target);
      });
    });

    // ── Submit ──
    function readBase64(file) {
      return new Promise(function (resolve, reject) {
        var r = new FileReader();
        r.onload = function () { resolve(String(r.result).split(',')[1]); };
        r.onerror = function () { reject(r.error); };
        r.readAsDataURL(file);
      });
    }

    var submitBtn = $('o99-submit'), sending = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending || !validateStep(3)) return;
      if (!CONFIG.endpoint) { showError(t('o99.err.send')); return; }
      sending = true;
      submitBtn.disabled = true;
      submitBtn.textContent = t('o99.sending');
      showError('');

      readBase64(st.file).then(function (b64) {
        var fd = new FormData(form);
        var payload = {
          code: code,
          lang: (window.VT_I18N && window.VT_I18N.lang) || 'ro',
          clientType: st.type,
          name: st.type === 'pf' ? val('o99-name') : val('o99-contact'),
          company: st.type === 'pj' ? val('o99-company') : '',
          cui: st.type === 'pj' ? val('o99-cui').toUpperCase().replace(/\s/g, '') : '',
          address: val('o99-address'),
          email: val('o99-email'),
          phone: val('o99-phone'),
          industry: P[st.ind].label,
          business: val('o99-biz'),
          what: val('o99-what'),
          tagline: val('o99-tagline'),
          style: STYLE_NAMES[st.style],
          color: st.color || P[st.ind].color,
          goal: val('o99-goal'),
          links: val('o99-links'),
          consentTerms: $('o99-terms').checked,
          consentWithdrawal: $('o99-withdraw').checked,
          source: source,
          website: fd.get('website') || '',
          file: { name: st.file.name, type: st.file.type || '', data: b64 }
        };
        var ctrl = window.AbortController ? new AbortController() : null;
        var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 90000);
        // text/plain body keeps it a "simple" request: no CORS preflight, which Apps Script can't answer.
        return fetch(CONFIG.endpoint, { method: 'POST', body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined })
          .then(function (res) { if (timer) clearTimeout(timer); return res.json(); });
      }).then(function (res) {
        if (!res || !res.ok) throw new Error((res && res.error) || 'send failed');
        store('o99-code', null);
        store('o99-src', null);
        form.hidden = true;
        $('o99-done-code').textContent = code;
        $('o99-done').hidden = false;
        $('o99-done').focus();
        if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { value: 99, currency: 'RON' });
      }).catch(function () {
        showError(t('o99.err.send'));
      }).then(function () {
        sending = false;
        submitBtn.disabled = false;
        submitBtn.textContent = t('o99.submit');
      });
    });

    setPlaceholders();
    render(false);
  });
})();
