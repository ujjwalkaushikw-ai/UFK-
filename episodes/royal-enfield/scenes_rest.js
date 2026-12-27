// Shots 4 to 15. rest(x, t) draws the page from T.shutin on. Every time hangs on a cue from script.json.

const GRAB = {}; // whole pages kept as pictures while one turns into the next
const grab = (name, f) => { const g = (GRAB[name] = GRAB[name] || mk(W, H)); wipe(g[1]); f(g[1]); return g[0]; };
const BIG8 = [[24, 40], [1056, 40], [1056, 1290], [24, 1290]];
const slab = (x, p, col, a = 1) => { x.globalAlpha = a; x.fillStyle = col; x.fill(poly(p)); x.globalAlpha = 1; };
const oval = (x, u, v, a, b, col, rot = 0) => { x.fillStyle = col; x.beginPath(); x.ellipse(u, v, a, b, rot, 0, 7); x.fill(); };
const mod = (a, n) => ((a % n) + n) % n;
const title = (x, s, y, size, col) => { x.font = font(size); x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = size * 0.2; x.strokeStyle = INK; x.strokeText(s, 543, y + 5); x.strokeText(s, 540, y); x.fillStyle = col; x.fillText(s, 540, y); };
const pop = (x, t, t0, q, f) => { // a panel jumps out of the page
  const k = back(sg(t, t0, t0 + 0.2)), c = middle(q);
  if (t > t0) at(x, c[0], c[1], Math.max(0.01, k), 0, () => { x.translate(-c[0], -c[1]); panel(x, q, f, 9); });
};

