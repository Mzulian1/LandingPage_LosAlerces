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

  /* ---------- Anclas: el destino puede estar dentro de una pista horizontal ---------- */
  function hh() { return hd.offsetHeight; }
  // Punto de scroll vertical en el que un elemento queda al inicio de la vista
  function posOf(el) {
    var sec = el.closest('.hz');
    if (el.closest('footer')) return document.documentElement.scrollHeight;
    if (el.id === 'inicio') return 0;
    if (el.id === 'derivar') return el.getBoundingClientRect().top + window.scrollY - hh();
    if (!sec) return el.getBoundingClientRect().top + window.scrollY - hh() - 16;
    var top = sec.getBoundingClientRect().top + window.scrollY - hh();
    if (el === sec) return top;
    var tk = $('.tk', sec), box = el.closest('.p') || el, gut = parseFloat(getComputedStyle(tk).paddingLeft);
    if (box.offsetWidth > innerWidth - gut) box = el;           // panel más ancho que la pantalla: apuntar al elemento
    var x = box.getBoundingClientRect().left - tk.getBoundingClientRect().left - gut;
    x = Math.max(0, Math.min(sec._dist || 0, x));
    return top + (x > 0 ? x + (sec._hold || 0) : 0);
  }
  function goTo(id, now) {
    var t = id.length > 1 && document.getElementById(id.slice(1)); if (!t) return false;
    if (lenis) lenis.scrollTo(posOf(t), { duration: now ? 0 : 1.4, immediate: !!now });
    else window.scrollTo({ top: posOf(t), behavior: reduce || now ? 'auto' : 'smooth' });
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

  /* ---------- Recorrido ----------
     Portada: fija; la siguiente sección sube y la cubre.
     Secciones con pista (.tk): el scroll las mueve en horizontal y, al terminar, quedan fijas mientras la siguiente las cubre.
     Contacto: contenido fijo, sin movimiento lateral. Pie: quieto detrás, se descubre al final.
     Los marcos usan position:sticky (lo resuelve el navegador, sin saltos en celular); GSAP solo mueve transform y opacidad. */
  var root = document.documentElement, hero = $('.hero'), foot = $('footer');
  var secs = $$('main > section').filter(function (s) { return s !== hero && $('.tk', s); });
  var stack = [hero].concat(secs);
  $$('main > section').forEach(function (s, i) { s.style.zIndex = i + 1; });
  stack.forEach(function (s) { var v = document.createElement('div'); v.className = 'vl'; $('.st', s).appendChild(v); });

  function layout() {
    root.classList.add('mv');
    if (foot.offsetHeight > innerHeight - hh()) root.classList.remove('mv');   // pie más alto que la pantalla: pasa normal
    stack.concat([$('#derivar')]).forEach(function (s) { s.style.height = ''; s.style.marginTop = ''; });
    stack.forEach(function (sec) {
      var st = $('.st', sec), tk = $('.tk', sec), isHero = sec === hero;
      sec.classList.add(isHero ? 'fx' : 'hz');
      var max = st.clientHeight - 16;
      var fits = isHero ? $('.ht').offsetHeight + (innerWidth > 900 ? 40 : 110) <= max
                        : $$('.p', sec).every(function (p) { return p.offsetHeight <= max; });
      if (!fits) sec.classList.remove('fx', 'hz');              // letra muy grande o pantalla baja: esa sección queda vertical
      sec._ph = fits ? st.offsetHeight : 0;
      sec._hold = fits && !isHero ? Math.round(sec._ph * 0.1) : 0;             // pausa breve al llegar y antes de salir
      sec._dist = fits && !isHero ? Math.max(0, tk.offsetWidth - st.clientWidth) : 0;
      if (!fits) return;
      sec.style.height = (sec._ph * 2 + sec._hold * 2 + sec._dist) + 'px';      // el último alto de pantalla es para que la siguiente la cubra
      sec.nextElementSibling.style.marginTop = -sec._ph + 'px';
    });
  }
  gsap.matchMedia().add('(min-height: 440px)', function () {
    var soft = matchMedia('(pointer: coarse)').matches ? 0.35 : true;            // en celular suaviza el paso del dedo
    layout();
    ScrollTrigger.addEventListener('refreshInit', layout);
    stack.forEach(function (sec) {
      // Mientras la cubren, la sección se queda quieta, retrocede apenas y se oscurece
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, invalidateOnRefresh: true, scrub: true,
        start: function () { return 'bottom-=' + sec._ph + ' ' + (hh() + sec._ph); }, end: function () { return '+=' + Math.max(1, sec._ph); } } })
        .fromTo($('.vl', sec), { opacity: 0 }, { opacity: function () { return sec._ph ? 0.45 : 0; } }, 0)
        .fromTo($('.tk', sec), { y: 0 }, { y: function () { return -sec._ph * 0.08; } }, 0);
    });
    secs.forEach(function (sec) {
      var move = gsap.to($('.tk', sec), { x: function () { return -sec._dist; }, ease: 'none',
        scrollTrigger: { trigger: sec, start: function () { return 'top ' + (hh() - sec._hold); }, end: function () { return '+=' + Math.max(1, sec._dist); }, scrub: soft, invalidateOnRefresh: true } });
      if (!sec._dist) return;
      // Las fotos se deslizan un poco dentro de su marco
      $$('.pic img', sec).forEach(function (img) {
        gsap.fromTo(img, { xPercent: 0 }, { xPercent: -12, ease: 'none',
          scrollTrigger: { trigger: img.parentNode, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } });
      });
      // Cifras: el HTML trae el valor final; la cuenta es solo adorno
      $$('.num', sec).forEach(function (el) {
        var to = +el.dataset.to, o = { v: 0 };
        ScrollTrigger.create({ trigger: el, containerAnimation: move, start: 'left 92%', once: true, onEnter: function () {
          gsap.to(o, { v: to, duration: 1.2, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); }, onComplete: function () { el.textContent = to; } });
        } });
      });
    });
    return function () {
      ScrollTrigger.removeEventListener('refreshInit', layout);
      root.classList.remove('mv');
      stack.forEach(function (sec) { sec.classList.remove('hz', 'fx'); sec.style.height = ''; sec.nextElementSibling.style.marginTop = ''; sec._dist = sec._ph = sec._hold = 0; });
    };
  });

  // Con teclado: si el foco cae en un panel fuera de la vista, la página avanza hasta él
  document.addEventListener('focusin', function (e) {
    if (foot.contains(e.target) && root.classList.contains('mv')) {        // el pie fijo puede estar tapado
      if (window.scrollY + innerHeight < root.scrollHeight - 4) lenis ? lenis.scrollTo(root.scrollHeight, { duration: 0.6 }) : window.scrollTo(0, root.scrollHeight);
      return;
    }
    var sec = e.target.closest('.hz'); if (!sec) return;
    $('.st', sec).scrollLeft = 0;
    var r = e.target.getBoundingClientRect();
    if (r.left < 0 || r.right > innerWidth) lenis ? lenis.scrollTo(posOf(e.target), { duration: 0.6 }) : window.scrollTo(0, posOf(e.target));
  });

  // Celular: deslizar el dedo hacia el lado también avanza
  var g = null;
  document.addEventListener('touchstart', function (e) {
    var t = e.touches[0];
    g = e.touches.length === 1 && e.target.closest('.hz') && !e.target.closest('input,textarea,select') ? { x: t.clientX, y: t.clientY, on: null, v: 0, at: e.timeStamp } : null;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!g || e.touches.length !== 1) { g = null; return; }
    var t = e.touches[0], dx = g.x - t.clientX, dy = g.y - t.clientY;
    if (g.on === null) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; g.on = Math.abs(dx) > Math.abs(dy); }
    if (!g.on) return;
    window.scrollBy(0, dx);
    g.v = dx / Math.max(1, e.timeStamp - g.at); g.at = e.timeStamp; g.x = t.clientX; g.y = t.clientY;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (g && g.on && lenis && e.timeStamp - g.at < 80 && Math.abs(g.v) > 0.15) lenis.scrollTo(window.scrollY + g.v * 260, { duration: 0.7 });
    g = null;
  }, { passive: true });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  addEventListener('load', function () {
    $$('main img[loading=lazy]').forEach(function (i) { i.loading = 'eager'; });  // para que no aparezcan tarde al avanzar de lado
    ScrollTrigger.refresh();
    if (location.hash.length > 1) goTo(location.hash, true);
  });
})();
