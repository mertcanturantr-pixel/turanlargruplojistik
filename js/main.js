(function () {
  'use strict';
  var root = document.documentElement;
  var hasGsap = typeof window.gsap !== 'undefined';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function release() { root.classList.add('anim-ready'); }
  var animated = function () { return hasGsap && !reduce; };

  /* ---------- ADR plate: set or flip its two rows ---------- */
  function setPlate(plate, top, bottom, animate) {
    var spans = $$('.adr__row > span', plate);
    var values = [top, bottom];
    plate.classList.toggle('adr--plain', !top && !bottom);
    spans.forEach(function (s, i) {
      if (s.textContent === values[i]) return;
      if (!animate || !animated()) { s.textContent = values[i]; return; }
      gsap.timeline()
        .to(s, { yPercent: -120, duration: 0.2, ease: 'power2.in', delay: i * 0.06 })
        .add(function () { s.textContent = values[i]; })
        .fromTo(s, { yPercent: 120 }, { yPercent: 0, duration: 0.42, ease: 'back.out(1.7)' });
    });
  }

  /* ---------- Cargo selector ---------- */
  var panel = $('#board-panel');
  var bigPlate = $('#big-plate');
  var boardName = $('#board-name');
  var boardNote = $('#board-note');
  var boardCta = $('#board-cta');
  var buttons = $$('.row__btn');
  if (panel) panel.hidden = false;

  function choose(btn, animate) {
    if (!btn) return;
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    var hz = btn.getAttribute('data-hazard');
    var un = btn.getAttribute('data-un');
    var name = btn.getAttribute('data-name');
    var note = btn.getAttribute('data-note');
    setPlate(bigPlate, hz, un, animate);
    bigPlate.setAttribute('aria-label', hz ? 'ADR plakası: tehlike tanımlama numarası ' + hz + ', UN numarası ' + un : 'Numarasız turuncu plaka: saf biyodizel genellikle ADR kapsamında değildir');
    boardCta.textContent = name + ' için teklif alın';
    if (animate && animated()) {
      gsap.to([boardName, boardNote], { autoAlpha: 0, y: -8, duration: 0.15, stagger: 0.04, onComplete: function () {
        boardName.textContent = name; boardNote.textContent = note;
        gsap.fromTo([boardName, boardNote], { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', stagger: 0.05 });
      } });
      gsap.fromTo(bigPlate, { rotation: -2.5, scale: 0.96 }, { rotation: 0, scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.55)' });
    } else {
      boardName.textContent = name; boardNote.textContent = note;
    }
  }
  buttons.forEach(function (btn) { btn.addEventListener('click', function () { choose(btn, true); }); });

  /* ---------- Nav state and current section ---------- */
  var nav = $('#nav');
  var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if ('IntersectionObserver' in window) {
    var links = {};
    $$('.nav__links a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || !links[e.target.id]) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        links[e.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---------- Route: the track ends on the last stop ---------- */
  var route = $('#route');
  var track = $('.route__track');
  var dots = $$('.station__dot');
  function measureRoute() {
    if (!route || !dots.length) return { wide: true, len: 0 };
    var r = route.getBoundingClientRect();
    var first = dots[0].getBoundingClientRect();
    var last = dots[dots.length - 1].getBoundingClientRect();
    var wide = Math.abs(last.top - first.top) < 4;
    var len = wide ? (last.left - r.left) + last.width / 2 : (last.top - r.top) + last.height / 2;
    track.style.setProperty('--track-len', Math.max(0, len) + 'px');
    return { wide: wide, len: len, dot: last.width };
  }
  measureRoute();
  window.addEventListener('resize', measureRoute);

  if (!hasGsap) { release(); root.classList.add('no-motion'); return; }
  gsap.registerPlugin(ScrollTrigger);
  var mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', function () { root.classList.add('no-motion'); release(); });

  mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 60.0625rem)' }, function (ctx) {
    if (!ctx.conditions.motion) return;
    var wide = ctx.conditions.wide;

    /* Hero entrance */
    var lines = $$('[data-hero="title"] .line');
    lines.forEach(function (l) {
      var mask = document.createElement('span');
      mask.className = 'line-mask';
      l.parentNode.insertBefore(mask, l);
      mask.appendChild(l);
    });
    gsap.timeline({ defaults: { ease: 'power4.out' }, onStart: release })
      .set('[data-hero]', { visibility: 'visible' })
      .from(lines, { yPercent: 115, duration: 1.1, stagger: 0.12 })
      .from('[data-hero="lead"]', { y: 24, autoAlpha: 0, duration: 0.8 }, '-=0.75')
      .from('[data-hero="actions"] .btn', { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, '-=0.55')
      .from('[data-hero="facts"]', { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.9, ease: 'expo.inOut' }, '-=0.45')
      .from('.frame__photo', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.25, ease: 'expo.inOut' }, 0.1)
      .from('.frame__photo img', { scale: 1.22, duration: 1.7, ease: 'expo.out' }, 0.35)
      .from('.frame__plate', { x: -40, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.6)' }, 0.95)
      .from('.frame__tick', { scale: 0, autoAlpha: 0, duration: 0.5, stagger: 0.1, ease: 'back.out(2)' }, 1.05)
      .from('.frame figcaption', { autoAlpha: 0, duration: 0.6 }, 1.15);

    gsap.to('.frame__photo img', { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* Hero plate cycles while the hero is on screen */
    var heroPlate = $('#hero-plate');
    var heroName = $('#hero-plate-name');
    var cycle = [['33', '1203', 'Benzin'], ['30', '1202', 'Motorin'], ['80', '1830', 'Kimyasal (örnek)']];
    var ci = 0, call = null;
    function step() {
      ci = (ci + 1) % cycle.length;
      setPlate(heroPlate, cycle[ci][0], cycle[ci][1], true);
      gsap.to(heroName, { autoAlpha: 0, duration: 0.15, onComplete: function () { heroName.textContent = cycle[ci][2]; gsap.to(heroName, { autoAlpha: 1, duration: 0.25 }); } });
      call = gsap.delayedCall(3.2, step);
    }
    ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: function (self) {
      if (call) { call.kill(); call = null; }
      if (self.isActive) call = gsap.delayedCall(3.6, step);
    } });

    /* Kinetic band drifts with the scroll */
    var ticker = $('#ticker');
    gsap.to(ticker, { x: function () { return -(ticker.scrollWidth - window.innerWidth) * 0.6; }, ease: 'none',
      scrollTrigger: { trigger: '.ticker', start: 'top bottom', end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true } });
    gsap.from('.ticker__plate', { rotation: -90, scale: 0.3, ease: 'back.out(2)', duration: 0.8, stagger: 0.05, scrollTrigger: { trigger: '.ticker', start: 'top 90%', once: true } });

    /* Reveals */
    gsap.set('[data-reveal]', { autoAlpha: 0, y: 36 });
    ScrollTrigger.batch('[data-reveal]', { start: 'top 88%', once: true,
      onEnter: function (els) { gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, overwrite: true }); } });

    /* Cargo */
    gsap.from('.row', { x: wide ? 40 : 0, y: wide ? 0 : 20, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: '#cargo-rows', start: 'top 82%', once: true } });
    gsap.from('#big-plate', { rotation: -8, y: 50, autoAlpha: 0, duration: 1.1, ease: 'elastic.out(1, 0.6)', scrollTrigger: { trigger: '.board', start: 'top 78%', once: true } });

    /* Fleet: compartments fill with the scroll */
    gsap.fromTo('.tanker .liquid', { scaleY: 0 }, { scaleY: 1, ease: 'none', stagger: 0.25,
      scrollTrigger: { trigger: '.tanker', start: 'top 80%', end: 'bottom 45%', scrub: 0.8 } });
    gsap.from('.tanker svg', { x: wide ? -60 : -24, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.tanker', start: 'top 85%', once: true } });

    /* Route: line fills, marker travels to the last stop */
    var fill = $('.route__fill');
    var marker = $('.route__marker');
    var stations = $$('.station');
    var m = measureRoute();
    gsap.set(fill, m.wide ? { scaleX: 0, scaleY: 1 } : { scaleY: 0, scaleX: 1 });
    var routeTl = gsap.timeline({ scrollTrigger: { trigger: '#route', start: 'top 72%', end: 'bottom 50%', scrub: 0.6, invalidateOnRefresh: true,
      onRefresh: measureRoute,
      onUpdate: function (self) {
        var p = self.progress;
        stations.forEach(function (s, i) { s.classList.toggle('is-reached', p >= i / (stations.length - 1) - 0.001); });
      } } });
    if (m.wide) {
      routeTl.to(fill, { scaleX: 1, ease: 'none' }, 0)
        .fromTo(marker, { x: 0 }, { x: function () { return measureRoute().len - marker.offsetWidth / 2; }, ease: 'none' }, 0);
    } else {
      routeTl.to(fill, { scaleY: 1, ease: 'none' }, 0)
        .fromTo(marker, { y: 0 }, { y: function () { return measureRoute().len - marker.offsetHeight / 2; }, ease: 'none' }, 0);
    }

    /* Family: the century rises and counts once */
    var century = $('#century');
    var counter = { v: 0 };
    century.textContent = '0';
    gsap.from('.century', { y: 60, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.century', start: 'top 85%', once: true } });
    gsap.to(counter, { v: 100, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: '.century', start: 'top 85%', once: true },
      onUpdate: function () { century.textContent = Math.round(counter.v); } });

    /* Contact: the call plate swings in */
    gsap.from('#call-plate', { rotation: -6, y: 60, autoAlpha: 0, duration: 1.2, ease: 'elastic.out(1, 0.6)', scrollTrigger: { trigger: '.contact', start: 'top 80%', once: true } });

    gsap.from('.footer__mast', { yPercent: 30, autoAlpha: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: '.footer', start: 'top 92%', once: true } });

    return function () {
      if (call) call.kill();
      century.textContent = '100';
      $$('.line-mask').forEach(function (mask) { mask.parentNode.insertBefore(mask.firstChild, mask); mask.remove(); });
    };
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