function buildRest() {
  buildProps();
  const person = (k, h, f) => { const [a, x] = mk(2400 * k, h * k); x.setTransform(k, 0, 0, k, 1200 * k, 780 * k); f(x); edge(a, x, k, 13, 4, YEL, 5, a.width / 2); edge(a, x, k, -12, 3, LAV, 9, a.width / 2); return { a, k, ox: 1200 * k, oy: 780 * k }; };
  A.old = person(0.8, 2700, x => { nowBody(x); nowFace(x); nowBeard(x); nowHair(x); });
  A.kid = person(0.8, 2400, x => { youngFace(x); youngBody(x); youngHair(x); });
  A.sunset = layer(1900, 1300, x => { // wider than the page, for when the camera is further away
    paleGround(x, 1900, 1300, 'yellow', 31, 0.02, 90); x.translate(410, 0);
    disc(x, 690, 640, 262, '#ffb52e'); disc(x, 690, 640, 236, '#ff9a1f'); disc(x, 690, 640, 200, '#ffb52e');
    for (let i = 0; i < 4; i++) { x.fillStyle = '#fff0a0'; x.fillRect(420, 690 + i * 44, 540, 7 + i * 6); }
    const r = rng(8), p = (a, c, o) => plane(x, r, a, c, o);
    p([[-420, 850], [-100, 874], [260, 838], [620, 860], [1100, 826], [1500, 862], [1500, 960], [-420, 960]], '#c3a7d8', { dir: 0 });
    p([[-420, 930], [1500, 914], [1500, 1320], [-420, 1320]], '#8a5a3a', { dir: 0, amt: 14 });
    for (let i = -9; i < 11; i++) stroke(x, [[540 + i * 40, 930], [540 + i * 130, 1100], [540 + i * 260, 1310]], 16, i % 2 ? '#6d4329' : '#b07a4c', 0.8);
  }, 1.05);
  A.field = layer(W, 420, x => { const r = rng(21); plane(x, r, [[-20, 0], [1100, 0], [1100, 440], [-20, 440]], '#e9dcc0', { dir: 0.04, amt: 16 }); sweep(x, 540, 230, 1500, 330, 0.03, ['#f6eedd', '#d9c39a', '#fff8ea', '#cfc4f0'], 22, 60, 22); }, 1.05);
  A.wed = layer(W, 1400, x => {
    paleGround(x, W, 1400, 'teal', 47, -0.1, 60);
    const r = rng(12), p = (a, c, o) => plane(x, r, a, c, o);
    p([[-20, 940], [200, 830], [420, 900], [700, 790], [960, 880], [1100, 830], [1100, 1110], [-20, 1110]], '#cfc4f0', { dir: 0.2 });
    p([[-20, 1060], [1100, 1050], [1100, 1420], [-20, 1420]], '#5a4a66', { dir: 0, amt: 10 }); p([[-20, 1060], [1100, 1050], [1100, 1078], [-20, 1086]], '#e9c98d', { dir: 0, amt: 8 });
  }, 1.05);
  A.soil = layer(W, 1300, x => {
    const r = rng(77), p = (a, c, o) => plane(x, r, a, c, o), top = [];
    for (let i = 0; i <= 18; i++) top.push([i * 62 - 18, 60 + 34 * Math.sin(i * 1.7) + r() * 34]);
    p([...top, [1100, 1320], [-20, 1320]], '#7a4e34', { dir: 0.2, amt: 16 }); p([...top.map(q => [q[0], q[1] + 90]), [1100, 1320], [-20, 1320]], '#5b3826', { dir: 0.1, amt: 12 }); p([...top.map(q => [q[0], q[1] + 270 + r() * 60]), [1100, 1320], [-20, 1320]], '#42281c', { dir: 0, amt: 8 });
    for (let i = 0; i < 46; i++) { const u = r() * W, v = 150 + r() * 1100, s = 8 + r() * 20; p([[u - s, v], [u - s * 0.3, v - s * 0.7], [u + s, v - s * 0.2], [u + s * 0.5, v + s * 0.6], [u - s * 0.6, v + s * 0.5]], ['#a9764f', '#8d5f40', '#c49a72'][i % 3], { amt: 0 }); }
  }, 1.05);
  A.glow = layer(200, 200, x => { const g = x.createRadialGradient(100, 100, 0, 100, 100, 100); g.addColorStop(0, 'rgba(255,244,190,1)'); g.addColorStop(0.22, 'rgba(255,222,90,.75)'); g.addColorStop(1, 'rgba(255,200,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 200, 200); });
}
const person = (x, who, E, cx, cy, k, blink = 0) => at(x, cx, cy, k / who.k, 0, () => { x.drawImage(who.a, -who.ox, -who.oy); x.scale(who.k, who.k); eyes(x, E, [0, 0], blink); });

// ---------- SHOT 4: the doors slam on the boardroom, then open on blinding light. He walks out alone.
function hall(x, t) {
  put(x, A.yellow);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + t * 0.1, w = 0.085; slab(x, [[540, 560], [540 + 2200 * Math.cos(a - w), 560 + 2200 * Math.sin(a - w)], [540 + 2200 * Math.cos(a + w), 560 + 2200 * Math.sin(a + w)]], '#fff', 0.8); }
  disc(x, 540, 560, 400, '#fff');
  const q = sg(t, T.open4, T.ride + 0.3), s = lerp(0.5, 0.86, q), feet = lerp(1090, 1345, q), step = mod(t * 1.5, 1);
  slab(x, [[540 - 120 * s, feet - 14], [540 + 120 * s, feet - 14], [540 + 420 * s, feet + 760], [540 - 420 * s, feet + 760]], '#5a4a66', 0.34);
  at(x, 540, feet - 10 * s * Math.abs(Math.sin(step * 6.283)), s, 0.008 * Math.sin(step * 6.283), () => { x.translate(-380, -1420); put(x, A.walk[Math.floor(step * 12)]); });
}
const doorway = (x, a) => { hinge(x, A.doorL, 0, 0, 541, H, a, 1, 0.5, 90); hinge(x, A.doorR, W, 0, 541, H, a, -1, 0.5, 90); };
function shot4(x, t) {
  const shut = T.shutin + 0.24;
  if (t < shut) { shot3(x, t); doorway(x, 1.565 * (1 - ei(sg(t, T.shutin, shut)))); return; }
  if (t > T.open4) hall(x, t);
  doorway(x, t < T.open4 ? 0.05 * Math.exp(-(t - shut) * 9) * Math.abs(Math.sin((t - shut) * 24)) : 1.36 * eo(sg(t, T.open4, T.open4 + 0.6)));
}

// ---------- SHOT 5: the red motorcycle rides in and pulls the next page behind it; then the bride
const petals = (x, t, x0, y0, w, h, n, seed) => { const r = rng(seed); for (let i = 0; i < n; i++) { const u = r() * w, v = r(), sp = 0.16 + r() * 0.16, q = mod(v + t * sp, 1), a = r() * 6; oval(x, x0 + mod(u - t * 60 + 30 * Math.sin(t * 2 + a), w), y0 + q * h, 13 + r() * 9, 6 + 5 * Math.abs(Math.sin(t * 3 + a)), [...MARI, '#ff6f91'][i % 5], a + t * 2); } };
const rideOn = (x, t, cx, base, s) => at(x, cx, base + 5 * Math.sin(t * 17) * s, s, 0.008 * Math.sin(t * 6), () => { x.translate(-680, -1286); put(x, A.riderBack); bike(x, 0, 680, 920, 1360, 0.7, 'more'); put(x, A.riderFront); });
function page5(x, t, dx = 0) {
  put(x, A.lavender);
  const w = eio(sg(t, T.bride, T.bride + 0.3));
  panel(x, mixP([[24, 40], [1056, 40], [1056, 1230], [24, 1300]], [[24, 40], [1056, 40], [1056, 724], [24, 806]], w), () => {
    x.save(); x.translate(0, -430 * w); put(x, A.wed); x.restore();
    for (let i = -1; i < 4; i++) { // flowers strung over the road
      const a = mod(i * 420 - t * 210, 2100) - 420, top = 96 - 20 * w;
      for (let j = 0; j < 13; j++) flower(x, a + j * 35, top + 150 * Math.sin((j / 12) * Math.PI) * (1 - 0.35 * w), 19, j + i + 5);
      for (let j = 1; j < 6; j++) flower(x, a, top + j * 34, 17, j);
    }
    for (let i = 0; i < 5; i++) slab(x, ((u, v) => [[u, v], [u + 130, v], [u + 118, v + 13], [u - 12, v + 13]])(mod(i * 300 - t * 900, 1500) - 200, lerp(1200, 716, w)), '#f5f0e4');
    rideOn(x, t, 545 + dx, lerp(1170, 722, w), lerp(0.88, 0.5, w));
    petals(x, t, 0, 0, W, 1320, 44, 61);
  });
  if (t > T.bride) at(x, 1120 * slam(t, T.bride, 0.24), 0, 1, 0, () => panel(x, [[24, 838], [1056, 754], [1056, 1290], [24, 1310]], () => {
    put(x, A.yellow, 0, 300);
    for (let j = 0; j < 27; j++) { const a = Math.PI * (j / 26); flower(x, 540 - 470 * Math.cos(a), 1290 - 440 * Math.sin(a), 30, j); }
    at(x, 540, 1330, 0.86, 0.012 * Math.sin(t * 2), () => put(x, A.bride, -450, -580));
    petals(x, t + 5, 0, 760, W, 560, 24, 62);
  }));
}
function shot5(x, t) {
  const k = sg(t, T.ride, T.ride + 0.5);
  if (k >= 1) return page5(x, t);
  const dx = -1250 * (1 - eo(k)), e = 545 + dx + 560;
  hall(x, t);
  x.save(); x.beginPath(); x.rect(-60, -60, e + 60, H + 120); x.clip(); page5(x, t, dx); x.restore();
  x.fillStyle = INK; x.fillRect(e - 6, -60, 12, H + 120);
}

// ---------- SHOT 6: an engine that won't run, then years of work in six panels
const Q6 = [[[24, 40], [562, 40], [522, 430], [24, 462]], [[584, 40], [1056, 40], [1056, 396], [544, 428]], [[24, 484], [520, 452], [500, 850], [24, 830]], [[542, 450], [1056, 418], [1056, 874], [522, 851]], [[24, 852], [500, 872], [540, 1290], [24, 1290]], [[522, 873], [1056, 896], [1056, 1290], [562, 1290]]];
const puffs = (x, t, u, v, s, n, strong, way = -1) => { for (let i = 0; i < n; i++) { const q = mod(i / n + t * 0.55, 1), R = s * (0.3 + q * 1.1) * strong; x.globalAlpha = 0.9 * (1 - q); const c = u + way * s * 2.2 * q + 14 * Math.sin(i * 3 + t); disc(x, c, v - s * 2.6 * q * q - s * q, R, i % 2 ? '#8a8398' : '#6f6880'); disc(x, c - R * 0.2, v - s * 2.6 * q * q - s * q - R * 0.25, R * 0.6, '#a9a2b8'); } x.globalAlpha = 1; };
const drawn = (x, pts, k, col, w) => { x.lineWidth = w; x.strokeStyle = col; x.stroke(path(partOf(pts, cl(k)), false)); };
const inkBox = (x, p, col) => { slab(x, p, col); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(poly(p)); };
const DO6 = {
  years(x, t) { // a calendar losing its pages
    put(x, A.teal, 0, -200);
    const n = (t - T.grid6 - 0.1) / 0.62, i = cl(Math.floor(n), 0, 5), q = n < 6 ? cl((n - i) * 1.6 - 0.6) : 0, sheet = (y, f) => at(x, 806, 156, 1, 0, () => { x.scale(1, f); inkBox(x, box4(-152, 0, 152, 210), '#fffdf8'); say(x, String(2001 + y), 0, 142, 112); });
    if (i < 5) sheet(i + 1, 1);
    sheet(i, i < 5 ? Math.max(0.02, 1 - ei(q)) : 1);
    inkBox(x, box4(642, 92, 970, 168), '#d8342b'); for (const u of [716, 896]) { disc(x, u, 94, 15, INK); disc(x, u, 94, 8, '#fff'); }
  },
  costs(x, t) { // costs, struck out one by one
    put(x, A.yellow, 0, -100);
    at(x, 262, 650, 1, -0.04, () => {
      inkBox(x, box4(-176, -146, 176, 150), '#fffdf8');
      for (let i = 0; i < 4; i++) {
        const v = -100 + i * 66, k = sg(t, T.costs + 0.08 + i * 0.14, T.costs + 0.24 + i * 0.14);
        slab(x, box4(-146, v - 9, 10 - i * 22, v + 9), '#a897dc'); slab(x, box4(62, v - 15, 62 + 84 * (1 - 0.55 * k), v + 15), '#5a4a66');
        if (k > 0) drawn(x, [[-164, v + 12], [160, v - 12]], k, '#d8342b', 15);
      }
    });
  },
  tech(x, t) { // a drawing of the new engine draws itself
    put(x, A.lavender, 0, -60);
    x.lineWidth = 2.5; x.strokeStyle = '#cfc4f0'; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(520 + i * 38, 400); x.lineTo(520 + i * 38, 900); x.moveTo(500, 420 + i * 34); x.lineTo(1080, 420 + i * 34); x.stroke(); }
    const k = sg(t, T.tech + 0.1, T.tech + 1.2), g = sg(t, T.tech + 0.8, T.tech + 1.1);
    at(x, 740, 650, 0.82, 0, () => {
      drawn(x, [[-110, 40], [-60, -10], [90, -10], [140, 40], [150, 120], [100, 180], [-90, 180], [-140, 120], [-110, 40]], k * 1.6, '#014d7f', 11);
      for (let i = 0; i < 6; i++) drawn(x, [[-72, -28 - i * 26], [92, -28 - i * 26]], k * 6 - i * 0.7 - 1, '#0560a3', 10);
      drawn(x, [[-50, -186], [70, -186], [88, -222], [-68, -222], [-50, -186]], k * 2.4 - 1.2, '#014d7f', 11);
      if (g > 0) at(x, -10, 86, back(g), t * 1.6, () => { gear(x, 0, 0, 62, 10, '#3b8fcb', '#fffdf8'); });
      if (g > 0) at(x, 226, -86, back(g), -t * 2.4, () => { gear(x, 0, 0, 74, 9, '#ffd21f', '#fffdf8'); ring(x, 0, 0, 25, 6, INK); });
    });
  },
  spanner(x, t) { // tightening it up
    put(x, A.teal, 0, 200);
    at(x, 226, 1072, 1, 0, () => {
      const k = t - T.spanner, turn = 0.62 * (eio(cl(k / 0.34)) + eio(cl((k - 0.6) / 0.34)) + eio(cl((k - 1.15) / 0.34))), hexagon = R => Array.from({ length: 6 }, (_, i) => [R * Math.cos(i * 1.0472 + turn), R * Math.sin(i * 1.0472 + turn)]);
      disc(x, 0, 0, 128, '#35455c'); disc(x, 0, -4, 118, '#b6bfcc');
      at(x, 0, 0, 1, turn - 0.35 - 0.62 * (eio(cl((k - 0.36) / 0.22)) + eio(cl((k - 0.96) / 0.2))), () => { inkBox(x, [[40, -34], [330, -30], [330, 30], [40, 34]], '#8ba3b5'); inkBox(x, [[-84, -66], [-10, -104], [76, -70], [92, 0], [76, 70], [-10, 104], [-84, 66]], '#b9d6e2'); });
      inkBox(x, hexagon(66), '#ffd21f'); disc(x, 0, 0, 25, '#c98f1f');
    });
  },
  solid(x, t) { // the headlamp is steady for the first time
    put(x, A.yellow, 0, 400);
    oval(x, 790, 1228, 200, 15, 'rgba(90,74,102,.45)');
    bike(x, PARKED, 780, 1106, 440, 0.55);
    drawn(x, [[930, 990], [966, 1030], [1034, 934]], sg(t, T.solid + 0.3, T.solid + 0.55), INK, 34); drawn(x, [[930, 990], [966, 1030], [1034, 934]], sg(t, T.solid + 0.3, T.solid + 0.55), '#2c8f5e', 20);
  },
};
function page6(x, t) {
  put(x, A.teal);
  const k = eio(sg(t, T.grid6, T.grid6 + 0.3)), P = mixP(BIG8, Q6[0], k), c = middle(P), sick = 1 - sg(t, T.tech, T.solid), cough = t - T.cough;
  panel(x, P, () => {
    put(x, A.yellow, 0, -120);
    const s = lerp(1.06, 0.44, k), j = sick * (0.012 * Math.sin(t * 61) + (cough > 0 ? 0.05 * Math.exp(-cough * 6) * Math.sin(cough * 50) : 0));
    at(x, c[0] - 10 * s, c[1], s, j, () => {
      put(x, A.engine, -480, -450);
      if (sick > 0) puffs(x, t, 330, 330, 120, 9, sick * (cough > 0 && cough < 1 ? 1.5 : 1), 0.4);
      if (cough > 0 && cough < 0.9) for (let i = 0; i < 5; i++) { const a = -0.6 - i * 0.5, v = 700 + i * 90; gear(x, Math.cos(a) * v * cough, Math.sin(a) * v * cough + 1500 * cough * cough - 100, 26, 6, '#35455c', '#fff', cough * 9); }
    });
  });
  pop(x, t, T.grid6 + 0.1, Q6[1], () => DO6.years(x, t));
  pop(x, t, T.costs, Q6[2], () => DO6.costs(x, t));
  pop(x, t, T.tech, Q6[3], () => DO6.tech(x, t));
  pop(x, t, T.spanner, Q6[4], () => DO6.spanner(x, t));
  pop(x, t, T.solid, Q6[5], () => DO6.solid(x, t));
}
function shot6(x, t) {
  const k = sg(t, T.smoke, T.smoke + 0.66); // black smoke swallows the wedding
  k < 0.5 ? page5(x, t) : page6(x, t);
  if (k >= 1) return;
  const r = rng(71);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
    const q = cl(k * 1.5 - (8 - i) * 0.055), R = 270 * Math.sin(Math.PI * q) ** 0.7, u = j * 216 + (i % 2) * 108 - 60 + r() * 60, v = i * 232 + r() * 60 - 40 * q, c = (r() * 3) | 0;
    if (R > 2) { disc(x, u, v, R, ['#6f6880', '#8a8398', '#7c758c'][c]); disc(x, u - R * 0.22, v - R * 0.26, R * 0.56, ['#8a8398', '#a9a2b8', '#978fa6'][c]); }
  }
}

