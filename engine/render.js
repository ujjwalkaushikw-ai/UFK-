// Draws an episode. Normally called by make.py, which prepares the timeline first.
//   node engine/render.js <episode> stills 1.5 3.2 ...   a contact sheet of single moments
//   node engine/render.js <episode> cast                 everyone in the episode on one sheet
//   node engine/render.js <episode> check                draws moments twice, in a different order, and compares them
//   node engine/render.js <episode> film                 the whole film, without sound (silent.tmp.mp4)
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');

const FPS = 30, [, , episode, job, ...args] = process.argv;
const engine = __dirname, folder = path.join(engine, '..', 'episodes', episode || ''), out = path.join(folder, 'build'), cache = path.join(out, 'sprites');
const WORKERS = Math.min(4, os.cpus().length);
const read = (dir, names) => names.map(n => fs.readFileSync(path.join(dir, n), 'utf8')).join('\n');
const timeline = JSON.parse(fs.readFileSync(path.join(out, 'timeline.json'), 'utf8'));
const js = fs.readdirSync(folder).filter(f => f.endsWith('.js')).sort(), scenes = js.filter(f => f.startsWith('scenes')), art = js.filter(f => !scenes.includes(f)); // scenes*.js come last
const code = `const TL = ${JSON.stringify(timeline)};\n` + read(engine, ['paint.js', 'people.js', 'stage.js']) + '\n' + read(folder, [...art, ...scenes]);

// Runs inside the page.
const pageCode = `
  if (typeof SPRITES == 'undefined') window.SPRITES = {};
  const SPRITE = {};
  window.sheet = n => Object.fromEntries(Object.entries(SPRITES).map(([k, s]) => [k, s.n]));
  window.bake = (k, i) => { const [c, data] = SPRITES[k].draw(i); return [c.toDataURL('image/png').split(',')[1], data]; };
  window.setup = async () => {
    await document.fonts.load(font(40));
    const c = document.createElement('canvas').getContext('2d'), wide = f => { c.font = 'italic 900 100px ' + f; return c.measureText('WANTS TO KILL').width; };
    if (wide('"Inter Display",serif') != wide('"Inter Display",monospace')) throw new Error('The caption font is missing. Install "Inter Display" from https://rsms.me/inter and run again.');
    build();
    window.PAGE = mk(W, H);
  };
  window.shot = async (t, type) => {
    const want = t !== 'cast' && typeof spritesAt == 'function' ? spritesAt(t) : [];
    for (const k in SPRITE) for (const i in SPRITE[k]) if (!want.some(w => w[0] == k && w[1] == i)) { SPRITE[k][i].img.close(); delete SPRITE[k][i]; }
    for (const [k, i] of want) if (!(SPRITE[k] ||= {})[i]) {
      const get = async ext => (await fetch('/' + k + '_' + i + ext)).blob();
      SPRITE[k][i] = { img: await createImageBitmap(await get('.png')), data: JSON.parse(await (await get('.json')).text()) };
    }
    const [c, x] = PAGE;
    wipe(x);
    t === 'cast' ? castSheet(x) : frame(x, t);
    return c.toDataURL(type, 1).split(',')[1]; // JPEG at full quality keeps full colour detail
  };`;

async function open(browser) {
  const p = await browser.newPage();
  p.on('pageerror', e => { console.error('Error in the drawing code:', e.message); process.exitCode = 1; });
  await p.route('http://film/**', r => {
    const f = new URL(r.request().url()).pathname;
    return f == '/' ? r.fulfill({ contentType: 'text/html', body: '<body></body>' }) : r.fulfill({ path: path.join(cache, path.basename(f)) });
  });
  await p.goto('http://film/');
  await p.addScriptTag({ content: code + pageCode });
  return p;
}

// Slow drawings are painted once and kept until the code that draws them changes.
async function bakeSprites(browser) {
  const key = crypto.createHash('sha1').update(read(engine, ['paint.js']) + read(folder, art)).digest('hex'), stamp = path.join(cache, 'made-from');
  if (fs.existsSync(stamp) && fs.readFileSync(stamp, 'utf8') == key) return;
  fs.rmSync(cache, { recursive: true, force: true });
  fs.mkdirSync(cache, { recursive: true });
  const todo = [], first = await open(browser);
  for (const [k, n] of Object.entries(await first.evaluate(() => sheet()))) for (let i = 0; i < n; i++) todo.push([k, i]);
  await first.close();
  if (todo.length) console.log(`Painting ${todo.length} slow pictures once ...`);
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    const p = await open(browser);
    for (let job; (job = todo.pop());) {
      const [png, data] = await p.evaluate(([k, i]) => bake(k, i), job), name = path.join(cache, job.join('_'));
      fs.writeFileSync(name + '.png', Buffer.from(png, 'base64'));
      fs.writeFileSync(name + '.json', JSON.stringify(data));
    }
    await p.close();
  }));
  fs.writeFileSync(stamp, key);
}

