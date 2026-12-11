/**
 * Decor Vista — Blog & Insight Page Scripts
 * Strictly scoped to body.dv-blog-page
 */
(function () {
  'use strict';

  if (!document.body || !document.body.classList.contains('dv-blog-page')) {
    return;
  }

  function keepBlogNavActive() {
    var topNavLinks = document.querySelectorAll('.navbar-menu .nav-link');
    var enforce = function () {
      topNavLinks.forEach(function (link) {
        var href = link.getAttribute('href') || '';
        var isBlog = href === 'blog.html' || href === '/blog' || href === '/blog/';
        link.classList.toggle('w--current', isBlog);
        if (isBlog) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });

      var secondaryLinks = document.querySelectorAll(
        '.dropdown-menu-text-link[href*="blog.html"], .footer-menu-text-link[href*="blog.html"]'
      );
      secondaryLinks.forEach(function (link) {
        link.classList.add('w--current');
        link.setAttribute('aria-current', 'page');
      });
    };

    enforce();
    window.addEventListener('load', enforce);
    window.addEventListener('scroll', enforce, { passive: true });
    setTimeout(enforce, 150);
  }

  function initBlogReveals() {
    var reveals = Array.prototype.slice.call(document.querySelectorAll('.dv-blog-reveal'));
    if (!reveals.length) return;

    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      reveals.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    var initialInView = [];
    reveals.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.bottom < 0) {
        el.classList.add('is-visible');
      } else if (rect.top < window.innerHeight * 0.96) {
        initialInView.push(el);
      } else {
        observer.observe(el);
      }
    });

    if (initialInView.length) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          initialInView.forEach(function (el, idx) {
            setTimeout(function () {
              el.classList.add('is-visible');
            }, Math.min(idx * 90, 360));
          });
        });
      });
    }
  }

  function initCategoryFilters() {
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll('[data-blog-filter]'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.dv-blog-card[data-category]'));
    var statusRegion = document.getElementById('dv-blog-filter-status');

    if (!filterButtons.length || !cards.length) return;

    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function applyFilter(category) {
      var target = (category || 'all').toLowerCase();
      var shownIndex = 0;

      filterButtons.forEach(function (btn) {
        var btnCategory = (btn.getAttribute('data-blog-filter') || '').toLowerCase();
        var isMatch = btnCategory === target;
        btn.classList.toggle('is-active', isMatch);
        btn.classList.toggle('w--current', isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });

      cards.forEach(function (card) {
        var cardCategory = (card.getAttribute('data-category') || '').toLowerCase();
        var shouldShow = target === 'all' || cardCategory === target;

        card.classList.remove('is-entering');
        card.style.animationDelay = '';

        if (shouldShow) {
          card.classList.remove('is-hidden');
          card.removeAttribute('hidden');
          card.classList.add('is-visible');

          if (!reducedMotion) {
            // Force reflow so switching tabs replays smooth entrance cleanly
            void card.offsetWidth;
            card.style.animationDelay = Math.min(shownIndex * 45, 270) + 'ms';
            card.classList.add('is-entering');
          }
          shownIndex += 1;
        } else {
          card.classList.add('is-hidden');
          card.setAttribute('hidden', '');
        }
      });

      if (statusRegion) {
        var label = target.charAt(0).toUpperCase() + target.slice(1);
        statusRegion.textContent = label + ' category selected: showing ' + shownIndex + ' articles.';
      }
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var category = btn.getAttribute('data-blog-filter') || 'all';
        applyFilter(category);
      });
    });
  }

  function initPreparedArticleLinks() {
    var articleLinks = document.querySelectorAll('.dv-blog-card a[data-article-slug]');
    articleLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        var href = link.getAttribute('href') || '';
        // Prevent hash jump while Blog Details pages are pending creation
        if (href === '#article-pending' || href === '#') {
          e.preventDefault();
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    keepBlogNavActive();
    setTimeout(keepBlogNavActive, 120);
    initBlogReveals();
    initCategoryFilters();
    initPreparedArticleLinks();
  });
})();