// ---------- SHOT 7: fifteen businesses, and thirteen of them go
const eyes7 = (x, t) => { const c = sg(t, T.crazy, T.crazy + 0.16); skinFill(x); face(x, 540, 690, lerp(1.5, 1.6, sg(t, T.flip6, T.crazy)) + 0.32 * back(c) + 0.05 * sg(t, T.crazy, T.tiles), { blink: pulse(t, T.crazy - 0.3, T.crazy - 0.12), sway: 0.01 * Math.sin(t * 2) }); };
const EYEP = [[24, 40], [1056, 40], [1056, 1230], [24, 1300]];
const cell = i => { const u = 24 + (i % 3) * 348, v = 40 + ((i / 3) | 0) * 254; return box4(u, v, u + 336, v + 244); };
const LEFT = [1, 14, 5, 11, 0, 12, 6, 13, 2, 10, 8, 3], TRACTOR = 4; // the order they go; motorcycle and truck stay
const goneAt = i => (LEFT.includes(i) ? lerp(T.gone, T.last + 0.12, LEFT.indexOf(i) / 11) : 1e9);
const tileArt = (x, i, t) => { const [a, b] = cell(i)[0]; if (i == TRACTOR) return tractorScene(x, t, 0.315, middle(cell(i))); put(x, A.tiles[i], a, b); if (i == 7) { oval(x, a + 170, b + 218, 110, 9, 'rgba(90,74,102,.45)'); bike(x, PARKED, a + 166, b + 126, 280, 0.4); } };
function page15(x, t, skip) {
  put(x, A.yellow);
  const away = eio(sg(t, T.tiles, T.tiles + 0.5));
  if (away < 1) at(x, 540, 665, 1 - away, 0, () => { x.translate(-540, -665); panel(x, EYEP, () => eyes7(x, t)); });
  for (let i = 0; i < 15; i++) {
    const g = t - goneAt(i), q = cell(i), c = middle(q);
    if (i == skip) continue;
    if (g < 0) {
      const nervous = t > T.gone ? 0.02 * Math.sin(t * 40 + i) : 0;
      pop(x, t, T.tiles + 0.05 + ((i * 7) % 15) * 0.045, nervous && i != 7 && i != 9 ? q.map(([u, v]) => [c[0] + (u - c[0]) * Math.cos(nervous) - (v - c[1]) * Math.sin(nervous), c[1] + (u - c[0]) * Math.sin(nervous) + (v - c[1]) * Math.cos(nervous)]) : q, () => tileArt(x, i, t));
    } else if (g < 1) { // breaks into three and falls
      const m = [c[0] + ((i * 53) % 90) - 45, c[1] + ((i * 31) % 60) - 30];
      [[q[0], q[1], m, [q[0][0], c[1]]], [q[1], q[2], [c[0], q[2][1]], m], [[q[0][0], c[1]], m, [c[0], q[2][1]], q[3]]].forEach((p, j) => at(x, m[0] + [-260, 330, -60][j] * g, m[1] + [-420, -260, 60][j] * g + 2700 * g * g, 1, [-2.4, 3, -1.6][j] * g, () => { x.translate(-m[0], -m[1]); panel(x, p, () => put(x, A.tiles[i], ...q[0]), 7); }));
    }
  }
}
function shot7(x, t) {
  if (t >= T.tiles) return page15(x, t);
  if (t >= T.crazy) { put(x, A.yellow); return panel(x, EYEP, () => eyes7(x, t)); }
  const before = grab('six', y => page6(y, T.flip6)), after = grab('eyes', y => eyes7(y, t));
  put(x, A.yellow);
  Q6.forEach((q, i) => {
    const k = eio(sg(t, T.flip6 + i * 0.045, T.flip6 + 0.36 + i * 0.045)), c = middle(q);
    x.save(); x.translate(c[0], 0); x.scale(Math.max(0.01, Math.abs(Math.cos(k * Math.PI))), 1); x.translate(-c[0], 0);
    panel(x, q, () => x.drawImage(k < 0.5 ? before : after, 0, 0));
    x.restore();
  });
}

