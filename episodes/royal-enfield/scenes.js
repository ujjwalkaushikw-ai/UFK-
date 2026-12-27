// "He Sold a Winner to Save a Loser", shots 1 to 3. frame(x, t) draws the page at second t, and nothing else.
// Every time in here is relative to a cue (T.something) from script.json, so the film follows the voice.

const A = {}; // pictures painted once by build()
const FULL = [[24, 40], [1056, 40], [1056, 1880], [24, 1880]];

// How big each board member is ever shown decides how big they are painted.
const BOARD = { R0: [0, 1, 0.55], R2: [2, 1, 0.4], R3: [3, 1, 0.28], L0: [0, -1, 0.82], L1: [1, -1, 0.7], L2: [2, -1, 0.62], L4: [4, -1, 0.28], L5: [5, -1, 0.55] };

function build() {
  const people = (w, h, ox, oy, k, f) => { // f paints in head units; ox, oy = where the middle of the eyes goes
    const [a, x] = mk(w * k, h * k);
    x.setTransform(k, 0, 0, k, ox * k, oy * k);
    f(x, a);
    return { a, k, ox: ox * k, oy: oy * k };
  };
  // extreme close-up: skin and hair apart, so the hair can sway and the eyes can live in between
  A.skin = people(972, 1178, 486, 578, 1.8, youngFace);
  A.hair = people(972, 1178, 486, 578, 1.8, youngHair);
  // standing, for the boardroom
  A.man = people(2152, 2334, 1076, 758, 0.66, (x, a) => {
    youngFace(x);
    youngBody(x);
    youngHair(x);
    edge(a, x, 0.66, 13, 4, YEL, 5, a.width / 2);
    edge(a, x, 0.66, -12, 3, LAV, 9, a.width / 2);
  });
  // the board, painted the way each one faces, so the light stays on the same side
  A.board = {};
  for (const [id, [who, dir, k]] of Object.entries(BOARD)) {
    const [a, x] = mk(1600 * k, 1920 * k), ox = (dir > 0 ? 920 : 680) * k, oy = 620 * k;
    x.setTransform(k * dir, 0, 0, k, ox, oy);
    member(x, CAST[who], who + 1);
    edge(a, x, k, 12, 4, YEL, 5);
    edge(a, x, k, -11, 3, LAV, 9);
    A.board[id] = { a, k, ox, oy };
  }
  A.factory = layer(1100, 620, factory, 2.2);
  A.shut = layer(300, 640, x => door(x, ['#6d1c1c', '#b5332d', '#e2694c'], 'SHUT', 3), 1.2);
  A.sell = layer(300, 640, x => door(x, ['#8a5a14', '#d99a26', '#f6cf66'], 'SELL', 8), 1.2);
  A.room = layer(W, H, room, 1.06);
  A.table = layer(W, H, table, 1.06);
  A.wall = layer(560, 740, x => {
    paleGround(x, 560, 740, 'lavender', 6, 1.4, 34);
    sweep(x, 280, 706, 760, 70, 0, PALE.floor, 7, 34, 30);
  }, 1.2);
  // every page stands on the same pale paper, in one of three colours
  const paper = (colour, seed, d, more) => layer(W, H, x => { paleGround(x, W, H, colour, seed, d, 70); if (more) more(x); }, 1.05);
  A.yellow = paper('yellow', 77, -0.35);
  A.lavender = paper('lavender', 23, 0.3);
  A.teal = paper('teal', 41, -0.12);
  A.road = paper('teal', 41, -0.12, x => sweep(x, 540, 1146, 1500, 58, -0.012, PALE.floor, 13, 30, 40));
  buildRest();
}

// ---------- moving parts
function face(x, cx, cy, k, { look = [0, 0], blink = 0, sway = 0 } = {}) {
  const f = A.skin;
  at(x, cx, cy, k / f.k, 0, () => {
    x.drawImage(f.a, -f.ox, -f.oy);
    x.save(); x.scale(f.k, f.k); eyes(x, YOUNG_EYES, look, blink); x.restore();
    x.transform(1, 0, -sway, 1, -sway * 400, 0);
    x.drawImage(A.hair.a, -f.ox, -f.oy);
  });
}
const man = (x, cx, cy, k, blink) => at(x, cx, cy, k / A.man.k, 0, () => {
  x.drawImage(A.man.a, -A.man.ox, -A.man.oy);
  x.scale(A.man.k, A.man.k);
  eyes(x, YOUNG_EYES, [0, 0], blink);
});
const member2 = (x, id, cx, cy, k, tilt = 0) => at(x, cx, cy + 260 * k, 1, tilt, () => {
  const f = A.board[id];
  x.translate(0, -260 * k); x.scale(k / f.k, k / f.k);
  x.drawImage(f.a, -f.ox, -f.oy);
});

