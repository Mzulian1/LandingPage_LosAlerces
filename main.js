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
  var destino = null;                                                // lo define la escena de las 8 líneas
  function goTo(id, now) {
    var t = id.length > 1 && document.getElementById(id.slice(1)); if (!t) return false;
    var y = destino && destino(t);
    if (y == null || y === false) y = t.id === 'inicio' ? 0 : t.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(t).scrollMarginTop) || 0);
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

  /* ---------- Utilidades ---------- */
  var NS = 'http://www.w3.org/2000/svg', main = $('main'), root = document.documentElement;
  var motion = !reduce && !!(window.gsap && window.ScrollTrigger);
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, mix = function (a, b, t) { return a + (b - a) * t; };
  var io2 = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };   // power2.inOut
  function svg(cls, parent) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); parent.insertBefore(s, parent.firstChild); return s; }
  function add(s, tag, at) { var p = document.createElementNS(NS, tag); for (var k in at) p.setAttribute(k, at[k]); s.appendChild(p); return p; }
  function set(el, at) { for (var k in at) el.setAttribute(k, at[k]); }
  function box(el, ref) { var r = el.getBoundingClientRect(), o = ref.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width, h: r.height }; }
  function trazo(p, a, b) { p.style.strokeDasharray = Math.max(0, b - a) + ' 2'; p.style.strokeDashoffset = -a; p.style.visibility = b - a > 0.001 ? 'visible' : 'hidden'; }   // muestra el tramo a..b de un path con pathLength=1

  /* ---------- T2. El hilo ----------
     Dos tramos sobre la página (portada → 8 líneas y 8 líneas → frase de cierre). Entre ambos sigue dentro de la escena de cubos.
     El largo se calcula aquí, sin pedirle medidas al SVG, para no frenar la carga. */
  var capa = svg('hilo', main);
  function Hilo() {
    var p = add(capa, 'path', {}), dot = add(capa, 'circle', { r: 6 }), T = [[0, 0, 0]], total = 0, cur = { l: 0 };
    function look(v, key, out) {
      if (v <= T[0][key]) return T[0][out];
      for (var i = 1; i < T.length; i++) if (T[i][key] >= v) { var a = T[i - 1], b = T[i], k = (v - a[key]) / Math.max(0.01, b[key] - a[key]); return a[out] + (b[out] - a[out]) * k; }
      return T[T.length - 1][out];
    }
    var me = {
      puntos: function (P) {
        if (P.length < 2) { p.removeAttribute('d'); dot.style.opacity = 0; total = 0; return; }
        var d = 'M' + P[0].join(' '), px = P[0][0], py = P[0][1]; T = [[py, 0, px]]; total = 0;
        for (var i = 1; i < P.length; i++) {
          var a = P[i - 1], b = P[i], m = (a[1] + b[1]) / 2, st = a[0] === b[0] ? 1 : 24;
          d += st === 1 ? 'L' + b.join(' ') : 'C' + [a[0], m, b[0], m, b[0], b[1]].join(' ');
          for (var n = 1; n <= st; n++) {
            var t = n / st, u = 1 - t, x = a[0] * (u * u * u + 3 * u * u * t) + b[0] * (3 * u * t * t + t * t * t), y = a[1] * u * u * u + 3 * m * u * t + b[1] * t * t * t;
            total += Math.hypot(x - px, y - py); px = x; py = y; T.push([y, total, x]);
          }
        }
        set(p, { d: d, pathLength: total }); p.style.strokeDasharray = total + ' ' + total;
      },
      punta: function (l) { if (!total) return; set(dot, { cx: look(l, 1, 2), cy: look(l, 1, 0) }); dot.style.opacity = l > total - 2 || l < 1 ? 0 : 1; p.style.strokeDashoffset = total - l; },
      completo: function () { me.punta(total); },
      sigue: function (y, ya) {
        var l = look(y, 0, 1);
        if (ya) { gsap.killTweensOf(cur); cur.l = l; me.punta(l); }
        else gsap.to(cur, { l: l, duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: function () { me.punta(cur.l); } });
      }
    };
    return me;
  }
  var h1 = Hilo(), h2 = Hilo();

  var sec = $('#lineas'), esc = $('.esc'), lz = $('.lienzo'), cv = $('.cv'), steps = $$('.sp'), tabs = $$('.tabs a'), fin = $('.fin'), pasos = $$('.steps li');
  var fan = $('.fan'), conv = $('.conv'), fnet = svg('net', fan), cnet = svg('net', conv), dark = $('.dark');
  var fli = $$('.fan ol li'), fp = fli.map(function () { return add(fnet, 'path', { pathLength: 1 }); });
  var cli = $$('.conv li'), cp = cli.map(function (li) { return add(cnet, 'path', li.classList.contains('pd') ? { 'class': 'pd' } : { pathLength: 1 }); });
  var drop = $('.drop'), dropP = $('.drop path'), dl = add(drop, 'line', { y1: 0 }), dc = add(drop, 'circle', { r: 6 }), DIP = 120;
  dark.classList.add('dr');
  function setDrop(d, y) {                                           // d: cuánto se hunde el borde; y: dónde va el punto
    var w = main.clientWidth, c = w / 2, s = Math.min(w * 0.42, 260);
    dropP.setAttribute('d', 'M0 0H' + w + 'V1H' + (c + s) + 'C' + (c + s * 0.45) + ' 1 ' + (c + s * 0.3) + ' ' + d + ' ' + c + ' ' + d + 'C' + (c - s * 0.3) + ' ' + d + ' ' + (c - s * 0.45) + ' 1 ' + (c - s) + ' 1H0Z');
    set(dl, { x1: c, x2: c, y2: Math.max(0, y) }); set(dc, { cx: c, cy: y }); dc.style.opacity = y > 4 ? 1 : 0;
  }

  /* ---------- T5. Escena de las 8 líneas ---------- */
  var circ = svg('circ', cv), enh = svg('enh', cv), anillos = [0, 1, 2, 3].map(function () { return add(circ, 'circle', {}); });
  var pMapa = add(enh, 'path', { pathLength: 1 }), pLazo = add(enh, 'path', { pathLength: 1 }), pAro = add(enh, 'path', { pathLength: 1 }), pSale = add(enh, 'path', { pathLength: 1 });
  var luces = [0, 1, 2].map(function () { return add(enh, 'circle', { r: 5, 'class': 'lz' }); }), axl = $('.axl');
  var blq = steps.map(function (s) { return $$('.cp li', s); }), modo = '', G = {}, GL = null, activa = -2;
  function hh() { return hd.offsetHeight; }
  function puedeGL() { try { var c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; var x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; } }
  var conGL = motion && puedeGL();

  function medir() {                                                 // geometría de la escena, en píxeles del lienzo
    var c = cv.getBoundingClientRect(), W = c.width, H = c.height;
    G = { W: W, H: H, top: sec.getBoundingClientRect().top + window.scrollY, vh: innerHeight };
    if (modo === 'st') {
      var a = box(steps[0], cv), b = box(steps[1], cv);              // impares a la derecha, pares a la izquierda
      G.cx = (b.r + a.l) / 2; G.cy = H / 2; G.S = Math.min(a.l - b.r - 40, H * 0.6, 420);
      var paso = (H - 24) / 8; G.sl = []; for (var i = 0; i < 8; i++) G.sl.push([W - 68, 12 + paso * (i + 0.5)]);
      G.sS = Math.min(paso * 0.84, 80, G.S * 0.35);
      G.ax = W * 0.36; G.ay = H / 2; G.R = Math.min(H * 0.37, W * 0.24); G.aS = G.R * 0.5; G.y0 = 0;
      tabs.forEach(function (t, i) { t.style.top = G.sl[i][1] + 'px'; });
    } else {
      var m = W / 8; G.cx = W / 2; G.cy = (H - 52) / 2 + 2; G.S = Math.min(H - 66, W * 0.62);
      G.sl = []; for (var k = 0; k < 8; k++) G.sl.push([m * (k + 0.5), H - 27]); G.sS = Math.min(m * 0.92, 46);
      G.ax = W / 2; G.ay = H / 2; G.R = Math.min(H / 2 - 32, W * 0.4); G.aS = Math.min(58, G.R * 0.62);
      G.y0 = hh() + lz.offsetHeight;
      var o = window.scrollY;
      G.art = steps.map(function (s, i) { var r = s.getBoundingClientRect(); return { t: r.top + o, b: r.bottom + o, li: blq[i].map(function (l) { return l.getBoundingClientRect().top + o; }) }; });
      G.ft = fin.getBoundingClientRect().top + o;
      tabs.forEach(function (t) { t.style.top = ''; });
    }
    G.ring = []; for (var n = 0; n < 8; n++) { var an = (-90 + 45 * n) * Math.PI / 180; G.ring.push([G.ax + G.R * Math.cos(an), G.ay + G.R * Math.sin(an)]); }
    set(pMapa, { d: 'M' + G.sl.map(function (p) { return p.join(' '); }).join('L') });
    set(pAro, { d: 'M' + G.ax + ' ' + (G.ay - G.R) + 'A' + G.R + ' ' + G.R + ' 0 0 1 ' + G.ax + ' ' + (G.ay + G.R) + 'A' + G.R + ' ' + G.R + ' 0 0 1 ' + G.ax + ' ' + (G.ay - G.R) });
    set(pSale, { d: 'M' + G.ax + ' ' + (G.ay + G.R + G.aS * 0.5) + 'V' + H });
    var as = modo === 'st' ? G.R * 1.12 : G.R * 1.05; axl.style.cssText = 'height:' + as + 'px;left:' + G.ax + 'px;top:' + G.ay + 'px';
  }
  function lazo(i, x, y) {                                           // recorrido desde la figura anterior hasta donde se arma la siguiente, sin pasar sobre el texto
    if (i < 0) return modo === 'st' ? 'M' + G.cx + ' 0V' + y : 'M11 0C11 ' + (y * 0.8) + ' ' + (x * 0.4) + ' ' + y + ' ' + x + ' ' + y;
    var s = G.sl[i];
    if (modo !== 'st') return 'M' + s.join(' ') + 'C' + s[0] + ' ' + (s[1] - 60) + ' ' + x + ' ' + (y + 70) + ' ' + x + ' ' + y;
    var gx = G.W - 118, by = G.H - 12, r = 20;
    return s[1] > by - 2 * r ? 'M' + s[0] + ' ' + s[1] + 'H' + (gx + r) + 'Q' + gx + ' ' + s[1] + ' ' + gx + ' ' + by + 'H' + (x + r) + 'Q' + x + ' ' + by + ' ' + x + ' ' + (by - r) + 'V' + y
      : 'M' + s[0] + ' ' + s[1] + 'H' + (gx + r) + 'Q' + gx + ' ' + s[1] + ' ' + gx + ' ' + (s[1] + r) + 'V' + (by - r) + 'Q' + gx + ' ' + by + ' ' + (gx - r) + ' ' + by + 'H' + (x + r) + 'Q' + x + ' ' + by + ' ' + x + ' ' + (by - r) + 'V' + y;
  }
  function estado(y) {                                               // y = scroll. Devuelve armado, conexión y luces de cada línea
    var A = [], K = [], L = [], C, act = -1, i, n;
    if (modo === 'st') {
      var p = (y - G.top + hh()) / G.vh - 1;
      for (i = 0; i < 8; i++) {
        var t = p - i; A.push(clamp(t / 0.4)); K.push(clamp((t - 0.75) / 0.25)); n = blq[i].length;
        L.push(blq[i].map(function (_, j) { return t >= 0.2 + 0.6 * j / n ? 1 : 0; }));
      }
      C = clamp((p - 8) / 0.7); act = p < 0 ? -1 : p >= 8 ? 8 : Math.floor(p);
      return { A: A, K: K, L: L, C: C, act: act, entra: clamp((p + 0.6) / 0.6), sale: clamp((p - 8.7) / 0.3), p: p };
    }
    var y0 = y + G.y0, h = G.vh - G.y0;
    for (i = 0; i < 8; i++) {
      var a = G.art[i]; A.push(clamp((y0 + h * 0.65 - a.t) / (h * 0.5))); K.push(clamp((y0 + h - a.b) / (h * 0.35)));
      L.push(a.li.map(function (l) { return l < y0 + h * 0.72 ? 1 : 0; }));
      if (a.t < y0 + h * 0.5) act = i;
    }
    C = clamp((y0 + h * 0.6 - G.ft) / (h * 0.55)); if (G.ft < y0 + h * 0.5) act = 8;
    return { A: A, K: K, L: L, C: C, act: act, entra: clamp((y0 + h * 0.9 - G.art[0].t) / (h * 0.4)), sale: 0, p: 0 };
  }
  function textos(e) {
    if (modo === 'st') steps.forEach(function (s, i) { blq[i].forEach(function (l, j) { l.classList.toggle('v', !!e.L[i][j]); }); });
    steps.forEach(function (s, i) { var u = -1; e.L[i].forEach(function (v, j) { if (v) u = j; }); blq[i].forEach(function (l, j) { l.classList.toggle('lit', j === u && i === e.act); }); });
    /* en computador el texto se va antes de que la figura viaje al mapa, y el cierre aparece cuando las figuras ya formaron el círculo */
    var a = e.act; if (modo === 'st') { if (a >= 0 && a < 8 && e.K[a] > 0.04) a += 0.5; if (a === 8 && e.C < 0.62) a = 7.5; }
    if (a === activa) return; activa = a;
    steps.forEach(function (s, i) { s.classList.toggle('on', i === a); s.classList.toggle('ido', i < a); });
    fin.classList.toggle('on', a === 8); sec.classList.toggle('ini', a < 0);
    tabs.forEach(function (t, i) { i === Math.floor(a) && e.act < 8 ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); });
  }
  var suave = [];
  function escena(y, seg) {
    var e = estado(y), c = io2(clamp(e.C / 0.85)), F = [], j = 0; textos(e);
    for (var i = 0; i < 8; i++) {
      var k = io2(e.K[i]), sl = G.sl[i], ri = G.ring[i], ult = -1; e.L[i].forEach(function (v, n) { if (v) ult = n; });
      suave[i] = suave[i] || e.L[i].map(function () { return 0; });
      var meta = e.L[i].map(function (v, n) { return v ? (e.K[i] > 0.4 ? 0.12 : n === ult ? 1 : 0.42) : 0; });
      suave[i] = suave[i].map(function (v, n) { return v + (meta[n] - v) * Math.min(1, seg * 7); });
      F.push({ x: mix(mix(G.cx, sl[0], k), ri[0], c), y: mix(mix(G.cy, sl[1], k), ri[1], c), s: mix(mix(G.S, G.sS, k), G.aS, c), a: e.A[i], luz: suave[i],
        giro: Math.sin(performance.now() / 2600 + i) * 0.13 * (1 - k * 0.6) });
    }
    while (j < 8 && e.K[j] >= 1) j++;
    trazo(pMapa, 0, j < 1 ? 0 : clamp((j - 1 + (j < 8 ? io2(e.K[j]) : 0)) / 7)); pMapa.style.opacity = pLazo.style.opacity = 1 - clamp(c * 3);
    if (j < 8) {
      if (e.K[j] <= 0.5) { set(pLazo, { d: lazo(j - 1, F[j].x, F[j].y) }); trazo(pLazo, e.K[j] * 2, j ? 1 : e.entra); }
      else if (j < 7) { set(pLazo, { d: lazo(j, G.cx, G.cy) }); trazo(pLazo, 0, (e.K[j] - 0.5) * 2); }
      else trazo(pLazo, 0, 0);
    } else trazo(pLazo, 0, 0);
    trazo(pAro, 0, clamp((e.C - 0.35) / 0.65)); trazo(pSale, 0, e.sale);
    axl.style.opacity = clamp((c - 0.35) / 0.5);
    var x = mix(G.cx, G.ax, c), yy = mix(G.cy, G.ay, c); anillos.forEach(function (o, n) { set(o, { cx: x, cy: yy, r: mix(G.S * (0.42 + n * 0.16), G.R * (0.62 + n * 0.38), c) }); });
    enh.classList.toggle('circuito', e.C >= 1);
    if (GL) { GL.tamano(G.W, G.H); GL.dibuja(F); }
  }

  /* ---------- Posiciones de todo lo que se dibuja ---------- */
  function draw() {
    var small = innerWidth <= 900, W = main.clientWidth, pt = box($('.pt'), main), wr = box($('#quienes .wrap'), main), S = box(sec, main);
    var intro = box($('.intro'), main), al = box($('.disc'), main), fb = box(fan, main), dk = box(dark, main);
    var rail = small ? 11 : Math.min(W - 18, wr.r - 14), P = [[pt.x, pt.y], [rail, small ? pt.b + 38 : pt.y + 150], [rail, intro.b - (small ? 0 : 60)], [al.x, al.t]];
    if (small) P.push([al.x, al.b + 24], [11, box(fli[0], main).y - 8]); else P.push([al.x, fb.b + 10]);
    if (modo === 'st') { h1.puntos(P.concat([[G.cx, S.t]])); h2.puntos([[G.ax, S.b - 1], [W / 2, dk.t]]); }
    else if (modo === 'mo') { h1.puntos(P.concat([[11, box(lz, main).t]])); h2.puntos([[W / 2, S.b - 1], [W / 2, dk.t]]); }
    else { var g = small ? 11 : 18; if (!small) P.push([g, box($('#lineas h2'), main).t - 12]); h1.puntos(P.concat([[g, S.b], [W / 2, dk.t]])); h2.puntos([]); }
    var ac = box($('.disc'), fan), off = 11 - fan.getBoundingClientRect().left + main.getBoundingClientRect().left;
    fli.forEach(function (li, i) {
      var r = box($('.mini', li), fan), left = i < 4, y = r.y;
      if (small) { set(fp[i], { d: 'M' + off + ' ' + (y - 8) + 'Q' + off + ' ' + y + ' ' + (off + 9) + ' ' + y + 'H' + (r.l + 4) }); return; }
      var x0 = left ? ac.l + 8 : ac.r - 8, x1 = left ? r.r : r.l, y0 = ac.y + (y - ac.y) * 0.28, mx = (x0 + x1) / 2;
      set(fp[i], { d: 'M' + x0 + ' ' + y0 + 'C' + mx + ' ' + y0 + ' ' + mx + ' ' + y + ' ' + x1 + ' ' + y });
    });
    var nd = box($('.node'), conv);
    cli.forEach(function (li, i) { var r = box(li, conv), my = (r.b + nd.t) / 2; set(cp[i], { d: 'M' + r.x + ' ' + (r.b + 10) + 'C' + r.x + ' ' + my + ' ' + (nd.x + 18) + ' ' + my + ' ' + (nd.x + 18) + ' ' + (nd.t - 18) }); });
  }

  function pickTab() { var k = -1; steps.forEach(function (s, n) { if (s.getBoundingClientRect().top <= hh() + 150) k = n; }); tabs.forEach(function (t, n) { n === k ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); }); }
  function still() { modo = ''; draw(); setDrop(DIP, DIP - 16); h1.completo(); pickTab(); pasos.forEach(function (l) { l.classList.add('on'); }); $('.steps').style.setProperty('--p', 1); }
  if (!motion) {                                                     // movimiento reducido: todo completo y quieto, con imágenes fijas de las figuras
    root.classList.remove('telon'); still(); addEventListener('load', still); addEventListener('resize', still); addEventListener('scroll', pickTab, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(still);
    return;
  }

  /* ---------- Movimiento (Lenis + GSAP) ---------- */
  gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* T0. Telón (una vez por sesión) y titular que se decodifica */
  function decodifica() {
    var sp = SplitText.create('h1 .ln', { type: 'words,chars', aria: 'none' }), sim = '·+×';
    var t1 = $('h1'); t1.setAttribute('aria-label', t1.dataset.texto);
    $$('h1 .ln').forEach(function (ln) {
      ln.setAttribute('aria-hidden', 'true');
      sp.chars.filter(function (c) { return ln.contains(c); }).forEach(function (c, i) {
        var fin = c.textContent, w = c.getBoundingClientRect().width; c.style.width = w + 'px'; c.style.textAlign = 'center'; c.style.overflow = 'visible';
        var o = { t: 0 }; c.textContent = sim[i % 3];
        gsap.to(o, { t: 1, duration: 0.6, delay: 0.45 + i * 0.02, ease: 'none', onUpdate: function () { if (o.t < 1) c.textContent = sim[Math.floor(o.t * 9 + i) % 3]; }, onComplete: function () { c.textContent = fin; } });
      });
    });
    gsap.delayedCall(2.3, function () { sp.revert(); $$('h1 .ln').forEach(function (l) { l.removeAttribute('aria-hidden'); }); t1.removeAttribute('aria-label'); });
  }
  if (root.classList.contains('telon')) {
    var abre = function () { if (root.classList.contains('abre')) return; root.classList.add('abre'); decodifica(); setTimeout(function () { root.classList.remove('telon', 'abre'); }, 1250); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(abre); setTimeout(abre, 600);
    try { sessionStorage.setItem('telon', '1'); } catch (e) {}
  }
  gsap.fromTo('.pt i', { scale: 1, opacity: 0.5 }, { scale: 2.2, opacity: 0, duration: 1.8, ease: 'power1.out', repeat: -1 });

  /* Disposición: 'st' = escena fijada (computador), 'mo' = lienzo pegado arriba (celular), '' = sin lienzo */
  function layout() {
    var foot = $('footer');
    modo = !conGL ? '' : innerWidth >= 1000 && innerHeight >= 600 ? 'st' : innerHeight >= 520 ? 'mo' : '';
    sec.classList.toggle('st', modo === 'st'); sec.classList.toggle('mo', modo === 'mo');
    if (modo === 'st' && steps.some(function (s) { return s.offsetHeight > innerHeight - hh() - 16; })) { sec.classList.remove('st'); sec.classList.add('mo'); modo = 'mo'; }
    root.classList.toggle('mv', foot.offsetHeight <= innerHeight - hh());
    if (modo) medir(); else { sec.classList.remove('ini'); steps.concat(fin).forEach(function (s) { s.classList.remove('on', 'ido'); }); }
    draw(); activa = -2; if (modo) textos(estado(window.scrollY)); else pickTab();
  }
  destino = function (t) {                                           // dentro de la escena fijada, cada línea es un punto del recorrido
    if (modo !== 'st') return null;
    var i = steps.indexOf(t); return i >= 0 ? G.top - hh() + (1 + i + 0.72) * G.vh : null;
  };
  ScrollTrigger.addEventListener('refreshInit', layout);
  layout();
  addEventListener('scroll', function () { if (!modo) pickTab(); }, { passive: true });

  function seguir(ya) { var y = innerHeight * 0.62 - main.getBoundingClientRect().top; h1.sigue(y, ya); h2.sigue(y, ya); }
  addEventListener('scroll', function () { seguir(false); }, { passive: true });
  ScrollTrigger.addEventListener('refresh', function () { seguir(true); });

  /* Cubos (three.js se carga aparte, cuando el navegador está libre o la persona empieza a recorrer la página) */
  var hs = $('.hs'), zona = $('.zona'), minis = $$('.minis img'), H0 = {}, host = null, visH = true, visL = false, ultimo = 0, pedido = false;
  function medirPortada() { var b = box(zona, hs), r = hs.getBoundingClientRect(); H0 = { W: r.width, H: r.height, z: { x: b.l, y: b.t, w: b.w, h: b.h }, m: minis.map(function (i) { var q = box(i, hs); return { x: q.x, y: q.y, s: q.w * 0.8 }; }) }; }
  function cuadro(t, dt) {
    var seg = Math.min(0.1, (dt || 16) / 1000);
    if (modo && visL) { if (GL && host !== cv) { cv.appendChild(GL.canvas); host = cv; } escena(window.scrollY, seg); }
    else if (GL && visH) {
      if (host !== hs) { hs.appendChild(GL.canvas); host = hs; medirPortada(); }
      GL.tamano(H0.W, H0.H); GL.portada(H0.z, H0.m, clamp(window.scrollY / (innerHeight * 0.6)), t);
      if (!hs.classList.contains('gl')) hs.classList.add('gl');
    }
  }
  function cargar() {
    if (pedido || !conGL) return; pedido = true;
    import('./cubos.js').then(function (m) { GL = m.crear(innerWidth < 900); root.classList.add('gl'); medirPortada(); })
      .catch(function () { conGL = false; ScrollTrigger.refresh(); });   // sin WebGL: quedan las imágenes fijas
  }
  gsap.ticker.add(cuadro);
  ScrollTrigger.addEventListener('refresh', function () { if (GL) medirPortada(); });
  new IntersectionObserver(function (e) { visH = e[e.length - 1].isIntersecting; }).observe(hs);
  new IntersectionObserver(function (e) { visL = e[e.length - 1].isIntersecting; if (visL) cargar(); }, { rootMargin: '10% 0px' }).observe(sec);
  new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) cargar(); }, { rootMargin: '150% 0px' }).observe(sec);
  ['scroll', 'pointerdown', 'touchstart', 'keydown'].forEach(function (n) { addEventListener(n, cargar, { once: true, passive: true }); });
  addEventListener('load', function () { setTimeout(function () { (window.requestIdleCallback || setTimeout)(cargar, { timeout: 2500 }); }, innerWidth < 900 ? 3000 : 700); });
  var luzOn = false; gsap.ticker.add(function () { var on = visL && enh.classList.contains('circuito'); if (on === luzOn) return; luzOn = on;
    luces.forEach(function (l, i) { gsap.killTweensOf(l); if (on) gsap.fromTo(l, { opacity: 1 }, { motionPath: { path: pAro, align: pAro, alignOrigin: [0.5, 0.5], start: i / 3, end: i / 3 + 1 }, duration: 3, ease: 'none', repeat: -1 }); else gsap.set(l, { opacity: 0 }); }); });

  /* T3. Manifiesto: se llena palabra por palabra */
  var man = SplitText.create('.man', { type: 'words', aria: 'none' }).words;
  ScrollTrigger.create({ trigger: '.man', start: 'top 120%', once: true, onEnter: function () {
    gsap.fromTo(man, { opacity: 0.25 }, { opacity: 1, stagger: 0.5, duration: 1, ease: 'none', scrollTrigger: { trigger: '.man', start: 'top 75%', end: 'bottom 45%', scrub: true } });
  } });

  /* T4. Abanico: cada línea llega y aparece su figura con su etiqueta */
  var chico = innerWidth <= 900;
  fp.forEach(function (p) { trazo(p, 0, 0); });
  ScrollTrigger.create({ trigger: fan, start: 'top 120%', once: true, onEnter: function () { fan.classList.add('an'); } });
  if (!chico) ScrollTrigger.create({ trigger: fan, start: 'top 75%', end: function () { return '+=' + innerHeight * 0.6; }, onUpdate: function (s) { abanico(s.progress); }, onRefresh: function (s) { abanico(s.progress); } });
  else fli.forEach(function (li, i) { ScrollTrigger.create({ trigger: li, start: 'top 88%', end: '+=90', onUpdate: function (s) { trazo(fp[i], 0, s.progress); if (s.progress > 0.9) li.classList.add('on'); }, onRefresh: function (s) { trazo(fp[i], 0, s.progress); if (s.progress > 0.9) li.classList.add('on'); } }); });
  function abanico(v) { fp.forEach(function (p, i) { var q = clamp((v - i * 0.08) / 0.44); trazo(p, 0, q); if (q > 0.99) fli[i].classList.add('on'); }); }

  /* T6. Gota: el hilo hunde el borde, el borde vuelve y el punto queda dentro */
  var gota = { v: 0 }; setDrop(1, 0);
  function pg() { var v = gota.v; setDrop(1 + DIP * Math.sin(Math.PI * v), Math.min(1, v * 1.7) * (DIP - 14)); }
  gsap.to(gota, { v: 1, ease: 'none', onUpdate: pg, scrollTrigger: { trigger: dark, start: 'top 62%', end: function () { return '+=' + innerHeight * 0.4; }, scrub: true, onRefresh: pg } });

  /* T7. Frase de cierre: las palabras llegan desparramadas y se ordenan */
  var cq = SplitText.create('.cq', { type: 'words', aria: 'none' }).words;
  var rnd = function (i, k) { var v = Math.sin((i + 1) * 12.9898 * k) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
  ScrollTrigger.create({ trigger: dark, start: 'top 130%', once: true, onEnter: function () {
    gsap.fromTo(cq, { x: function (i) { return rnd(i, 1) * innerWidth * 0.2; }, y: function (i) { return rnd(i, 2) * innerHeight * 0.15; }, rotation: function (i) { return rnd(i, 3) * 8; }, opacity: 0 },
      { x: 0, y: 0, rotation: 0, opacity: 1, ease: 'power2.out', stagger: 0.03, duration: 1, scrollTrigger: { trigger: dark, start: 'top 55%', end: function () { return '+=' + innerHeight; }, scrub: true } });
  } });

  /* T8. Derivaciones: convergen las líneas y se encienden los pasos */
  cp.slice(0, 2).forEach(function (p) { trazo(p, 0, 0); });
  function converge(s) { cp.slice(0, 2).forEach(function (p) { trazo(p, 0, s.progress); }); cp[2].style.opacity = clamp(s.progress * 2 - 0.6); }
  ScrollTrigger.create({ trigger: conv, start: 'top 80%', end: function () { return '+=' + innerHeight * 0.5; }, onUpdate: converge, onRefresh: converge });
  function enciende(s) { $('.steps').style.setProperty('--p', s.progress); pasos.forEach(function (l, i) { l.classList.toggle('on', s.progress >= (i + 0.15) / 3); }); }
  ScrollTrigger.create({ trigger: '.steps', start: 'top 72%', end: 'bottom 50%', onUpdate: enciende, onRefresh: enciende });

  /* Cifras: el HTML trae el valor final; la cuenta es solo adorno */
  $$('.num').forEach(function (el) {
    var to = +el.dataset.to, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: function () {
      gsap.to(o, { v: to, duration: 1, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); }, onComplete: function () { el.textContent = to; } });
    } });
  });

  /* El pie fijo puede estar tapado: con teclado, la página baja hasta descubrirlo */
  $('footer').addEventListener('focusin', function () {
    if (window.scrollY + innerHeight < root.scrollHeight - 4) lenis ? lenis.scrollTo(root.scrollHeight, { duration: 0.6 }) : window.scrollTo(0, root.scrollHeight);
  });

  /* Una sola nueva medida cuando ya están la tipografía y las imágenes (ScrollTrigger mide solo al cargar) */
  var again; function refresh() { clearTimeout(again); again = setTimeout(function () { ScrollTrigger.refresh(); }, 200); }
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function () { if (document.readyState === 'complete') refresh(); });
  addEventListener('load', function () { if (location.hash.length > 1) setTimeout(function () { goTo(location.hash, true); }, 60); });
})();