// ---------- SHOT 8: the tractors were making money. Quiet.
function tractorScene(x, t, zoom, [cx, cy]) { // the camera: zoom, and where the middle of the scene lands
  x.save(); x.translate(cx, cy); x.scale(zoom, zoom); x.translate(-540, -665);
  put(x, A.sunset, -410, 20);
  const go = t - T.tiles, u = 330 + 26 * Math.min(go, 10), v = 1010 + 3 * Math.sin(t * 13);
  oval(x, u + 20, 1146, 350, 22, 'rgba(60,34,30,.4)');
  const coin = (j, front) => { const r = rng(400 + j), k = t - (T.coins + j * 0.06), a = (r() - 0.35) * 420, f = 620 + r() * 420; if (k > 0 && k < 1.5 && (j % 2 == 1) == front) at(x, u + 165 + a * k, v - 270 - f * k + 720 * k * k, 0.62 + r() * 0.3, 0, () => { x.scale(Math.cos(k * 7 + j) * 0.85 + 0.001, 1); put(x, A.coin, -60, -60); }); };
  for (let j = 0; j < 40; j++) coin(j, false);
  at(x, u, v, 0.92, 0, () => {
    x.translate(-400, -400); put(x, A.tractor);
    for (const [w, a, b, R] of [[A.rear, 200, 370, 150], [A.front, 610, 432, 88]]) at(x, a, b, 1, (go * 90) / R, () => put(x, w, -R - 15, -R - 15));
  });
  puffs(x, t * 0.7, u + 165, v - 330, 26, 5, 1);
  for (let j = 0; j < 40; j++) coin(j, true);
  x.restore();
}
function page8(x, t) {
  const k = eio(sg(t, T.tractor, T.tractor + 0.45)), P = mixP(cell(TRACTOR), BIG8, k);
  k < 1 ? page15(x, t, TRACTOR) : put(x, A.yellow);
  panel(x, P, () => tractorScene(x, t, lerp(0.315, 1, k), middle(P)));
}

