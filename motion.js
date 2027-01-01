(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hero = document.querySelector('.hero');

  /* ---------- Hero entrance ---------- */

  if (reduce.matches) {
    root.classList.add('reveal-ready');
    if (hero) hero.classList.add('is-ready');
  } else {
    root.classList.add('reveal-ready');
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        if (hero) hero.classList.add('is-ready');
      });
    });
  }

  /* ---------- Scroll reveal ---------- */

  var items = Array.prototype.slice.call(document.querySelectorAll('[data-rv]'));

  if (items.length && 'IntersectionObserver' in window && !reduce.matches) {
    items.forEach(function (el) {
      var siblings = el.parentNode
        ? Array.prototype.filter.call(el.parentNode.children, function (c) {
            return c.hasAttribute && c.hasAttribute('data-rv');
          })
        : [el];
      var idx = siblings.indexOf(el);
      el.style.setProperty('--rv-delay', Math.max(0, idx) * 70 + 'ms');
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('rv-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

    items.forEach(function (el) {
      el.classList.add('rv-armed');
      io.observe(el);
    });
  }

  /* ---------- Nav state, scroll progress and current link ---------- */

  var nav = document.querySelector('.nav');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var navTargets = navLinks.map(function (a) {
    var id = a.getAttribute('href');
    return id && id.charAt(0) === '#' ? document.querySelector(id) : null;
  });
  var scrollTick = 0;

  function onScroll() {
    scrollTick = 0;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (nav) {
      nav.classList.toggle('is-stuck', y > 8);
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      nav.style.setProperty('--scroll-progress', p.toFixed(4));
    }
    var current = -1;
    navTargets.forEach(function (el, i) {
      if (el && el.getBoundingClientRect().top <= 140) current = i;
    });
    navLinks.forEach(function (a, i) {
      var on = i === current;
      a.classList.toggle('is-current', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  window.addEventListener('scroll', function () {
    if (!scrollTick) scrollTick = window.requestAnimationFrame(onScroll);
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Soft pointer tilt on big photo cards ---------- */

  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (reduce.matches || canHover.matches === false) return;

  Array.prototype.forEach.call(document.querySelectorAll('[data-tilt]'), function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      var ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      el.style.setProperty('--tilt-x', (-ny * 3).toFixed(2) + 'deg');
      el.style.setProperty('--tilt-y', (nx * 4).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (50 + nx * 50).toFixed(1) + '%');
      el.style.setProperty('--my', (50 + ny * 50).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', function () {
      el.style.setProperty('--tilt-x', '0deg');
      el.style.setProperty('--tilt-y', '0deg');
    });
  });
})();
