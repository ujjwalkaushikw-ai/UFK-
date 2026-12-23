// The comic page: panels, transitions, captions and shake. Shared by every episode.
// render.js puts `const TL = {...}` (the timeline) in front of this file.

const W = 1080, H = 1920, INK = '#15100f', PAPER = '#fffdf8', HI = '#ffd62e';
// T.<cue> = the second a named moment happens. Hang every movement off these. A misspelt cue stops the film.
const T = new Proxy(TL.cues, { get: (o, k) => { if (k in o) return o[k]; throw new Error(`script.json has no cue called "${String(k)}".`); } });
const END = TL.end;

// ---------- numbers
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sg = (t, a, b) => cl((t - a) / (b - a)); // 0 before a, 1 after b, straight line between
const lerp = (a, b, k) => a + (b - a) * k;
const eo = k => 1 - (1 - k) ** 3, ei = k => k ** 3, eio = k => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const back = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2; // overshoots, then settles
const pulse = (t, a, b) => Math.sin(Math.PI * sg(t, a, b)); // 0 -> 1 -> 0, for blinks
const slam = (t, t0, d = 0.22) => 1 - back(sg(t, t0, t0 + d)); // 1 = still off the page, 0 = landed
const mixP = (a, b, k) => a.map((q, i) => [lerp(q[0], b[i][0], k), lerp(q[1], b[i][1], k)]);

// ---------- drawing helpers
const poly = p => path(p);
const at = (x, a, b, k, rot, f) => { x.save(); x.translate(a, b); x.rotate(rot); x.scale(k, k); f(); x.restore(); };
const wipe = x => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, x.canvas.width, x.canvas.height); };

// A picture painted once and reused. Paint it at least as big as it will ever be shown, or its edges go soft.
const layer = (w, h, f, scale = 1) => {
  const [a, x] = mk(Math.ceil(w * scale), Math.ceil(h * scale));
  x.scale(scale, scale);
  f(x);
  return Object.assign(a, { w0: w, h0: h });
};
const put = (x, a, u = 0, v = 0) => x.drawImage(a, u, v, a.w0, a.h0);

const panel = (x, p, f, w = 10) => {
  const P = poly(p);
  x.save();
  x.clip(P);
  f();
  x.restore();
  x.lineWidth = w;
  x.lineJoin = 'miter';
  x.strokeStyle = INK;
  x.stroke(P);
  x.lineJoin = 'round';
};

// ---------- transitions. `before` is a function (x, t) that draws the page being left.
let SNAP;
const snap = f => { SNAP = SNAP || mk(W, H); wipe(SNAP[1]); f(SNAP[1]); return SNAP[0]; };

const partOf = (p, k) => { // the first k (0..1) of a broken line
  const L = [0];
  for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const e = L[L.length - 1] * k, o = [p[0]];
  for (let i = 1; i < p.length; i++) {
    if (L[i] <= e) { o.push(p[i]); continue; }
    const u = (e - L[i - 1]) / (L[i] - L[i - 1]);
    if (u > 0) o.push([lerp(p[i - 1][0], p[i][0], u), lerp(p[i - 1][1], p[i][1], u)]);
    break;
  }
  return o;
};

