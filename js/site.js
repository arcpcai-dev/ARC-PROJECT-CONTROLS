// ARC's booking link. Paste it between the quotes and every "Book a free call" button opens it.
const BOOKING_URL = 'https://calendly.com/arcpcai/30min';

// The dashboard's permanent sign-in page (middleware.js passes it through to the dashboard).
const SIGNIN_URL = 'https://www.arcprojectcontrols.com/signin';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

$$('[data-signin]').forEach(a => { a.href = SIGNIN_URL; });

if (BOOKING_URL) $$('[data-book]').forEach(a => { a.href = BOOKING_URL; a.target = '_blank'; a.rel = 'noopener'; });
else document.getElementById('book').addEventListener('click', e => {
  e.preventDefault(); document.querySelector('#contact .msg').textContent = 'Online booking is not open yet.';
});

// Hero: the example board follows the clock of the footage, the same way the client sign-in page does.
(() => {
  const hero = document.querySelector('.hero'), v = hero.querySelector('video'), btn = hero.querySelector('[data-play]');
  const set = t => {
    const p = .56 + .08 * t;
    hero.style.setProperty('--p', p.toFixed(4)); hero.style.setProperty('--t', t.toFixed(4));
    hero.querySelector('[data-w]').textContent = Math.round(p * 100);
    hero.querySelector('[data-c]').textContent = Math.round((p - .03) * 100);
  };
  const rest = () => { set(1); btn.hidden = true; };
  if (still) return rest();
  v.src = innerWidth <= 860 ? v.dataset.small : v.dataset.src;
  const tick = () => {
    const d = v.duration, t = v.currentTime;
    if (d) { set(Math.min(t / (d - 1.5), 1)); v.style.opacity = Math.min(1, .3 + Math.min(t, d - t) / .9).toFixed(3); }
    if (!v.paused) requestAnimationFrame(tick);
  };
  const sync = () => {
    btn.setAttribute('aria-label', v.paused ? 'Play the background video' : 'Pause the background video');
    btn.classList.toggle('is-paused', v.paused);
  };
  let byHand = false;
  v.addEventListener('playing', () => requestAnimationFrame(tick));
  v.addEventListener('play', sync); v.addEventListener('pause', sync);
  btn.addEventListener('click', () => { byHand = !v.paused; if (v.paused) v.play(); else v.pause(); });
  v.play().catch(rest);
  // Off screen, the footage stops so the computer stays cool.
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!byHand) v.play().catch(() => {}); }).observe(hero);
})();

// Tabs: one for the questions, one for the dashboard. Arrow keys move between them.
$$('[data-tabs]').forEach(root => {
  const tabs = $$('[role=tab]', root);
  const pick = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).classList.toggle('is-on', on);
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault(); pick(tabs[(n + tabs.length) % tabs.length], true);
    });
  });
});

// The 13 weeks of the quarter chart, and the squares of the risk grid.
$$('[data-weeks]').forEach(c => {
  const on = c.dataset.weeks.split(',').filter(Boolean).map(Number);
  c.insertAdjacentHTML('beforeend', on.length
    ? Array.from({ length: 13 }, (_, i) => `<i${on.includes(i + 1) ? ` class="on"` : ''}></i>`).join('')
    : '<i class="free"></i>');
});
document.getElementById('cells').innerHTML = Array.from({ length: 20 }, (_, i) => {
  const x = i % 5, y = Math.floor(i / 5), level = x + 3 - y;
  return `<rect x="${78 + x * 94}" y="${y * 60}" width="90" height="56" class="${level > 5 ? 'h' : level > 3 ? 'm' : ''}"/>`;
}).join('');

// The bar turns solid once the page leaves the hero.
(() => {
  const set = () => document.documentElement.classList.toggle('is-down', scrollY > 24);
  addEventListener('scroll', set, { passive: true }); set();
})();

// Menu on small screens.
(() => {
  const b = document.querySelector('.menu-btn'), nav = document.getElementById('menu');
  const open = on => { b.setAttribute('aria-expanded', on); document.body.classList.toggle('menu-open', on); };
  b.addEventListener('click', () => open(b.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && b.getAttribute('aria-expanded') === 'true') { open(false); b.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', () => open(false));
})();
