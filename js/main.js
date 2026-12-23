/* =============================================
   NIKHIL MALIK — PORTFOLIO JS v2
   ============================================= */

/* ---- PARTICLE CANVAS ---- */
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
let W, H, particles = [];

function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize, { passive: true });

class Particle {
  constructor() { this.reset(true); }
  reset(rand) {
    this.x  = Math.random() * W;
    this.y  = rand ? Math.random() * H : H + 10;
    this.r  = Math.random() * 1.4 + 0.3;
    this.vx = (Math.random() - 0.5) * 0.25;
    this.vy = -(Math.random() * 0.3 + 0.1);
    this.alpha = Math.random() * 0.5 + 0.1;
    this.color = Math.random() > 0.6 ? '#1D4A35' : '#F2462E';
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.y < -10 || this.x < -10 || this.x > W + 10) this.reset(false);
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// spawn particles
const COUNT = Math.min(120, Math.floor(W * H / 12000));
for (let i = 0; i < COUNT; i++) particles.push(new Particle());

// connect nearby particles
function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const d  = Math.sqrt(dx*dx + dy*dy);
      if (d < 100) {
        ctx.save();
        ctx.globalAlpha = (1 - d/100) * 0.07;
        ctx.strokeStyle = '#1D4A35';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

function animLoop() {
  ctx.clearRect(0, 0, W, H);
  drawConnections();
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animLoop);
}
animLoop();

/* ---- TYPEWRITER ---- */
const roles = [
  'Web Developer',
  'Frontend Engineer',
  'UI Enthusiast',
  'Problem Solver',
  // ADD more here
];
let ri = 0, ci = 0, deleting = false;
const roleEl = document.getElementById('roleText');

function typeWriter() {
  if (!roleEl) return;
  const word = roles[ri];
  roleEl.textContent = deleting ? word.slice(0, ci - 1) : word.slice(0, ci + 1);
  deleting ? ci-- : ci++;
  if (!deleting && ci === word.length) { deleting = true; setTimeout(typeWriter, 1800); return; }
  if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; }
  setTimeout(typeWriter, deleting ? 50 : 90);
}
typeWriter();

/* ---- NAVBAR SCROLL ---- */
const themeRoot = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const useInk = new URLSearchParams(window.location.search).get('gl') !== '0';
let themeTransition;

function setTheme(dark) {
  if (dark) themeRoot.dataset.theme = 'dark';
  else delete themeRoot.dataset.theme;
  themeToggle.setAttribute('aria-pressed', String(dark));
}

setTheme(themeRoot.dataset.theme === 'dark');