// Cracks race across the page just before it breaks at t0.
const crack = (x, t, t0, lines) => {
  if (t <= t0 - 0.13 || t >= t0) return;
  x.lineJoin = 'miter';
  for (const l of lines) {
    const P = path(partOf(l, sg(t, t0 - 0.13, t0 - 0.02)), false);
    x.lineWidth = 20; x.strokeStyle = INK; x.stroke(P);
    x.lineWidth = 9; x.strokeStyle = '#fff'; x.stroke(P);
  }
  x.lineJoin = 'round';
};
const middle = p => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);
// The old page falls away in pieces: [outline, speed x, speed y, spin].
const shatter = (x, t, t0, before, pieces, life = 0.95) => {
  const k = t - t0;
  if (k < 0 || k >= life) return;
  const img = snap(y => before(y, t0));
  for (const [p, vx, vy, spin] of pieces) {
    const c = middle(p), P = poly(p);
    x.save();
    x.translate(c[0] + vx * k, c[1] + vy * k + 2600 * k * k);
    x.rotate(spin * k);
    x.translate(-c[0], -c[1]);
    x.save(); x.clip(P); x.drawImage(img, 0, 0); x.restore();
    x.lineWidth = 9; x.strokeStyle = INK; x.stroke(P);
    x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(P);
    x.restore();
  }
};
// A new panel drops from above, lands at t0 + 0.2 and knocks the old page off the bottom. Returns false once it is over.
const knockDown = (x, t, t0, before, paper, panelNow) => {
  const hit = t0 + 0.17, f = Math.max(0, t - hit);
  if (f >= 0.6) return false;
  const img = snap(y => before(y, Math.min(t, hit)));
  put(x, paper);
  at(x, 540, 960 + 1500 * f + 5200 * f * f, 1, 0.5 * f, () => x.drawImage(img, -540, -960));
  x.save();
  x.translate(0, -1330 * (1 - ei(sg(t, t0, t0 + 0.2))));
  panelNow();
  x.restore();
  return true;
};
// A flat picture turning on an upright hinge, in thin strips for perspective. ang 0 = flat, side 1 = hinged left, -1 = right.
const hinge = (x, img, X, Y, w, h, ang, side = 1, shade = 0.5, n = 36) => {
  const c = Math.cos(ang), s = Math.sin(ang), iw = img.width / n;
  for (let i = 0; i < n; i++) {
    const grow = 1 / (1 - (0.42 * ((i + 0.5) / n) * s * w) / 1000), hh = h * grow, u0 = (i / n) * w * c, u1 = ((i + 1) / n) * w * c;
    const box = [X + side * (side > 0 ? u0 : u1), Y + h * 0.55 - hh * 0.55, Math.abs(u1 - u0) + 1.2, hh];
    x.drawImage(img, (side > 0 ? i : n - 1 - i) * iw, 0, iw, img.height, ...box);
  }
  const far = h / (1 - (0.42 * s * w) / 1000), X1 = X + side * w * c; // one shadow over the whole sheet, so the strips don't show
  x.fillStyle = `rgba(20,10,24,${shade * Math.abs(s)})`;
  x.fill(poly([[X, Y], [X1, Y + h * 0.55 - far * 0.55], [X1, Y + h * 0.55 + far * 0.45], [X, Y + h]]));
};
// The old page turns like a book page between a and b, over whatever is already drawn.
const pageTurn = (x, t, a, b, before) => {
  if (t < a || t >= b) return;
  const k = eio(sg(t, a, b)), img = snap(y => before(y, a));
  x.fillStyle = `rgba(20,10,24,${0.45 * (1 - k)})`;
  x.fillRect(0, 0, W, H);
  hinge(x, img, 0, 0, W, H, k * (Math.PI / 2) * 0.995, 1, 0.35, 135);
};
// Bits of panel border fly off when something breaks through the top edge at t0. [x, y] = where, w = how wide.
const splinters = (x, t, t0, [cx, cy], w) => {
  const k = t - t0;
  if (k <= 0 || k >= 0.5) return;
  const r = rng(83);
  x.globalAlpha = 1 - sg(k, 0.36, 0.5);
  for (let i = 0; i < 13; i++) {
    const a = (i / 12 - 0.5) * 2.4 + (r() - 0.5) * 0.6, v = 700 + r() * 700, s = 20 + r() * 26;
    at(x, cx + (i / 12 - 0.5) * w + Math.sin(a) * v * k, cy - Math.cos(a) * v * k + 1700 * k * k, 1, r() * 6 + k * (r() - 0.5) * 22, () => {
      const P = poly([[-s, -6], [s * 0.7, -9], [s, 5], [-s * 0.6, 8]]);
      x.fillStyle = i % 5 ? INK : '#fff'; x.fill(P);
      x.lineWidth = 4; x.strokeStyle = INK; x.stroke(P);
    });
  }
  x.globalAlpha = 1;
};

