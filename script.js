/* ==========================================================================
   EMBER & OAK — script.js
   Vanilla JS: loader, ambient cursor glow, nav, embers, reveal,
   counters, menu filter tabs, review slider, floating label form.
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Year in footer ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Loader ---------- */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('loaded'), 400);
  });
  setTimeout(() => loader && loader.classList.add('loaded'), 2500);

  /* ---------- Ambient cursor glow ---------- */
  const glow = document.getElementById('cursorGlow');
  if (window.matchMedia('(pointer: fine)').matches && glow) {
    window.addEventListener('mousemove', (e) => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    });
  }

  /* ---------- Floating embers in hero ---------- */
  const embersWrap = document.getElementById('heroEmbers');
  if (embersWrap) {
    const EMBER_COUNT = 22;
    for (let i = 0; i < EMBER_COUNT; i++) {
      const ember = document.createElement('span');
      ember.className = 'ember';
      const size = 3 + Math.random() * 5;
      ember.style.width = size + 'px';
      ember.style.height = size + 'px';
      ember.style.left = Math.random() * 100 + '%';
      ember.style.setProperty('--drift', (Math.random() * 60 - 30) + 'px');
      const duration = 7 + Math.random() * 8;
      ember.style.animationDuration = duration + 's';
      ember.style.animationDelay = (Math.random() * duration) + 's';
      embersWrap.appendChild(ember);
    }
  }

  /* ---------- Sticky navbar on scroll ---------- */
  const navbar = document.getElementById('navbar');
  const backTop = document.getElementById('backTop');
  const heroBg = document.getElementById('heroBg');

  const onScroll = () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 40);
    backTop.classList.toggle('show', y > 600);
    if (heroBg && y < window.innerHeight) {
      heroBg.style.transform = `translateY(${y * 0.2}px)`;
    }
    highlightNav();
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
    });
  });

  /* ---------- Active nav link highlight ---------- */
  const sections = ['home', 'about', 'menu', 'gallery', 'reservation', 'contact']
    .map(id => document.getElementById(id)).filter(Boolean);
  const navLinkEls = document.querySelectorAll('.navbar .nav-link');

  function highlightNav() {
    let current = sections[0].id;
    const scrollPos = window.scrollY + window.innerHeight * 0.35;
    sections.forEach(sec => {
      if (sec.offsetTop <= scrollPos) current = sec.id;
    });
    navLinkEls.forEach(link => {
      link.classList.toggle('active-link', link.getAttribute('href') === '#' + current);
    });
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll('.reveal:not(.hero .reveal), .reveal-left, .reveal-right');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.style.getPropertyValue('--d');
        if (delay) entry.target.style.animationDelay = (parseFloat(delay) * 0.12) + 's';
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => io.observe(el));

  /* ---------- Animated stat counters ---------- */
  const statNums = document.querySelectorAll('.stat-num');
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        counterIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  statNums.forEach(el => counterIO.observe(el));

  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      el.textContent = Math.floor(eased * target).toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString() + suffix;
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Menu filter tabs ---------- */
  const menuTabs = document.querySelectorAll('.menu-tab');
  const menuCards = document.querySelectorAll('.menu-card');

  menuTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      menuTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;

      menuCards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        if (match) {
          card.classList.remove('hidden-card');
          card.style.animation = 'none';
          // trigger reflow to restart the reveal animation
          void card.offsetWidth;
          card.style.animation = '';
          card.classList.add('in-view');
        } else {
          card.classList.add('hidden-card');
        }
      });
    });
  });

  /* ---------- Review slider ---------- */
  const track = document.getElementById('reviewTrack');
  const slides = track ? Array.from(track.children) : [];
  const dotsWrap = document.getElementById('reviewDots');
  const prevBtn = document.getElementById('reviewPrev');
  const nextBtn = document.getElementById('reviewNext');
  let reviewIndex = 0;
  let reviewTimer;

  if (track && slides.length) {
    slides.forEach((_, i) => {
      const d = document.createElement('span');
      d.className = 'review-dot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', () => goToSlide(i));
      dotsWrap.appendChild(d);
    });

    function goToSlide(i) {
      reviewIndex = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${reviewIndex * 100}%)`;
      dotsWrap.querySelectorAll('.review-dot').forEach((d, idx) =>
        d.classList.toggle('active', idx === reviewIndex));
      resetAutoplay();
    }

    prevBtn.addEventListener('click', () => goToSlide(reviewIndex - 1));
    nextBtn.addEventListener('click', () => goToSlide(reviewIndex + 1));

    function resetAutoplay() {
      clearInterval(reviewTimer);
      reviewTimer = setInterval(() => goToSlide(reviewIndex + 1), 6000);
    }
    resetAutoplay();
  }

  /* ---------- Reservation form ---------- */
  const form = document.getElementById('reservationForm');
  const submitBtn = document.getElementById('submitBtn');
  const formSuccess = document.getElementById('formSuccess');
  const dateInput = document.getElementById('rDate');

  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      submitBtn.classList.add('success');
      submitBtn.disabled = true;
      formSuccess.classList.add('show');

      setTimeout(() => {
        form.reset();
        submitBtn.classList.remove('success');
        submitBtn.disabled = false;
      }, 3200);
    });
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          const offset = 78;
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    });
  });

  /* initial calls */
  onScroll();
});