// ---------- SHOTS 9 to 11: winner and loser, the empty road, and the road becomes a rising line
const P1 = [[24, 40], [1056, 40], [1056, 430], [24, 850]], P2 = [[24, 882], [1056, 462], [1056, 1290], [24, 1290]];
const lampNow = t => lerp(0.3, 0.55, sg(t, T.dark, T.dark + 0.3)) + 0.35 * sg(t, T.climb, T.climb + 1);
const climbing = t => [eio(sg(t, T.climb, T.climb + 1.15)), ei(sg(t, T.surge, T.surge + 0.5))];
const roadY = (u, t) => { const [a, b] = climbing(t), q = Math.max(0, (u + 60) / 1140); return 1010 - 640 * a * q ** 1.7 - 560 * b * q ** 2.4; };
const riderAt = t => { const [a, b] = climbing(t); return 420 + 300 * a + 420 * b; };
const sideRider = (x, t, w, lamp, i = 1, rider = true) => at(x, 0, 0, w / 1360, 0, () => { x.translate(-680, -1252 + 4 * Math.sin(t * 21)); bike(x, i, 680, 920, 1360, lamp, 'more'); if (rider) put(x, A.riderSide); });
function roadScene(x, t, zoom, [cx, cy]) {
  const [a] = climbing(t), u0 = riderAt(t), bx = 420, by = 1010;
  x.save(); x.translate(cx, cy); x.scale(zoom, zoom); x.translate(-lerp(540, bx, sg(zoom, 1, 2.2)), -lerp(665, by - 130, sg(zoom, 1, 2.2)));
  put(x, A.teal, 0, -300); disc(x, 830, 300, 74, '#fff'); disc(x, 830, 300, 60, '#fff0a0');
  x.lineWidth = 4; x.strokeStyle = '#9fd2cc'; x.globalAlpha = a; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(0, 60 + i * 110); x.lineTo(W, 60 + i * 110); x.moveTo(30 + i * 96, 0); x.lineTo(30 + i * 96, 1300); x.stroke(); } x.globalAlpha = 1;
  const hill = (base, h, sp, f, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(-200, 1500); for (let u = -200; u <= 1300; u += 20) x.lineTo(u, base + 560 * a - h * (Math.sin((u + t * sp) * f) + 0.5 * Math.sin((u + t * sp) * f * 2.3 + 1))); x.lineTo(1300, 1500); x.fill(); };
  hill(900, 70, 14, 0.0042, '#e6dffa'); hill(950, 44, 34, 0.007, '#cfc4f0'); put(x, A.field, 0, 1000 + 560 * a);
  const stone = lerp(1280, -260, (t - T.road - 0.25) / 3.1); // a milestone goes by
  if (stone > -200 && stone < 1250) at(x, stone, 1000 + 560 * a, 1.6, 0, () => { inkBox(x, [[-74, 0], [-74, -120], [-60, -166], [-30, -190], [30, -190], [60, -166], [74, -120], [74, 0]], '#fffdf8'); slab(x, [[-71, -112], [-71, -122], [-58, -163], [-29, -187], [29, -187], [58, -163], [71, -122], [71, -112]], '#ffd21f'); say(x, '2007', -4, -36, 58); });
  const line = []; const u1 = u0 + 118; for (let u = -80; u <= u1; u += 14) line.push([u, roadY(u, t)]); line.push([u1, roadY(u1, t)]); // as far as the front wheel
  const ahead = [[u1, roadY(u1, t)], [1300, 1010 + 900 * a]];
  x.lineCap = 'butt';
  if (a < 0.4) { x.lineWidth = 36; x.strokeStyle = '#3a2f45'; x.stroke(path(ahead, false)); }
  x.lineWidth = 42; x.strokeStyle = '#2b2434'; x.stroke(path(line, false)); x.lineWidth = 28; x.strokeStyle = a > 0.02 ? '#2c8f5e' : '#4a3d58'; x.stroke(path(line, false)); x.lineCap = 'round';
  if (a < 0.2) for (let i = 0; i < 8; i++) { x.fillStyle = '#f5f0e4'; x.fillRect(mod(i * 170 - t * 420, 1360) - 160, 1006, 70, 7); }
  x.restore();
  if (zoom > 1.02 || !a) rideRoad(x, t, zoom, cx, cy);
}
// drawn apart, because at the end it leaves the panel
function rideRoad(x, t, zoom = 1, cx = 540, cy = 665) {
  const u = riderAt(t), y = roadY(u, t), slope = Math.atan2(roadY(u + 100, t) - roadY(u - 100, t), 200), [a, b] = climbing(t);
  x.save(); x.translate(cx, cy); x.scale(zoom, zoom); x.translate(-lerp(540, 420, sg(zoom, 1, 2.2)), -lerp(665, 880, sg(zoom, 1, 2.2)));
  const r = rng(5); for (let i = 0; i < 6; i++) { const q = mod(i / 6 + t * 1.3, 1); x.globalAlpha = 0.6 * (1 - q); disc(x, u - 130 - q * 130, y - 16 - q * 40 + r() * 14 + slope * -140, 8 + q * 24, '#d9cdb8'); } x.globalAlpha = 1;
  at(x, u, y - 17, 1 + 0.25 * b, slope * (0.75 + 0.25 * a), () => sideRider(x, t, 330, lampNow(t)));
  x.restore();
}
function page9(x, t) {
  put(x, A.lavender);
  const k = eio(sg(t, T.road, T.road + 0.38)), lift = -1000 * ei(sg(t, T.road, T.road + 0.3)), dark = sg(t, T.dark, T.dark + 0.16);
  if (k < 1) at(x, 0, lift, 1, 0, () => {
    panel(x, P1, () => { tractorScene(x, t, 0.66, [560, 316]); if (dark) { x.fillStyle = `rgba(24,16,44,${0.7 * dark})`; x.fillRect(0, 0, W, 900); } });
    const s = sg(t, T.stamp, T.stamp + 0.14);
    if (s > 0) at(x, 262, 610, lerp(2.6, 1, eo(s)), -0.2, () => { x.globalAlpha = cl(s * 2); x.lineWidth = 16; x.strokeStyle = '#fffdf8'; x.strokeRect(-216, -92, 432, 176); x.fillStyle = '#d8342b'; x.fillRect(-216, -92, 432, 176); x.lineWidth = 8; x.strokeStyle = INK; x.strokeRect(-224, -100, 448, 192); say(x, 'SOLD', -4, 50, 150, '#fffdf8'); x.globalAlpha = 1; });
  });
  const P = mixP(P2, BIG8, k); 
  panel(x, P, () => roadScene(x, t, lerp(2.2, 1, k), mixP([middle(P2)], [[540, 665]], k)[0]));
}
function shot9(x, t) { // the page is cut in two
  page9(x, t);
  const k = (t - T.slice) / 0.42;
  if (k >= 1) return;
  const img = grab('eight', y => page8(y, T.slice)), up = [[-20, -20], [1100, -20], [1100, 428], [-20, 884]], dn = [[-20, 884], [1100, 428], [1100, 1940], [-20, 1940]];
  for (const [p, dx, dy, rot] of [[up, -260, -1300, -0.12], [dn, 260, 1500, 0.1]]) at(x, 540 + dx * ei(k), 665 + dy * ei(k), 1, rot * k, () => { x.translate(-540, -665); x.save(); x.clip(poly(p)); x.drawImage(img, 0, 0); x.restore(); x.lineWidth = 12; x.strokeStyle = '#fff'; x.stroke(path([[-20, 884], [1100, 428]], false)); });
}
function shot11(x, t) {
  put(x, A.lavender);
  const [, b] = climbing(t), top = lerp(0, 300, eio(sg(t, T.climb + 0.7, T.climb + 1.3)));
  panel(x, [[24, 40 + top], [1056, 40 + top * 0.86], [1056, 1290], [24, 1290]], () => roadScene(x, t, 1, [540, 665]));
  rideRoad(x, t);
  splinters(x, t, T.surge + 0.24, [890, 318], 260);
  if (b > 0.2) flash(x, t, [T.surge + 0.24]);
}

