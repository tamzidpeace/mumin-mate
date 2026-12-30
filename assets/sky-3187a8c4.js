// Living cosmic night sky for the MuminMate website — matches the Flutter app's StarsPainter.
(() => {
  const canvas = document.querySelector('canvas.sky');
  if (!canvas) return;
  const g = canvas.getContext('2d');
  if (!g) return;

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // 8 depth groups of small stars + 26 brighter twinkling stars with soft halos.
  const field = [];
  for (let layer = 0; layer < 8; layer++) {
    const r = 0.45 + layer * layer * 0.02;
    const speed = 1.1 + r * 2.2;
    const alpha = 0.24 + ((layer * 3) % 8) * 0.068;
    const color = layer % 3 > 0 ? '244,216,144' : '111,227,186';
    for (let j = 0; j < 17; j++) {
      field.push({ x: rand(), y: rand(), r, speed, alpha, color });
    }
  }

  const bright = Array.from({ length: 26 }, (_, i) => ({
    x: rand(),
    y: rand(),
    r: 0.95 + Math.pow(rand(), 2) * 1.1,
    speed: 3.8 + rand() * 1.8,
    period: 5 + (i % 5),
    offset: i / 26,
    color: rand() < 0.65 ? '244,216,144' : '111,227,186',
  }));

  const margin = 18;
  const wrap = (v, len) => (((v % (len + margin * 2)) + (len + margin * 2)) % (len + margin * 2)) - margin;

  let w = 0;
  let h = 0;
  let elapsed = 0;
  let last = 0;
  let raf = 0;

  function draw(seconds) {
    g.clearRect(0, 0, w, h);

    for (const p of field) {
      const x = wrap(p.x * w + seconds * p.speed * 0.85, w);
      const y = wrap(p.y * h - seconds * p.speed * 0.6, h);
      g.fillStyle = `rgba(${p.color},${p.alpha})`;
      g.beginPath();
      g.arc(x, y, p.r, 0, Math.PI * 2);
      g.fill();
    }

    for (const p of bright) {
      const x = wrap(p.x * w + seconds * p.speed * 0.85, w);
      const y = wrap(p.y * h - seconds * p.speed * 0.6, h);
      const wave = 0.5 + 0.5 * Math.sin((seconds / p.period + p.offset) * Math.PI * 2);
      const glowRadius = 7 + p.r * 3.4 + 4.5 * wave;
      const haloAlpha = 0.22 + 0.72 * wave;

      const halo = g.createRadialGradient(x, y, 0, x, y, glowRadius);
      halo.addColorStop(0, `rgba(${p.color},${(0.46 * haloAlpha).toFixed(3)})`);
      halo.addColorStop(0.4, `rgba(${p.color},${(0.14 * haloAlpha).toFixed(3)})`);
      halo.addColorStop(1, `rgba(${p.color},0)`);
      g.fillStyle = halo;
      g.beginPath();
      g.arc(x, y, glowRadius, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = `rgba(${p.color},${(0.32 + 0.68 * wave).toFixed(3)})`;
      g.beginPath();
      g.arc(x, y, 0.9 + p.r * 0.55, 0, Math.PI * 2);
      g.fill();
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(elapsed);
  }

  function frame(now) {
    if (document.hidden || still.matches) {
      raf = 0;
      last = 0;
      return;
    }
    if (!last) last = now;
    const dt = now - last;
    // ~24fps keeps slow cosmic drift silky smooth while staying very light on battery.
    if (dt >= 40) {
      elapsed += Math.min(dt, 200) / 1000;
      last = now;
      draw(elapsed);
    }
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    if (document.hidden || still.matches) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      draw(elapsed);
    } else if (!raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  resize();
  sync();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', sync);
})();
