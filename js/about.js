/**
 * DECOR VISTA — ABOUT PAGE INTERACTIONS & ANIMATIONS
 * Strictly active on body.dv-about-page without altering Home page behavior.
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.body.classList.contains('dv-about-page')) return;

    keepAboutNavActive();
    initAboutHeroReveal();
    initAboutCounters();
    initHistoryTimeline();
    initFocusAccordion();
  });

  /* Keep the About navbar link underlined while scrolling down about-us.html */
  function keepAboutNavActive() {
    const navLinks = document.querySelectorAll('.navbar-menu .nav-link');
    const enforce = () => {
      navLinks.forEach(link => {
        const href = link.getAttribute('href') || '';
        link.classList.toggle('w--current', href === 'about-us.html' || href === '/about-us' || href === '/about');
      });
    };
    enforce();
    window.addEventListener('scroll', enforce, { passive: true });
  }

  /* Hero image curtain reveal on entry */
  function initAboutHeroReveal() {
    const wrap = document.querySelector('.dv-about-page .about-us-banner-image-wrap');
    if (!wrap) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        wrap.classList.add('is-revealed');
      });
    });
  }

  /* Smooth rolling digit strip counters for Mission (300+, 720+, 60+, 4.8%) and Impact (97%, 124+, 50k + 50% bar) */
  function initAboutCounters() {
    const groups = Array.from(document.querySelectorAll('.dv-about-page [data-about-counters]'));
    if (!groups.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const positionColumns = (container, animated) => {
      const cols = Array.from(container.querySelectorAll('.dv-counter-col'));
      cols.forEach((col, i) => {
        const targetIdx = parseInt(col.getAttribute('data-target-idx') || '0', 10);
        const firstDigit = col.querySelector('.number-digit');
        const stepH = firstDigit ? firstDigit.getBoundingClientRect().height || 82 : 82;
        if (!animated || reduced) {
          col.style.transition = 'none';
        } else {
          col.style.transition = `transform 1.35s cubic-bezier(0.22, 1, 0.36, 1) ${i * 95}ms`;
        }
        col.style.transform = `translate3d(0px, -${targetIdx * stepH}px, 0px)`;
      });

      const bar = container.querySelector('#dv-impact-bar');
      if (bar) {
        if (!animated || reduced) bar.style.transition = 'none';
        bar.classList.add('is-animated');
      }
    };

    groups.forEach(group => {
      let triggered = false;
      const run = () => {
        if (triggered) return;
        triggered = true;
        positionColumns(group, true);
      };

      const rect = group.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        setTimeout(run, 180);
      } else if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              run();
              obs.disconnect();
            }
          });
        }, { threshold: 0.12 });
        obs.observe(group);
      } else {
        setTimeout(run, 400);
      }

      window.addEventListener('resize', () => {
        if (triggered) positionColumns(group, false);
      }, { passive: true });
    });
  }

  /* Scroll-driven timeline progress line & milestone active states (#history) */
  function initHistoryTimeline() {
    const timeline = document.getElementById('dv-history-timeline');
    const activeLine = document.getElementById('dv-history-active-line');
    if (!timeline || !activeLine) return;

    const milestones = Array.from(timeline.querySelectorAll('.history-typography-single'));
    if (!milestones.length) return;

    let rafId = null;

    const update = () => {
      rafId = null;
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const lineWrap = activeLine.parentElement;
      const wrapRect = lineWrap ? lineWrap.getBoundingClientRect() : timeline.getBoundingClientRect();
      const triggerY = vh * 0.58;

      const totalH = Math.max(wrapRect.height, 1);
      const progressed = Math.min(Math.max((triggerY - wrapRect.top) / totalH, 0.06), 1);
      activeLine.style.height = `${(progressed * 100).toFixed(2)}%`;

      milestones.forEach((item, idx) => {
        const badge = item.querySelector('.history-typography-icon-wrapper') || item;
        const top = badge.getBoundingClientRect().top;
        const active = idx === 0 || top <= triggerY;
        item.classList.toggle('is-active', active);
      });
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    update();
  }

  /* Interactive 4-panel horizontal Focus accordion (#our-focus) */
  function initFocusAccordion() {
    const wrap = document.getElementById('dv-focus-accordion');
    if (!wrap) return;

    const cards = Array.from(wrap.querySelectorAll('.focus-card'));
    const photoFrame = document.getElementById('dv-focus-photo-frame');
    if (!cards.length) return;

    const activate = (targetCard) => {
      if (targetCard.classList.contains('is-active')) return;
      cards.forEach(card => {
        const isCurrent = card === targetCard;
        card.classList.toggle('is-active', isCurrent);
        card.setAttribute('aria-expanded', isCurrent ? 'true' : 'false');
      });

      if (photoFrame) {
        photoFrame.classList.add('is-switching');
        setTimeout(() => photoFrame.classList.remove('is-switching'), 260);
      }
    };

    cards.forEach(card => {
      card.addEventListener('click', () => activate(card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(card);
        }
      });
    });
  }
})();