// ---------- SHOT 12: headlamps to the horizon
const rowBike = j => { // one small picture for each row, so 150 motorcycles cost almost nothing
  const w = Math.ceil(520 * 0.79 ** j), key = 'row' + j;
  return (A[key] = A[key] || layer(w, w * 0.736, x => x.drawImage(SPRITE.bike[0].img, 0, 0, w, w * 0.736), 1.15));
};
function crowd(x, t) {
  put(x, A.lavender);
  const z = 1 + 0.07 * sg(t, T.sea, T.bury), lens = middle(SPRITE.bike[0].data), all = t - T.lit;
  x.save(); x.translate(540, 420); x.scale(z, z); x.translate(-540, -420);
  for (let i = 0; i < 40; i++) at(x, i * 28, 372 + 5 * Math.sin(i * 2.4), 0.16, 0, () => put(x, A.glow, -100, -100));
  for (let j = 14; j >= 0; j--) {
    const f = 0.79 ** j, a = rowBike(j), w = a.w0, y = 350 + 960 * f - w * 0.7, gap = w * 0.76, n = Math.ceil(W / gap) + 2, on = sg(t, T.sea + 0.35 + j * ((T.lit - T.sea - 0.2) / 15), T.sea + 0.45 + j * ((T.lit - T.sea - 0.2) / 15));
    x.fillStyle = 'rgba(168,151,220,.10)'; x.fillRect(-100, 350 + 960 * f, 1300, 400);
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * gap + 540 + (j % 2 ? gap / 2 : 0) - w / 2, lu = u + (lens[0] / 1360) * w, lv = y + (lens[1] / 1360) * w;
      put(x, a, u, y);
      if (on > 0) { disc(x, lu, lv, w * 0.056 * on, '#fffdf0'); const g = w * (0.34 + (all > 0 ? 0.34 * Math.exp(-all * 5) : 0)) * on; x.drawImage(A.glow, lu - g, lv - g, 2 * g, 2 * g); }
    }
  }
  x.restore();
}
function shot12(x, t) {
  const k = sg(t, T.sea, T.sea + 0.26);
  if (k < 1) { shot11(x, t); disc(x, 940, 250, 2100 * ei(k), '#fff0a0'); disc(x, 940, 250, 1900 * ei(k), '#fffdf0'); return; }
  crowd(x, t);
  x.globalAlpha = 1 - sg(t, T.sea + 0.26, T.sea + 0.66); x.fillStyle = '#fffdf0'; x.fillRect(-60, -60, W + 120, H + 120); x.globalAlpha = 1;
}

