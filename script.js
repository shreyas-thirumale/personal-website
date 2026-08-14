document.addEventListener('DOMContentLoaded', () => {

  // ── Loading screen ──────────────────────────────────
  const loader = document.getElementById('loader');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('hidden'), 400);
    });
  }

  // Page fade-in
  document.body.classList.remove('page-hidden');
  document.body.classList.add('page-visible');

  // ── Dark mode ───────────────────────────────────────
  const savedTheme = localStorage.getItem('portfolio-theme') || 'light';
  if (savedTheme === 'dark') document.body.classList.add('dark');

  document.querySelectorAll('[data-theme-toggle], #dark-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      document.body.classList.toggle('dark');
      const isDark = document.body.classList.contains('dark');
      localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
      updateThemeButtons(isDark);
    });
  });

  // Legacy theme-switcher buttons (light/dark map)
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.theme;
      // treat "purple" / default as dark, "pokemon" as light
      const isDark = (theme === 'purple');
      document.body.classList.toggle('dark', isDark);
      localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
      document.querySelectorAll('.theme-btn').forEach(b =>
        b.classList.toggle('active', b.dataset.theme === theme)
      );
    });
  });

  function updateThemeButtons(isDark) {
    document.querySelectorAll('.theme-btn').forEach(b => {
      b.classList.toggle('active', isDark
        ? b.dataset.theme === 'purple'
        : b.dataset.theme === 'pokemon'
      );
    });
  }

  // ── Scroll reveal ───────────────────────────────────
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );
  document.querySelectorAll('.scroll-reveal').forEach(el => observer.observe(el));

  // ── Experience cards — click to open link ───────────
  document.querySelectorAll('.experience[data-github]').forEach(card => {
    card.addEventListener('click', () => window.open(card.dataset.github, '_blank'));
  });

  // ── Project carousel — 3D coverflow ─────────────────
  const track = document.querySelector('.carousel-track');
  if (track) {
    const cards = Array.from(track.querySelectorAll('.project-card'));
    const dots  = Array.from(document.querySelectorAll('.carousel-dot'));
    const total = cards.length;
    let current = 0;
    let autoTimer = null;

    function positionCards() {
      cards.forEach((card, i) => {
        let pos = i - current;
        if (pos >  Math.floor(total / 2)) pos -= total;
        if (pos < -Math.floor(total / 2)) pos += total;
        card.dataset.pos = Math.max(-3, Math.min(3, pos));
      });
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    function goTo(index) {
      current = ((index % total) + total) % total;
      positionCards();
      resetAuto();
    }

    function resetAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => goTo(current + 1), 3500);
    }

    positionCards();
    resetAuto();

    document.querySelector('.carousel-prev')?.addEventListener('click', () => goTo(current - 1));
    document.querySelector('.carousel-next')?.addEventListener('click', () => goTo(current + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

    track.addEventListener('click', e => {
      const card = e.target.closest('.project-card');
      if (!card) return;
      const pos = parseInt(card.dataset.pos);
      if (pos !== 0) { e.preventDefault(); goTo(current + pos); }
    });

    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; });
    track.addEventListener('touchend',   e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
    });

    track.addEventListener('mouseenter', () => clearInterval(autoTimer));
    track.addEventListener('mouseleave', () => resetAuto());
  }

});