const ready = async browser => { const p = await open(browser); await p.evaluate(() => setup()); return p; };
const shoot = async (p, t, type = 'image/png') => Buffer.from(await p.evaluate(([t, type]) => shot(t, type), [t, type]), 'base64');

async function stills(browser, times, name = 'stills') {
  const dir = path.join(out, name), sheet = path.join(out, name + '.jpg'), p = await ready(browser), cols = Math.min(6, times.length);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const [i, t] of times.entries()) fs.writeFileSync(path.join(dir, String(i).padStart(2, '0') + '.png'), await shoot(p, t));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, '%02d.png'), '-vf', `scale=${times.length > 1 ? 360 : 1080}:-1:flags=lanczos,tile=${cols}x${Math.ceil(times.length / cols)}:padding=8:color=gray`, '-frames:v', '1', '-q:v', '2', sheet]);
  console.log(sheet);
}

async function check(browser) {
  const { end, cues } = timeline, f = t => Math.round(t * FPS) / FPS;
  const times = [...new Set([0, end - 1 / FPS, ...Object.values(cues).flatMap(c => [c + 0.1, c + 0.5])].map(f))].filter(t => t < end).sort((a, b) => a - b);
  const [a, b] = await Promise.all([ready(browser), ready(browser)]), one = {}, two = {};
  await Promise.all([(async () => { for (const t of times) one[t] = await shoot(a, t); })(), (async () => { for (const t of [...times].reverse()) two[t] = await shoot(b, t); })()]);
  const bad = times.filter(t => !one[t].equals(two[t]));
  if (bad.length) throw new Error(`These moments draw differently each time, so the film would flicker: ${bad.join(', ')} s`);
  console.log(`check: ${times.length} moments drawn twice in different orders, all identical`);
}

// Each worker draws its own stretch straight into its own video file; the stretches are then joined without re-encoding.
async function film(browser) {
  const N = Math.round(timeline.end * FPS), file = path.join(out, 'silent.tmp.mp4'), parts = [];
  fs.rmSync(file, { force: true });
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const from = Math.floor((w * N) / WORKERS), to = Math.floor(((w + 1) * N) / WORKERS), part = (parts[w] = path.join(out, `part${w}.tmp.mp4`)), p = await ready(browser);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-vf', 'scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '15', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', part]);
    let said = '', dead = null;
    ff.stderr.on('data', d => (said += d));
    ff.stdin.on('error', () => {}); // the exit code below tells the real story
    const done = new Promise(r => ff.on('close', code => { dead = code; r(); }));
    ff.on('error', e => { said += e.message; dead = -1; });
    for (let i = from; i < to && dead === null; i++) {
      const jpg = await shoot(p, i / FPS, 'image/jpeg');
      if (!ff.stdin.write(jpg)) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), done]);
    }
    ff.stdin.end();
    await done;
    if (dead !== 0) throw new Error(`ffmpeg stopped while writing ${part}: ${said.trim()}`);
  }));
  const list = path.join(out, 'parts.txt');
  fs.writeFileSync(list, parts.map(p => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', file]);
  const got = +execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', file]);
  if (got != N) throw new Error(`The film has ${got} frames instead of ${N}.`);
  [...parts, list].forEach(f => fs.rmSync(f));
  console.log(`${N} frames, ${timeline.end} s`);
}

(async () => {
  const jobs = { stills: b => stills(b, args.map(Number)), cast: b => stills(b, ['cast'], 'cast'), check, film };
  if (!jobs[job]) throw new Error('Say what to draw: stills, cast, check or film.');
  if (job == 'stills' && (!args.length || args.some(a => !(Number(a) >= 0)))) throw new Error('Give the moments in seconds, for example: stills 1.5 3.2');
  const browser = await chromium.launch();
  try { await bakeSprites(browser); await jobs[job](browser); } finally { await browser.close(); }
})().catch(e => { console.error(e.message.split('\n    at ')[0]); process.exit(1); });
