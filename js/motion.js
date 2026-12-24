// Ties the 3D building to the scroll.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.querySelector('.tw'), stage = root.querySelector('.tw-stage'), canvas = root.querySelector('canvas');
const steps = [...root.querySelectorAll('.tw-s')], tags = root.querySelector('.tw-tags'), tag = [...tags.children];
const cost = root.querySelector('[data-cost]'), usd = n => '$' + Math.round(n).toLocaleString('en-US');
const STOPS = [-1, .09, .38, .58, .79, 2]; // where each step of the copy starts, on the 0 to 1 scroll
const flat = () => root.classList.add('is-flat');

const progress = () => { const r = root.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - stage.clientHeight))); };
let now = -1;
const show = p => {
  const n = STOPS.findIndex((s, i) => p >= s && p < STOPS[i + 1]);
  if (n !== now) { now = n; steps.forEach((s, i) => { s.classList.toggle('is-on', i === n); s.classList.toggle('is-past', i < n); s.inert = i !== n; }); }
  tags.classList.toggle('is-on', p > .24 && p < .74);
  root.style.setProperty('--p', p.toFixed(4));
  cost.textContent = usd(150568 * Math.min(1, Math.max(0, (p - .57) / .12)));
};

const start = async () => {
  if (still || innerHeight < 480 || navigator.connection?.saveData) return flat(); // a phone on its side has no room for it
  let t = null;
  try {
    const { building } = await import('./building.js');
    t = building(canvas, { story: true, onFrame(p, at) {
      const narrow = innerWidth <= 860;
      tag.forEach((li, i) => { const [x, y] = at[i]; li.style.transform = narrow ? `translate(${Math.min(x, innerWidth - 100)}px,${y}px) translate(-50%,-50%)` : `translate(${Math.min(x, innerWidth - 190)}px,${y}px) translateY(-50%)`; });
      tag[4].classList.toggle('late', p > .42);
    } });
  } catch { /* the picture stays */ }
  if (!t) return flat();
  canvas.addEventListener('lost', () => { root.classList.remove('is-3d'); flat(); });
  const on = () => { const p = progress(); show(p); t.set(p); };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
  on(); if (progress() > 0) t.jump(progress());
  root.classList.add('is-3d');
};
start();

const aria = document.querySelector('#aria');
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { aria.classList.add('is-seen'); o.disconnect(); } }, { threshold: .4 }).observe(aria);