// The headlamp tells the story: here it fails, catches, and fails again.
const flicker = t => {
  const r = rng(1 + ((Math.floor(t * 15) * 7919) % 2147483)), n = (r(), r()), s = Math.sin(t * 5.1) + Math.sin(t * 8.3 + 1);
  return s > 0.5 ? 0.75 + 0.25 * n : s > -0.4 ? 0.25 + 0.5 * n * (n > 0.45) : n > 0.86 ? 0.6 : 0.04;
};
function bike(x, i, cx, cy, w, lamp, set = 'bike') {
  const { img, data: glass } = SPRITE[set][i], [u, v] = middle(glass);
  at(x, cx, cy, w / 1360, 0, () => {
    x.translate(-680, -500);
    x.drawImage(img, 0, 0);
    x.globalAlpha = lamp;
    x.fillStyle = '#ffeb9c'; x.fill(poly(glass));
    x.fillStyle = '#fffdf0'; x.fill(poly(glass.map(q => [lerp(u, q[0], 0.62), lerp(v, q[1], 0.62)])));
    const g = x.createRadialGradient(u, v, 0, u, v, 330);
    g.addColorStop(0, 'rgba(255,226,120,.85)'); g.addColorStop(0.3, 'rgba(255,205,80,.35)'); g.addColorStop(1, 'rgba(255,190,60,0)');
    x.fillStyle = g; x.beginPath(); x.arc(u, v, 330, 0, 7); x.fill();
  });
}
// which of the 64 painted bike angles this moment needs; the camera circles while the bike page is up
const PARKED = 48;
const bikeAngle = t => Math.floor(sg(t, T.crack2, T.drop + 0.35) * (BIKE_ANGLES - 0.01));
const spritesAt = t => (t > T.shutin ? [['bike', PARKED], ['bike', 0], ['more', 0], ['more', 1], ['more', 2]] : t < T.crack2 || t > T.drop + 1 ? [['bike', PARKED]] : [['bike', PARKED], ['bike', bikeAngle(t)], ['bike', bikeAngle(Math.min(t, T.drop + 0.17))]]);

const rain = (x, t, x0, y0, w, h, n, sp = 1) => {
  const r = rng(911);
  x.strokeStyle = 'rgba(92,138,150,.8)'; // rain has to show on white
  for (let i = 0; i < n; i++) {
    const u = r() * w * 1.3, v = r(), L = 40 + r() * 70, q = ((v + t * (1.7 + r() * 0.8) * sp) % 1) * (h + 160) - 120;
    x.lineWidth = 2.4 + r() * 4.4; x.globalAlpha = 0.45 + r() * 0.5;
    x.beginPath(); x.moveTo(x0 + u - q * 0.22, y0 + q); x.lineTo(x0 + u - (q + L) * 0.22, y0 + q + L); x.stroke();
  }
  x.globalAlpha = 1;
};
const wave = (x, y, t, x1, y1, a, cols) => cols.forEach(([c, d, ph], j) => {
  x.fillStyle = c; x.beginPath(); x.moveTo(0, y1);
  for (let u = 0; u <= x1 + 12; u += 12) x.lineTo(u, y + d + a * Math.sin(u * 0.012 + t * (2.6 - j * 0.5) + ph) + a * 0.5 * Math.sin(u * 0.031 - t * 3.1 + ph * 2));
  x.lineTo(x1 + 12, y1); x.fill();
});
const SEA = [['#8fd0ea', -16, 0], ['#2f8fc4', 0, 0.6], ['#12659c', 26, 2.1], ['#0a3f6b', 70, 4]];

