// Local preview server: node serve.mjs  ->  http://localhost:8080
// Serves scene1-video/ at /, scenes/imq/ at /imq/, scenes/imq1/ at /imq1/, scenes/imq2/ at /imq2/, and scenes/*.md at /scenes/, ../fonts/ at /fonts/.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8080);
const MOUNTS = [['/imq/', path.join(ROOT, '..', 'scenes', 'imq')], ['/imq1/', path.join(ROOT, '..', 'scenes', 'imq1')], ['/imq2/', path.join(ROOT, '..', 'scenes', 'imq2')],['/scenes/', path.join(ROOT, '..', 'scenes')], ['/fonts/', path.join(ROOT, '..', 'fonts')], ['/', ROOT]];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp4': 'video/mp4', '.md': 'text/plain; charset=utf-8',
  '.otf': 'font/otf', '.ttf': 'font/ttf', '.woff': 'font/woff', '.woff2': 'font/woff2' };

http.createServer((req, res) => {
  let u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (u === '/') u = '/play.html';
  const [prefix, base] = MOUNTS.find(([p]) => u.startsWith(p));
  const file = path.join(base, u.slice(prefix.length));
  if (!file.startsWith(base) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  const size = fs.statSync(file).size, type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
  if (range) { // video seeking
    const start = range[1] ? +range[1] : 0, end = range[2] ? +range[2] : size - 1;
    res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`Preview: http://localhost:${PORT}`));
