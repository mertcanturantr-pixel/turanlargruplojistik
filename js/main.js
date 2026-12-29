(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function release() { root.classList.add('anim-ready'); }

  /* Header shadow and current section */
  var header = $('#header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if ('IntersectionObserver' in window) {
    var links = {};
    $$('.nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || !links[e.target.id]) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        links[e.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  if (typeof window.gsap === 'undefined') { release(); return; }
  gsap.registerPlugin(ScrollTrigger);
  var mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', release);

  mm.add('(prefers-reduced-motion: no-preference)', function () {
    /* One orchestrated opening */
    var lines = $$('.hero h1 .line');
    lines.forEach(function (l) {
      var mask = document.createElement('span');
      mask.className = 'line-mask';
      l.parentNode.insertBefore(mask, l);
      mask.appendChild(l);
    });
    gsap.timeline({ defaults: { ease: 'power3.out' }, onStart: release })
      .set('[data-hero]', { visibility: 'visible' })
      .from('.hero__media img', { scale: 1.08, duration: 2.2, ease: 'power2.out' }, 0)
      .from('.hero__media', { autoAlpha: 0, duration: 1.2 }, 0)
      .from(lines, { yPercent: 105, duration: 1, stagger: 0.1 }, 0.15)
      .from('.hero__lead', { y: 16, autoAlpha: 0, duration: 0.8 }, 0.55)
      .from('.hero__actions .btn', { y: 12, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.7)
      .from('.facts li', { y: 12, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.85);

    /* Gentle parallax on the hero photograph */
    gsap.to('.hero__media img', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* Quiet reveals */
    gsap.set('[data-reveal]', { autoAlpha: 0, y: 20 });
    ScrollTrigger.batch('[data-reveal]', { start: 'top 90%', once: true,
      onEnter: function (els) { gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.08, overwrite: true }); } });

    /* Process line follows the scroll */
    var steps = $('#steps');
    var items = $$('.step');
    ScrollTrigger.create({ trigger: steps, start: 'top 75%', end: 'bottom 55%', scrub: 0.5,
      onUpdate: function (self) {
        steps.style.setProperty('--progress', self.progress.toFixed(3));
        items.forEach(function (s, i) { s.classList.toggle('is-on', self.progress >= i / (items.length - 1) - 0.02); });
      } });
    steps.style.setProperty('--progress', '0');

    /* 100 counts once */
    $$('[data-count]').forEach(function (el) {
      var end = +el.getAttribute('data-count');
      var c = { v: 0 };
      el.textContent = '0';
      gsap.to(c, { v: end, duration: 1.6, ease: 'power2.out', delay: el.closest('.hero') ? 1 : 0,
        scrollTrigger: el.closest('.hero') ? null : { trigger: el, start: 'top 85%', once: true },
        onUpdate: function () { el.textContent = Math.round(c.v); } });
    });

    return function () {
      steps.style.removeProperty('--progress');
      $$('[data-count]').forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
      $$('.line-mask').forEach(function (mask) { mask.parentNode.insertBefore(mask.firstChild, mask); mask.remove(); });
    };
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