// ---------- SHOT 1: his eyes, the board, the bike
const eyesUp = (x, t, dy) => face(x, 540, 720 + dy, lerp(1.5, 1.72, eo(sg(t, 0, T.crack1)) * 0.7 + sg(t, 0, T.crack2) * 0.3), {
  look: [lerp(-17, 0, eio(sg(t, 0.62, 0.72))), lerp(3, 0, sg(t, 0.6, 0.72))], blink: pulse(t, 0.44, 0.66), sway: 0.012 * Math.sin(t * 2.3),
});
const skinFill = x => { x.fillStyle = '#f7b84a'; x.fillRect(0, 0, W, H); };
function pageEyes(x, t) {
  put(x, A.yellow);
  panel(x, [[24, 40], [1056, 40], [1056, 1180], [24, 1262]], () => { skinFill(x); eyesUp(x, t, 0); });
}
function pageBoard(x, t) {
  put(x, A.lavender);
  panel(x, [[24, 590], [1056, 490], [1056, 1200], [24, 1280]], () => {
    put(x, A.lavender);
    const q = t - T.crack1, z = 1 + 0.05 * q;
    x.translate(540, 900); x.scale(z, z); x.translate(-540, -900);
    member2(x, 'L2', 910 - 14 * q, 850, 0.52, 0.02 * Math.sin(t * 1.7));
    member2(x, 'L1', 620 - 24 * q, 880, 0.6, 0.02 * Math.sin(t * 1.5 + 1));
    member2(x, 'L0', 290 - 34 * q, 920, 0.7, 0.025 * Math.sin(t * 1.9 + 2));
  });
  const u = back(sg(t, T.crack1, T.crack1 + 0.3)); // his eyes slide up and stay
  panel(x, [[24, 40], [1056, 40], [1056, lerp(832, 452, u)], [24, lerp(955, 552, u)]], () => { skinFill(x); eyesUp(x, t, -330 * u); });
}
const pageBike = (x, t) => { x.fillStyle = PAPER; x.fillRect(0, 0, W, H); panel(x, FULL, () => { put(x, A.road); bike(x, bikeAngle(t), 500, 820, lerp(1010, 1100, eo(sg(t, T.crack2, T.drop + 0.35))), flicker(t)); }); };

const CRACK1 = [[[1070, 832], [930, 868], [880, 826], [700, 900], [640, 856], [470, 930], [400, 880], [250, 948], [190, 905], [10, 960]]];
const PIECES1 = [[[[1056, 832], [880, 826], [700, 900], [740, 1206], [1056, 1180]], 420, -500, 2.2], [[[700, 900], [470, 930], [400, 880], [380, 1234], [740, 1206]], 40, -300, -1.4], [[[400, 880], [190, 905], [24, 955], [24, 1262], [380, 1234]], -420, -420, -2.4]];
const CRACK2 = [[[540, 700], [300, 430], [420, 20]], [[540, 700], [560, 380], [760, 30]], [[540, 700], [820, 560], [1070, 520]], [[540, 700], [790, 900], [1070, 1500]], [[540, 700], [560, 1050], [640, 1900]], [[540, 700], [300, 980], [10, 1400]], [[540, 700], [210, 700], [10, 460]]];
const PIECES2 = (() => { // the whole page in ten pieces: outer ones fly further, inner ones faster
  const R = [[24, 40], [420, 20], [760, 30], [1070, 30], [1070, 520], [1070, 980], [1070, 1500], [1060, 1900], [640, 1900], [300, 1900], [10, 1900], [10, 1400], [10, 900], [10, 460]];
  const M = [[300, 430], [560, 380], [820, 560], [790, 900], [560, 1050], [300, 980], [210, 700]], c = [540, 700];
  const outer = [[R[13], R[0], R[1], M[0], M[6]], [R[1], R[2], M[1], M[0]], [R[2], R[3], R[4], M[2], M[1]], [R[4], R[5], R[6], M[3], M[2]], [R[6], R[7], R[8], M[4], M[3]], [R[8], R[9], R[10], R[11], M[5], M[4]], [R[11], R[12], R[13], M[6], M[5]]];
  const inner = [[M[0], M[1], c, M[6]], [M[1], M[2], M[3], c], [M[3], M[4], M[5], M[6], c]];
  const fly = (p, s, lift) => { const m = middle(p), dx = m[0] - 520, dy = m[1] - 720; return [p, dx * 3.2 * s, dy * 2.4 * s - lift, dx * 0.006 + 0.8 * Math.sign(dy || 1) * s]; };
  return [...outer.map(p => fly(p, 1, 800)), ...inner.map(p => fly(p, 2.3, 260))];
})();
function shot1(x, t) {
  if (t < T.crack1) pageEyes(x, t);
  else if (t < T.crack2) pageBoard(x, t);
  else pageBike(x, t);
  crack(x, t, T.crack1, CRACK1);
  crack(x, t, T.crack2, CRACK2);
  if (t < T.crack2) shatter(x, t, T.crack1, pageEyes, PIECES1, 0.75);
  shatter(x, t, T.crack2, pageBoard, PIECES2);
}

