/**
 * Global Solusi Komputindo (Versi 2 — Multi-Page Corporate Website)
 * Navigation Dropdowns, Hero Slider, Gallery Filter & Lightbox,
 * Quick Quote-to-WhatsApp Estimator, Smart Map Loader & Conversion Tracking
 */
(function () {
  'use strict';

  var CONFIG = {
    siteId: 'globalsolusikomputindo-v2',
    waNumber: '6281382123123',
    adsConversionSendTo: 'AW-783745259/APiECIyovZYBEOuB3PUC',
    trackerEndpoint: 'https://script.google.com/macros/s/AKfycbwRpTD7CtcyxjXY72J2xg4huI3_654XPYrBumgbr0D0LYCL9en74V_p8kMzcqwhkyY/exec'
  };

  /* --------------------------------------------------------------------------
     1. Sticky Header, Mobile Drawer & Dropdown Menu
     -------------------------------------------------------------------------- */
  var header = document.getElementById('siteHeader');
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  document.querySelectorAll('.nav-dropdown').forEach(function (dropdown) {
    var btn = dropdown.querySelector('.nav-dropdown-btn');
    if (!btn) return;

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var isOpen = dropdown.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  document.addEventListener('click', function (e) {
    document.querySelectorAll('.nav-dropdown.open').forEach(function (dropdown) {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove('open');
        var btn = dropdown.querySelector('.nav-dropdown-btn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.nav-dropdown.open').forEach(function (dropdown) {
        dropdown.classList.remove('open');
        var btn = dropdown.querySelector('.nav-dropdown-btn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }
  });

  /* --------------------------------------------------------------------------
     2. Home Hero Slider
     -------------------------------------------------------------------------- */
  var heroSlider = document.getElementById('heroSlider');
  if (heroSlider) {
    var slides = Array.prototype.slice.call(heroSlider.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(heroSlider.querySelectorAll('.hero-dot'));
    var prevBtn = document.getElementById('heroPrev');
    var nextBtn = document.getElementById('heroNext');
    var currentSlide = 0;
    var slideTimer = null;

    function showSlide(index) {
      currentSlide = (index + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle('active', i === currentSlide);
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === currentSlide);
        d.setAttribute('aria-current', i === currentSlide ? 'true' : 'false');
      });
    }

    function startAutoSlide() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      stopAutoSlide();
      slideTimer = setInterval(function () {
        showSlide(currentSlide + 1);
      }, 6500);
    }

    function stopAutoSlide() {
      if (slideTimer) {
        clearInterval(slideTimer);
        slideTimer = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        showSlide(currentSlide - 1);
        startAutoSlide();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        showSlide(currentSlide + 1);
        startAutoSlide();
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener('click', function () {
        showSlide(idx);
        startAutoSlide();
      });
    });

    heroSlider.addEventListener('mouseenter', stopAutoSlide);
    heroSlider.addEventListener('mouseleave', startAutoSlide);
    startAutoSlide();
  }

  /* --------------------------------------------------------------------------
     3. Tracking Helpers (Apps Script Beacon + GA4 + Google Ads + Local Stats)
     -------------------------------------------------------------------------- */
  function postEvent(url, payload) {
    if (!url) return;
    try {
      var params = new URLSearchParams(payload);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(url, params);
      } else {
        fetch(url, {
          method: 'POST',
          body: params,
          mode: 'no-cors',
          keepalive: true
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function recordLocalEvent(key) {
    try {
      var data = JSON.parse(localStorage.getItem('gsk_v2_stats') || '{}');
      data[key] = (data[key] || 0) + 1;
      data.lastUpdated = new Date().toISOString();
      localStorage.setItem('gsk_v2_stats', JSON.stringify(data));
      return data;
    } catch (e) {
      return {};
    }
  }

  function trackWhatsAppConversion(locationTag) {
    postEvent(CONFIG.trackerEndpoint, {
      type: 'wa_click',
      site: CONFIG.siteId,
      button: locationTag,
      page_url: window.location.href
    });

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'whatsapp_click', {
        event_category: 'engagement',
        event_label: locationTag,
        site_domain: CONFIG.siteId
      });
      if (CONFIG.adsConversionSendTo) {
        window.gtag('event', 'conversion', {
          send_to: CONFIG.adsConversionSendTo
        });
      }
    }

    recordLocalEvent('wa_clicks');
  }

  document.querySelectorAll('[data-wa-track]').forEach(function (el) {
    el.addEventListener('click', function () {
      trackWhatsAppConversion(el.getAttribute('data-wa-track') || 'unknown');
    });
  });

  document.querySelectorAll('[data-phone-track]').forEach(function (el) {
    el.addEventListener('click', function () {
      var locationTag = el.getAttribute('data-phone-track') || 'phone';
      postEvent(CONFIG.trackerEndpoint, {
        type: 'phone_click',
        site: CONFIG.siteId,
        button: locationTag,
        page_url: window.location.href
      });
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'phone_click', {
          event_category: 'engagement',
          event_label: locationTag,
          site_domain: CONFIG.siteId
        });
        if (CONFIG.adsConversionSendTo) {
          window.gtag('event', 'conversion', {
            send_to: CONFIG.adsConversionSendTo
          });
        }
      }
      recordLocalEvent('phone_clicks');
    });
  });

  document.querySelectorAll('[data-email-track]').forEach(function (el) {
    el.addEventListener('click', function () {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'email_click', {
          event_category: 'engagement',
          event_label: 'email_contact',
          site_domain: CONFIG.siteId
        });
      }
    });
  });

  /* --------------------------------------------------------------------------
     4. Gallery Filter & Accessible Lightbox
     -------------------------------------------------------------------------- */
  var filterBtns = document.querySelectorAll('[data-gallery-filter]');
  var galleryCards = document.querySelectorAll('.gallery-card[data-category]');

  if (filterBtns.length && galleryCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-gallery-filter');
        filterBtns.forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        galleryCards.forEach(function (card) {
          var cat = card.getAttribute('data-category');
          card.hidden = !(filter === 'all' || cat === filter);
        });
      });
    });
  }

  var lightbox = document.getElementById('galleryLightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var lightboxClose = document.getElementById('lightboxClose');
  var currentGalleryIdx = 0;

  function getVisibleTriggers() {
    return Array.prototype.slice.call(document.querySelectorAll('[data-lightbox-src]')).filter(function (btn) {
      var card = btn.closest('.gallery-card');
      return !card || !card.hidden;
    });
  }

  function openLightbox(triggerBtn) {
    var list = getVisibleTriggers();
    if (!lightbox || !list.length) return;
    currentGalleryIdx = list.indexOf(triggerBtn);
    if (currentGalleryIdx < 0) currentGalleryIdx = 0;
    renderLightboxItem(list, currentGalleryIdx);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function renderLightboxItem(list, idx) {
    currentGalleryIdx = (idx + list.length) % list.length;
    var trigger = list[currentGalleryIdx];
    lightboxImg.src = trigger.getAttribute('data-lightbox-src');
    lightboxImg.alt = trigger.getAttribute('data-lightbox-alt') || '';
    lightboxCaption.textContent = trigger.getAttribute('data-lightbox-caption') || '';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (lightbox) {
    document.querySelectorAll('[data-lightbox-src]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLightbox(btn);
      });
    });
    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', function () {
        renderLightboxItem(getVisibleTriggers(), currentGalleryIdx - 1);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', function () {
        renderLightboxItem(getVisibleTriggers(), currentGalleryIdx + 1);
      });
    }
    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderLightboxItem(getVisibleTriggers(), currentGalleryIdx - 1);
      if (e.key === 'ArrowRight') renderLightboxItem(getVisibleTriggers(), currentGalleryIdx + 1);
    });
  }

  /* --------------------------------------------------------------------------
     5. Quick Quote-to-WhatsApp Estimator (Hubungi Kami)
     -------------------------------------------------------------------------- */
  var quoteForm = document.getElementById('quoteEstimatorForm');
  var quotePreviewText = document.getElementById('quotePreviewText');

  function buildWhatsAppMessage() {
    if (!quoteForm) return '';
    var checkedItems = [];
    quoteForm.querySelectorAll('input[name="itemType"]:checked').forEach(function (input) {
      checkedItems.push(input.value);
    });
    if (!checkedItems.length) checkedItems.push('Komputer / Laptop Bekas');

    var scaleInput = quoteForm.querySelector('input[name="scale"]:checked');
    var scaleVal = scaleInput ? scaleInput.value : 'Borongan Kantor';
    var condEl = document.getElementById('quoteCondition');
    var cityEl = document.getElementById('quoteCity');
    var noteEl = document.getElementById('quoteNotes');

    var lines = [
      'Halo Global Solusi Komputindo, saya ingin minta penawaran penjualan aset bekas:',
      '- Kategori: ' + checkedItems.join(', '),
      '- Skala / Jumlah: ' + scaleVal,
      '- Kondisi Unit: ' + (condEl ? condEl.value : 'Campur'),
      '- Lokasi: ' + (cityEl ? cityEl.value : 'DKI Jakarta')
    ];
    if (noteEl && noteEl.value.trim()) {
      lines.push('- Catatan: ' + noteEl.value.trim());
    }
    lines.push('Mohon informasi estimasi harga atau jadwal survei. Terima kasih.');
    return lines.join('\n');
  }

  function refreshQuotePreview() {
    if (!quotePreviewText || !quoteForm) return;
    var checkedItems = [];
    quoteForm.querySelectorAll('input[name="itemType"]:checked').forEach(function (input) {
      checkedItems.push(input.value);
    });
    var itemLabel = checkedItems.length ? checkedItems.join(', ') : 'Komputer / Laptop Bekas';
    var scaleInput = quoteForm.querySelector('input[name="scale"]:checked');
    var scaleLabel = scaleInput ? scaleInput.value : 'Borongan Kantor';
    var cityEl = document.getElementById('quoteCity');
    var cityLabel = cityEl ? cityEl.value : 'DKI Jakarta';

    quotePreviewText.textContent =
      'Penawaran untuk ' + itemLabel + ' (' + scaleLabel + ') di area ' + cityLabel +
      ' — pesan WhatsApp otomatis siap dikirim ke 0813-8212-3123.';
  }

  if (quoteForm) {
    quoteForm.addEventListener('change', refreshQuotePreview);
    quoteForm.addEventListener('input', refreshQuotePreview);
    refreshQuotePreview();
    quoteForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var waUrl = 'https://wa.me/' + CONFIG.waNumber + '?text=' + encodeURIComponent(buildWhatsAppMessage());
      trackWhatsAppConversion('contact_estimator_form');
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  /* --------------------------------------------------------------------------
     6. Smart Google Maps Embed (Auto-load in Browser, Clean Card in Iframe Preview)
     -------------------------------------------------------------------------- */
  var mapFrame = document.getElementById('mapFrame');
  var loadMapBtn = document.getElementById('loadEmbeddedMapBtn');

  function mountGoogleMap() {
    if (!mapFrame) return;
    var src = mapFrame.getAttribute('data-map-src');
    var title = mapFrame.getAttribute('data-map-title') || 'Peta Lokasi';
    if (!src) return;

    var iframe = document.createElement('iframe');
    iframe.title = title;
    iframe.src = src;
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.allowFullscreen = true;

    mapFrame.innerHTML = '';
    mapFrame.appendChild(iframe);
  }

  if (mapFrame) {
    var inNestedFrame = false;
    try {
      inNestedFrame = window.self !== window.top;
    } catch (e) {
      inNestedFrame = true;
    }
    if (!inNestedFrame) {
      mountGoogleMap();
    } else if (loadMapBtn) {
      loadMapBtn.addEventListener('click', mountGoogleMap);
    }
  }

  /* --------------------------------------------------------------------------
     7. Built-in Visitor Counter
     -------------------------------------------------------------------------- */
  function initVisitorCounter() {
    var badge = document.getElementById('visitorCounterBadge');
    var textEl = document.getElementById('visitorCounterText');
    if (!badge || !textEl) return;

    var sessionKey = 'gsk_v2_visit_counted';
    var alreadyCounted = false;
    try {
      alreadyCounted = sessionStorage.getItem(sessionKey) === '1';
      if (!alreadyCounted) {
        sessionStorage.setItem(sessionKey, '1');
        recordLocalEvent('local_visits');
      }
    } catch (e) {}

    if (CONFIG.trackerEndpoint) {
      var endpointUrl = CONFIG.trackerEndpoint +
        '?type=visit&site=' + encodeURIComponent(CONFIG.siteId) +
        '&hit=' + (alreadyCounted ? '0' : '1');
      fetch(endpointUrl, { method: 'GET', cache: 'no-store' })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (data) {
          if (data && typeof data.total === 'number') {
            var totalFmt = data.total.toLocaleString('id-ID');
            var todayFmt = typeof data.today === 'number' ? data.today.toLocaleString('id-ID') : null;
            textEl.textContent = todayFmt
              ? 'Pengunjung Hari Ini: ' + todayFmt + ' | Total: ' + totalFmt
              : 'Total Pengunjung: ' + totalFmt;
            badge.hidden = false;
          }
        })
        .catch(function () {});
      return;
    }

    if (window.location.search.indexOf('stats=1') !== -1) {
      try {
        var local = JSON.parse(localStorage.getItem('gsk_v2_stats') || '{}');
        textEl.textContent = 'Stats Perangkat Ini — Kunjungan: ' + (local.local_visits || 0) +
          ' | Klik WA: ' + (local.wa_clicks || 0);
        badge.hidden = false;
      } catch (e) {}
    }
  }

  initVisitorCounter();
})();
