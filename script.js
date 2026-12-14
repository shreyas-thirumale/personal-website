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

  // ── Tag Sphere ──────────────────────────────────────
  const sphereEl = document.getElementById('tagSphere');
  if (sphereEl) {
    const chars = '/'.split('');
    const tags = [];
    for (let i = 0; i < 120; i++) {
      tags.push('/');
    }

    const RADIUS = 160;
    let angleX = 0.003;
    let angleY = 0.006;
    let mx = 0, my = 0;
    let isHovered = false;

    // Distribute tags evenly on a sphere using Fibonacci lattice
    const items = tags.map((text, i) => {
      const el = document.createElement('span');
      el.className = 'tag';
      el.textContent = text;
      sphereEl.appendChild(el);

      const phi   = Math.acos(1 - (2 * (i + 0.5)) / tags.length);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;

      return {
        el,
        x: RADIUS * Math.sin(phi) * Math.cos(theta),
        y: RADIUS * Math.sin(phi) * Math.sin(theta),
        z: RADIUS * Math.cos(phi),
      };
    });

    // Rotation state as a matrix
    let rotX = 0, rotY = 0;

    function render() {
      rotX += isHovered ? my * 0.0008 : angleX;
      rotY += isHovered ? mx * 0.0008 : angleY;

      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);

      items.forEach(({ el, x, y, z }) => {
        // Rotate around Y then X
        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;
        const y1 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;

        const scale = (z2 + RADIUS * 2) / (RADIUS * 3);
        const cx = sphereEl.offsetWidth  / 2;
        const cy = sphereEl.offsetHeight / 2;

        el.style.left = `${cx + x1 - el.offsetWidth / 2}px`;
        el.style.top  = `${cy + y1 - el.offsetHeight / 2}px`;
        el.style.opacity   = (scale * 0.85 + 0.15).toFixed(3);
        el.style.fontSize  = `${(scale * 0.5 + 0.85).toFixed(3)}rem`;
        el.style.zIndex    = Math.round(scale * 100);
      });

      requestAnimationFrame(render);
    }

    sphereEl.addEventListener('mousemove', e => {
      const r = sphereEl.getBoundingClientRect();
      mx = e.clientX - r.left - r.width  / 2;
      my = e.clientY - r.top  - r.height / 2;
    });
    sphereEl.addEventListener('mouseenter', () => { isHovered = true; });
    sphereEl.addEventListener('mouseleave', () => { isHovered = false; mx = 0; my = 0; });

    render();
  }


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
