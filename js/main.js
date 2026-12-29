(function () {
  'use strict';
  var root = document.documentElement;
  var hasGsap = typeof window.gsap !== 'undefined';

  function release() { root.classList.add('anim-ready'); }

  /* ---------- Cargo selector: works with or without motion ---------- */
  var plateWrap = document.getElementById('board-plate');
  var bigPlate = document.getElementById('big-plate');
  var boardName = document.getElementById('board-name');
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.row__btn'));
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (plateWrap) plateWrap.hidden = false;

  function plateRows(plate) {
    return Array.prototype.slice.call(plate.querySelectorAll('.adr__row > span'));
  }

  function setPlate(plate, hazard, un, animate) {
    var spans = plateRows(plate);
    var values = [hazard, un];
    if (!animate || !hasGsap || reduce) {
      spans.forEach(function (s, i) { s.textContent = values[i]; });
      return;
    }
    spans.forEach(function (s, i) {
      if (s.textContent === values[i]) return;
      gsap.timeline()
        .to(s, { yPercent: -110, duration: 0.22, ease: 'power2.in', delay: i * 0.06 })
        .add(function () { s.textContent = values[i]; })
        .fromTo(s, { yPercent: 110 }, { yPercent: 0, duration: 0.38, ease: 'back.out(1.6)' });
    });
  }

  function choose(btn, animate) {
    if (!btn) return;
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    var hz = btn.getAttribute('data-hazard');
    var un = btn.getAttribute('data-un');
    var name = btn.getAttribute('data-name');
    setPlate(bigPlate, hz, un, animate);
    bigPlate.classList.toggle('adr--blank', hz === '–');
    bigPlate.setAttribute('aria-label', hz === '–' ? 'ADR plakası gerekmeyebilir: saf biyodizel genellikle ADR kapsamında değildir' : 'ADR plakası: tehlike tanımlama numarası ' + hz + ', UN numarası ' + un);
    if (boardName.textContent !== name) {
      if (animate && hasGsap && !reduce) {
        gsap.fromTo(boardName, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', onStart: function () { boardName.textContent = name; } });
      } else {
        boardName.textContent = name;
      }
    }
    if (animate && hasGsap && !reduce) {
      gsap.fromTo(bigPlate, { rotation: -2.5, scale: 0.97 }, { rotation: 0, scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.55)' });
    }
  }

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () { choose(btn, true); });
  });

  /* Hero product links preselect the cargo below */
  Array.prototype.forEach.call(document.querySelectorAll('[data-pick]'), function (a) {
    a.addEventListener('click', function () {
      var target = document.querySelector('.row__btn[data-cargo="' + a.getAttribute('data-pick') + '"]');
      choose(target, false);
    });
  });

  /* Nav state on scroll */
  var nav = document.getElementById('nav');
  var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Highlight the nav link for the section in view */
  if ('IntersectionObserver' in window) {
    var links = {};
    Array.prototype.forEach.call(document.querySelectorAll('.nav__links a'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = links[e.target.id];
        if (!a) return;
        if (e.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
          a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  if (!hasGsap) { release(); root.classList.add('no-motion'); return; }

  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  var mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', function () {
    root.classList.add('no-motion');
    release();
  });

  mm.add({
    motion: '(prefers-reduced-motion: no-preference)',
    wide: '(min-width: 60.0625rem)',
    narrow: '(max-width: 60rem)'
  }, function (ctx) {
    if (!ctx.conditions.motion) return;
    var wide = ctx.conditions.wide;

    /* ---------- Hero entrance ---------- */
    var title = document.querySelector('[data-hero="title"]');
    var lines = title.querySelectorAll('.line');
    Array.prototype.forEach.call(lines, function (l) {
      var mask = document.createElement('span');
      mask.className = 'line-mask';
      l.parentNode.insertBefore(mask, l);
      mask.appendChild(l);
    });

    var heroTl = gsap.timeline({ defaults: { ease: 'power4.out' }, onStart: release });
    heroTl
      .set('[data-hero]', { visibility: 'visible' })
      .from(lines, { yPercent: 110, duration: 1.05, stagger: 0.11 })
      .from('[data-hero="lead"]', { y: 24, autoAlpha: 0, duration: 0.8 }, '-=0.7')
      .from('[data-hero="actions"] .btn', { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, '-=0.55')
      .from('[data-hero="cargo"] li', { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.06 }, '-=0.4')
      .from('.frame__photo', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.25, ease: 'expo.inOut' }, 0.1)
      .from('.frame__photo img', { scale: 1.25, duration: 1.6, ease: 'expo.out' }, 0.35)
      .from('.frame__plate', { y: -24, autoAlpha: 0, duration: 0.7, ease: 'back.out(1.7)' }, 0.95)
      .from('.frame__tick', { scale: 0, autoAlpha: 0, duration: 0.5, stagger: 0.1, ease: 'back.out(2)' }, 1.05)
      .from('.frame figcaption', { autoAlpha: 0, duration: 0.6 }, 1.1);

    /* Hero photo drifts slightly against the scroll */
    gsap.to('.frame__photo img', {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    /* Hero plate cycles through the cargo while the hero is on screen */
    var heroPlate = document.getElementById('hero-plate');
    var heroName = document.getElementById('hero-plate-name');
    var cycle = [['33', '1203', 'Benzin'], ['30', '1202', 'Motorin'], ['80', '1830', 'Kimyasal, örnek']];
    var ci = 0;
    var cycleCall = null;
    function step() {
      ci = (ci + 1) % cycle.length;
      setPlate(heroPlate, cycle[ci][0], cycle[ci][1], true);
      gsap.to(heroName, { autoAlpha: 0, duration: 0.15, onComplete: function () { heroName.textContent = cycle[ci][2]; gsap.to(heroName, { autoAlpha: 1, duration: 0.25 }); } });
      cycleCall = gsap.delayedCall(3.2, step);
    }
    ScrollTrigger.create({
      trigger: '.hero', start: 'top bottom', end: 'bottom top',
      onToggle: function (self) {
        if (cycleCall) { cycleCall.kill(); cycleCall = null; }
        if (self.isActive) cycleCall = gsap.delayedCall(3.6, step);
      }
    });

    /* Kinetic band drifts left as the page scrolls */
    var ticker = document.getElementById('ticker');
    gsap.fromTo(ticker, { x: function () { return wide ? 0 : 0; } }, {
      x: function () { return -(ticker.scrollWidth - window.innerWidth) * 0.55; }, ease: 'none',
      scrollTrigger: { trigger: '.ticker', start: 'top bottom', end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true }
    });
    gsap.from('.ticker__plate', {
      rotation: -90, scale: 0.3, ease: 'back.out(2)', duration: 0.8, stagger: 0.05,
      scrollTrigger: { trigger: '.ticker', start: 'top 90%', once: true }
    });

    /* ---------- Section reveals ---------- */
    gsap.set('[data-reveal]', { autoAlpha: 0, y: 36 });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: function (els) { gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, overwrite: true }); }
    });

    /* Cargo rows slide in, the big plate swings in */
    gsap.from('.row', {
      x: wide ? 40 : 0, y: wide ? 0 : 20, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.09,
      scrollTrigger: { trigger: '#cargo-rows', start: 'top 82%', once: true }
    });
    gsap.from('#big-plate', {
      rotation: -8, y: 60, autoAlpha: 0, duration: 1.1, ease: 'elastic.out(1, 0.6)',
      scrollTrigger: { trigger: '.board', start: 'top 78%', once: true }
    });

    /* ---------- Fleet: the corridor rule draws, the signs follow ---------- */
    var fleetTl = gsap.timeline({ scrollTrigger: { trigger: '.corridor', start: 'top 78%', once: true } });
    fleetTl
      .from('.corridor__rule', wide ? { scaleX: 0, duration: 1.2, ease: 'power3.inOut' } : { scaleY: 0, duration: 1.2, ease: 'power3.inOut' })
      .from('[data-stop] .stop__sign', { scale: 0.4, autoAlpha: 0, duration: 0.6, ease: 'back.out(1.8)', stagger: 0.22 }, 0.15)
      .from('[data-stop] h3, [data-stop] p', { y: 18, autoAlpha: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08 }, 0.35);

    /* ---------- Route: the line fills with scroll, the marker travels ---------- */
    var fill = document.querySelector('.route__fill');
    var marker = document.querySelector('.route__marker');
    var track = document.querySelector('.route__track');
    var stations = Array.prototype.slice.call(document.querySelectorAll('.station'));
    gsap.set(fill, wide ? { scaleX: 0, scaleY: 1 } : { scaleY: 0, scaleX: 1 });
    var routeTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#route', start: wide ? 'top 75%' : 'top 70%', end: wide ? 'bottom 45%' : 'bottom 55%', scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: function (self) {
          var p = self.progress;
          stations.forEach(function (s, i) {
            var at = wide ? i / (stations.length - 1) * 0.94 : i / (stations.length - 1) * 0.92;
            s.classList.toggle('is-reached', p >= at - 0.001);
          });
        }
      }
    });
    if (wide) {
      routeTl.to(fill, { scaleX: 1, ease: 'none' }, 0)
        .fromTo(marker, { x: 0 }, { x: function () { return track.offsetWidth - marker.offsetWidth + 4; }, ease: 'none' }, 0);
    } else {
      routeTl.to(fill, { scaleY: 1, ease: 'none' }, 0)
        .fromTo(marker, { y: 0 }, { y: function () { return track.offsetHeight - marker.offsetHeight + 4; }, ease: 'none' }, 0);
    }

    /* ---------- Family: the century counts up once ---------- */
    var century = document.getElementById('century');
    var counter = { v: 0 };
    gsap.to(counter, {
      v: 100, duration: 1.6, ease: 'power2.out',
      scrollTrigger: { trigger: '.century', start: 'top 85%', once: true },
      onUpdate: function () { century.textContent = Math.round(counter.v); }
    });
    gsap.from('.portrait__photo img', {
      scale: 1.18, ease: 'none',
      scrollTrigger: { trigger: '.portrait', start: 'top bottom', end: 'bottom top', scrub: true }
    });

    /* ---------- Contact: the numbers rise in ---------- */
    gsap.from('.office__tel', {
      y: 26, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1,
      scrollTrigger: { trigger: '.offices', start: 'top 85%', once: true }
    });

    /* ---------- Footer mast ---------- */
    gsap.from('.footer__mast', {
      yPercent: 30, autoAlpha: 0, duration: 1.1, ease: 'power4.out',
      scrollTrigger: { trigger: '.footer', start: 'top 92%', once: true }
    });

    return function () {
      if (cycleCall) cycleCall.kill();
      Array.prototype.forEach.call(document.querySelectorAll('.line-mask'), function (m) {
        m.parentNode.insertBefore(m.firstChild, m);
        m.remove();
      });
    };
  });

  /* Recalculate once fonts and images settle */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
