/* ==========================================================================
   Detective Conan × Butterfly — visual interaction & motion layer
   No injected copy, only visual effects:
   - reading progress bar / glass navbar state
   - hero parallax + golden dust particles
   - scroll-reveal with stagger
   - Conan mascot (image only, no text)
   - magnifying-glass click ripple
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.add('conan-js');

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}

  /* ---------------------------------------------------------------------
     Progress bar + navbar state + hero parallax (single scroll listener)
     --------------------------------------------------------------------- */
  function initScrollEffects() {
    var bar = document.createElement('div');
    bar.id = 'conan-progress';
    document.body.appendChild(bar);

    var nav = document.getElementById('nav');
    var hero = document.querySelector('#page-header.full_page');
    var ticking = false;

    function update() {
      ticking = false;
      var doc = document.documentElement;
      var scrollTop = window.pageYOffset || doc.scrollTop || 0;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      var ratio = Math.min(1, Math.max(0, scrollTop / max));
      bar.style.transform = 'scaleX(' + ratio + ')';

      if (nav) {
        nav.classList.toggle('conan-scrolled', scrollTop > 36);
      }

      if (hero && !reduceMotion) {
        var offset = Math.min(scrollTop, hero.offsetHeight || window.innerHeight) * 0.28;
        hero.style.setProperty('--conan-parallax', offset.toFixed(1) + 'px');
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  /* ---------------------------------------------------------------------
     Hero: floating golden dust particles
     --------------------------------------------------------------------- */
  function initHero() {
    var header = document.querySelector('#page-header.full_page');
    if (!header || reduceMotion) return;

    var canvas = document.createElement('canvas');
    canvas.className = 'conan-particles';
    canvas.setAttribute('aria-hidden', 'true');
    header.appendChild(canvas);

    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;

    var palette = [
      '245, 185, 66',
      '245, 185, 66',
      '255, 255, 255',
      '215, 38, 61',
      '140, 175, 255'
    ];
    var particles = [];
    var width = 0;
    var height = 0;
    var dpr = 1;
    var rafId = null;
    var visible = true;
    var t = 0;

    function makeParticle() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.7 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -(0.1 + Math.random() * 0.42),
        alpha: 0.2 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.6 + Math.random() * 1.4,
        color: palette[Math.floor(Math.random() * palette.length)]
      };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = header.clientWidth;
      height = header.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var target = Math.max(18, Math.min(58, Math.floor(width / 24)));
      while (particles.length < target) particles.push(makeParticle());
      if (particles.length > target) particles.length = target;
    }

    function tick() {
      rafId = null;
      if (!visible || document.hidden) return;
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx + Math.sin(t * 0.7 + p.phase) * 0.08;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        var flicker = 0.55 + 0.45 * Math.sin(t * p.twinkle + p.phase);
        var a = p.alpha * flicker;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + p.color + ', ' + a.toFixed(3) + ')';
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (rafId === null && visible && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    resize();
    start();

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resize();
      }, 150);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        function (entries) {
          visible = entries[0].isIntersecting;
          if (visible) start();
        },
        { threshold: 0 }
      ).observe(header);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) start();
    });
  }

  /* ---------------------------------------------------------------------
     Scroll reveal with stagger
     --------------------------------------------------------------------- */
  function initReveal() {
    if (!('IntersectionObserver' in window) || reduceMotion) {
      var els = document.querySelectorAll('.conan-reveal');
      for (var i = 0; i < els.length; i++) els[i].classList.add('is-visible');
      return;
    }

    function mark(selector, step, max) {
      var list = document.querySelectorAll(selector);
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (el.classList.contains('conan-reveal')) continue;
        el.classList.add('conan-reveal');
        var delay = Math.min(max || step * 5, i * step);
        el.style.setProperty('--conan-delay', delay + 'ms');
      }
    }

    mark('#recent-posts .recent-post-item', 90, 420);
    mark('#aside-content .card-widget', 70, 350);
    mark('#article-container', 0);
    mark('#post .post-copyright', 0);
    mark('.relatedPosts', 0);
    mark('#archive', 0);
    mark('#page', 0);
    mark('#pagination', 0);
    mark('#footer .footer-other', 0);

    var targets = document.querySelectorAll('.conan-reveal');
    if (!targets.length) return;

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -36px 0px' }
    );

    for (var j = 0; j < targets.length; j++) observer.observe(targets[j]);
  }

  /* ---------------------------------------------------------------------
     Whole article card clickable on index pages
     --------------------------------------------------------------------- */
  function initCardClicks() {
    var cards = document.querySelectorAll('#recent-posts .recent-post-item');
    for (var i = 0; i < cards.length; i++) {
      (function (card) {
        card.addEventListener('click', function (e) {
          if (e.target.closest('a, button')) return;
          var sel = window.getSelection && window.getSelection().toString();
          if (sel) return;
          var link = card.querySelector('.article-title');
          if (link && link.href) window.location.href = link.href;
        });
      })(cards[i]);
    }
  }

  /* ---------------------------------------------------------------------
     Magnifying-glass click ripple
     --------------------------------------------------------------------- */
  function initClickRipple() {
    if (reduceMotion) return;

    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return;
      if (e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('input, textarea, select')) return;

      var ring = document.createElement('span');
      ring.className = 'conan-click-ring';
      ring.style.left = e.clientX + 'px';
      ring.style.top = e.clientY + 'px';
      document.body.appendChild(ring);
      window.setTimeout(function () {
        if (ring.parentNode) ring.parentNode.removeChild(ring);
      }, 700);
    });
  }

  /* ---------------------------------------------------------------------
     Floating Conan mascot (decorative image only)
     --------------------------------------------------------------------- */
  function initMascot() {
    if (document.getElementById('conan-mascot')) return;

    var mascot = document.createElement('div');
    mascot.id = 'conan-mascot';
    mascot.setAttribute('aria-hidden', 'true');
    var script = document.currentScript || document.querySelector('script[src*="conan-theme.js"]');
    var base = '/';
    if (script && script.src) {
      base = script.src.replace(/js\/conan-theme\.js(\?.*)?$/, '');
    }
    mascot.innerHTML = '<img src="' + base + 'img/conan-render.png" alt="" draggable="false">';
    document.body.appendChild(mascot);
  }

  /* ---------------------------------------------------------------------
     Boot
     --------------------------------------------------------------------- */
  function boot() {
    initScrollEffects();
    initHero();
    initCardClicks();
    initClickRipple();
    initMascot();
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