// ---------- SHOT 2: the factory, the falling line, two doors
const BIG = [[24, 40], [1056, 40], [1056, 1216], [24, 1290]], SMALL = [[24, 40], [1056, 40], [1056, 520], [24, 590]];
const factoryPanel = (x, t, p, z) => panel(x, p, () => { // z: 0 = big panel, 1 = squeezed to the top
  const s = lerp(1.98, 0.97, z) * (1 + 0.012 * (t - T.drop));
  x.save();
  x.translate(540, lerp(660, 300, z)); x.scale(s, s); x.translate(-lerp(430, 560, z), -lerp(345, 330, z));
  put(x, A.factory);
  sweep(x, 540, 640, 2200, 130, -0.01, PALE.floor, 15, 40, 60);
  const r = rng(55);
  for (let i = 0; i < 9; i++) { // smoke
    const q = (i / 9 + t * 0.16) % 1, a = 16 + q * 58;
    x.globalAlpha = 0.75 * (1 - q); x.fillStyle = i % 2 ? '#7d8896' : '#9aa5b2';
    x.beginPath(); x.ellipse(800 + q * 170 + 16 * Math.sin(t + i), 46 - q * 150, a, a * 0.72, 0.3 * i, 0, 7); x.fill();
  }
  const lamp = flicker(t), blob = (u, v, a, b, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(u, v, a, b, 0, 0, 7); x.fill(); };
  x.globalAlpha = 0.55 * lamp; blob(520, 572, 120, 13, '#ffd978');
  x.globalAlpha = 1; blob(432, 560, 170, 15, 'rgba(20,22,34,.55)');
  bike(x, PARKED, 428, 470, 390, lamp);
  x.lineWidth = 1.8; x.strokeStyle = '#eef8f4';
  for (let i = 0; i < 14; i++) { // drops landing in the puddle
    const q = (t * 1.6 + r()) % 1, u = 60 + r() * 980, v = 505 + r() * 100;
    x.globalAlpha = 0.7 * (1 - q); x.beginPath(); x.ellipse(u, v, 4 + q * 22, 1.5 + q * 6, 0, 0, 7); x.stroke();
  }
  x.globalAlpha = 1;
  x.restore();
  const Y = p.map(q => q[1]), y0 = Math.min(...Y);
  rain(x, t, -60, y0, 1240, Math.max(...Y) - y0, z < 0.5 ? 170 : 90, lerp(1, 1.6, z));
});
// how far through the chart scene we are, 0 to 1: the line, the water and the flood all share it
const chartTime = t => sg(t, T.chart, T.doors);
const LINE = [[60, 690], [118, 742], [150, 712], [214, 820], [250, 786], [312, 930], [344, 902], [420, 1130]];
const chartPanel = (x, t, p, g) => panel(x, p, () => { // g: how much wider than its final shape
  const q = chartTime(t);
  x.fillStyle = '#fff'; x.fillRect(0, 540, W, 800);
  x.lineWidth = 4; x.strokeStyle = '#d9f0ea';
  for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, 590 + i * 86); x.lineTo(W, 588 + i * 86); x.stroke(); }
  for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(24 + (16 + i * 62) * g, 540); x.lineTo(24 + (14 + i * 62) * g, 1320); x.stroke(); }
  const water = lerp(1330, 1010, eio(sg(q, 0.29, 0.83)));
  wave(x, water, t, W, 1400, 7, SEA.slice(0, 2));
  const k = 0.5 - 0.5 * Math.cos(Math.PI * sg(q, 0.05, 0.75) ** 0.8), pts = partOf(LINE.map(([u, v]) => [24 + (u - 24) * g, v]), k), P = path(pts, false);
  x.lineJoin = 'miter';
  for (const [dx, dy, w, c] of [[5, 7, 34, '#7d1518'], [0, 0, 26, '#e2322b'], [-4, -6, 6, '#ff9a7a']]) at(x, dx, dy, 1, 0, () => { x.lineWidth = w; x.strokeStyle = c; x.stroke(P); });
  if (k > 0.02 && pts.length > 1) {
    const [e, f] = pts.slice(-2).reverse();
    at(x, e[0], e[1], 1, Math.atan2(e[1] - f[1], e[0] - f[0]), () => {
      x.fillStyle = '#7d1518'; x.fill(poly([[-8, -44], [62, 6], [-8, 56]]));
      x.fillStyle = '#e2322b'; x.fill(poly([[-12, -42], [54, 0], [-12, 42]]));
    });
  }
  x.globalAlpha = 0.62; wave(x, water + 26, t + 0.7, W, 1400, 8, [SEA[2]]); x.globalAlpha = 1;
  x.lineJoin = 'round';
});
const doorsPanel = (x, t, p) => panel(x, p, () => {
  put(x, A.wall, 500, 556);
  const swing = t0 => { // drifts open, then slams at t0 and rattles
    const a = 1.12 + 0.05 * Math.sin(t * 3);
    if (t < t0) return a * (1 - ei(sg(t, t0 - 0.16, t0)));
    return 0.1 * Math.exp(-(t - t0) * 9) * Math.abs(Math.sin((t - t0) * 22));
  };
  for (const [X, img, t0, hole, side] of [[540, A.shut, T.shut, '#0d090c', 1], [802, A.sell, T.sell, '#ffe9a3', -1]]) {
    x.fillStyle = '#2b1d30'; x.fillRect(X - 12, 656, 254, 500);
    x.fillStyle = hole; x.fillRect(X, 668, 230, 488);
    hinge(x, img, side > 0 ? X : X + 230, 668, 230, 488, swing(t0), side);
  }
  x.fillStyle = 'rgba(20,12,24,.5)'; x.beginPath(); x.ellipse(782, 1262, 190, 17, 0, 0, 7); x.fill();
  bike(x, PARKED, 780, 1150, 400, flicker(t));
});
function page2(x, t) {
  put(x, A.teal);
  const z = eo(sg(t, T.chart + 0.05, T.chart + 0.32));
  factoryPanel(x, t, mixP(BIG, SMALL, z), z);
  if (t <= T.chart) return;
  const q = chartTime(t), squeeze = eo(sg(t, T.doors + 0.06, T.doors + 0.24)), pour = sg(q, 0.42, 0.62), flood = eo(sg(q, 0.38, 0.92));
  if (pour > 0) { // the losses pour out of the chart ...
    const y1 = lerp(1290, 1960, ei(pour)), r = rng(4);
    x.globalAlpha = 0.92;
    for (let i = 0; i < 11; i++) {
      const u = 24 + (28 + i * 38) * lerp(2.2, 1, squeeze), w = (20 + r() * 26) * lerp(1.7, 1, squeeze);
      x.fillStyle = ['#2f8fc4', '#8fd0ea', '#12659c', '#bfe6f5'][i % 4];
      x.beginPath(); x.moveTo(u, 1270);
      for (let v = 1270; v <= y1; v += 30) x.lineTo(u + w + 6 * Math.sin(v * 0.03 - t * 16 + i), v);
      for (let v = y1; v >= 1270; v -= 30) x.lineTo(u + 5 * Math.sin(v * 0.027 - t * 15 + i * 2), v);
      x.fill();
    }
    x.globalAlpha = 1;
  }
  if (flood > 0) wave(x, lerp(1990, 1610, flood), t, W, H, 15, SEA); // ... and fill the bottom of the page
  at(x, -1100 * slam(t, T.chart), 0, 1, 0, () => chartPanel(x, t, [[24, 626], [lerp(1056, 500, squeeze), lerp(556, 594, squeeze)], [lerp(1056, 462, squeeze), 1290], [24, 1290]], lerp(2.2, 1, squeeze)));
  if (t > T.doors) at(x, 620 * slam(t, T.doors, 0.2), 0, 1, 0, () => doorsPanel(x, t, [[536, 592], [1056, 556], [1056, 1290], [498, 1290]]));
}
const shot2 = (x, t) => { if (!knockDown(x, t, T.drop, pageBike, A.teal, () => factoryPanel(x, t, BIG, 0))) page2(x, t); };

