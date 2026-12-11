/**
 * DECOR VISTA — INTERIOR DESIGN & HOME STYLING
 * Official Production JavaScript Animation & Interaction Engine
 * HTML5, CSS3 & Vanilla JavaScript Only
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', initDecorVista);

  function initDecorVista() {
    initScrollReveal();
    initStickyNavbar();
    initCounters();
    initSliders();
    initFAQ();
    initCartModal();
    initContactForms();
    initSmoothScroll();
    initMobileNav();
    initPagesMegaMenu();
    initHeroScrollZoom();
    initSlidePillButtons();
  }

  /* ==========================================================================
     1. SCROLL REVEAL ANIMATION SYSTEM (Zenvira IX2 Match)
     ========================================================================== */
  function initScrollReveal() {
    const selector = '.reveal-text, .reveal-fade-up, .reveal-card, .reveal-slide-left, .reveal-slide-right';
    const revealTargets = Array.from(document.querySelectorAll(selector));
    if (!revealTargets.length) return;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      revealTargets.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const revealElement = (el, delayMs) => {
      if (el.classList.contains('is-visible')) return;
      if (delayMs > 0) {
        el.style.setProperty('--dv-reveal-delay', delayMs + 'ms');
      }
      el.classList.add('is-visible');
      setTimeout(() => {
        el.style.removeProperty('--dv-reveal-delay');
      }, delayMs + 900);
    };

    const getStaggerDelay = (el, fallbackIndex) => {
      const explicit = parseInt(el.getAttribute('data-reveal-delay') || '', 10);
      if (!Number.isNaN(explicit)) return explicit;

      if (
        el.classList.contains('reveal-card') ||
        el.classList.contains('reveal-slide-left') ||
        el.classList.contains('reveal-slide-right')
      ) {
        const group =
          el.closest('.core-values-card-wrapper, .pricing-collection-list, .faq-wrapper, .cta-main, .blog-collection-list, .featured-projects-content, .dv-service-grid, .dv-about-values-grid') ||
          el.parentElement;
        if (group) {
          const siblings = Array.from(group.querySelectorAll('.reveal-card, .reveal-slide-left, .reveal-slide-right'));
          const idx = siblings.indexOf(el);
          if (idx >= 0) return Math.min(idx * 160, 480);
        }
      }
      return Math.min(fallbackIndex * 110, 330);
    };

    const vh = window.innerHeight || document.documentElement.clientHeight;
    const initialInView = [];

    revealTargets.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0) {
        // Already scrolled above current scroll position — restore immediately without flash
        el.style.setProperty('--dv-reveal-delay', '0ms');
        el.classList.add('is-visible');
      } else if (rect.top <= vh * 0.94 && rect.bottom >= 0) {
        initialInView.push(el);
      }
    });

    if (initialInView.length) {
      // Double RAF ensures browser paints initial opacity:0 state before animating smoothly on refresh
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          initialInView.forEach((el, idx) => {
            revealElement(el, getStaggerDelay(el, idx));
          });
        });
      });
    }

    const revealIntersectingBatch = (elements) => {
      elements.forEach((el, idx) => {
        const delay = getStaggerDelay(el, idx);
        revealElement(el, delay);
      });
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        const ready = [];
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            ready.push(entry.target);
            obs.unobserve(entry.target);
          }
        });
        if (ready.length) revealIntersectingBatch(ready);
      }, {
        root: null,
        rootMargin: '0px 0px -16px 0px',
        threshold: 0.04
      });

      revealTargets.forEach(el => {
        if (!el.classList.contains('is-visible') && !initialInView.includes(el)) {
          observer.observe(el);
        }
      });

      // Fallback on manual fast scroll so elements scrolled into or past viewport always reveal cleanly
      const onScrollCheck = () => {
        const curVh = window.innerHeight || document.documentElement.clientHeight;
        const batch = [];
        revealTargets.forEach(el => {
          if (el.classList.contains('is-visible') || initialInView.includes(el)) return;
          const r = el.getBoundingClientRect();
          if (r.top <= curVh * 0.96) {
            batch.push(el);
            observer.unobserve(el);
          }
        });
        if (batch.length) revealIntersectingBatch(batch);
      };
      window.addEventListener('scroll', onScrollCheck, { passive: true });
    } else {
      revealTargets.forEach(el => el.classList.add('is-visible'));
    }
  }

  /* ==========================================================================
     2. ACTIVE NAV HIGHLIGHT (NON-STICKY NAVBAR)
     ========================================================================== */
  function initStickyNavbar() {
    const navLinks = document.querySelectorAll('.navbar-menu .nav-link');
    const sections = document.querySelectorAll('section[id], div[id]');

    const onScroll = () => {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;

      // Update active nav link based on scroll position without any sticky behavior
      let currentId = '';
      sections.forEach(sec => {
        const top = sec.offsetTop - 120;
        const height = sec.offsetHeight;
        if (scrollY >= top && scrollY < top + height) {
          currentId = sec.getAttribute('id');
        }
      });

      if (currentId) {
        navLinks.forEach(link => {
          link.classList.remove('w--current');
          if (link.getAttribute('href') === `#${currentId}`) {
            link.classList.add('w--current');
          }
        });
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ==========================================================================
     3. ANIMATED STATISTICS / ROLLING COUNTER
     ========================================================================== */
  function initCounters() {
    const counterWrapper = document.querySelector('.our-mission-counter-wrapper');
    if (!counterWrapper) return;

    let hasRun = false;
    const columns = Array.from(counterWrapper.querySelectorAll('.single-counter-wrap'));
    // Exact target indices for: 300+, 720+, 60+, 4.8%
    const targetIndices = [7, 3, 7, 6, 3, 7, 7, 3, 7, 3];

    // Reset all columns to top 0px
    columns.forEach(col => {
      col.style.transform = 'translateY(0px)';
    });

    const runCounterAnimation = () => {
      if (hasRun) return;
      hasRun = true;

      columns.forEach((col, i) => {
        const targetIdx = targetIndices[i] !== undefined ? targetIndices[i] : 0;
        const digits = Array.from(col.querySelectorAll('.number-digit'));

        setTimeout(() => {
          const digitHeight = digits[0] ? digits[0].offsetHeight || 82 : 82;
          const offset = targetIdx * digitHeight;
          col.style.transform = 'translateY(-' + offset + 'px)';
        }, 120 + i * 110);
      });
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          runCounterAnimation();
          observer.disconnect();
        }
      }, { threshold: 0.15 });
      observer.observe(counterWrapper);
    } else {
      setTimeout(runCounterAnimation, 400);
    }
  }

  function initSliders() {
    initDesignStoriesCarousel();
    initTestimonialSlider();
  }

  function initDesignStoriesCarousel() {
    const container = document.querySelector('#design-stories .design-stories-slider');
    if (!container) return;

    const slides = Array.from(container.querySelectorAll('.design-stories-center-slide'));
    const leftBtn = container.querySelector('.design-stories-slider-arrow.left');
    const rightBtn = container.querySelector('.design-stories-slider-arrow.right');
    const centerNextBtn = container.querySelector('.design-stories-card-link-block');
    const nav = container.querySelector('.design-stories-slider-nav');
    const centerViewport = container.querySelector('.design-stories-card-single.active');

    if (slides.length <= 1) return;

    const leftCard = container.querySelectorAll('.design-stories-side-card')[0];
    const rightCard = container.querySelectorAll('.design-stories-side-card')[1];
    const leftDesktopImg = leftCard ? leftCard.querySelector('.design-stories-card-image.desktop') : null;
    const leftMobileImg = leftCard ? leftCard.querySelector('.design-stories-card-image.mobile') : null;
    const rightDesktopImg = rightCard ? rightCard.querySelector('.design-stories-card-image.desktop') : null;
    const rightMobileImg = rightCard ? rightCard.querySelector('.design-stories-card-image.mobile') : null;

    // Synchronized left & right side images per slide index (matching center 0, 1, 2)
    const sideImagesBySlide = [
      {
        leftDesktop: 'assets/images/6943fa425a46ea52c873357f_Design Stories Card Image left img1.png',
        leftMobile: 'assets/images/69517cadb4c295126dcf1ca1_Stories Image1.jpg',
        rightDesktop: 'assets/images/6943fa42da4116437028a2e0_Design Stories Card Image Right img3.png',
        rightMobile: 'assets/images/69517cade0f01b0b9c8af801_Stories Image2.jpg'
      },
      {
        leftDesktop: 'assets/images/6943fa423f0099507bcd0f48_Design Stories Card Image left img2.png',
        leftMobile: 'assets/images/69517cad3c9d2dc640ec6a45_Stories Image3.jpg',
        rightDesktop: 'assets/images/6943fa42bb6f25cb44457bcf_Design Stories Card Image Right img2.png',
        rightMobile: 'assets/images/69517cadb4c295126dcf1ca1_Stories Image1.jpg'
      },
      {
        leftDesktop: 'assets/images/69424e079779976628675bae_Design Stories Card Image1.png',
        leftMobile: 'assets/images/69517cade0f01b0b9c8af801_Stories Image2.jpg',
        rightDesktop: 'assets/images/69424e07dcfd42b29ee990f4_Design Stories Card Image3.png',
        rightMobile: 'assets/images/69517cad3c9d2dc640ec6a45_Stories Image3.jpg'
      }
    ];

    // Preload and decode side assets so slide changes swap instantaneously with zero flicker
    sideImagesBySlide.forEach((pair) => {
      [pair.leftDesktop, pair.leftMobile, pair.rightDesktop, pair.rightMobile].forEach((src) => {
        const pre = new Image();
        pre.src = src;
        if (typeof pre.decode === 'function') {
          pre.decode().catch(() => { });
        }
      });
    });

    function syncSideImages(idx) {
      const pair = sideImagesBySlide[idx];
      if (!pair) return;
      if (leftDesktopImg && leftDesktopImg.getAttribute('src') !== pair.leftDesktop) {
        leftDesktopImg.setAttribute('src', pair.leftDesktop);
      }
      if (leftMobileImg && leftMobileImg.getAttribute('src') !== pair.leftMobile) {
        leftMobileImg.setAttribute('src', pair.leftMobile);
      }
      if (rightDesktopImg && rightDesktopImg.getAttribute('src') !== pair.rightDesktop) {
        rightDesktopImg.setAttribute('src', pair.rightDesktop);
      }
      if (rightMobileImg && rightMobileImg.getAttribute('src') !== pair.rightMobile) {
        rightMobileImg.setAttribute('src', pair.rightMobile);
      }
    }

    let currentIndex = Math.max(0, slides.findIndex(s => s.classList.contains('is-active')));
    const total = slides.length;
    let cleanupTimer = null;

    // Build pagination dots
    let dots = [];
    if (nav) {
      nav.innerHTML = '';
      dots = slides.map((_, i) => {
        const dot = document.createElement('div');
        dot.className = `w-slider-dot${i === currentIndex ? ' w-active' : ''}`;
        dot.setAttribute('role', 'button');
        dot.setAttribute('tabindex', '0');
        dot.setAttribute('aria-label', `Show slide ${i + 1} of ${total}`);
        dot.setAttribute('aria-pressed', i === currentIndex ? 'true' : 'false');
        const onDotActivate = (e) => {
          e.preventDefault();
          if (i !== currentIndex) {
            goTo(i, i > currentIndex ? 1 : -1);
          }
        };
        dot.addEventListener('click', onDotActivate);
        dot.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') onDotActivate(e);
        });
        nav.appendChild(dot);
        return dot;
      });
    }

    function updateDots(activeIdx) {
      dots.forEach((dot, i) => {
        const active = i === activeIdx;
        dot.classList.toggle('w-active', active);
        dot.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function settleImmediate(activeIdx) {
      if (cleanupTimer) {
        clearTimeout(cleanupTimer);
        cleanupTimer = null;
      }
      slides.forEach((slide, i) => {
        const active = i === activeIdx;
        slide.classList.toggle('is-active', active);
        slide.style.transition = '';
        slide.style.transform = '';
        slide.style.opacity = '';
        slide.style.visibility = '';
        slide.style.zIndex = '';
        slide.style.pointerEvents = '';
      });
      syncSideImages(activeIdx);
    }

    function goTo(targetIdx, dir) {
      const nextIndex = (targetIdx + total) % total;
      if (nextIndex === currentIndex) return;

      // Finish any in-flight transition cleanly before starting the next one
      if (cleanupTimer) {
        settleImmediate(currentIndex);
      }

      const prevIndex = currentIndex;
      const outSlide = slides[prevIndex];
      const inSlide = slides[nextIndex];
      const direction = dir || (nextIndex > prevIndex ? 1 : -1);

      currentIndex = nextIndex;
      updateDots(currentIndex);
      // Immediately update side images synchronously without animation/fade/scaling
      syncSideImages(currentIndex);

      // Prepare outgoing and incoming center slides inside fixed center container
      outSlide.style.transition = 'none';
      outSlide.style.visibility = 'visible';
      outSlide.style.opacity = '1';
      outSlide.style.transform = 'translate3d(0, 0, 0) scale(1)';
      outSlide.style.zIndex = '2';
      outSlide.style.pointerEvents = 'none';

      inSlide.style.transition = 'none';
      inSlide.style.visibility = 'visible';
      inSlide.style.opacity = '0';
      inSlide.style.transform = `translate3d(${direction * 68}px, 0, 0) scale(1.035)`;
      inSlide.style.zIndex = '3';
      inSlide.style.pointerEvents = 'auto';
      inSlide.classList.add('is-active');

      void inSlide.offsetWidth;

      requestAnimationFrame(() => {
        const transitionRule = 'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.52s cubic-bezier(0.22, 1, 0.36, 1)';
        outSlide.style.transition = transitionRule;
        inSlide.style.transition = transitionRule;

        outSlide.style.transform = `translate3d(${-direction * 54}px, 0, 0) scale(0.965)`;
        outSlide.style.opacity = '0';

        inSlide.style.transform = 'translate3d(0, 0, 0) scale(1)';
        inSlide.style.opacity = '1';
      });

      cleanupTimer = setTimeout(() => {
        settleImmediate(currentIndex);
      }, 640);
    }

    function next() { goTo(currentIndex + 1, 1); }
    function prev() { goTo(currentIndex - 1, -1); }

    const bindNavControl = (btn, handler, label) => {
      if (!btn) return;
      if (btn.tagName !== 'BUTTON') {
        btn.setAttribute('role', 'button');
        btn.setAttribute('tabindex', '0');
      }
      if (!btn.getAttribute('aria-label')) btn.setAttribute('aria-label', label);
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        handler();
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handler();
        }
      });
    };

    bindNavControl(rightBtn, next, 'Next design story');
    bindNavControl(leftBtn, prev, 'Previous design story');
    bindNavControl(centerNextBtn, next, 'Next design story');

    // Manual touch swipe support on center card (zero autoplay timers)
    if (centerViewport) {
      let startX = 0;
      centerViewport.addEventListener('touchstart', (e) => {
        startX = e.changedTouches[0].screenX;
      }, { passive: true });

      centerViewport.addEventListener('touchend', (e) => {
        const endX = e.changedTouches[0].screenX;
        if (endX < startX - 40) next();
        else if (endX > startX + 40) prev();
      }, { passive: true });
    }

    settleImmediate(currentIndex);
    updateDots(currentIndex);
  }

  function initTestimonialSlider() {
    const wrapper = document.querySelector('.testimonial-wrapper');
    if (!wrapper) return;

    const slides = Array.from(wrapper.querySelectorAll('.testimonial-slide'));
    const dots = Array.from(wrapper.querySelectorAll('.testimonial-dot'));
    if (!slides.length) return;

    let currentIndex = 0;
    const total = slides.length;
    let swapTimer = null;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const halfDuration = reducedMotion ? 0 : 350; // Reference Zenvira outin (700ms total: 350ms out -> 350ms in)

    function updateDots(activeIdx) {
      dots.forEach((dot, i) => {
        const isActive = (i === activeIdx);
        dot.classList.toggle('active', isActive);
        dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
    }

    function goToSlide(idx, immediate) {
      const nextIndex = (idx + total) % total;
      if (!immediate && nextIndex === currentIndex) return;

      if (swapTimer) {
        clearTimeout(swapTimer);
        swapTimer = null;
      }

      updateDots(nextIndex);

      if (immediate || halfDuration === 0) {
        currentIndex = nextIndex;
        slides.forEach((slide, i) => {
          slide.classList.toggle('active', i === currentIndex);
        });
        return;
      }

      // Phase 1: Fade out current active slide smoothly over 350ms
      slides.forEach(slide => slide.classList.remove('active'));
      currentIndex = nextIndex;

      // Phase 2: Fade in incoming slide cleanly after fade-out completes
      swapTimer = setTimeout(() => {
        slides[currentIndex].classList.add('active');
        swapTimer = null;
      }, halfDuration);
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        goToSlide(i, false);
      });
    });

    // Touch swipe support (manual interaction, matching data-autoplay="false" reference behavior)
    let startX = 0;
    wrapper.addEventListener('touchstart', (e) => {
      startX = e.changedTouches[0].screenX;
    }, { passive: true });

    wrapper.addEventListener('touchend', (e) => {
      const endX = e.changedTouches[0].screenX;
      if (endX < startX - 45) {
        goToSlide(currentIndex + 1, false);
      } else if (endX > startX + 45) {
        goToSlide(currentIndex - 1, false);
      }
    }, { passive: true });

    goToSlide(0, true);
  }

  function setupSlider(cfg) {
    const container = document.querySelector(cfg.container);
    if (!container) return;

    const mask = container.querySelector('.w-slider-mask') || container;
    const slides = Array.from(container.querySelectorAll(cfg.slides));
    const leftBtn = container.querySelector(cfg.leftBtn);
    const rightBtn = container.querySelector(cfg.rightBtn);
    const nav = container.querySelector(cfg.navDots);

    if (slides.length <= 1) return;

    let currentIndex = 0;
    const total = slides.length;

    // Setup mask & slide layout
    mask.style.position = 'relative';
    mask.style.overflow = 'hidden';

    slides.forEach((slide, idx) => {
      slide.style.position = 'absolute';
      slide.style.top = '0';
      slide.style.left = '0';
      slide.style.width = '100%';
      slide.style.transition = 'transform 0.65s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.5s ease';
    });

    const setMaskHeight = () => {
      const activeSlide = slides[currentIndex];
      if (activeSlide) {
        mask.style.minHeight = `${activeSlide.offsetHeight || 420}px`;
      }
    };

    setTimeout(setMaskHeight, 200);
    window.addEventListener('resize', setMaskHeight);

    // Build pagination dots
    if (nav) {
      nav.innerHTML = '';
      slides.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = `w-slider-dot ${i === 0 ? 'w-active' : ''}`;
        dot.addEventListener('click', () => goTo(i));
        nav.appendChild(dot);
      });
    }

    function updateView() {
      slides.forEach((slide, i) => {
        const offset = (i - currentIndex) * 100;
        slide.style.transform = `translateX(${offset}%)`;
        slide.style.opacity = i === currentIndex ? '1' : '0.25';
        slide.style.pointerEvents = i === currentIndex ? 'auto' : 'none';
      });

      if (nav) {
        const dots = nav.querySelectorAll('.w-slider-dot');
        dots.forEach((dot, i) => {
          dot.classList.toggle('w-active', i === currentIndex);
        });
      }

      setMaskHeight();
    }

    function goTo(idx) {
      currentIndex = (idx + total) % total;
      updateView();
    }

    function next() { goTo(currentIndex + 1); }
    function prev() { goTo(currentIndex - 1); }

    if (rightBtn) rightBtn.addEventListener('click', (e) => { e.preventDefault(); next(); });
    if (leftBtn) leftBtn.addEventListener('click', (e) => { e.preventDefault(); prev(); });

    // Touch swipe
    let startX = 0;
    container.addEventListener('touchstart', (e) => {
      startX = e.changedTouches[0].screenX;
    }, { passive: true });

    container.addEventListener('touchend', (e) => {
      const endX = e.changedTouches[0].screenX;
      if (endX < startX - 40) next();
      else if (endX > startX + 40) prev();
    }, { passive: true });

    // Autoplay
    if (cfg.autoplayInterval) {
      let timer = setInterval(next, cfg.autoplayInterval);
      container.addEventListener('mouseenter', () => clearInterval(timer));
      container.addEventListener('mouseleave', () => {
        clearInterval(timer);
        timer = setInterval(next, cfg.autoplayInterval);
      });
    }

    updateView();
  }

  /* ==========================================================================
     5. FAQ ACCORDION INTERACTIVITY
     ========================================================================== */
  function initFAQ() {
    const faqSection = document.querySelector('#faq');
    if (!faqSection) return;

    const faqItems = Array.from(faqSection.querySelectorAll('.faq-single-accordion-wrap'));

    const openItem = (item) => {
      const toggle = item.querySelector('.faq-accordion-link, .w-dropdown-toggle');
      const answer = item.querySelector('.faq-accordion-ans-wrap, .w-dropdown-list');
      if (!answer) return;

      item.classList.add('active', 'w--open');
      answer.classList.add('w--open');
      if (toggle) toggle.setAttribute('aria-expanded', 'true');

      answer.style.display = 'block';
      answer.style.maxHeight = answer.scrollHeight + 'px';
      answer.style.opacity = '1';
    };

    const closeItem = (item) => {
      const toggle = item.querySelector('.faq-accordion-link, .w-dropdown-toggle');
      const answer = item.querySelector('.faq-accordion-ans-wrap, .w-dropdown-list');
      if (!answer) return;

      if (answer.style.maxHeight === 'none') {
        answer.style.maxHeight = answer.scrollHeight + 'px';
        void answer.offsetHeight;
      }

      item.classList.remove('active', 'w--open');
      answer.classList.remove('w--open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');

      answer.style.maxHeight = '0px';
      answer.style.opacity = '0';
    };

    faqItems.forEach((item) => {
      const toggle = item.querySelector('.faq-accordion-link, .w-dropdown-toggle') || item;
      const answer = item.querySelector('.faq-accordion-ans-wrap, .w-dropdown-list');

      if (!answer) return;

      // Ensure all FAQ items start closed with smooth non-display-none drawer state
      item.classList.remove('active', 'w--open');
      answer.classList.remove('w--open');
      answer.style.display = 'block';
      answer.style.maxHeight = '0px';
      answer.style.opacity = '0';
      answer.style.overflow = 'hidden';
      if (toggle) toggle.setAttribute('aria-expanded', 'false');

      answer.addEventListener('transitionend', (e) => {
        if (e.propertyName === 'max-height' && item.classList.contains('active')) {
          answer.style.maxHeight = 'none';
        }
      });

      const handleToggle = (e) => {
        e.preventDefault();
        const isOpen = item.classList.contains('active');

        faqItems.forEach((other) => {
          if (other !== item && other.classList.contains('active')) {
            closeItem(other);
          }
        });

        if (isOpen) {
          closeItem(item);
        } else {
          openItem(item);
        }
      };

      toggle.addEventListener('click', handleToggle);
      toggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleToggle(e);
        }
      });
    });
  }

  function initCartModal() {
    const openBtn = document.querySelector('.cart-button, .w-commerce-commercecartopenlink');
    const modalWrapper = document.querySelector('.w-commerce-commercecartcontainerwrapper');
    const closeBtn = document.querySelector('.w-commerce-commercecartcloselink');

    if (openBtn && modalWrapper) {
      openBtn.addEventListener('click', (e) => {
        e.preventDefault();
        modalWrapper.style.display = 'block';
        setTimeout(() => modalWrapper.classList.add('open'), 10);
      });

      const closeModal = (e) => {
        if (e) e.preventDefault();
        modalWrapper.classList.remove('open');
        setTimeout(() => modalWrapper.style.display = 'none', 300);
      };

      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      modalWrapper.addEventListener('click', (e) => {
        if (e.target === modalWrapper) closeModal();
      });
    }
  }

  /* ==========================================================================
     7. CONTACT & HERO FORMS
     ========================================================================== */
  function initContactForms() {
    const contactForm = document.querySelector('#email-form, .cta-form-block form');

    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const submitBtn = contactForm.querySelector('input[type="submit"], button[type="submit"], .cta-form-button');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.style.opacity = '0.6';
          if (submitBtn.tagName === 'INPUT') submitBtn.value = 'Submitting...';
          else submitBtn.textContent = 'Submitting...';
        }

        setTimeout(() => {
          const parent = contactForm.parentElement;
          contactForm.style.display = 'none';

          const notice = document.createElement('div');
          notice.style.cssText = `
            background-color: #26382D;
            color: #FFFFFF;
            border: 2px solid #C5A56A;
            border-radius: 20px;
            padding: 30px;
            text-align: center;
            box-shadow: 0 16px 40px rgba(38, 56, 45, 0.2);
            animation: fadeIn 0.4s ease;
          `;
          notice.innerHTML = `
            <h4 style="font-family: 'Bayon', sans-serif; font-size: 26px; color: #C5A56A; margin-bottom: 8px;">THANK YOU!</h4>
            <p style="font-size: 15px; color: #E9E2D5; margin: 0; line-height: 1.6;">Your inquiry has been received by Decor Vista. Our interior stylists will contact you within 24 hours.</p>
          `;
          parent.appendChild(notice);
        }, 800);
      });
    }

    const heroForm = document.querySelector('#hero-email-form');
    if (heroForm) {
      const emailInput = heroForm.querySelector('#hero-email-input');
      const validationMsg = heroForm.querySelector('#hero-email-validation');
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (emailInput) {
        emailInput.addEventListener('input', () => {
          emailInput.classList.remove('is-invalid');
          emailInput.removeAttribute('aria-invalid');
          if (validationMsg) {
            validationMsg.textContent = '';
            validationMsg.classList.remove('is-valid');
          }
        });
      }

      heroForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!emailInput) return;

        const val = emailInput.value.trim();
        if (!val || !emailPattern.test(val)) {
          emailInput.classList.add('is-invalid');
          emailInput.setAttribute('aria-invalid', 'true');
          if (validationMsg) {
            validationMsg.classList.remove('is-valid');
            validationMsg.textContent = val
              ? 'Please enter a valid email address.'
              : 'Please enter your email address.';
          }
          emailInput.focus();
          return;
        }

        emailInput.classList.remove('is-invalid');
        emailInput.setAttribute('aria-invalid', 'false');
        if (validationMsg) {
          validationMsg.classList.add('is-valid');
          validationMsg.textContent = 'Email format verified. Complete our contact form below to submit an inquiry.';
        }
      });
    }
  }

  /* ==========================================================================
     8. SMOOTH SCROLLING FOR INTERNAL LINKS
     ========================================================================== */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', function (e) {
        const id = this.getAttribute('href');
        if (id && id !== '#') {
          const target = document.querySelector(id);
          if (target) {
            e.preventDefault();
            const offset = 85;
            const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({ top, behavior: 'smooth' });

            // Close mobile menu if open
            const menu = document.querySelector('.navbar-menu');
            if (menu && menu.classList.contains('open')) {
              menu.classList.remove('open');
            }
          }
        }
      });
    });
  }

  /* ==========================================================================
     9. MOBILE NAVIGATION MENU
     ========================================================================== */
  function initMobileNav() {
    const btn = document.querySelector('.menu-button, .w-nav-button');
    const menu = document.querySelector('.navbar-menu');

    if (btn && menu) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        menu.classList.toggle('open');
        btn.classList.toggle('w--open');
      });

      document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !btn.contains(e.target)) {
          menu.classList.remove('open');
          btn.classList.remove('w--open');
        }
      });
    }
  }

  /* ==========================================================================
     10. PAGES MEGA DROPDOWN MENU (SCOPED TO .navbar.dv-hero-nav)
     ========================================================================== */
  function initPagesMegaMenu() {
    const wrappers = document.querySelectorAll('.navbar.dv-hero-nav .menu-dropdown-wrapper');
    if (!wrappers.length) return;

    const desktopMq = window.matchMedia('(min-width: 992px)');

    wrappers.forEach(wrapper => {
      const toggle = wrapper.querySelector('.dropdown-toggle');
      const list = wrapper.querySelector('#pages-mega-menu.dropdown-column-wrapper');
      if (!toggle || !list) return;

      let closeTimer = null;

      const setOpen = (isOpen) => {
        wrapper.classList.toggle('is-open', isOpen);
        list.classList.toggle('w--open', isOpen);
        toggle.classList.toggle('w--open', isOpen);
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      };

      const cancelClose = () => {
        if (closeTimer) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
      };

      wrapper.addEventListener('mouseenter', () => {
        if (!desktopMq.matches) return;
        cancelClose();
        setOpen(true);
      });

      wrapper.addEventListener('mouseleave', () => {
        if (!desktopMq.matches) return;
        cancelClose();
        closeTimer = setTimeout(() => setOpen(false), 120);
      });

      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        cancelClose();
        setOpen(!wrapper.classList.contains('is-open'));
      });

      toggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          cancelClose();
          setOpen(!wrapper.classList.contains('is-open'));
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          cancelClose();
          setOpen(true);
          const firstLink = list.querySelector('.dropdown-menu-text-link');
          if (firstLink) firstLink.focus();
        } else if (e.key === 'Escape') {
          cancelClose();
          setOpen(false);
        }
      });

      list.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          cancelClose();
          setOpen(false);
          toggle.focus();
        }
      });

      wrapper.addEventListener('focusout', (e) => {
        if (!wrapper.contains(e.relatedTarget)) {
          setOpen(false);
        }
      });

      document.addEventListener('click', (e) => {
        if (!wrapper.contains(e.target)) {
          setOpen(false);
        }
      });
    });
  }

  /* ==========================================================================
     11. HERO BACKGROUND SCROLL ZOOM (SCOPED ONLY TO #hero.dv-hero-section .banner-bg)
     ========================================================================== */
  function initHeroScrollZoom() {
    const hero = document.querySelector('#hero.dv-hero-section');
    const bg = hero ? hero.querySelector('.banner-bg') : null;
    if (!hero || !bg) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      bg.style.setProperty('--hero-bg-scale', '1');
      return;
    }

    const maxZoomDelta = 0.10; // Smooth subtle scroll zoom 1.00 -> 1.10
    const initialSy = window.scrollY || window.pageYOffset || 0;
    const playIntro = initialSy < 60;
    let introScaleOffset = playIntro ? 0.14 : 0; // Matches Zenvira Banner Animation (scale 1.14 -> 1.00 on load)
    const introStart = performance.now();
    const introDuration = 850;
    let currentScrollDelta = 0;
    let targetScrollDelta = 0;
    let rafId = null;

    const getTargetScrollDelta = () => {
      const heroH = Math.max(hero.offsetHeight || 794, 400);
      const sy = window.scrollY || window.pageYOffset || 0;
      const progress = Math.min(Math.max(sy / heroH, 0), 1);
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * progress);
      return maxZoomDelta * eased;
    };

    const applyScale = (scale) => {
      bg.style.setProperty('--hero-bg-scale', String(Number(scale.toFixed(5))));
    };

    const tick = (now) => {
      let introRunning = false;
      if (playIntro && introScaleOffset > 0) {
        const elapsed = now - introStart;
        const p = Math.min(Math.max(elapsed / introDuration, 0), 1);
        const outQuad = 1 - (1 - p) * (1 - p);
        introScaleOffset = 0.14 * (1 - outQuad);
        if (p < 1) introRunning = true;
        else introScaleOffset = 0;
      }

      const diff = targetScrollDelta - currentScrollDelta;
      if (Math.abs(diff) >= 0.00025) {
        currentScrollDelta += diff * 0.24;
      } else {
        currentScrollDelta = targetScrollDelta;
      }

      applyScale(1 + introScaleOffset + currentScrollDelta);

      if (introRunning || Math.abs(targetScrollDelta - currentScrollDelta) >= 0.00025) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onScroll = () => {
      targetScrollDelta = getTargetScrollDelta();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    targetScrollDelta = getTargetScrollDelta();
    currentScrollDelta = targetScrollDelta;
    applyScale(1 + introScaleOffset + currentScrollDelta);
    if (playIntro) {
      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  /* ==========================================================================
     12. REUSABLE GLOBAL SLIDE-UP PILL BUTTON HYDRATION
     ========================================================================== */
  function initSlidePillButtons() {
    const arrowSvg = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.3333 7.66656L1 16.9999" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.7214 1.11026L12.0657 1.26077C9.3832 1.50464 8.04194 1.62657 7.7263 2.49838C7.41066 3.3702 8.36298 4.32252 10.2676 6.22716L11.7728 7.73233C13.6774 9.63698 14.6298 10.5893 15.5016 10.2737C16.3734 9.95802 16.4953 8.61676 16.7392 5.93425L16.8897 4.27857C17.0365 2.66342 17.11 1.85585 16.627 1.37293C16.1441 0.890009 15.3365 0.963424 13.7214 1.11026Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    // Enhance any un-migrated secondary-button or declarative .dv-slide-pill / [data-dv-slide-pill]
    // while keeping explicitly custom-animated section buttons (.blog-see-more-btn, .faq-see-more-btn) untouched.
    const candidates = document.querySelectorAll('.dv-slide-pill, [data-dv-slide-pill], .secondary-button:not(.dv-slide-pill):not(.dv-blog-see-more-btn)');
    candidates.forEach(btn => {
      if (btn.classList.contains('w-variant-f766f953-e7c6-648c-a8e3-7190da95e61c')) {
        btn.classList.add('dv-slide-pill--white');
      }
      btn.classList.add('dv-slide-pill');
      if (btn.querySelector('.dv-slide-pill__viewport')) return;

      const labelNode = btn.querySelector('.secondary-button-wrapper.top > div') || btn;
      const labelText = (btn.getAttribute('data-dv-label') || labelNode.textContent || '').trim();
      if (!labelText) return;

      const showArrow = btn.getAttribute('data-dv-arrow') !== 'false';
      const viewport = document.createElement('span');
      viewport.className = 'dv-slide-pill__viewport';

      const createRow = (isBottom) => {
        const row = document.createElement('span');
        row.className = 'dv-slide-pill__row ' + (isBottom ? 'dv-slide-pill__row--bottom' : 'dv-slide-pill__row--top');
        if (isBottom) row.setAttribute('aria-hidden', 'true');

        const label = document.createElement('span');
        label.className = 'dv-slide-pill__label';
        label.textContent = labelText;
        row.appendChild(label);

        if (showArrow) {
          const arrow = document.createElement('span');
          arrow.className = 'dv-slide-pill__arrow ' + (isBottom ? 'dv-slide-pill__arrow--right' : 'dv-slide-pill__arrow--diagonal');
          if (!isBottom) arrow.setAttribute('aria-hidden', 'true');
          arrow.innerHTML = arrowSvg;
          row.appendChild(arrow);
        }
        return row;
      };

      viewport.appendChild(createRow(false));
      viewport.appendChild(createRow(true));
      btn.textContent = '';
      btn.appendChild(viewport);
    });
  }
})();
