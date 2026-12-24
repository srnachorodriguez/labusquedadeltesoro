// Confeti y destellos sobre un canvas a pantalla completa.
let cv, cx, parts = [], raf = 0;
const COLORS = ['#ffd56b', '#ff5b47', '#1f9e55', '#1f6fd1', '#ff9bd2', '#ffffff', '#f2a900'];

function ensure() {
  if (cv) return;
  cv = document.createElement('canvas'); cv.id = 'fx';
  document.body.append(cv); cx = cv.getContext('2d');
  const rs = () => { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; };
  rs(); addEventListener('resize', rs);
}
function loop() {
  cx.clearRect(0, 0, cv.width, cv.height);
  const d = devicePixelRatio;
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) {
    p.vy += p.g; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life--;
    cx.save(); cx.globalAlpha = Math.min(1, p.life / 30); cx.translate(p.x * d, p.y * d); cx.rotate(p.r);
    cx.fillStyle = p.c;
    if (p.star) { cx.font = `${p.s * 2 * d}px serif`; cx.fillText('✦', -p.s * d, p.s * d); }
    else cx.fillRect(-p.s * d / 2, -p.s * d / 4, p.s * d, p.s * d / 2);
    cx.restore();
  }
  if (parts.length) raf = requestAnimationFrame(loop); else { raf = 0; cx.clearRect(0, 0, cv.width, cv.height); }
}
function start() { if (!raf) raf = requestAnimationFrame(loop); }

export function confetti(amount = 140) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ensure();
  for (let i = 0; i < amount; i++) {
    const left = i % 2 === 0;
    parts.push({ x: left ? 0 : innerWidth, y: innerHeight * 0.7, vx: (left ? 1 : -1) * (4 + Math.random() * 9), vy: -(9 + Math.random() * 12), g: 0.32, r: Math.random() * 6, vr: (Math.random() - .5) * .3, s: 8 + Math.random() * 8, c: COLORS[i % COLORS.length], life: 150 + Math.random() * 60 });
  }
  start();
}

export function sparkle(x, y, amount = 18) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ensure();
  for (let i = 0; i < amount; i++) {
    const a = (Math.PI * 2 * i) / amount;
    parts.push({ x, y, vx: Math.cos(a) * (2 + Math.random() * 4), vy: Math.sin(a) * (2 + Math.random() * 4), g: 0.05, r: 0, vr: 0.1, s: 6 + Math.random() * 6, c: COLORS[i % 4], life: 50 + Math.random() * 20, star: true });
  }
  start();
}

export function sparkleAt(el) {
  const r = el.getBoundingClientRect();
  sparkle(r.left + r.width / 2, r.top + r.height / 2);
}