// ---------- SHOT 3: he stands up
function shot3(x, t) {
  put(x, A.yellow);
  const up = cl(back(sg(t, T.rise, T.rise + 0.5)), 0, 1.1), z = 1 + 0.045 * eio(sg(t, T.room, T.shutin));
  const camera = () => { x.translate(540, 930); x.scale(z, z); x.translate(-540, -930); };
  const he = () => man(x, 540, lerp(655, 432, up) + 3 * Math.sin(t * 2), lerp(0.268, 0.41, up), pulse(t, T.room + 0.4, T.room + 0.57) + pulse(t, T.name + 0.65, T.name + 0.83));
  panel(x, [[24, 300], [1056, 262], [1056, 1880], [24, 1880]], () => {
    camera();
    put(x, A.room);
    he();
    // the board looks up, one after another
    const look = i => -0.13 * eo(sg(t, T.rise + 0.12 + i * 0.07, T.rise + 0.5 + i * 0.07)) + 0.012 * Math.sin(t * 1.6 + i * 2);
    [['R3', 214, 800, 0.23], ['L4', 866, 800, 0.23], ['R2', 150, 900, 0.33], ['L1', 932, 905, 0.33], ['R0', 62, 1090, 0.48], ['L5', 1018, 1100, 0.48]].forEach(([id, u, v, k], i) => member2(x, id, u, v, k, id[0] == 'R' ? look(i) : -look(i)));
    put(x, A.table);
  });
  if (up > 0.35) { // his head breaks through the top border
    x.save(); x.beginPath(); x.rect(0, 0, W, 470); x.clip(); camera(); he(); x.restore();
    splinters(x, t, T.rise + 0.17, [532, 285], 384);
  }
  nameCard(x, t, T.name, T.strip + 0.04, 'SIDDHARTHA LAL');
  if (t > T.strip) at(x, 1120 * slam(t, T.strip, 0.2), 0, 1, 0, () => panel(x, [[24, 1012], [1056, 950], [1056, 1262], [24, 1318]], () => {
    skinFill(x); face(x, 540, 1160, lerp(1.46, 1.6, sg(t, T.strip, T.shutin)), { blink: pulse(t, T.strip + 0.4, T.strip + 0.58) });
  }));
}

