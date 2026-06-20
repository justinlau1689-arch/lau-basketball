/**
 * LAU Basketball — Landing Page Scripts
 */

(function () {
  'use strict';

  /* --- AOS Init --- */
  AOS.init({
    duration: 1000,
    once: true,
    offset: 100
  });

  /* --- DOM Elements --- */
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const heroParticles = document.getElementById('heroParticles');
  const lightbox = document.getElementById('lightbox');
  const lightboxContent = document.getElementById('lightboxContent');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const galleryItems = document.querySelectorAll('.gallery__item');
  const statNumbers = document.querySelectorAll('.stat-card__number[data-target]');
  const revealImages = document.querySelectorAll('.reveal-image');

  let currentLightboxIndex = 0;
  let countersAnimated = false;

  /* --- Sticky Navbar --- */
  function handleNavbarScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('navbar--scrolled');
    } else {
      navbar.classList.remove('navbar--scrolled');
    }
  }

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  /* --- Mobile Navigation --- */
  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('active');
    navToggle.classList.toggle('active');
    navToggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  navMenu.querySelectorAll('.navbar__link, .navbar__cta').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* --- Smooth Scrolling --- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const offset = navbar.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* --- Hero Particles --- */
  function initParticles() {
    if (!heroParticles) return;

    const ctx = heroParticles.getContext('2d');
    let particles = [];
    let animationId;

    function resize() {
      heroParticles.width = heroParticles.offsetWidth;
      heroParticles.height = heroParticles.offsetHeight;
    }

    function createParticles(count) {
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * heroParticles.width,
          y: Math.random() * heroParticles.height,
          radius: Math.random() * 2 + 0.5,
          speedX: (Math.random() - 0.5) * 0.4,
          speedY: (Math.random() - 0.5) * 0.4,
          opacity: Math.random() * 0.5 + 0.1
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, heroParticles.width, heroParticles.height);

      particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(249, 115, 22, ${p.opacity})`;
        ctx.fill();

        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0 || p.x > heroParticles.width) p.speedX *= -1;
        if (p.y < 0 || p.y > heroParticles.height) p.speedY *= -1;
      });

      animationId = requestAnimationFrame(draw);
    }

    resize();
    createParticles(window.innerWidth < 768 ? 40 : 80);
    draw();

    window.addEventListener('resize', () => {
      resize();
      createParticles(window.innerWidth < 768 ? 40 : 80);
    });

    return () => cancelAnimationFrame(animationId);
  }

  initParticles();

  /* --- Gallery Video Thumbnails --- */
  document.querySelectorAll('.gallery__thumb').forEach((video) => {
    video.addEventListener('mouseenter', () => video.play());
    video.addEventListener('mouseleave', () => {
      video.pause();
      video.currentTime = 0;
    });
  });

  /* --- Custom Lightbox --- */
  function openLightbox(index) {
    currentLightboxIndex = index;
    const item = galleryItems[index];
    const type = item.dataset.lightbox;
    const src = item.dataset.src;
    const caption = item.dataset.caption;

    lightboxContent.innerHTML = '';

    if (type === 'video') {
      const video = document.createElement('video');
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      lightboxContent.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.src = src;
      img.alt = caption;
      lightboxContent.appendChild(img);
    }

    lightboxCaption.textContent = caption;
    lightbox.removeAttribute('hidden');
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('hidden', '');
    lightboxContent.innerHTML = '';
    document.body.style.overflow = '';
  }

  function navigateLightbox(direction) {
    currentLightboxIndex =
      (currentLightboxIndex + direction + galleryItems.length) % galleryItems.length;
    openLightbox(currentLightboxIndex);
  }

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
  lightboxNext.addEventListener('click', () => navigateLightbox(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });

  /* --- Animated Counters --- */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);

      el.textContent = prefix + current + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = prefix + target + suffix;
      }
    }

    requestAnimationFrame(update);
  }

  function initCounters() {
    if (countersAnimated) return;

    const statsSection = document.getElementById('stats');
    const rect = statsSection.getBoundingClientRect();

    if (rect.top < window.innerHeight && rect.bottom > 0) {
      countersAnimated = true;
      statNumbers.forEach((el) => animateCounter(el));
    }
  }

  window.addEventListener('scroll', initCounters, { passive: true });
  initCounters();

  /* --- Image Reveal on Scroll --- */
  function initRevealImages() {
    revealImages.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.85) {
        el.classList.add('is-visible');
      }
    });
  }

  window.addEventListener('scroll', initRevealImages, { passive: true });
  initRevealImages();

})();