// ---------- words
const font = s => `italic 900 ${s}px "Inter Display"`;
// Captions come from the script file: at most three words, *yellow* for key words. Kept above the app's own buttons.
const caption = (x, t) => {
  const c = TL.captions.find(c => t >= c.t0 && t < c.t1);
  if (!c) return;
  let on = false;
  const words = c.show.split(' ').map(w => { if (w.startsWith('*')) on = true; const o = [w.replace(/\*/g, ''), on]; if (w.endsWith('*')) on = false; return o; });
  let fs = words.length == 1 ? 190 : 138;
  const width = () => { x.font = font(fs); return words.reduce((a, w) => a + x.measureText(w[0]).width, 0) + fs * 0.26 * (words.length - 1); };
  let w = width();
  if (w > 860) { fs *= 860 / w; w = width(); }
  const pop = c.t0 == 0 ? 1 : lerp(0.72, 1, back(sg(t, c.t0, c.t0 + 0.12)));
  at(x, 524, 1448, pop, 0, () => {
    x.textAlign = 'left'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = fs * 0.2;
    let u = -w / 2;
    const pos = words.map(q => { const p = u; u += x.measureText(q[0]).width + fs * 0.26; return p; });
    words.forEach((q, i) => x.strokeText(q[0], pos[i] + 4, fs * 0.36 + 6));
    words.forEach((q, i) => x.strokeText(q[0], pos[i], fs * 0.36));
    words.forEach((q, i) => { x.fillStyle = q[1] ? HI : '#fff'; x.fillText(q[0], pos[i], fs * 0.36); });
  });
};
// Yellow card that introduces a person.
const nameCard = (x, t, t0, t1, name) => {
  const n = sg(t, t0, t0 + 0.16);
  if (n <= 0 || t >= t1) return;
  at(x, 540, 1436, lerp(2.3, 1, eo(n)), -0.045, () => {
    x.globalAlpha = cl(n * 3);
    x.font = font(96);
    const w = x.measureText(name).width / 2 + 44, card = poly([[-w, -78], [w, -84], [w - 6, 64], [-w + 4, 68]]);
    x.fillStyle = INK; x.fill(poly([[-w + 12, -66], [w + 14, -72], [w + 8, 78], [-w + 16, 82]]));
    x.fillStyle = HI; x.fill(card);
    x.lineWidth = 6; x.strokeStyle = INK; x.stroke(card);
    x.fillStyle = INK; x.textAlign = 'center'; x.fillText(name, 0, 28);
  });
};

// ---------- hits. hits = [[time, strength in pixels], ...]. The page zooms just enough that its edge never shows.
const shaken = (x, t, hits, draw) => {
  let sx = 0, sy = 0;
  for (const [h, a] of hits) {
    const d = t - h;
    if (d < 0 || d > 0.4) continue;
    const e = a * Math.exp(-d * 11);
    sx += e * Math.sin(d * 95); sy += e * Math.cos(d * 83);
  }
  sx = Math.round(sx); sy = Math.round(sy);
  const z = 1 + 2 * Math.max(Math.abs(sx) / W, Math.abs(sy) / H);
  x.save();
  x.translate(W / 2 + sx, H / 2 + sy); x.scale(z, z); x.translate(-W / 2, -H / 2);
  x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
  draw();
  x.restore();
};
const flash = (x, t, times) => {
  for (const h of times) if (t >= h && t < h + 0.1) { x.fillStyle = `rgba(255,255,255,${0.75 * (1 - (t - h) / 0.1)})`; x.fillRect(0, 0, W, H); }
};
