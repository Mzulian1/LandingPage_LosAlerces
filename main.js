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
    var btn = $('.car', li), timer;
    btn.addEventListener('click', function () { var o = !li.classList.contains('open'); closeAll(li); setOpen(li, o); });
    li.addEventListener('mouseenter', function () { if (!desktop()) return; clearTimeout(timer); closeAll(li); setOpen(li, true); });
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

  /* ---------- Anclas: desplazamiento y apertura de fichas ---------- */
  function openCard(el) { var d = el && el.matches('.lc') ? $('details', el) : null; if (d) d.open = true; }
  // Posición real en la página: las secciones fijadas (pin) cambian su rect, así que se mide desde su contenedor.
  function docTop(el) {
    var sec = el.closest('main > section, .pin-spacer > section') || el, inner = 0, n = el;
    while (n && n !== sec) { inner += n.offsetTop; n = n.offsetParent; }
    var sp = sec.parentElement && sec.parentElement.classList.contains('pin-spacer') ? sec.parentElement : sec;
    return sp.getBoundingClientRect().top + window.pageYOffset + (el === sec ? 0 : inner);
  }
  function goTo(id) {
    var t = id.length > 1 && document.getElementById(id.slice(1)); if (!t) return false;
    openCard(t);
    if (lenis) lenis.scrollTo(docTop(t) - (hd.offsetHeight + 16), { duration: 1.5 });
    else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', id);
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href');
    if (id === '#') return;
    if (hd.contains(a)) { closeAll(); if (hd.classList.contains('menu-open')) setMenu(false); }
    if (goTo(id)) e.preventDefault();
  });
  if (/^#linea-\d$/.test(location.hash)) openCard(document.getElementById(location.hash.slice(1)));

  /* ---------- Encabezado: se achica al bajar, nunca desaparece ---------- */
  function onScroll() { hd.classList.toggle('sh', window.scrollY > 24); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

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

  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  /* ---------- Animaciones (Lenis + GSAP) ---------- */
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.2, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  gsap.to('#pg', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // Portada: el titular se ve completo desde el inicio; solo entra con un desplazamiento corto
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.hero .eyebrow, .hero h1, .hero .lead, .hero .acts', { y: 18, opacity: 0, duration: 0.7, stagger: 0.08 })
    .from('.hi', { clipPath: 'inset(0 0 100% 0)', duration: 1.3, ease: 'power3.inOut' }, 0.1)
    .from('#himg', { scale: 1.2, duration: 1.6 }, 0.1);
  gsap.to('#himg', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hi', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Cifras: el HTML trae el valor final; la cuenta es solo adorno
  $$('.num').forEach(function (el) {
    var to = +el.dataset.to, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: function () {
      el.textContent = '0';
      gsap.to(o, { v: to, duration: 1.4, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); }, onComplete: function () { el.textContent = to; } });
    } });
  });

  // Imágenes con máscara y desplazamiento propio
  $$('.pic').forEach(function (p) {
    var img = $('img', p);
    gsap.from(p, { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'power3.inOut', scrollTrigger: { trigger: p, start: 'top 88%', once: true } });
    gsap.to(img, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.to('.alx img', { yPercent: -5, ease: 'none', scrollTrigger: { trigger: '.alx', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Bloques: aparición corta; los títulos nunca se parten ni se enmascaran
  ScrollTrigger.batch('.rv > *, .hd > *, .cl > *, .cr, .lc, .rl li, .bq, .wheel', {
    start: 'top 92%', once: true,
    onEnter: function (els) { gsap.from(els, { y: 16, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power2.out', clearProps: 'transform,opacity' }); }
  });
  gsap.from('.facts li', { y: 16, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.facts', start: 'top 94%', once: true } });


  // Relato: cada sección sube y cubre a la anterior, que queda fija y se apaga mientras la tapan.
  var caps = $$('main > section'), pie = $('footer'), seq = caps.concat([pie]);
  seq.forEach(function (el, i) { el.style.position = 'relative'; el.style.zIndex = i + 1; });
  var vh = function () { return window.innerHeight; };
  caps.slice(0, -1).forEach(function (sec) {
    ScrollTrigger.create({ trigger: sec, start: 'bottom bottom', end: function () { return '+=' + vh(); }, pin: true, pinSpacing: false, invalidateOnRefresh: true });
    gsap.to(Array.prototype.slice.call(sec.children), { opacity: 0.2, y: -36, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'bottom bottom', end: function () { return '+=' + vh(); }, scrub: true, invalidateOnRefresh: true } });
  });
  $$('details').forEach(function (d) { d.addEventListener('toggle', function () { ScrollTrigger.refresh(); }); });
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
