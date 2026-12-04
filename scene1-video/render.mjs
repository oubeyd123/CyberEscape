// Frame-perfect capture of index.html -> MP4.
// Usage:
//   node render.mjs                      full video (ink style, hall.html) -> out/scene1.mp4
//   node render.mjs --page prologue.html --out prologue.mp4   the prologue (before Scene 01)
//   node render.mjs --page story.html --out scene1-illustrated.mp4   pan-over-illustrations version
//   node render.mjs --page index.html --out scene1-lowpoly.mp4   the low-poly 3D version
//   node render.mjs --stills 3,12,29     preview PNGs -> out/still_<t>.png
//   node render.mjs --fps 24 --from 0 --to 20
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]) : 0, a), []));
const OUT = path.join(ROOT, 'out'); fs.mkdirSync(OUT, { recursive: true });
const IMQ = path.join(ROOT, '..', 'scenes', 'imq'); // illustrations, served at /imq/
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const m = u.match(/^\/(imq[12]?)\//);   // /imq/, /imq1/, /imq2/ -> scenes/imq, scenes/imq1, scenes/imq2
  const base = m ? path.join(IMQ, '..', m[1]) : ROOT;
  const p = path.join(base, m ? u.slice(m[0].length) : u);
  if (!p.startsWith(base) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, r));
const url = `http://localhost:${server.address().port}/${args.page || 'hall.html'}?capture=1`;

const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('console', m => m.type() === 'error' && console.error('[page]', m.text()));
page.on('pageerror', e => console.error('[pageerror]', e.message));
await page.goto(url);
await page.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
await page.evaluate(() => document.fonts.ready);
const stage = await page.$('#stage');

const shot = async (t, type = 'jpeg') => {
  await page.evaluate(t => window.renderFrame(t), t);
  return stage.screenshot(type === 'png' ? { type: 'png' } : { type: 'jpeg', quality: 92 });
};

if (args.stills) {
  for (const t of String(args.stills).split(',').map(Number)) {
    fs.writeFileSync(path.join(OUT, `still_${t}.png`), await shot(t, 'png'));
    console.log('still', t);
  }
} else {
  const fps = Number(args.fps || 30);
  const dur = await page.evaluate(() => window.DURATION);
  const swell = await page.evaluate(() => window.SWELL_AT ?? 40);
  const from = Number(args.from || 0), to = Number(args.to || dur);
  const frames = Math.round((to - from) * fps);
  const outFile = path.join(OUT, args.out || 'scene1.mp4');
  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    // ambient soundtrack: filtered brown-noise wind + low electrical hum + slow synth swell
    '-f', 'lavfi', '-i', `anoisesrc=color=brown:amplitude=0.35:duration=${to - from}`,
    '-f', 'lavfi', '-i', `sine=frequency=55:duration=${to - from}`,
    '-f', 'lavfi', '-i', `sine=frequency=110.5:duration=${to - from}`,
    '-filter_complex',
    `[1:a]lowpass=f=380,volume=0.9[w];[2:a]volume=0.10[h];[3:a]volume='0.06*min(1,max(0,(t-${swell - from})/8))':eval=frame,tremolo=f=0.4:d=0.6[s];` +
    `[w][h][s]amix=inputs=3:normalize=0,afade=t=in:d=3,afade=t=out:st=${to - from - 2.5}:d=2.5[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', outFile,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < frames; f++) {
    const buf = await shot(from + f / fps);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) console.log(`frame ${f}/${frames}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('done ->', outFile);
}
await browser.close(); server.close();
