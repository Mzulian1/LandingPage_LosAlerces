(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var hd = $('#hd'), burger = $('#burger');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]anim/.test(location.search);
  var desktop = function () { return matchMedia('(min-width: 1080px)').matches; };
  var lenis = null;

  /* ---------- Menú: desplegables, hamburguesa, teclado ---------- */
  var items = $$('.has-dd');
  function setOpen(li, open) {
    li.classList.toggle('open', open);
    var b = $('.car', li); if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function closeAll(except) { items.forEach(function (li) { if (li !== except) setOpen(li, false); }); }
  function setMenu(open) {
    hd.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    if (lenis) { open ? lenis.stop() : lenis.start(); }
    document.documentElement.style.overflow = (open && !lenis) ? 'hidden' : '';
    if (!open) closeAll();
  }
  items.forEach(function (li) {
    var btn = $('.car', li), timer, hov = 0;
    btn.addEventListener('click', function () { if (Date.now() - hov < 600) return; var o = !li.classList.contains('open'); closeAll(li); setOpen(li, o); });
    li.addEventListener('mouseenter', function () { if (!desktop()) return; clearTimeout(timer); closeAll(li); if (!li.classList.contains('open')) hov = Date.now(); setOpen(li, true); });
    li.addEventListener('mouseleave', function () { if (!desktop()) return; timer = setTimeout(function () { setOpen(li, false); }, 180); });
    li.addEventListener('focusout', function (e) { if (desktop() && !li.contains(e.relatedTarget)) setOpen(li, false); });
    li.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' && (e.target === btn || e.target.classList.contains('top'))) {
        e.preventDefault(); closeAll(li); setOpen(li, true); var a = $('.dd a', li); if (a) a.focus();
      }
    });
  });
  burger.addEventListener('click', function () { setMenu(!hd.classList.contains('menu-open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openLi = items.filter(function (li) { return li.classList.contains('open'); })[0];
    var inMenu = hd.classList.contains('menu-open');
    if (openLi) { var had = openLi.contains(document.activeElement); setOpen(openLi, false); if (had) $('.car', openLi).focus(); }
    if (inMenu && !openLi) { setMenu(false); burger.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (!hd.contains(e.target)) { closeAll(); if (hd.classList.contains('menu-open')) setMenu(false); }
  });
  addEventListener('resize', function () { if (desktop() && hd.classList.contains('menu-open')) setMenu(false); });

  /* ---------- Anclas: el encabezado no cambia de alto, así que el destino es exacto ---------- */
  function goTo(id, now) {
    var t = id.length > 1 && document.getElementById(id.slice(1)); if (!t) return false;
    var y = t.id === 'inicio' ? 0 : t.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(t).scrollMarginTop) || 0);
    if (lenis) lenis.scrollTo(y, { duration: 1.1, immediate: !!now, force: true });
    else window.scrollTo({ top: y, behavior: 'auto' });
    history.replaceState(null, '', id);
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href');
    if (id === '#') return;
    if (hd.contains(a)) { closeAll(); if (hd.classList.contains('menu-open')) setMenu(false); }
    if (goTo(id)) {
      e.preventDefault();
      var t = document.getElementById(id.slice(1));                 // el foco acompaña al salto (teclado y lector de pantalla)
      if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
      t.focus({ preventScroll: true });
    }
  });

  /* ---------- Formulario (demostración) ---------- */
  var form = $('#cform');
  var rules = [
    { id: 'f-nombre', err: 'e-nombre', test: function (el) { return el.value.trim() ? '' : 'Escriba su nombre.'; } },
    { id: 'f-correo', err: 'e-correo', test: function (el) {
        var v = el.value.trim(); if (!v) return 'Escriba su correo.';
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Revise el formato del correo, por ejemplo nombre@institucion.cl.'; } },
    { id: 'f-msg', err: 'e-msg', test: function (el) { return el.value.trim() ? '' : 'Escriba su mensaje.'; } },
    { id: 'f-ok', err: 'e-ok', test: function (el) { return el.checked ? '' : 'Marque la casilla para poder enviar su consulta.'; } }
  ];
  function check(r) {
    var el = document.getElementById(r.id), msg = r.test(el);
    document.getElementById(r.err).textContent = msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !msg;
  }
  if (form) {
    rules.forEach(function (r) {
      var el = document.getElementById(r.id);
      el.addEventListener('blur', function () { check(r); });                       // valida al salir del campo
      el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', function () { // limpia el error al corregir
        if (el.getAttribute('aria-invalid')) check(r);
        $('#fok').hidden = true;
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = rules.filter(function (r) { return !check(r); });
      if (bad.length) { document.getElementById(bad[0].id).focus(); return; }
      /* PENDIENTE (lo define la clínica): conectar el envío a un correo o servicio.
         Hoy el formulario solo valida en el navegador y muestra la confirmación;
         no se envía ningún dato. Para activarlo falta: destino (correo o servicio),
         texto de privacidad definitivo y confirmar si se agrega protección antispam. */
      form.reset();
      rules.forEach(function (r) { document.getElementById(r.err).textContent = ''; document.getElementById(r.id).removeAttribute('aria-invalid'); });
      var ok = $('#fok'); ok.hidden = false; ok.setAttribute('tabindex', '-1'); ok.focus();
    });
    $('#demo').addEventListener('click', function () {   // solo versión de demostración
      var d = { 'f-nombre': 'María Ejemplo Soto', 'f-inst': 'Mutual de Ejemplo', 'f-cargo': 'Asistente social',
        'f-correo': 'maria.ejemplo@ejemplo.cl', 'f-tel': '+56 9 0000 0000', 'f-motivo': 'Derivación de una persona',
        'f-msg': 'Hola, quisiera saber qué antecedentes necesitan para evaluar una derivación y cuáles son los tiempos de respuesta.' };
      Object.keys(d).forEach(function (k) { document.getElementById(k).value = d[k]; });
      document.getElementById('f-ok').checked = true;
      rules.forEach(function (r) { document.getElementById(r.err).textContent = ''; document.getElementById(r.id).removeAttribute('aria-invalid'); });
      $('#fok').hidden = true;
    });
  }

  /* ---------- Hilo del cuidado ----------
     Una sola línea nace en la portada, baja por el margen, entra en Alexito, se abre en las 8 líneas,
     acompaña los pasos y termina como una gota en la sección oscura. Los puntos se miden del documento. */
  var NS = 'http://www.w3.org/2000/svg', main = $('main'), root = document.documentElement;
  var motion = !reduce && !!(window.gsap && window.ScrollTrigger);
  function svg(cls, parent) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); parent.insertBefore(s, parent.firstChild); return s; }
  function add(s, tag, at) { var p = document.createElementNS(NS, tag); for (var k in at) p.setAttribute(k, at[k]); s.appendChild(p); return p; }
  function box(el, ref) { var r = el.getBoundingClientRect(), o = ref.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 }; }
  var hilo = svg('hilo', main), hp = add(hilo, 'path', {}), dot = add(hilo, 'circle', { r: 6 }), table = [], total = 0;
  var fan = $('.fan'), conv = $('.conv'), fnet = svg('net', fan), cnet = svg('net', conv);
  var fp = $$('.fan ol a').map(function () { return add(fnet, 'path', { pathLength: 1 }); });
  var cp = $$('.conv li').map(function (li) { return add(cnet, 'path', li.classList.contains('pd') ? { class: 'pd' } : { pathLength: 1 }); });
  var dark = $('.dark'), dropP = $('.drop path'), steps = $$('.sp'), tabs = $$('.tabs a'), sec8 = $('#lineas'), ficha = $('.ficha');
  var dl = add($('.drop'), 'line', { y1: 0 }), dc = add($('.drop'), 'circle', { r: 6 });
  dark.classList.add('dr');
  var DIP = 110;

  function setDrop(d) {
    var w = main.clientWidth, c = w / 2, s = Math.min(w * 0.42, 260);
    dropP.setAttribute('d', 'M0 0H' + w + 'V1H' + (c + s) + 'C' + (c + s * 0.45) + ' 1 ' + (c + s * 0.3) + ' ' + d + ' ' + c + ' ' + d + 'C' + (c - s * 0.3) + ' ' + d + ' ' + (c - s * 0.45) + ' 1 ' + (c - s) + ' 1H0Z');
    dl.setAttribute('x1', c); dl.setAttribute('x2', c); dl.setAttribute('y2', Math.max(0, d - 16)); dc.setAttribute('cx', c); dc.setAttribute('cy', d - 16); dc.style.opacity = d > 24 ? 1 : 0;
  }
  function draw() {
    var small = innerWidth <= 900, W = main.clientWidth, side = box($('.side'), main), q = box($('#quienes .eyebrow'), main), wr = box($('#quienes .wrap'), main);
    var intro = box($('.intro'), main), al = box($('.disc'), main), fb = box(fan, main), dk = box(dark, main), last = box(steps[7], main), sp = box($('.sps'), main);
    var rail = small ? 11 : Math.min(W - 18, wr.r - 14), x8 = small ? 11 : box($('.sps'), main).l;
    if (sec8.classList.contains('st')) x8 -= parseFloat(getComputedStyle($('.lg')).columnGap) / 2; else if (!small) x8 = 18;
    var P = [[side.l + 1, side.b - 2], [rail, q.t + (small ? 10 : 60)], [rail, intro.b - (small ? 0 : 60)], [al.x, al.t]];
    if (small) { var f1 = box($('.fan ol a'), main); P.push([al.x, al.b + 24], [11, f1.y - 8]); }
    else P.push([al.x, fb.b + 10]);
    if (!small && !sec8.classList.contains('st')) P.push([x8, box($('#lineas h2'), main).t - 12]);   // sin ficha: baja por el margen, sin cruzar el título
    P.push([x8, sp.t + (small ? 0 : 20)], [x8, last.b - (small ? 0 : 60)], [W / 2, dk.t]);
    var d = 'M' + P[0].join(' '), px = P[0][0], py = P[0][1];
    table = [[py, 0, px]]; total = 0;
    for (var i = 1; i < P.length; i++) {
      var a = P[i - 1], b = P[i], m = (a[1] + b[1]) / 2, st = a[0] === b[0] ? 1 : 24;
      d += st === 1 ? 'L' + b.join(' ') : 'C' + [a[0], m, b[0], m, b[0], b[1]].join(' ');
      for (var n = 1; n <= st; n++) {                                // largo del trazo sin pedirle medidas al SVG
        var t = n / st, u = 1 - t, x = a[0] * (u * u * u + 3 * u * u * t) + b[0] * (3 * u * t * t + t * t * t), y = a[1] * u * u * u + 3 * m * u * t + b[1] * t * t * t;
        total += Math.hypot(x - px, y - py); px = x; py = y; table.push([y, total, x]);
      }
    }
    hp.setAttribute('d', d); hp.setAttribute('pathLength', total); hp.style.strokeDasharray = total + ' ' + total;
    // Abanico
    var ac = box($('.disc'), fan);
    $$('.fan ol a').forEach(function (a, i) {
      var r = box(a, fan), left = i < 4, y = r.y, x0, x1;
      if (small) { var off = 11 - fan.getBoundingClientRect().left + main.getBoundingClientRect().left; fp[i].setAttribute('d', 'M' + off + ' ' + (y - 8) + 'Q' + off + ' ' + y + ' ' + (off + 9) + ' ' + y + 'H' + (r.l + 14)); return; }
      x0 = left ? ac.l + 8 : ac.r - 8; x1 = left ? r.r + 14 : r.l - 14;
      var y0 = ac.y + (y - ac.y) * 0.28, mx = (x0 + x1) / 2;
      fp[i].setAttribute('d', 'M' + x0 + ' ' + y0 + 'C' + mx + ' ' + y0 + ' ' + mx + ' ' + y + ' ' + x1 + ' ' + y);
    });
    // Derivaciones: las líneas convergen en la clínica
    var nd = box($('.node'), conv);
    $$('.conv li').forEach(function (li, i) {
      var r = box(li, conv);
      if (small) { var my = (r.b + nd.t) / 2; cp[i].setAttribute('d', 'M' + r.x + ' ' + (r.b + 10) + 'C' + r.x + ' ' + my + ' ' + nd.x + ' ' + my + ' ' + nd.x + ' ' + (nd.t + 2)); return; }
      var xr = r.r + 16, mx = (xr + nd.l) / 2;
      cp[i].setAttribute('d', 'M' + xr + ' ' + r.y + 'C' + mx + ' ' + r.y + ' ' + mx + ' ' + nd.y + ' ' + (nd.l + 2) + ' ' + nd.y);
    });
  }
  function look(v, key, out) {                                       // interpola la tabla [y, largo, x]
    if (v <= table[0][key]) return table[0][out];
    for (var i = 1; i < table.length; i++) if (table[i][key] >= v) { var a = table[i - 1], b = table[i], k = (v - a[key]) / Math.max(0.01, b[key] - a[key]); return a[out] + (b[out] - a[out]) * k; }
    return table[table.length - 1][out];
  }
  function lenAt(y) { return look(y, 0, 1); }
  function tip(len) {
    dot.setAttribute('cx', look(len, 1, 2)); dot.setAttribute('cy', look(len, 1, 0)); dot.style.opacity = len > total - 2 ? 0 : 1;
    hp.style.strokeDashoffset = total - len;
  }

  /* ---------- Las 8 líneas: paso activo (ficha en escritorio, pestañas en celular) ---------- */
  var cards = [], active = -1;
  function setActive(i) {
    if (i === active) return; active = i;
    steps.forEach(function (s, n) { s.classList.toggle('on', n === i); });
    cards.forEach(function (c, n) { c.classList.toggle('on', n === i); });
    tabs.forEach(function (t, n) { n === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); });
  }
  function pick() {
    var y = sec8.classList.contains('st') ? innerHeight * 0.6 : hh() + 150, k = 0;
    steps.forEach(function (s, n) { if (s.getBoundingClientRect().top <= y) k = n; });
    setActive(k);
  }
  function hh() { return hd.offsetHeight; }
  addEventListener('scroll', pick, { passive: true });

  function still() { draw(); setDrop(DIP); tip(total); pick(); }
  if (!motion) {                                                     // movimiento reducido: todo completo y quieto
    still(); addEventListener('load', still); addEventListener('resize', still);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(still);
    return;
  }

  /* ---------- Movimiento (Lenis + GSAP ScrollTrigger) ---------- */
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  steps.forEach(function (s, i) {
    var c = document.createElement('div'); c.className = 'fk';
    c.innerHTML = '<p class="fn"><span>' + (i + 1) + '</span></p><p class="ft"></p>';
    var im = $('img', s).cloneNode(); im.loading = 'eager'; $('.fn', c).appendChild(im); $('.ft', c).textContent = $('h3', s).textContent; c.appendChild($('.cp', s).cloneNode(true));
    ficha.appendChild(c); cards.push(c);
  });
  ficha.classList.add('br');
  // Palabras: siguen siendo texto normal; solo se envuelven para poder animarlas
  function words(el) {
    var out = [];
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 1) return walk(c);
        var f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function (w) { if (!w.trim()) { f.appendChild(document.createTextNode(w)); return; } var s = document.createElement('span'); s.className = 'w'; s.textContent = w; f.appendChild(s); out.push(s); });
        n.replaceChild(f, c);
      });
    })(el);
    return out;
  }
  var man = words($('.man')), cq = words($('.cq'));

  function layout() {
    var foot = $('footer'), desk = innerWidth > 900;
    sec8.classList.toggle('st', desk);
    if (desk) { var fh = ficha.offsetHeight; ficha.style.setProperty('--fh', fh + 'px'); if (fh > innerHeight - hh() - 16) sec8.classList.remove('st'); }
    root.classList.toggle('mv', foot.offsetHeight <= innerHeight - hh());
    draw(); active = -1; pick();
  }
  ScrollTrigger.addEventListener('refreshInit', layout);
  layout();

  var cur = { l: 0 };
  function follow(now) {
    var y = window.scrollY + innerHeight * 0.62 - (main.getBoundingClientRect().top + window.scrollY), l = lenAt(y);
    if (now) { gsap.killTweensOf(cur); cur.l = l; tip(l); }
    else gsap.to(cur, { l: l, duration: 0.35, ease: 'power2.out', overwrite: true, onUpdate: function () { tip(cur.l); } });
  }
  addEventListener('scroll', function () { follow(); }, { passive: true });
  ScrollTrigger.addEventListener('refresh', function () { follow(true); });

  // Manifiesto: de gris a tinta, palabra por palabra
  gsap.fromTo(man, { color: '#8a8d78' }, { color: function (i, el) { return el.closest('em') ? '#5f7020' : '#2b3318'; }, stagger: 0.5, duration: 1, ease: 'none',
    scrollTrigger: { trigger: '.man', start: 'top 82%', end: 'bottom 58%', scrub: true } });
  // Abanico y convergencia: las líneas se dibujan; las etiquetas siempre están a la vista
  gsap.fromTo(fp, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: fan, start: 'top 70%', end: innerWidth > 900 ? 'center 52%' : 'bottom 75%', scrub: true } });
  gsap.fromTo(cp.slice(0, 2), { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: conv, start: 'top 85%', end: 'center 60%', scrub: true } });
  // Gota: el hilo hunde el borde de la sección oscura
  var dip = { d: 1 }; setDrop(1);
  gsap.to(dip, { d: DIP, ease: 'none', onUpdate: function () { setDrop(dip.d); }, scrollTrigger: { trigger: dark, start: 'top 64%', end: 'top 40%', scrub: true, onRefresh: function () { setDrop(dip.d); } } });
  // Frase de cierre: las palabras llegan sueltas y se acomodan
  var rnd = function (i, k) { var v = Math.sin((i + 1) * 12.9898 * k) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }, amp = Math.min(1, innerWidth / 1100);
  gsap.from(cq, { x: function (i) { return rnd(i, 1) * 150 * amp; }, y: function (i) { return rnd(i, 2) * 90 * amp; }, rotation: function (i) { return rnd(i, 3) * 10; }, ease: 'power2.out', stagger: 0.02, duration: 1,
    scrollTrigger: { trigger: '.cq', start: 'top 95%', end: 'top 50%', scrub: true } });
  // Cifras: el HTML trae el valor final; la cuenta es solo adorno
  $$('.num').forEach(function (el) {
    var to = +el.dataset.to, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: function () {
      gsap.to(o, { v: to, duration: 1, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); }, onComplete: function () { el.textContent = to; } });
    } });
  });

  // El pie fijo puede estar tapado: con teclado, la página baja hasta descubrirlo
  $('footer').addEventListener('focusin', function () {
    if (window.scrollY + innerHeight < root.scrollHeight - 4) lenis ? lenis.scrollTo(root.scrollHeight, { duration: 0.6 }) : window.scrollTo(0, root.scrollHeight);
  });

  // Una sola nueva medida cuando ya están la tipografía y las imágenes (ScrollTrigger mide solo al cargar)
  var again; function refresh() { clearTimeout(again); again = setTimeout(function () { ScrollTrigger.refresh(); }, 200); }
  var fontsLate = !!(document.fonts && document.fonts.status !== 'loaded');
  if (fontsLate) document.fonts.ready.then(function () { if (document.readyState === 'complete') refresh(); });
  addEventListener('load', function () { if (location.hash.length > 1) setTimeout(function () { goTo(location.hash, true); }, 60); });
})();
