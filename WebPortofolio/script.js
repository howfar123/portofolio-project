/* ============================================================
   Portfolio — script.js
   1. Mobile menu
   2. Light / dark mode
   3. Active nav highlight on scroll
   4. Project filter
   5. Copy email address
   6. Interactive background grid
   7. 3D Portrait tilt & glare effect
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- 1. Mobile menu ---------- */

  const navToggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('site-nav');

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    nav.addEventListener('click', function (event) {
      if (event.target.matches('.nav-link')) {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 2. Light / dark mode ---------- */

  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

  function applyTheme(isDark) {
    document.documentElement.classList.toggle('dark', isDark);
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(isDark));
    if (themeIcon) themeIcon.textContent = isDark ? '☾' : '◐';
  }

  // Saved preference takes priority over the system setting.
  let saved = null;
  try {
    saved = localStorage.getItem('theme');
  } catch (error) {
    saved = null;
  }

  applyTheme(saved ? saved === 'dark' : prefersDark.matches);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const isDark = !document.documentElement.classList.contains('dark');
      applyTheme(isDark);
      try {
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
      } catch (error) {
        /* localStorage unavailable — theme applies for this session only. */
      }
    });
  }

  /* ---------- 3. Active nav highlight ---------- */

  const links = Array.from(document.querySelectorAll('.nav-link'));
  const sections = links
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.classList.toggle(
            'is-active',
            link.getAttribute('href') === '#' + entry.target.id
          );
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ---------- 4. Project filter ---------- */

  const chips = Array.from(document.querySelectorAll('.chip'));
  const projects = Array.from(document.querySelectorAll('.project'));
  const emptyState = document.getElementById('project-empty');

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      const filter = chip.dataset.filter;

      chips.forEach(function (other) { other.classList.remove('is-active'); });
      chip.classList.add('is-active');

      let shown = 0;
      projects.forEach(function (project) {
        const match = filter === 'all' || project.dataset.category === filter;
        project.hidden = !match;
        if (match) shown += 1;
      });

      if (emptyState) emptyState.hidden = shown !== 0;
    });
  });

  /* ---------- 5. Copy email address ---------- */

  const copyBtn = document.getElementById('copy-email');
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2200);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async function () {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copied');
      } catch (error) {
        window.location.href = 'mailto:' + email;
      }
    });
  }

  /* ---------- 6. Interactive background grid ---------- */

  let mouseTicking = false;

  window.addEventListener('pointermove', function (event) {
    if (!mouseTicking) {
      requestAnimationFrame(function () {
        document.documentElement.style.setProperty('--mouse-x', event.clientX + 'px');
        document.documentElement.style.setProperty('--mouse-y', event.clientY + 'px');
        mouseTicking = false;
      });
      mouseTicking = true;
    }
  }, { passive: true });

  /* ---------- 7. 3D Portrait Tilt & Glare Effect ---------- */

  const portrait = document.getElementById('portrait');
  const portraitCard = portrait ? portrait.querySelector('.portrait-card') : null;

  if (portrait && portraitCard) {
    portrait.addEventListener('pointermove', function (event) {
      const rect = portrait.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Calculate 3D tilt angles (-10deg to +10deg)
      const rotateX = ((y - centerY) / centerY) * -10;
      const rotateY = ((x - centerX) / centerX) * 10;

      portraitCard.style.transform = `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
      portrait.style.setProperty('--glare-x', `${(x / rect.width) * 100}%`);
      portrait.style.setProperty('--glare-y', `${(y / rect.height) * 100}%`);
    });

    portrait.addEventListener('pointerleave', function () {
      portraitCard.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      portraitCard.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.3s ease, border-color 0.3s ease';
    });

    portrait.addEventListener('pointerenter', function () {
      portraitCard.style.transition = 'transform 0.1s ease-out, box-shadow 0.25s ease, border-color 0.25s ease';
    });
  }

});