// ---------- SHOT 13: nearly buried; then five lanes against one
function buried(x, t) {
  put(x, A.teal);
  const up = back(sg(t, T.dig, T.dig + 0.3)), lvl = lerp(-420, 760, eo(sg(t, T.bury + 0.26, T.bury + 0.7))), d = t - T.dig;
  at(x, 850, 800, 1, 0.22, () => { x.lineWidth = 34; x.strokeStyle = INK; x.stroke(path([[0, -470], [0, 60]], false)); x.lineWidth = 22; x.strokeStyle = '#c98f4f'; x.stroke(path([[0, -470], [0, 60]], false)); inkBox(x, [[-62, -500], [62, -500], [62, -466], [-62, -466]], '#8a5a2a'); });
  bikeTilt(x, 500, 740 - 120 * up, 900, -0.2 + 0.1 * up, d > 0 ? cl(d * 4) : 0.12);
  put(x, A.soil, 0, lvl); x.fillStyle = '#42281c'; x.fillRect(-60, lvl + 1280, W + 120, 1200);
  if (d > 0 && d < 1) { const r = rng(9); for (let i = 0; i < 22; i++) { const a = -0.3 - r() * 2.5, v = 500 + r() * 700, s = 12 + r() * 22; at(x, 500 + (r() - 0.5) * 500 + Math.cos(a) * v * d, lvl + 70 + Math.sin(a) * v * d + 1900 * d * d, 1, d * 8 + i, () => slab(x, [[-s, 0], [0, -s * 0.8], [s, 0], [s * 0.3, s * 0.7]], ['#7a4e34', '#5b3826', '#a9764f'][i % 3])); } }
}
const bikeTilt = (x, cx, cy, w, rot, lamp) => at(x, cx, cy, 1, rot, () => bike(x, PARKED, 0, 0, w, lamp));
const LANE = i => [[24, 40 + i * 210], [1056, 40 + i * 210], [1056, 238 + i * 210], [24, 238 + i * 210]];
function lanes(x, t) {
  for (let i = 0; i < 6; i++) at(x, (i % 2 ? 1 : -1) * 1130 * slam(t, T.lanes + i * 0.06, 0.2), 0, 1, 0, () => panel(x, LANE(i), () => {
    const y = 214 + i * 210, five = i < 5, k = five ? eo(sg(t, T.go + i * 0.07, T.go + 0.55 + i * 0.07)) : eo(sg(t, T.other, T.other + 0.8)), more = eio(sg(t, T.five - 0.1, T.five + 0.4)), p = t - T.five - i * 0.06;
    put(x, five ? A.teal : A.lavender, 0, i * 210 - 420);
    x.fillStyle = five ? '#5a4a66' : '#a49db0'; x.fillRect(0, y - 4, W, 60);
    const creep = eo(sg(t, T.lanes + 0.4 + i * 0.09, T.go + 0.3)); // they roll up to the start while the year is named
    const u = five ? lerp(lerp(-260, 150 + 16 * ((i * 3) % 5), creep), 560 + 24 * ((i * 2) % 5), k) + 220 * more : lerp(-260, 210, k) + 30 * more;
    if (five) for (let j = 0; j < 4; j++) { const q = mod(j / 4 + t * 1.6, 1); x.globalAlpha = 0.7 * (1 - q); disc(x, u - 130 - q * 150, y - 10 - q * 22, 7 + q * 16, '#fff'); } x.globalAlpha = 1;
    at(x, u, y, 1 + (p > 0 && five ? 0.16 * Math.exp(-p * 6) : 0), 0, () => sideRider(x, t + i, 292, five ? 1 : 0.1, five ? 1 : 2, false));
  }));
  const s = sg(t, T.lanes + 0.45, T.lanes + 0.6);
  if (s > 0) at(x, 176, 86, back(s), -0.03, () => { inkBox(x, box4(-136, -34, 136, 34), HI); say(x, '2024 SALES', -2, 15, 42); });
}
function shot13(x, t) {
  if (t < T.bury + 0.3) { const y = lerp(-120, 2120, ei(sg(t, T.bury, T.bury + 0.3))); crowd(x, t); x.fillStyle = '#42281c'; x.fillRect(-60, y - 3400, W + 120, 2200); x.save(); x.scale(1, -1); put(x, A.soil, 0, -y); x.restore(); return; }
  const drop = ei(sg(t, T.lanes, T.lanes + 0.42));
  if (drop) put(x, A.yellow);
  if (drop < 1) at(x, 0, 2000 * drop, 1, 0, () => { buried(x, t); x.fillStyle = '#42281c'; x.fillRect(-60, 1900, W + 120, 60); });
  if (t > T.lanes) lanes(x, t);
}