themeToggle.addEventListener('click', async event => {
  if (themeToggle.animate && !reducedMotion.matches) {
    themeToggle.querySelector('.theme-cord').animate([
      { transform: 'scaleY(1)' },
      { transform: 'scaleY(1.75)', offset: 0.25 },
      { transform: 'scaleY(1)' }
    ], { duration: 360, easing: 'ease-out' });

    themeToggle.querySelectorAll('.theme-blind > span').forEach((slat, index) => {
      slat.animate([
        { opacity: 0, transform: 'scaleY(0)' },
        { opacity: 1, transform: 'scaleY(1)', offset: 0.4 },
        { opacity: 0, transform: 'scaleY(0)' }
      ], { duration: 220, delay: 55 + index * 24, easing: 'ease-in-out' });
    });
  }

  const dark = themeToggle.getAttribute('aria-pressed') !== 'true';
  themeToggle.setAttribute('aria-pressed', String(dark));
  try {
    localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light');
  } catch {}

  if (themeTransition) {
    themeTransition.skipTransition();
    setTheme(dark);
    return;
  }

  const canTransition = document.startViewTransition && !reducedMotion.matches;
  if (!canTransition) {
    setTheme(dark);
    return;
  }

  const button = themeToggle.getBoundingClientRect();
  const x = event.detail ? event.clientX : button.left + button.width / 2;
  const y = event.detail ? event.clientY : button.top + button.height / 2;
  const radius = Math.hypot(
    Math.max(x, document.documentElement.clientWidth - x),
    Math.max(y, document.documentElement.clientHeight - y)
  ) * 1.5;

  if (useInk) themeRoot.classList.add('ink-transition');
  const transition = document.startViewTransition(() => {
    setTheme(themeToggle.getAttribute('aria-pressed') === 'true');
  });
  themeTransition = transition;

  try {
    await transition.ready;
    if (useInk) {
      // Shift the lobes as the front grows, then smooth the edge with cubic curves.
      const seed = Math.random() * Math.PI * 2;
      const pointCount = 48;
      const coordinates = point => point.map(value => value.toFixed(1)).join(' ');
      const frames = Array.from({ length: 6 }, (_, frame) => {
        const growth = frame / 5;
        const points = Array.from({ length: pointCount }, (_, index) => {
          const angle = index * 2 * Math.PI / pointCount;
          const edge = 1 + 0.14 * Math.sin(angle * 5 + seed - growth * 2)
            + 0.08 * Math.cos(angle * 9 - seed + growth * 3)
            + 0.036 * Math.sin(angle * 17 + seed + growth * 4);
          const distance = growth * radius * edge;
          return [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance];
        });
        const curves = points.map((point, index) => {
          const previous = points[(index + pointCount - 1) % pointCount];
          const next = points[(index + 1) % pointCount];
          const after = points[(index + 2) % pointCount];
          const outgoing = point.map((value, axis) => value + (next[axis] - previous[axis]) / 6);
          const incoming = next.map((value, axis) => value - (after[axis] - point[axis]) / 6);
          return `C ${coordinates(outgoing)} ${coordinates(incoming)} ${coordinates(next)}`;
        });
        return { clipPath: `path("M ${coordinates(points[0])} ${curves.join(' ')} Z")` };
      });

      themeRoot.animate(frames, {
        duration: 1190,
        easing: 'cubic-bezier(0.42, 0.06, 0.35, 1)',
        pseudoElement: '::view-transition-new(root)'
      });
    }
  } catch {
    transition.skipTransition();
  } finally {
    await transition.finished;
    themeRoot.classList.remove('ink-transition');
    themeTransition = undefined;
  }
});

const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

/* ---- MOBILE MENU ---- */
const menuBtn  = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
menuBtn.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  menuBtn.classList.toggle('open', open);
});
mobileMenu.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    menuBtn.classList.remove('open');
  })
);

/* ---- SCROLL REVEAL ---- */
// Add .sr to all major blocks
document.querySelectorAll('.section > .container, .about-layout, .skills-track-wrap, .projects-grid, .contact-layout').forEach(el => {
  if (!el.closest('.hero')) el.classList.add('sr');
});

const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.sr').forEach(el => revealObs.observe(el));

/* ---- ACTIVE NAV ---- */
const sections  = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let cur = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) cur = s.id; });
  navAnchors.forEach(a => {
    const active = a.getAttribute('href') === '#' + cur;
    a.style.color = active ? '#f1f5f9' : '';
  });
}, { passive: true });

/* ---- PROJECT BOOK PAGES ---- */
document.querySelectorAll('.book-spread').forEach(spread => {
  const pages = Array.from(spread.querySelectorAll('.book-page'));
  const pagination = spread.querySelector('.book-pagination');
  const pageCount = pagination.querySelector('.book-page-count');
  const previous = pagination.querySelector('[data-book-step="-1"]');
  const next = pagination.querySelector('[data-book-step="1"]');
  let current = 0;

  function showPage(index) {
    if (index < 0 || index >= pages.length) return;
    pages[current].classList.remove('is-current');
    current = index;
    pages[current].classList.add('is-current');
    pageCount.textContent = `Page ${current + 1} of ${pages.length}`;
    previous.setAttribute('aria-disabled', String(current === 0));
    next.setAttribute('aria-disabled', String(current === pages.length - 1));
  }

  showPage(0);
  spread.classList.add('is-paginated');
  pagination.hidden = false;
  previous.addEventListener('click', () => showPage(current - 1));
  next.addEventListener('click', () => showPage(current + 1));
});

/* ---- FOOTER YEAR ---- */
const yr = document.getElementById('yr');
if (yr) yr.textContent = new Date().getFullYear();
