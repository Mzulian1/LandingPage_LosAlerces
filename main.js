(function () {
  var hd = document.getElementById('hd');
  function onScroll() { hd.classList.toggle('sh', window.scrollY > 8); }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  // Scroll suave
  var lenis = window.Lenis ? new Lenis({ duration: 1.05, smoothWheel: true }) : null;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        var t = id.length > 1 && document.querySelector(id);
        if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -84 }); }
      });
    });
  }

  // Entrada de la portada
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.ht > *', { y: 22, opacity: 0, duration: 0.8, stagger: 0.1 })
    .from('.hi', { opacity: 0, y: 18, duration: 1 }, 0.15)
    .from('.facts li', { opacity: 0, y: 14, duration: 0.7, stagger: 0.1 }, 0.6);

  // Imagen de portada con desplazamiento leve
  gsap.to('#himg', {
    yPercent: -8, ease: 'none',
    scrollTrigger: { trigger: '.hi', start: 'top bottom', end: 'bottom top', scrub: true }
  });

  // Bloques que aparecen al llegar
  ScrollTrigger.batch('.rv', {
    start: 'top 88%', once: true,
    onEnter: function (els) {
      gsap.from(els, { y: 28, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out', clearProps: 'all' });
    }
  });

  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
