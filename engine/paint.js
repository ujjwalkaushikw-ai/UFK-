// The painted look: flat, hard-edged planes of colour, strand-by-strand hair, coloured rim light.
// Everything is drawn as clean shapes. No blur and no pixel filters, so every edge stays sharp at any size.
// Runs in the browser. Same input always gives the same picture: all randomness comes from rng(seed).

const mk = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.lineCap = x.lineJoin = 'round';
  x.imageSmoothingQuality = 'high';
  return [c, x];
};
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// skin tones dark to light, and the two rim-light colours
const S = ['#4a2316', '#7d452c', '#a9642f', '#c97f3d', '#dc9843', '#ebb35f', '#f1cf92', '#fbf0d2'];
const LAV = '#b3a4dc', YEL = '#f2e21c';

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const jit = (c, k) => `rgb(${hex(c).map(v => Math.max(0, Math.min(255, v + k)) | 0)})`;

// Smooth curve through points. T is how round it is: 0 = straight facets, 1 = fully round.
const spline = (p, closed, n = 10, T = 1) => {
  const o = [], L = p.length;
  const g = i => (closed ? p[(i + L) % L] : p[Math.max(0, Math.min(L - 1, i))]);
  for (let i = 0; i < (closed ? L : L - 1); i++)
    for (let j = 0; j < n; j++) {
      const k = j / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      o.push([0, 1].map(q => {
        const m = ((c[q] - a[q]) / 2) * T, w = ((d[q] - b[q]) / 2) * T;
        return (2 * k ** 3 - 3 * k * k + 1) * b[q] + (k ** 3 - 2 * k * k + k) * m + (3 * k * k - 2 * k ** 3) * c[q] + (k ** 3 - k * k) * w;
      }));
    }
  if (!closed) o.push(p[L - 1]);
  return o;
};
const path = (p, closed = true) => {
  const P = new Path2D();
  p.forEach((q, i) => (i ? P.lineTo(...q) : P.moveTo(...q)));
  if (closed) P.closePath();
  return P;
};

// Tapered brush stroke.
const stroke = (x, pts, w, col, a = 1, n = 12) => {
  const s = spline(pts, false, n), L = s.length - 1, A = [], B = [];
  s.forEach((p, i) => {
    const q = s[Math.min(L, i + 1)], o = s[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
    const k = (w / 2) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.04 + (0.92 * i) / L)), 0.7);
    A.push([p[0] - (dy / l) * k, p[1] + (dx / l) * k]);
    B.unshift([p[0] + (dy / l) * k, p[1] - (dx / l) * k]);
  });
  x.save();
  x.globalAlpha = a;
  x.fillStyle = col;
  x.fill(path([...A, ...B]));
  x.restore();
};

// One plane of paint: a flat facet, with thin blade-shaped brush marks in nearby tones, cut off cleanly at the edge.
// dir = brush direction, amt = how far the marks stray from the main colour, a = opacity, T = corner roundness.
const plane = (x, r, pts, col, { dir = 1.2, amt = 9, a = 1, T = 0.14 } = {}) => {
  const s = spline(pts, true, 10, T), P = path(s);
  x.save();
  x.globalAlpha = a;
  x.fillStyle = col;
  x.fill(P);
  if (amt) {
    x.clip(P);
    const X = s.map(q => q[0]), Y = s.map(q => q[1]);
    const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
    const n = Math.min(46, ((x1 - x0) * (y1 - y0)) / 1500 | 0);
    for (let i = 0; i < n; i++) {
      const u = x0 + r() * (x1 - x0), v = y0 + r() * (y1 - y0), l = 40 + r() * 90, d = dir + (r() - 0.5) * 0.3, c = Math.cos(d), e = Math.sin(d);
      stroke(x, [[u - c * l, v - e * l], [u + r() * 8, v], [u + c * l, v + e * l]], 5 + r() * 15, jit(col, (r() - 0.5) * 2 * amt), a, 4);
    }
  }
  x.restore();
};

