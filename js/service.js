/**
 * DECOR VISTA — SERVICE PAGE INTERACTIONS & ANIMATIONS
 * Strictly active on body.dv-service-page without modifying global script.js.
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.body.classList.contains('dv-service-page')) return;

    keepServiceNavActive();
    initServiceTrustSection();
    initServiceImageReveals();
    initServiceContactForm();
  });

  /* Keep the Service navbar link underlined while scrolling service.html */
  function keepServiceNavActive() {
    const navLinks = document.querySelectorAll('.navbar-menu .nav-link');
    const enforce = () => {
      navLinks.forEach(link => {
        const href = link.getAttribute('href') || '';
        link.classList.toggle('w--current', href === 'service.html' || href === '/service');
      });
    };
    enforce();
    window.addEventListener('scroll', enforce, { passive: true });
  }

  /* Stepped dark olive bar reveal + smooth numerical count-up for Section 2 */
  function initServiceTrustSection() {
    const content = document.querySelector('.dv-service-page .trust-content');
    if (!content) return;

    const counters = Array.from(content.querySelectorAll('.trust-number[data-target]'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let started = false;

    const formatNumber = (el, progress) => {
      const target = parseFloat(el.getAttribute('data-target') || '0');
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const val = target * progress;
      const numText = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
      el.textContent = numText + suffix;
    };

    const run = () => {
      if (started) return;
      started = true;
      content.classList.add('is-revealed');

      if (reduced) {
        counters.forEach(el => formatNumber(el, 1));
        return;
      }

      const duration = 1200;
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        counters.forEach(el => formatNumber(el, eased));
        if (elapsed < 1) {
          requestAnimationFrame(tick);
        } else {
          counters.forEach(el => formatNumber(el, 1));
        }
      };

      requestAnimationFrame(tick);
    };

    const rect = content.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      setTimeout(run, 160);
    } else if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            run();
            observer.disconnect();
          }
        });
      }, { threshold: 0.12 });
      observer.observe(content);
    } else {
      run();
    }
  }

  /* Scroll-triggered image curtain reveals for Expertise & Work sections */
  function initServiceImageReveals() {
    const targets = Array.from(document.querySelectorAll('.dv-service-page .our-expertise-image-wrapper, .dv-service-page .work-card-image-wrapper'));
    if (!targets.length) return;

    const revealVisible = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      targets.forEach(el => {
        if (el.classList.contains('is-revealed')) return;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.92 && r.bottom > 0) {
          el.classList.add('is-revealed');
        }
      });
    };

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });
      targets.forEach(el => obs.observe(el));
    }

    window.addEventListener('scroll', revealVisible, { passive: true });
    revealVisible();
  }

  /* Validate Get in Touch fields without claiming fake submission success */
  function initServiceContactForm() {
    const form = document.getElementById('dv-service-contact-form');
    const feedback = document.getElementById('dv-service-form-feedback');
    if (!form) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();

      const firstName = (form.querySelector('#First-Name')?.value || '').trim();
      const lastName = (form.querySelector('#Last-Name')?.value || '').trim();
      const email = (form.querySelector('#Email')?.value || '').trim();

      if (!firstName || !lastName) {
        if (feedback) {
          feedback.className = 'dv-service-form-feedback is-error';
          feedback.textContent = 'Please enter both your first and last name.';
        }
        return;
      }

      if (!email || !emailRegex.test(email)) {
        if (feedback) {
          feedback.className = 'dv-service-form-feedback is-error';
          feedback.textContent = 'Please enter a valid email address.';
        }
        form.querySelector('#Email')?.focus();
        return;
      }

      if (feedback) {
        feedback.className = 'dv-service-form-feedback';
        feedback.textContent = 'Form validation passed. Connect a backend endpoint or mail handler to receive submissions.';
      }
    }, true);
  }
})();
