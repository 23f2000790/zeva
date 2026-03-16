/* ============================================================
   ZEVA – Website JavaScript
   Handles: scroll nav, reveal animations, testimonial carousel,
            mobile menu, order form, modal
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── NAVBAR SCROLL ───────────────────────────────────────────
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  // ── MOBILE MENU ─────────────────────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
    // Animate hamburger to X
    const spans = hamburger.querySelectorAll('span');
    if (mobileMenu.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity   = '';
      spans[2].style.transform = '';
    }
  });

  // Close menu when a mobile link is clicked
  document.querySelectorAll('.mob-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      const spans = hamburger.querySelectorAll('span');
      spans[0].style.transform = '';
      spans[1].style.opacity   = '';
      spans[2].style.transform = '';
    });
  });

  // ── INTERSECTION OBSERVER – REVEAL ANIMATIONS ───────────────
  const revealEls = document.querySelectorAll('.reveal, .reveal-right, .reveal-up');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Respect animation-delay set inline
        const delay = entry.target.style.animationDelay || '0s';
        const ms = parseFloat(delay) * 1000;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, ms);
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(el => revealObserver.observe(el));

  // ── TESTIMONIAL CAROUSEL ─────────────────────────────────────
  const track      = document.getElementById('testiTrack');
  const prevBtn    = document.getElementById('testiPrev');
  const nextBtn    = document.getElementById('testiNext');
  const dotsWrap   = document.getElementById('testiDots');
  const cards      = track.querySelectorAll('.testi-card');

  let current   = 0;
  let perView   = getPerView();
  const total   = cards.length;

  function getPerView() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640)  return 2;
    return 1;
  }

  function maxIndex() {
    return Math.max(0, total - perView);
  }

  // Build dots
  function buildDots() {
    dotsWrap.innerHTML = '';
    const numDots = maxIndex() + 1;
    for (let i = 0; i < numDots; i++) {
      const dot = document.createElement('button');
      dot.className = 'testi-dot' + (i === current ? ' active' : '');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function updateDots() {
    document.querySelectorAll('.testi-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
  }

  function goTo(index) {
    current = Math.min(Math.max(0, index), maxIndex());
    const cardWidth = cards[0].offsetWidth + 24; // 24px gap
    track.style.transform = `translateX(-${current * cardWidth}px)`;
    updateDots();
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Auto-advance every 5s
  let autoTimer = setInterval(() => {
    const next = current >= maxIndex() ? 0 : current + 1;
    goTo(next);
  }, 5000);

  // Pause on hover
  track.addEventListener('mouseenter', () => clearInterval(autoTimer));
  track.addEventListener('mouseleave', () => {
    autoTimer = setInterval(() => {
      const next = current >= maxIndex() ? 0 : current + 1;
      goTo(next);
    }, 5000);
  });

  // Handle resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const newPerView = getPerView();
      if (newPerView !== perView) {
        perView = newPerView;
        current = 0;
        buildDots();
        goTo(0);
      }
    }, 200);
  });

  // Touch / swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      goTo(diff > 0 ? current + 1 : current - 1);
    }
  }, { passive: true });

  buildDots();
  goTo(0);

  // ── ORDER FORM / MODAL ───────────────────────────────────────
  const orderBtn     = document.getElementById('orderBtn');
  const modalOverlay = document.getElementById('modalOverlay');
  const modalClose   = document.getElementById('modalClose');

  orderBtn.addEventListener('click', () => {
    const name  = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const qty   = document.getElementById('qty').value;

    // Simple validation
    if (!name) {
      shakeField(document.getElementById('name'));
      return;
    }
    if (!phone) {
      shakeField(document.getElementById('phone'));
      return;
    }
    if (!qty) {
      shakeField(document.getElementById('qty'));
      return;
    }

    // Show success modal
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Optional: Open WhatsApp with pre-filled message after a short delay
    const msg = document.getElementById('message').value.trim();
    const waText = encodeURIComponent(
      `Hi ZEVA! I'd like to order:\n\n👤 Name: ${name}\n📱 Phone: ${phone}\n🥤 Quantity: ${qty} bottle(s)${msg ? '\n📝 Note: ' + msg : ''}\n\nLooking forward to hearing from you! 🌿`
    );
    setTimeout(() => {
      window.open(`https://wa.me/+919999999999?text=${waText}`, '_blank');
    }, 1200);
  });

  modalClose.addEventListener('click', () => {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  });

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      modalOverlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  // ESC closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      modalOverlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  // ── SHAKE ANIMATION FOR VALIDATION ──────────────────────────
  function shakeField(el) {
    el.style.borderColor = '#C0392B';
    el.style.animation   = 'none';
    el.offsetHeight; // reflow
    el.style.animation   = 'shake 0.4s ease';
    el.focus();
    setTimeout(() => {
      el.style.borderColor = '';
      el.style.animation   = '';
    }, 1200);
  }

  // Inject shake keyframe
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-6px); }
      40%       { transform: translateX(6px); }
      60%       { transform: translateX(-4px); }
      80%       { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(style);

  // ── SMOOTH SCROLL for anchor links ──────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 70; // navbar height
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ── ACTIVE NAV LINK on scroll ────────────────────────────────
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-links a[href^="#"]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.style.fontWeight = link.getAttribute('href') === `#${entry.target.id}` ? '500' : '';
          link.style.color = link.getAttribute('href') === `#${entry.target.id}`
            ? 'var(--green)'
            : '';
        });
      }
    });
  }, { threshold: 0.5 });

  sections.forEach(s => sectionObserver.observe(s));

  // ── COUNTER ANIMATION for stat strip ────────────────────────
  const statNums = document.querySelectorAll('.stat-num');
  const counterTargets = [34, 0, 7, 200];
  const counterSuffixes = ['g', 'g', '', 'ml'];

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const idx   = Array.from(statNums).indexOf(el);
        const target = counterTargets[idx];
        const suffix = counterSuffixes[idx];
        animateCounter(el, 0, target, suffix, 1200);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statNums.forEach(el => counterObserver.observe(el));

  function animateCounter(el, start, end, suffix, duration) {
    const startTime = performance.now();
    function update(currentTime) {
      const elapsed  = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const current  = Math.round(start + (end - start) * ease);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

});