// ---------- the film
const HITS = [[T.crack1, 16], [T.crack2, 24], [T.drop + 0.2, 26], [T.chart + 0.12, 13], [T.doors + 0.12, 13], [T.shut, 20], [T.sell, 20], [T.rise + 0.17, 14], [T.name + 0.1, 12], [T.strip + 0.1, 10]];
function frame(x, t) {
  shaken(x, t, HITS, () => {
    if (t >= T.shutin) rest(x, t);
    else if (t < T.drop) shot1(x, t);
    else if (t < T.flip) shot2(x, t);
    else shot3(x, t);
    pageTurn(x, t, T.flip, T.room, page2);
  });
  flash(x, t, [T.crack1, T.crack2]);
  if (t < T.fin) caption(x, t);
}

// Everyone in the episode on one sheet, for checking the art.
function castSheet(x) {
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  const portrait = (cx, body, face, shape, extra) => {
    const k = 0.62, [a, y] = mk(540 * 1.5, 900 * 1.5);
    y.setTransform(k, 0, 0, k, 405, 500);
    if (body == nowBody) { body(y); face(y); } else { face(y); body(y); }
    eyes(y, shape);
    extra.forEach(f => f(y));
    edge(a, y, k, 13, 4, YEL, 5, a.width / 2); edge(a, y, k, -12, 3, LAV, 9, a.width / 2);
    x.drawImage(a, cx, 40, 540, 900);
  };
  portrait(0, youngBody, youngFace, YOUNG_EYES, [youngHair]);
  portrait(540, nowBody, nowFace, NOW_EYES, [nowBeard, nowHair]);
  ['R0', 'L1', 'R2', 'R3', 'L4', 'L5'].forEach((id, i) => member2(x, id, 190 + (i % 3) * 350, 1130 + Math.floor(i / 3) * 460, 0.42));
}