// A lock of glossy hair: dark ribbon, then many strands with a shine band.
const lock = (x, r, pts, w, { hl = '#8d8478', at = 0.45, sp = 0.2, n = 26, base = '#120d0d', wv = 0, ph = 0 } = {}) => {
  let s = spline(pts, false, 12);
  const L = s.length - 1;
  const normal = (p, i, s) => {
    const q = s[Math.min(L, i + 1)], o = s[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  if (wv) s = s.map((p, i) => {
    const m = normal(p, i, s), e = wv * Math.sin((i / L) * 10 + ph) * Math.min(1, (i / L) * 3);
    return [p[0] + m[0] * e, p[1] + m[1] * e];
  });
  const N = s.map(normal), wd = t => w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + 0.82 * t)), 0.6);
  const off = (i, k) => [s[i][0] + N[i][0] * k * wd(i / L), s[i][1] + N[i][1] * k * wd(i / L)];
  x.fillStyle = base;
  x.fill(path([...s.map((_, i) => off(i, 1)), ...s.map((_, i) => off(L - i, -1))]));
  const run = (k, a, b) => {
    const o = [], i0 = Math.floor(a * L), i1 = Math.min(L, Math.ceil(b * L)), st = Math.max(1, ((i1 - i0) / 7) | 0);
    for (let i = i0; i < i1; i += st) o.push(off(i, k));
    o.push(off(i1, k));
    return o;
  };
  for (let j = 0; j < n * 1.6; j++) stroke(x, run((r() * 2 - 1) * 1.04, r() * 0.3, 0.7 + r() * 0.3), 2 + r() * 4, j % 3 ? '#2a211e' : '#060404', 0.75, 5);
  for (let j = 0; j < n * 0.62; j++) {
    const k = (r() * 2 - 1) * 0.98, c = (j % 4 ? at : at + 0.42) + (r() - 0.5) * 0.14 - k * 0.07, q = sp * (0.6 + r() * 0.9) * (1 - 0.35 * Math.abs(k)), lw = 1.6 + r() * 3.4;
    const part = m => run(k, Math.max(0, c - q * m), Math.min(1, c + q * m));
    stroke(x, part(1.7), lw * 1.2, '#5a4d45', 0.7, 5);
    stroke(x, part(1), lw, hl, 0.25 + 0.5 * r(), 5);
    if (r() < 0.14) stroke(x, part(0.5), lw * 0.7, '#f3efe2', 0.85, 5);
  }
};

// Coloured rim light along one side of a finished cut-out: a clean band, chopped by blade strokes so it reads as brushwork.
// k = drawing scale, dx/dy = which side and how wide, cxm = x of the middle if the light must stop there.
const edge = (c, x, k, dx, dy, col, seed, cxm) => {
  const r = rng(seed), [t, y] = mk(c.width, c.height);
  y.drawImage(c, 0, 0);
  y.globalCompositeOperation = 'destination-out';
  y.drawImage(c, dx * k, dy * k);
  y.globalCompositeOperation = 'source-in';
  y.fillStyle = col;
  y.fillRect(0, 0, t.width, t.height);
  y.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 18; i++) {
    const l = (60 + r() * 110) * k, u = r() * t.width, v = r() * t.height, d = 1.1 + r() * 0.8;
    stroke(y, [[u - Math.cos(d) * l, v - Math.sin(d) * l], [u, v], [u + Math.cos(d) * l, v + Math.sin(d) * l]], (24 + r() * 40) * k, '#000', 1, 4);
  }
  if (cxm) dx > 0 ? y.clearRect(cxm, 0, t.width, t.height) : y.clearRect(0, 0, cxm, t.height);
  x.save();
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.drawImage(t, 0, 0);
  x.restore();
};

// Loose brush sweeps for backgrounds.
const sweep = (x, cx, cy, l, h, d, cols, seed, n = 46, w = 34) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const u = cx + (r() - 0.5) * l * 0.5, v = cy + (r() - 0.5) * h, q = l * (0.25 + r() * 0.35);
    stroke(x, [[u - Math.cos(d) * q, v - Math.sin(d) * q], [u, v + (r() - 0.5) * 20], [u + Math.cos(d) * q, v + Math.sin(d) * q]], w * 0.5 + r() * w, cols[(r() * cols.length) | 0], 0.5 + r() * 0.5, 8);
  }
};

// The pale background: white paper with loose sweeps of one soft colour. Every scene stands on one of these.
const PALE = {
  yellow: ['#ffe23d', '#ffd21f', '#fff0a0', '#ffb52e'],
  teal: ['#bfe3dc', '#d9f0ea', '#9fd2cc', '#eef8f4'],
  lavender: ['#cfc4f0', '#b8a9e6', '#e6dffa', '#a897dc'],
  floor: ['#3a2f45', '#5a4a66', '#2b2434'],
};
const paleGround = (x, w, h, colour, seed, d = -0.3, n = 46) => {
  x.fillStyle = '#fff';
  x.fillRect(-w, -h, 3 * w, 3 * h);
  sweep(x, w / 2, h / 2, Math.max(w, h) * 0.95, h * 1.05, d, PALE[colour], seed, n);
};
