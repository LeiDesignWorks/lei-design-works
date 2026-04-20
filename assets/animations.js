/**
 * LEI DESIGN WORKS — ANIMATIONS.JS
 * Vanilla JS animations: IntersectionObserver, parallax,
 * magnetic cursor, counters, curtain reveals, stagger.
 * Geen externe libraries.
 */

(function () {
  'use strict';

  /* ================================================================
     UTILITY
     ================================================================ */
  const qs  = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => ctx.querySelectorAll(sel);

  const isMobile = () => window.matchMedia('(max-width: 768px)').matches;

  /* ================================================================
     1. SCROLL ANIMATIONS — IntersectionObserver
     ================================================================ */
  function initScrollAnimations() {
    const targets = qsa('.anim-fade-up, .anim-fade-left, .anim-fade-right, .anim-scale-up');

    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ================================================================
     2. CURTAIN REVEAL
     ================================================================ */
  function initCurtainReveal() {
    const targets = qsa('.curtain');
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ================================================================
     3. HERO PARALLAX
     ================================================================ */
  function initHeroParallax() {
    const bg = qs('.hero__bg');
    if (!bg || isMobile()) return;

    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = window.pageYOffset * 0.38;
          bg.style.transform = `translateY(${y}px)`;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ================================================================
     4. STICKY HEADER
     ================================================================ */
  function initStickyHeader() {
    const header = qs('.site-header');
    if (!header) return;

    const THRESHOLD = 60;

    const update = () => {
      if (window.scrollY > THRESHOLD) {
        header.classList.add('site-header--scrolled');
      } else {
        header.classList.remove('site-header--scrolled');
      }
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ================================================================
     5. MAGNETIC CURSOR
     ================================================================ */
  function initMagneticCursor() {
    if (isMobile()) return;

    const dot  = qs('.cursor-dot');
    const ring = qs('.cursor-ring');
    if (!dot || !ring) return;

    let mouseX = window.innerWidth  / 2;
    let mouseY = window.innerHeight / 2;
    let ringX  = mouseX;
    let ringY  = mouseY;
    let dotX   = mouseX;
    let dotY   = mouseY;
    let rafId  = null;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    }, { passive: true });

    const animate = () => {
      dotX  += (mouseX - dotX)  * 0.85;
      dotY  += (mouseY - dotY)  * 0.85;
      ringX += (mouseX - ringX) * 0.1;
      ringY += (mouseY - ringY) * 0.1;

      dot.style.left  = dotX  + 'px';
      dot.style.top   = dotY  + 'px';
      ring.style.left = ringX + 'px';
      ring.style.top  = ringY + 'px';

      rafId = requestAnimationFrame(animate);
    };

    animate();

    // Interactive states
    const interactiveEls = qsa('a, button, [role="button"], label, input, select, textarea, .product-card');

    interactiveEls.forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-on-interactive'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-on-interactive'));
    });

    // Magnetic pull on CTA buttons
    const ctaEls = qsa('.btn--primary, .btn--outline, [data-magnetic]');

    ctaEls.forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-on-cta'));

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const cx   = rect.left + rect.width  / 2;
        const cy   = rect.top  + rect.height / 2;
        const dx   = (e.clientX - cx) * 0.28;
        const dy   = (e.clientY - cy) * 0.28;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });

      el.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-on-cta');
        el.style.transform = '';
      });
    });
  }

  /* ================================================================
     6. COUNTER ANIMATION
     ================================================================ */
  function initCounters() {
    const items = qsa('.counter-item__value[data-target]');
    if (!items.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );

    items.forEach((el) => observer.observe(el));
  }

  function animateCounter(el) {
    const target   = parseFloat(el.dataset.target)  || 0;
    const prefix   = el.dataset.prefix              || '';
    const suffix   = el.dataset.suffix              || '';
    const decimal  = target % 1 !== 0;
    const duration = 2200;
    const start    = performance.now();

    const step = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3.5); // ease-out quart
      const current  = target * eased;

      el.textContent = prefix + (decimal ? current.toFixed(1) : Math.floor(current)) + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = prefix + (decimal ? target.toFixed(1) : target) + suffix;
      }
    };

    requestAnimationFrame(step);
  }

  /* ================================================================
     7. STAGGERED CHILDREN
     Apply [data-stagger] on a parent. Children get delay-1..6
     ================================================================ */
  function initStagger() {
    qsa('[data-stagger]').forEach((parent) => {
      const delay  = parseFloat(parent.dataset.stagger) || 0.12;
      const anim   = parent.dataset.staggerAnim         || 'anim-fade-up';

      Array.from(parent.children).forEach((child, i) => {
        child.classList.add(anim);
        child.style.transitionDelay = `${i * delay}s`;
      });
    });

    // Re-run scroll observer so new .anim-* elements are picked up
    initScrollAnimations();
  }

  /* ================================================================
     8. PRODUCT GALLERY
     ================================================================ */
  function initProductGallery() {
    const thumbs    = qsa('.product-gallery__thumb');
    const mainImg   = qs('.product-gallery__main img');
    if (!thumbs.length || !mainImg) return;

    // Transition helper
    const swapImage = (thumb) => {
      const newSrc = thumb.querySelector('img')?.src;
      if (!newSrc || newSrc === mainImg.src) return;

      mainImg.style.opacity   = '0';
      mainImg.style.transform = 'scale(0.97)';

      setTimeout(() => {
        mainImg.src             = newSrc;
        mainImg.alt             = thumb.querySelector('img')?.alt || '';
        mainImg.style.opacity   = '1';
        mainImg.style.transform = 'scale(1)';
      }, 220);

      thumbs.forEach((t) => t.classList.remove('is-active'));
      thumb.classList.add('is-active');
    };

    mainImg.style.transition = 'opacity 0.22s ease, transform 0.22s ease';

    thumbs.forEach((thumb) => thumb.addEventListener('click', () => swapImage(thumb)));

    // Touch swipe
    const mainWrap = qs('.product-gallery__main');
    if (!mainWrap) return;

    let startX = 0;

    mainWrap.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });

    mainWrap.addEventListener('touchend', (e) => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) < 50) return;

      const arr     = Array.from(thumbs);
      const current = arr.findIndex((t) => t.classList.contains('is-active'));
      const next    = diff > 0
        ? (current + 1) % arr.length
        : (current - 1 + arr.length) % arr.length;

      swapImage(arr[next]);
    }, { passive: true });
  }

  /* ================================================================
     9. PRODUCT TABS
     ================================================================ */
  function initProductTabs() {
    const tabBtns   = qsa('.product-tab-btn');
    const tabPanels = qsa('.product-tab-panel');
    if (!tabBtns.length) return;

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;

        tabBtns.forEach((b)   => b.classList.remove('is-active'));
        tabPanels.forEach((p) => p.classList.remove('is-active'));

        btn.classList.add('is-active');
        const panel = document.getElementById(target);
        if (panel) panel.classList.add('is-active');
      });
    });
  }

  /* ================================================================
     10. VARIANT SELECTION
     ================================================================ */
  function initVariants() {
    qsa('.variant-btns').forEach((group) => {
      group.querySelectorAll('.variant-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          group.querySelectorAll('.variant-btn').forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');

          // Update hidden variant input if present
          const input = qs('[name="id"]', btn.closest('form') || document);
          if (input && btn.dataset.variantId) {
            input.value = btn.dataset.variantId;
          }
        });
      });
    });
  }

  /* ================================================================
     11. ENGRAVING CHAR COUNT
     ================================================================ */
  function initEngraving() {
    const input   = document.getElementById('engraving-input');
    const counter = qs('.engraving-field__count');
    if (!input || !counter) return;

    const MAX = parseInt(input.maxLength) || 30;

    const update = () => {
      const len = input.value.length;
      counter.textContent    = `${len}/${MAX}`;
      counter.style.color    = len >= MAX - 4 ? '#e07060' : '';
    };

    input.addEventListener('input', update);
    update();
  }

  /* ================================================================
     12. FILTER BUTTONS
     ================================================================ */
  function initFilters() {
    qsa('[data-filter-group]').forEach((group) => {
      group.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          group.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
        });
      });
    });
  }

  /* ================================================================
     13. NEWSLETTER FORM
     ================================================================ */
  function initNewsletter() {
    const form = qs('.footer__newsletter-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const btn   = form.querySelector('button');
      if (!input || !input.value.includes('@')) {
        input?.setAttribute('style', 'border-color: var(--color-error)');
        return;
      }
      input.removeAttribute('style');
      const original   = btn.textContent;
      btn.textContent  = 'Ingeschreven! ✓';
      btn.style.background = 'var(--color-success)';
      btn.style.borderColor = 'var(--color-success)';
      input.value = '';
      setTimeout(() => {
        btn.textContent   = original;
        btn.style.background   = '';
        btn.style.borderColor  = '';
      }, 3500);
    });
  }

  /* ================================================================
     14. MOBILE NAV
     ================================================================ */
  function initMobileNav() {
    const hamburger = qs('.header__hamburger');
    const nav       = document.getElementById('mobile-nav');
    const overlay   = document.getElementById('mobile-nav-overlay');
    const closeBtn  = document.getElementById('mobile-nav-close');

    if (!hamburger || !nav) return;

    const open = () => {
      nav.classList.add('is-open');
      nav.setAttribute('aria-hidden', 'false');
      overlay?.classList.add('is-visible');
      hamburger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };

    const close = () => {
      nav.classList.remove('is-open');
      nav.setAttribute('aria-hidden', 'true');
      overlay?.classList.remove('is-visible');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    hamburger.addEventListener('click', () =>
      nav.classList.contains('is-open') ? close() : open()
    );

    closeBtn?.addEventListener('click', close);
    overlay?.addEventListener('click', close);

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ================================================================
     INIT ALL
     ================================================================ */
  function init() {
    initStickyHeader();
    initHeroParallax();
    initScrollAnimations();
    initCurtainReveal();
    initStagger();
    initMagneticCursor();
    initCounters();
    initProductGallery();
    initProductTabs();
    initVariants();
    initEngraving();
    initFilters();
    initNewsletter();
    initMobileNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