// ---------- SHOT 14: his face today turns back into the 26-year-old's
const YTOP = [[24, 40], [1056, 40], [1056, 700], [24, 784]];
function page14(x, t) {
  put(x, A.lavender);
  const k = eio(sg(t, T.pull, T.pull + 0.32)), e = lerp(-160, 1240, eio(sg(t, T.young, T.young + 0.6))), cy = lerp(600, 470, k), s = lerp(0.74, 0.8, sg(t, T.now, T.pull)) - 0.14 * k + 0.07 * sg(t, T.pull + 0.2, T.ask);
  panel(x, mixP(BIG8, YTOP, k), () => {
    put(x, A.yellow);
    if (e < 1240) person(x, A.old, NOW_EYES, 540, cy, s, pulse(t, T.now + 0.7, T.now + 0.88));
    if (e > -160) { x.save(); const cut = [[e + 90, -20], [e - 90, 1320]]; x.clip(poly([[-20, -20], ...cut, [-20, 1320]])); put(x, A.teal); person(x, A.kid, YOUNG_EYES, 540, cy, s, pulse(t, T.pull + 0.72, T.pull + 0.9)); x.restore(); x.lineWidth = 14; x.strokeStyle = INK; x.stroke(path(cut, false)); }
  });
  if (t > T.pull) at(x, 0, 720 * slam(t, T.pull, 0.26), 1, 0, () => panel(x, [[24, 816], [1056, 732], [1056, 1290], [24, 1290]], () => {
    put(x, A.lavender, 0, 200);
    const b = sg(t, T.beam, T.beam + 0.12), glow = b + 0.5 * pulse(t, T.beam, T.beam + 0.3);
    oval(x, 470, 1266, 360, 20, 'rgba(90,74,102,.45)');
    if (b) slab(x, [[640, 930], [1240, 700 - 60 * b], [1240, 1290]], '#fff0a0', 0.9 * b);
    bike(x, 0, 460, 1030, 720 + 60 * sg(t, T.pull + 0.2, T.ask), Math.max(b, 0.6 * flicker(t))); // it tries to catch, then does
    if (b) at(x, 655, 925, 2.3 * glow, 0, () => put(x, A.glow, -100, -100));
  }));
}
function shot14(x, t) {
  const k = (t - T.now) / 0.5;
  if (k >= 1) return page14(x, t);
  const a = grab('lanes', y => shot13(y, T.now)), b = grab('now', y => page14(y, t));
  for (let i = 0; i < 9; i++) { const dx = (i % 2 ? 1 : -1) * W * eio(cl(k * 1.35 - i * 0.04)); for (const [img, u] of [[a, dx], [b, dx - Math.sign(dx || 1) * W]]) x.drawImage(img, 0, i * 214, W, 214, u, i * 214, W, 214.5); }
}

// ---------- SHOT 15 and the end card
const cards = (x, t) => [[285, 926, -0.05, '#d8342b', 'SELL', T.cardA], [795, 926, 0.05, '#2c8f5e', 'KEEP', T.cardB]].map(([u, v, rot, col, word, hit], i) => {
  const p = t - hit, big = p > 0 ? 0.16 * Math.exp(-p * 5) : 0, shut = ei(sg(t, T.fin, T.fin + 0.2)), open = eio(sg(t, T.fin + 0.2, T.fin + 0.5));
  const q = mixP([[-228, -330], [228, -330], [228, 330], [-228, 330]], [[-272, -990], [272, -990], [272, 990], [-272, 990]], shut), cx = lerp(u, i ? 812 : 268, shut) + (i ? 1 : -1) * 900 * open;
  at(x, cx, lerp(v, 960, shut), 1 + big, (rot + 0.012 * Math.sin(t * 3 + i)) * (1 - shut), () => { slab(x, q.map(([a, b]) => [a + 12, b + 14]), INK); slab(x, q, col); x.lineWidth = 11; x.strokeStyle = INK; x.stroke(poly(q)); for (const [s, y] of [[word, -10], ['IT', 160]]) { x.font = font(146); x.textAlign = 'center'; x.lineWidth = 24; x.strokeStyle = INK; x.strokeText(s, -5, y); x.fillStyle = '#fffdf8'; x.fillText(s, -5, y); } });
});
function askPage(x, t) {
  put(x, A.teal);
  panel(x, [[24, 40], [1056, 40], [1056, 500], [24, 546]], () => tractorScene(x, t, 0.72, [520, 240]));
  cards(x, t);
}
function endCard(x, t) {
  put(x, A.yellow);
  const q = t - T.fin;
  person(x, A.old, NOW_EYES, 540, 960 - 6 * Math.sin(t * 1.6), 0.56 + 0.012 * q, pulse(t, T.fin + 1.3, T.fin + 1.48));
  [['FOLLOW', 190, 120, '#fff'], ['BUILDING IT BIGG', 330, 106, HI], ['FOR MORE FOUNDER STORIES', 448, 66, '#fff']].forEach(([s, y, size, col], i) => { const k = back(sg(t, T.fin + 0.36 + i * 0.12, T.fin + 0.54 + i * 0.12)); if (k > 0) at(x, 540, y - 30, k, 0, () => { x.translate(-540, 30 - y); title(x, s, y, size, col); }); });
  title(x, 'Dramatized for commentary.', 1500, 38, '#fff');
}
function shot15(x, t) {
  if (t >= T.fin + 0.2) { endCard(x, t); if (t < T.fin + 0.5) cards(x, t); return; }
  const k = sg(t, T.ask, T.ask + 0.36); // the page turns over like a card
  if (k >= 1) return askPage(x, t);
  const img = k < 0.5 ? grab('last', y => page14(y, T.ask)) : grab('ask', y => askPage(y, t));
  put(x, A.lavender);
  x.save(); x.translate(540, 0); x.scale(Math.max(0.01, Math.abs(Math.cos(eio(k) * Math.PI))), 1); x.drawImage(img, -540, 0); x.lineWidth = 12; x.strokeStyle = INK; x.strokeRect(-540, 0, W, H); x.restore();
}

const rest = (x, t) => {
  for (const [end, f] of [[T.ride, shot4], [T.smoke, shot5], [T.flip6, shot6], [T.tractor, shot7], [T.slice, page8], [T.climb, shot9], [T.sea, shot11], [T.bury, shot12], [T.now, shot13], [T.ask, shot14], [1e9, shot15]]) if (t < end) return f(x, t);
};
HITS.push([T.shutin + 0.24, 22], [T.open4 + 0.04, 16], [T.bride + 0.12, 12], [T.cough, 18], [T.costs + 0.1, 9], [T.tech + 0.1, 9], [T.spanner + 0.1, 9], [T.solid + 0.1, 12], [T.crazy + 0.03, 24], ...LEFT.map(i => [goneAt(i), 7]), [T.last + 0.12, 20], [T.stamp + 0.12, 18], [T.surge + 0.24, 20], [T.lit, 22], [T.bury + 0.3, 24], [T.dig, 18], [T.lanes + 0.4, 14], [T.five, 18], [T.pull + 0.14, 12], [T.beam, 16], [T.cardA, 12], [T.cardB, 12], [T.fin + 0.2, 20]);
HITS.sort((a, b) => a[0] - b[0]);
