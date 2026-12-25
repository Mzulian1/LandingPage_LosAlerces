(function () {
  var hd = document.getElementById('hd');
  var forced = /[?&]anim/.test(location.search);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches && !forced;

  // Titulares: cada palabra en una máscara para animarla
  var heads = document.querySelectorAll('.sp');
  heads.forEach(function (h) {
    var txt = h.textContent.replace(/\s+/g, ' ').trim();
    h.setAttribute('aria-label', txt);
    h.textContent = '';
    txt.split(' ').forEach(function (w, i, a) {
      var m = document.createElement('span'); m.className = 'wm'; m.setAttribute('aria-hidden', 'true');
      var s = document.createElement('span'); s.textContent = w; m.appendChild(s);
      h.appendChild(m); if (i < a.length - 1) h.appendChild(document.createTextNode(' '));
    });
  });

  var fnA = document.querySelectorAll('.fnav a');
  function setOn(i) { fnA.forEach(function (a, k) { a.classList.toggle('on', k === i); }); }
  setOn(0);

  if (reduce || !window.gsap || !window.ScrollTrigger) { hd.classList.add('sh'); return; }
  gsap.registerPlugin(ScrollTrigger);

  // 1. Lenis: scroll con inercia y anclas suaves
  var lenis = window.Lenis ? new Lenis({ duration: 1.25, smoothWheel: true, wheelMultiplier: 0.9 }) : null;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'), t = id.length > 1 && document.querySelector(id);
        if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -90, duration: 1.6 }); }
      });
    });
  }

  // 2. Barra de progreso de lectura
  gsap.to('#pg', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // 3. Encabezado: se oculta al bajar y vuelve al subir
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) {
      hd.classList.toggle('sh', self.scroll() > 8);
      gsap.to(hd, { yPercent: self.direction === 1 && self.scroll() > 260 ? -100 : 0, duration: 0.4, ease: 'power2.out', overwrite: true });
    }
  });

  // 4. Portada
  var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('.hero .eyebrow', { y: 14, opacity: 0, duration: 0.7 })
    .from('.hero h1 .wm > span', { yPercent: 115, duration: 1.1, stagger: 0.06 }, '-=0.4')
    .from('.hero .lead, .hero .acts', { y: 20, opacity: 0, duration: 0.9, stagger: 0.12 }, '-=0.7')
    .from('.hi', { clipPath: 'inset(0 0 100% 0)', duration: 1.5, ease: 'power3.inOut' }, 0.2)
    .from('#himg', { scale: 1.25, duration: 1.8, ease: 'power3.out' }, 0.2);
  gsap.to('#himg', { yPercent: -9, ease: 'none', scrollTrigger: { trigger: '.hi', start: 'top bottom', end: 'bottom top', scrub: true } });

  // 5. Titulares de sección
  gsap.utils.toArray('.sp').forEach(function (h) {
    if (h.tagName === 'H1') return;
    gsap.from(h.querySelectorAll('.wm > span'), { yPercent: 115, duration: 1, stagger: 0.05, ease: 'power4.out',
      scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });

  // 6. Cifras que cuentan
  document.querySelectorAll('.num').forEach(function (el) {
    var to = +el.dataset.to, o = { v: 0 }; el.textContent = '0';
    gsap.to(o, { v: to, duration: 1.8, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  gsap.from('.facts li', { y: 30, opacity: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out',
    scrollTrigger: { trigger: '.facts', start: 'top 90%', once: true } });

  // 7. Imágenes: revelado con máscara y desplazamiento propio
  gsap.utils.toArray('.pic').forEach(function (p) {
    var img = p.querySelector('img');
    gsap.from(p, { clipPath: 'inset(100% 0 0 0)', duration: 1.5, ease: 'power3.inOut', scrollTrigger: { trigger: p, start: 'top 85%', once: true } });
    gsap.from(img, { scale: 1.25, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 85%', once: true } });
    gsap.to(img, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.alx .disc', { scale: 0.85, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.alx', start: 'top 85%', once: true } });
  gsap.to('.alx img', { yPercent: -5, ease: 'none', scrollTrigger: { trigger: '.alx', start: 'top bottom', end: 'bottom top', scrub: true } });

  // 8. Texto y bloques
  ScrollTrigger.batch('.rv > p, .rv > blockquote, .rv > .eyebrow, .rv.dl > div, .lin, .foco > header', {
    start: 'top 90%', once: true,
    onEnter: function (els) { gsap.from(els, { y: 32, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out' }); }
  });

  // 9. Líneas de trabajo: navegación lateral que sigue la lectura
  gsap.utils.toArray('.foco').forEach(function (f, i) {
    ScrollTrigger.create({ trigger: f, start: 'top 55%', end: 'bottom 55%', onToggle: function (s) { if (s.isActive) setOn(i); } });
  });
  gsap.to('.fprog i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.fmain', start: 'top 60%', end: 'bottom 60%', scrub: true } });

  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
