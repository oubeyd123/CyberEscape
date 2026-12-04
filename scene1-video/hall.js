// Scene 1, "Hall of Years", drawn in the style of the scenes/imq illustrations:
// ink outlines + cross-hatching (post-process), cel shading, hand-drawn canvas textures,
// ornate ruined museum interiors, and Nour (mustard hoodie, backpack) seen from behind.
// Events, dialogue and camera flow follow the first (low-poly) video.
import * as THREE from 'three';

const W = 1280, H = 720;
export const DURATION = 62;

// ---------- helpers ----------
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rand = mulberry32(1337);
const R = (a, b) => a + (b - a) * rand();
const trand = mulberry32(4242); // texture RNG
const TR = (a, b) => a + (b - a) * trand();
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const win = (t, a, b, f = 0.4) => Math.min(ramp(t, a, a + f), 1 - ramp(t, b - f, b));
const INK = '#2a1d12';

const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([48, 125, 235]), 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

function canvasTex(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.userData.ctx = ctx; return t;
}
function crack(ctx, x, y, len, w) {
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  let a = TR(0, Math.PI * 2);
  for (let i = 0; i < len; i++) {
    const nx = x + Math.cos(a) * TR(6, 16), ny = y + Math.sin(a) * TR(6, 16);
    ctx.lineWidth = Math.max(0.6, w * (1 - i / len)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
    if (trand() < 0.18) crack(ctx, nx, ny, Math.floor(len * 0.4), w * 0.6);
    x = nx; y = ny; a += TR(-0.7, 0.7);
  }
}
function blotches(ctx, w, h, n, rgb, amin, amax, rmin, rmax) {
  for (let i = 0; i < n; i++) {
    const x = TR(0, w), y = TR(0, h), r = TR(rmin, rmax);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${TR(amin, amax)})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
}
function hatch(ctx, x0, y0, x1, y1, step, alpha) {
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  ctx.strokeStyle = `rgba(42,29,18,${alpha})`; ctx.lineWidth = 1;
  for (let k = x0 - (y1 - y0); k < x1; k += step) { ctx.beginPath(); ctx.moveTo(k + TR(-1, 1), y1); ctx.lineTo(k + (y1 - y0) + TR(-1, 1), y0); ctx.stroke(); }
  ctx.restore();
}
function moldRect(ctx, x, y, w, h, gold = true) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 1.5; ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
  if (gold) { ctx.strokeStyle = 'rgba(150,115,55,.8)'; ctx.lineWidth = 3; ctx.strokeRect(x + 5, y + 5, w - 10, h - 10); }
  ctx.strokeStyle = INK; ctx.lineWidth = 1; // curl ornaments at corners
  for (const [cx, cy] of [[x + 10, y + 10], [x + w - 10, y + 10], [x + 10, y + h - 10], [x + w - 10, y + h - 10]]) { ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 1.5); ctx.stroke(); }
}

// ---------- textures (hand-drawn look) ----------
function wallTexture(base = [205, 186, 146]) {
  return canvasTex(1024, 1024, (ctx, w, h) => {
    const [r, g, b] = base;
    const gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, `rgb(${r - 30},${g - 30},${b - 30})`); gr.addColorStop(0.4, `rgb(${r},${g},${b})`); gr.addColorStop(1, `rgb(${r - 15},${g - 18},${b - 20})`);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    blotches(ctx, w, h, 260, '110,85,45', 0.04, 0.14, 20, 120);
    blotches(ctx, w, h, 60, '235,220,185', 0.05, 0.12, 20, 80);
    // water stains running down
    for (let i = 0; i < 10; i++) { const x = TR(0, w); const g2 = ctx.createLinearGradient(0, 0, 0, TR(200, 600)); g2.addColorStop(0, 'rgba(90,70,40,.25)'); g2.addColorStop(1, 'rgba(90,70,40,0)'); ctx.fillStyle = g2; ctx.fillRect(x, 0, TR(6, 26), 600); }
    // wainscot (bottom 22%)
    const wy = h * 0.78;
    ctx.fillStyle = `rgba(120,95,60,.35)`; ctx.fillRect(0, wy, w, h - wy);
    moldRect(ctx, 40, wy + 30, w / 2 - 70, h - wy - 60, false); moldRect(ctx, w / 2 + 30, wy + 30, w / 2 - 70, h - wy - 60, false);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(w, wy); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, wy - 10); ctx.lineTo(w, wy - 10); ctx.stroke();
    // big upper panel
    moldRect(ctx, 90, 110, w - 180, wy - 190);
    // cracks
    for (let i = 0; i < 4; i++) crack(ctx, TR(100, w - 100), TR(120, wy - 100), Math.floor(TR(10, 26)), TR(1.5, 3));
    hatch(ctx, 0, h - 60, w, h, 7, 0.35); hatch(ctx, 0, 0, w, 70, 8, 0.25);
    hatch(ctx, 0, wy - 14, w, wy, 5, 0.3);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(w, 2); ctx.stroke();
  }, true);
}
const floorTex = canvasTex(1024, 1024, (ctx, w, h) => {
  ctx.fillStyle = '#7c5a38'; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(Math.PI / 4);
  const s = 181; // diagonal lattice of square parquet tiles
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
    const x = i * s, y = j * s, tone = (i + j) & 1 ? '#8a6640' : '#73512f';
    ctx.fillStyle = tone; ctx.fillRect(x, y, s, s);
    ctx.strokeStyle = 'rgba(60,38,20,.35)'; ctx.lineWidth = 1;
    for (let k = 1; k < 9; k++) { ctx.beginPath(); ctx.moveTo(x + 22, y + k * s / 9); ctx.lineTo(x + s - 22, y + k * s / 9 + TR(-2, 2)); ctx.stroke(); }
    ctx.fillStyle = (i + j) & 1 ? '#6a4a2a' : '#906b44'; ctx.fillRect(x + 22, y + 22, s - 44, s - 44);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(x, y, s, s); ctx.lineWidth = 1.5; ctx.strokeRect(x + 22, y + 22, s - 44, s - 44);
  }
  ctx.restore();
  blotches(ctx, w, h, 140, '200,180,140', 0.06, 0.2, 20, 90); // dust
  blotches(ctx, w, h, 60, '30,20,10', 0.08, 0.2, 10, 50);
  ctx.strokeStyle = 'rgba(230,210,170,.35)'; ctx.lineWidth = 1;
  for (let i = 0; i < 60; i++) { const x = TR(0, w), y = TR(0, h); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + TR(-60, 60), y + TR(-20, 20)); ctx.stroke(); }
}, true);
const vaultTex = canvasTex(1024, 1024, (ctx, w, h) => {
  ctx.fillStyle = '#4d4936'; ctx.fillRect(0, 0, w, h);
  const cw = 256, ch = 256;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = i * cw, y = j * ch;
    ctx.fillStyle = '#5f5a44'; ctx.fillRect(x + 16, y + 16, cw - 32, ch - 32);
    blotches(ctx, cw, ch, 0, '0,0,0', 0, 0, 1, 1);
    // painted fresco clouds
    for (let k = 0; k < 5; k++) { const gx = x + TR(40, cw - 40), gy = y + TR(40, ch - 40), rr = TR(25, 60); const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rr); g.addColorStop(0, 'rgba(140,145,128,.55)'); g.addColorStop(1, 'rgba(140,145,128,0)'); ctx.fillStyle = g; ctx.fillRect(gx - rr, gy - rr, rr * 2, rr * 2); }
    ctx.strokeStyle = '#9c8148'; ctx.lineWidth = 6; ctx.strokeRect(x + 12, y + 12, cw - 24, ch - 24);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(x + 8, y + 8, cw - 16, ch - 16); ctx.lineWidth = 1.5; ctx.strokeRect(x + 18, y + 18, cw - 36, ch - 36);
    ctx.beginPath(); ctx.arc(x + cw / 2, y + ch / 2, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#9c8148'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + cw / 2, y + ch / 2, 28, 0, Math.PI * 2); ctx.stroke();
  }
  blotches(ctx, w, h, 120, '30,25,15', 0.1, 0.3, 20, 100);
  for (let i = 0; i < 6; i++) crack(ctx, TR(0, w), TR(0, h), Math.floor(TR(10, 22)), 2.5);
}, true);
function brassPlate(year, name, scratched = false) {
  return canvasTex(512, 180, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c9a463'); g.addColorStop(0.5, '#a9844a'); g.addColorStop(1, '#7e5f30');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.strokeStyle = '#5a401c'; ctx.lineWidth = 3; ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.fillStyle = '#3a2812'; ctx.textAlign = 'center';
    ctx.font = 'bold 84px Georgia'; ctx.fillText(year, w / 2, 104);
    ctx.font = 'bold 20px Georgia'; ctx.fillText(name, w / 2, 146);
    blotches(ctx, w, h, 40, '60,40,15', 0.1, 0.3, 8, 40);
    if (scratched) { ctx.strokeStyle = 'rgba(40,25,10,.9)'; ctx.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = TR(250, 370), y = TR(30, 110); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + TR(-30, 30), y + TR(-14, 14)); ctx.stroke(); } }
    hatch(ctx, 0, h - 30, w, h, 5, 0.35);
  });
}
const steelDoorTex = canvasTex(512, 1024, (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#6e675b'); g.addColorStop(0.5, '#8a8172'); g.addColorStop(1, '#6a6356');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  blotches(ctx, w, h, 70, '120,60,25', 0.15, 0.4, 10, 50);
  for (let i = 0; i < 26; i++) { const x = TR(0, w), y0 = TR(0, h * 0.7); const gg = ctx.createLinearGradient(0, y0, 0, y0 + TR(80, 300)); gg.addColorStop(0, 'rgba(130,60,25,.6)'); gg.addColorStop(1, 'rgba(130,60,25,0)'); ctx.fillStyle = gg; ctx.fillRect(x, y0, TR(3, 9), 300); }
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(30, 30, w - 60, h - 60); ctx.lineWidth = 2; ctx.strokeRect(46, 46, w - 92, h - 92);
  for (const y of [h * 0.33, h * 0.66]) { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(w - 30, y); ctx.stroke(); }
  for (let y = 40; y < h - 20; y += 44) for (const x of [38, w - 38]) { ctx.fillStyle = '#4c463d'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = 'rgba(230,220,200,.6)'; ctx.fillRect(x - 3, y - 4, 2, 2); }
  for (let x = 80; x < w - 60; x += 44) for (const y of [38, h - 38, h * 0.33, h * 0.66]) { ctx.fillStyle = '#4c463d'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.strokeStyle = 'rgba(230,220,200,.45)'; ctx.lineWidth = 1; // scratches from 50 years of tools
  for (let i = 0; i < 90; i++) { const x = TR(40, w - 40), y = TR(40, h - 40); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + TR(-40, 40), y + TR(-12, 12)); ctx.stroke(); }
  hatch(ctx, 0, h - 120, w, h, 6, 0.35); hatch(ctx, 0, 0, 40, h, 6, 0.3); hatch(ctx, w - 40, 0, w, h, 6, 0.3);
});
const woodDoorTex = canvasTex(256, 512, (ctx, w, h) => {
  ctx.fillStyle = '#5a4128'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(30,18,8,.4)'; for (let x = 0; x < w; x += 6) { ctx.beginPath(); ctx.moveTo(x + TR(-2, 2), 0); ctx.lineTo(x + TR(-2, 2), h); ctx.stroke(); }
  moldRect(ctx, 24, 24, w - 48, h * 0.45, false); moldRect(ctx, 24, h * 0.52, w - 48, h * 0.42, false);
  blotches(ctx, w, h, 30, '20,10,0', 0.1, 0.3, 10, 40);
});
function infoBoard(lines) {
  return canvasTex(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#5a4128'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e2d3b0'; ctx.fillRect(22, 22, w - 44, h - 44);
    blotches(ctx, w, h, 40, '140,110,60', 0.08, 0.2, 10, 60);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(3, 3, w - 6, h - 6); ctx.lineWidth = 2; ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.fillStyle = '#2b1e12'; ctx.textAlign = 'center';
    ctx.font = 'bold 30px Georgia'; ctx.fillText(lines[0], w / 2, 78);
    ctx.font = 'italic 25px Georgia'; lines.slice(1).forEach((l, i) => ctx.fillText(l, w / 2, 140 + i * 36));
    ctx.strokeStyle = 'rgba(43,30,18,.5)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(70, 240 + i * 16); ctx.lineTo(w - 70 - TR(0, 120), 240 + i * 16); ctx.stroke(); }
  });
}
function paintingTex(seed) {
  return canvasTex(256, 192, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6d6a52'); g.addColorStop(0.6, '#3e3a2a'); g.addColorStop(1, '#2a2519'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2b281c'; ctx.beginPath(); ctx.moveTo(0, h * 0.7); for (let x = 0; x <= w; x += 16) ctx.lineTo(x, h * (0.55 + 0.15 * Math.sin(x * 0.03 + seed))); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    blotches(ctx, w, h, 12, '170,160,120', 0.1, 0.25, 10, 40);
    if (seed % 3 === 0) { ctx.fillStyle = '#120d08'; ctx.beginPath(); ctx.moveTo(w * 0.3, 0); ctx.lineTo(w * 0.7, h * 0.6); ctx.lineTo(w * 0.45, h); ctx.lineTo(w * 0.2, h * 0.3); ctx.fill(); } // torn canvas
    hatch(ctx, 0, h * 0.6, w, h, 5, 0.4);
  });
}

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const BG = new THREE.Color(0x1c160e);
scene.background = BG;
scene.fog = new THREE.FogExp2(0x231c12, 0.034);
const camera = new THREE.PerspectiveCamera(58, W / H, 0.05, 120);
scene.add(new THREE.HemisphereLight(0xf2e6cc, 0x3a2c18, 0.8));

const noOutline = []; // hidden in the normal pass (transparent / particles / lines)

// ---------- corridor ----------
const HW = 3, HT = 4.4, Z0 = 6, ZEND = -53, DW = 1.8, DH = 2.8;
const DOORS = [
  { z: -8, s: -1, year: '2033', name: 'L’ANNÉE DE L’ASSISTANT', kind: 'assistant', slab: 'floor' },
  { z: -16, s: 1, year: '2034', name: 'L’ANNÉE DU VERROU', kind: 'lock', slab: 'floor' },
  { z: -24, s: -1, year: '2035', name: 'L’ANNÉE DE L’ESSAIM', kind: 'swarm', slab: 'none' },
  { z: -32, s: 1, year: '2036', name: 'L’ANNÉE DU MIROIR', kind: 'covered', slab: 'hang' },
  { z: -38, s: -1, year: '2037', name: 'L’ANNÉE DU NUAGE', kind: 'covered', slab: 'floor' },
  { z: -44, s: 1, year: '2038', name: 'L’ANNÉE DU SILENCE', kind: 'covered', slab: 'hang' },
];
const LEN = Z0 - ZEND, ZMID = (Z0 + ZEND) / 2;

const floorT = floorTex.clone(); floorT.repeat.set(2 * HW / 2, LEN / 2); floorT.needsUpdate = true;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * HW, LEN), toon(0xffffff, { map: floorT }));
floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, ZMID); scene.add(floor);
// barrel vault
const vT = vaultTex.clone(); vT.repeat.set(LEN / 4, 2); vT.needsUpdate = true;
const vault = new THREE.Mesh(new THREE.CylinderGeometry(HW, HW, LEN, 24, 1, true, -Math.PI / 2, Math.PI), toon(0xffffff, { map: vT, side: THREE.BackSide }));
vault.rotation.x = -Math.PI / 2; vault.position.set(0, HT, ZMID); scene.add(vault);
// vault ribs
const goldM = toon(0xa98a4c), darkTrim = toon(0x3d2f20), plasterTrim = toon(0xcdb68a);
for (let z = Z0 - 3; z > ZEND; z -= 6) {
  const rib = new THREE.Mesh(new THREE.TorusGeometry(HW - 0.05, 0.12, 5, 20, Math.PI), goldM); rib.position.set(0, HT, z); scene.add(rib);
}
// broken floor planks
for (const [x, z] of [[0.6, -11], [-0.9, -27], [0.4, -41]]) {
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshBasicMaterial({ color: 0x120c06 })); hole.rotation.x = -Math.PI / 2; hole.rotation.z = R(-0.4, 0.4); hole.position.set(x, 0.004, z); scene.add(hole);
  for (let i = 0; i < 3; i++) { const p = box(0.12, 0.03, 0.7, toon(0x7a5532)); p.position.set(x + R(-0.4, 0.4), 0.06, z + R(-0.3, 0.3)); p.rotation.set(R(-0.4, 0.4), R(0, 3), R(-0.3, 0.3)); scene.add(p); }
}

const wallBase = wallTexture();
const wallMat = len => { const t = wallBase.clone(); t.repeat.set(len / 4, 1); t.needsUpdate = true; return toon(0xffffff, { map: t }); };
for (const s of [-1, 1]) {
  const x = s * HW;
  const ds = DOORS.filter(d => d.s === s).map(d => d.z).sort((a, b) => b - a);
  let zTop = Z0; const segs = [];
  for (const dz of ds) { segs.push([zTop, dz + DW / 2]); zTop = dz - DW / 2; }
  segs.push([zTop, ZEND]);
  for (const [a, b] of segs) {
    const len = a - b; if (len <= 0.01) continue;
    const wl = box(0.3, HT, len, wallMat(len)); wl.position.set(x + s * 0.15, HT / 2, (a + b) / 2); scene.add(wl);
  }
  // cornice along the top
  const co = box(0.3, 0.22, LEN, goldM); co.position.set(x - s * 0.08, HT - 0.1, ZMID); scene.add(co);
  const co2 = box(0.18, 0.1, LEN, darkTrim); co2.position.set(x - s * 0.12, HT - 0.28, ZMID); scene.add(co2);
  const base = box(0.08, 0.18, LEN, darkTrim); base.position.set(x - s * 0.02, 0.09, ZMID); scene.add(base);
  for (const dz of ds) {
    const l = box(0.3, HT - DH, DW, wallMat(DW)); l.position.set(x + s * 0.15, DH + (HT - DH) / 2, dz); scene.add(l);
    // ornate frame + pediment
    for (const e of [-1, 1]) { const f = box(0.36, DH + 0.1, 0.16, plasterTrim); f.position.set(x + s * 0.1, DH / 2, dz + e * (DW / 2 + 0.06)); scene.add(f); }
    const fh = box(0.36, 0.16, DW + 0.3, plasterTrim); fh.position.set(x + s * 0.1, DH + 0.08, dz); scene.add(fh);
    const ped = box(0.3, 0.1, DW + 0.6, goldM); ped.position.set(x - s * 0.02, DH + 0.95, dz); scene.add(ped);
    for (const e of [-1, 1]) { const sc = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 5, 10, Math.PI * 1.4), goldM); sc.position.set(x - s * 0.05, DH + 0.8, dz + e * (DW / 2 + 0.2)); sc.rotation.y = Math.PI / 2; scene.add(sc); }
  }
  // pilasters + paintings between doors
  for (let z = Z0 - 2; z > ZEND + 1.5; z -= 4) {
    if (ds.some(dz => Math.abs(dz - z) < 1.7)) continue;
    const p = box(0.2, HT - 0.3, 0.5, plasterTrim); p.position.set(x - s * 0.08, (HT - 0.3) / 2, z); scene.add(p);
    const cap = box(0.28, 0.18, 0.62, goldM); cap.position.set(x - s * 0.1, HT - 0.45, z); scene.add(cap);
  }
  for (let z = Z0 - 4; z > ZEND + 3; z -= 4) {
    if (ds.some(dz => Math.abs(dz - z) < 2.2) || rand() < 0.3) continue;
    const g = new THREE.Group(); g.position.set(x - s * 0.06, R(1.9, 2.3), z); g.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.rotation.z = R(-0.08, 0.08);
    const pw = R(1.0, 1.5), ph = pw * 0.75;
    const cv = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), toon(0xffffff, { map: paintingTex(Math.floor(R(0, 9))) })); g.add(cv);
    for (const [fw, fh2, fx, fy] of [[pw + 0.2, 0.1, 0, ph / 2], [pw + 0.2, 0.1, 0, -ph / 2], [0.1, ph, -pw / 2, 0], [0.1, ph, pw / 2, 0]]) { const fr = box(fw, fh2, 0.08, goldM); fr.position.set(fx, fy, 0.02); g.add(fr); }
    scene.add(g);
  }
}
// brass year plates
for (const d of DOORS) {
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.53), toon(0xffffff, { map: brassPlate(d.year, d.name) }));
  pl.position.set(d.s * (HW - 0.04), DH + 0.45, d.z); pl.rotation.y = d.s > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(pl);
}

// ---------- rooms & exhibits ----------
const roomLights = [];
const flickers = [];
const roomWall = wallTexture([196, 178, 140]);
for (const d of DOORS) {
  const cx = d.s * (HW + 3);
  const rt = roomWall.clone(); rt.repeat.set(1.5, 1); rt.needsUpdate = true;
  const room = new THREE.Mesh(new THREE.BoxGeometry(6, HT, 6), toon(0xffffff, { map: rt, side: THREE.BackSide }));
  room.position.set(cx, HT / 2, d.z); scene.add(room);
  const rft = floorTex.clone(); rft.repeat.set(3, 3); rft.needsUpdate = true;
  const rf = new THREE.Mesh(new THREE.PlaneGeometry(5.95, 5.95), toon(0xffffff, { map: rft })); rf.rotation.x = -Math.PI / 2; rf.position.set(cx, 0.01, d.z); scene.add(rf);
  const L = new THREE.PointLight(0xffe6c0, d.kind === 'covered' ? 5 : 9, 9, 1.4); L.position.set(cx, 3.6, d.z + 0.4); scene.add(L);
  roomLights.push({ L, base: L.intensity, seed: d.z });
  // pendant lamp in each room
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.25, 10, 1, true), toon(0x8c8f86, { side: THREE.DoubleSide })); shade.position.set(cx, 3.75, d.z + 0.4); scene.add(shade);

  if (d.slab === 'hang') {
    const piv = new THREE.Group(); piv.position.set(d.s * HW, 0, d.z - DW / 2);
    const sl = box(0.07, DH - 0.05, DW * 0.95, toon(0xffffff, { map: woodDoorTex })); sl.position.set(0, DH / 2, DW * 0.475); piv.add(sl);
    piv.rotation.y = d.s * 1.35; scene.add(piv);
  } else if (d.slab === 'floor') {
    const sl = box(DW * 0.95, 0.07, DH * 0.9, toon(0xffffff, { map: woodDoorTex })); sl.position.set(d.s * (HW - 1.45), 0.05, d.z + 0.25); sl.rotation.y = 0.35; sl.rotation.z = d.s * 0.05; scene.add(sl);
  }

  // info board on an easel, near the back wall
  const board = (lines) => {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.94), toon(0xffffff, { map: infoBoard(lines) })); b.position.y = 1.35; b.rotation.x = -0.2; g.add(b);
    const leg = box(0.06, 1.1, 0.06, darkTrim); leg.position.set(0, 0.55, -0.12); g.add(leg);
    g.position.set(cx + d.s * 2.3, 0, d.z + 1.6); g.rotation.y = d.s > 0 ? -Math.PI / 2 - 0.35 : Math.PI / 2 + 0.35; scene.add(g);
  };

  if (d.kind === 'assistant') {
    board(['2033 · TERMINAL IA PERSONNEL', '« Nos assistants savaient tout', 'de nous. Nous n’avons jamais', 'demandé ce dont ils se souvenaient. »']);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 1.0, 10), toon(0xd8ccb4)); ped.position.set(cx, 0.5, d.z - 0.4); scene.add(ped);
    const pedTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 10), goldM); pedTop.position.set(cx, 1.02, d.z - 0.4); scene.add(pedTop);
    // gutted retro terminal
    const term = new THREE.Group(); term.position.set(cx, 1.06, d.z - 0.4); term.rotation.y = d.s * 0.4;
    term.add(Object.assign(box(0.6, 0.12, 0.45, toon(0x8b8f88)), {}));
    const mon = box(0.55, 0.42, 0.35, toon(0x9a9d93)); mon.position.set(0, 0.32, -0.05); mon.rotation.x = -0.1; term.add(mon);
    const hole = box(0.4, 0.28, 0.05, new THREE.MeshBasicMaterial({ color: 0x0b0806 })); hole.position.set(0, 0.33, 0.13); hole.rotation.x = -0.1; term.add(hole);
    for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, R(0.4, 0.8), 5), toon(0x2a2a2a)); c.position.set(R(-0.15, 0.15), 0.05, 0.22); c.rotation.set(R(0.8, 1.4), 0, R(-0.6, 0.6)); term.add(c); }
    scene.add(term);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.3, 1.1, 1.3)), new THREE.LineBasicMaterial({ color: 0x2a1d12 }));
    edges.position.set(cx, 1.62, d.z - 0.4); edges.rotation.z = 0.1; scene.add(edges); noOutline.push(edges);
    const glassM = new THREE.MeshBasicMaterial({ color: 0xcfe8e6, transparent: true, opacity: 0.55 });
    for (let i = 0; i < 40; i++) { const sh = new THREE.Mesh(new THREE.TetrahedronGeometry(R(0.04, 0.12)), glassM); sh.position.set(cx + R(-2, 2), 0.03, d.z + R(-2, 2.4)); sh.rotation.set(R(0, 3), R(0, 3), R(0, 3)); scene.add(sh); }
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 1.2, 8), toon(0xd8ccb4)); top.rotation.z = Math.PI / 2; top.rotation.y = 0.6; top.position.set(cx - d.s * 1.1, 0.35, d.z + 1.2); scene.add(top);
  } else if (d.kind === 'lock') {
    board(['2034 · SÉCURITÉ BIOMÉTRIQUE', '« Votre corps est votre mot de passe.', 'Plus rien ne peut être volé. »']);
    const backX = d.s * (HW + 6) - d.s * 0.03;
    const panelM = toon(0x8c8f86), screenOff = new THREE.MeshBasicMaterial({ color: 0x15130f });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      const k = r * 6 + c; if (k === 2 || k === 9 || k === 16) continue;
      const g = new THREE.Group();
      g.add(box(0.12, 0.62, 0.52, panelM));
      const sc = box(0.02, 0.3, 0.38, screenOff); sc.position.set(-d.s * 0.07, 0.08, 0); g.add(sc);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 4, 10), goldM); ring.position.set(-d.s * 0.07, -0.18, 0); ring.rotation.y = Math.PI / 2; g.add(ring);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 5, 4), new THREE.MeshBasicMaterial({ color: k % 4 === 0 ? 0xff3322 : 0x441010 }));
      led.position.set(-d.s * 0.08, -0.18, 0.17); g.add(led);
      if (k % 4 === 0) flickers.push({ obj: led.material.color, fn: t => hash(Math.floor(t * 2) + k) > 0.4 ? 1 : 0.15 });
      g.position.set(backX - d.s * 0.07, 0.9 + r * 0.85, d.z - 2.0 + c * 0.75); g.rotation.x = R(-0.08, 0.08); scene.add(g);
    }
    for (let i = 0; i < 5; i++) { const g = box(0.12, 0.62, 0.52, panelM); g.position.set(cx + d.s * R(0.5, 2.2), 0.08, d.z + R(-2.3, 2.3)); g.rotation.set(Math.PI / 2, R(0, 3), 0); scene.add(g); }
  } else if (d.kind === 'swarm') {
    board(['2035 · ESSAIM DE LIVRAISON', '« Tout, partout,', 'en onze minutes. »']);
    // drones like the one in the illustrations: body, 4 arms, rotors, landing legs
    const N = 70, bodyM = toon(0x5d6064), armM = toon(0x3a3c3f), rotM = toon(0x8f9396);
    const bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.1, 0.24), bodyM, N);
    const arms = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.03, 0.04), armM, N * 2);
    const rotors = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 8), rotM, N * 4);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < N; i++) {
      const spill = i < 10;
      const px = spill ? d.s * R(HW - 1.4, HW + 0.8) : cx + R(-2.6, 2.6), pz = d.z + (spill ? R(-1.1, 1.1) : R(-2.6, 2.6));
      const tipped = rand() < 0.35;
      e.set(tipped ? R(0.6, 1.4) : R(-0.15, 0.15), R(0, 6.28), tipped ? R(-0.3, 0.3) : R(-0.15, 0.15)); q.setFromEuler(e);
      const pos = new THREE.Vector3(px, tipped ? 0.18 : 0.09, pz);
      m4.compose(pos, q, one); bodies.setMatrixAt(i, m4);
      for (let k = 0; k < 2; k++) { const qa = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4 + k * Math.PI / 2)); m4.compose(pos.clone().add(new THREE.Vector3(0, 0.03, 0).applyQuaternion(q)), qa, one); arms.setMatrixAt(i * 2 + k, m4); }
      for (let k = 0; k < 4; k++) { const off = new THREE.Vector3(Math.cos(Math.PI / 4 + k * Math.PI / 2) * 0.29, 0.06, Math.sin(Math.PI / 4 + k * Math.PI / 2) * 0.29).applyQuaternion(q).add(pos); m4.compose(off, q, one); rotors.setMatrixAt(i * 4 + k, m4); }
    }
    scene.add(bodies, arms, rotors);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ color: 0x55ff99, fog: false }));
    scr.rotation.x = -Math.PI / 2; scr.position.set(d.s * (HW + 1.1), 0.16, d.z + 0.3); scene.add(scr);
    const sb = box(0.34, 0.1, 0.24, bodyM); sb.position.set(d.s * (HW + 1.1), 0.09, d.z + 0.3); scene.add(sb);
    const gl = new THREE.PointLight(0x55ff99, 1.5, 2, 2); gl.position.set(d.s * (HW + 1.1), 0.4, d.z + 0.3); scene.add(gl);
    flickers.push({ obj: scr.material.color, fn: t => hash(Math.floor(t * 14)) > 0.35 ? 1 : 0.1, light: gl });
  } else {
    const clothM = toon(0xe0d6c2);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(R(0.6, 0.9), 1), clothM); c.scale.set(1, R(1.1, 1.6), 1); c.position.set(cx + R(-1.6, 1.6), 0.6, d.z + R(-1.8, 1.8)); c.rotation.y = R(0, 3); scene.add(c); }
  }
}

// ---------- the sealed door ----------
const endWall = box(2 * HW, HT, 0.3, wallMat(2 * HW)); endWall.position.set(0, HT / 2, ZEND - 0.15); scene.add(endWall);
const endVault = new THREE.Mesh(new THREE.CircleGeometry(HW, 24, 0, Math.PI), toon(0xffffff, { map: wallBase })); endVault.position.set(0, HT, ZEND - 0.01); scene.add(endVault);
const frameM = toon(0x4a4038);
const fr = box(3.0, 3.5, 0.24, frameM); fr.position.set(0, 1.75, ZEND + 0.05); scene.add(fr);
for (const e of [-1, 1]) { const half = box(1.3, 3.2, 0.2, toon(0xffffff, { map: steelDoorTex })); half.position.set(e * 0.66, 1.62, ZEND + 0.2); scene.add(half); }
const seam = box(0.03, 3.2, 0.04, new THREE.MeshBasicMaterial({ color: 0x46e1ff, fog: false })); seam.position.set(0, 1.62, ZEND + 0.31); scene.add(seam); // faint light leaking through the gap
const handle = box(0.06, 0.5, 0.06, toon(0x9a8a70)); handle.position.set(0.18, 1.5, ZEND + 0.34); scene.add(handle);
const cyan = new THREE.PointLight(0x46e1ff, 3, 6, 1.6); cyan.position.set(0, 1.6, ZEND + 0.8); scene.add(cyan);
const restrictedPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.6), toon(0xffffff, { map: brassPlate('20██', 'EXPOSITION RESTREINTE', true) }));
restrictedPlate.position.set(0, 3.85, ZEND + 0.02); scene.add(restrictedPlate);
// scars: scorch marks, bullet holes, pry bar, drill bit
const scorchTex = canvasTex(256, 256, (ctx, w, h) => {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(20,12,6,.95)'); g.addColorStop(0.5, 'rgba(30,20,10,.6)'); g.addColorStop(1, 'rgba(30,20,10,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(20,12,6,.35)'; ctx.lineWidth = 1.5; for (let i = 0; i < 14; i++) { const a = TR(0, 6.28), r0 = TR(30, 60); ctx.beginPath(); ctx.moveTo(w / 2 + Math.cos(a) * r0, h / 2 + Math.sin(a) * r0); ctx.lineTo(w / 2 + Math.cos(a) * (r0 + TR(20, 60)), h / 2 + Math.sin(a) * (r0 + TR(20, 60))); ctx.stroke(); }
});
const scorchM = new THREE.MeshBasicMaterial({ map: scorchTex, transparent: true, depthWrite: false });
for (let i = 0; i < 12; i++) {
  const s = R(0.5, 1.2); const c = new THREE.Mesh(new THREE.PlaneGeometry(s, s), scorchM);
  let x = R(-2.8, 2.8); if (Math.abs(x) < 1.6) x = Math.sign(x || 1) * R(1.6, 2.8);
  c.position.set(x, R(0.3, 3.6), ZEND + 0.006 + i * 0.0005); c.rotation.z = R(0, 3); scene.add(c); noOutline.push(c);
}
for (let i = 0; i < 18; i++) { const c = new THREE.Mesh(new THREE.CircleGeometry(R(0.025, 0.045), 6), new THREE.MeshBasicMaterial({ color: 0x0a0704 })); c.position.set((rand() < 0.5 ? -1 : 1) * R(1.55, 2.6), R(0.4, 3.3), ZEND + 0.01); scene.add(c); }
const drill = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.6, 6), toon(0x9a9a94)); drill.rotation.x = -Math.PI / 2 - 0.25; drill.rotation.z = 0.35; drill.position.set(1.45, 1.15, ZEND + 0.45); scene.add(drill);
const pry = box(0.045, 0.95, 0.045, toon(0x7a2a1a)); pry.position.set(-1.85, 0.47, ZEND + 0.45); pry.rotation.z = 0.22; pry.rotation.x = -0.3; scene.add(pry);
for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.06, 0.18), 0), toon(0xcdb68a)); r.position.set(R(-2.7, 2.7), 0.05, ZEND + R(0.4, 1.6)); r.rotation.set(R(0, 3), R(0, 3), R(0, 3)); scene.add(r); }

// keypad (red display, like the illustration)
const kp = new THREE.Group(); kp.position.set(2.15, 1.4, ZEND + 0.08); scene.add(kp);
kp.add(box(0.62, 0.95, 0.14, toon(0x6e675b)));
const termTex = canvasTex(640, 400, () => {});
const termScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.31), new THREE.MeshBasicMaterial({ map: termTex, fog: false }));
termScreen.position.set(0, 0.22, 0.075); kp.add(termScreen);
const keyM = toon(0xb9ad94);
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const k = box(0.12, 0.07, 0.03, keyM); k.position.set(-0.14 + c * 0.14, -0.08 - r * 0.09, 0.08); kp.add(k); }
const kpLight = new THREE.PointLight(0xff4a30, 1.4, 2.2, 2); kpLight.position.set(2.15, 1.65, ZEND + 0.6); scene.add(kpLight);
function drawTerminal(t) {
  const ctx = termTex.userData.ctx, w = 640, h = 400;
  ctx.fillStyle = '#140504'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#ff5a40'; ctx.lineWidth = 4; ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.fillStyle = '#ff6a4e'; ctx.font = 'bold 32px Consolas'; ctx.fillText('EXPOSITION RESTREINTE', 44, 80);
  ctx.font = '26px Consolas'; ctx.fillText('ANNÉE 20██ · ACCÈS AUTORISÉ SEULEMENT', 44, 122);
  ctx.fillStyle = '#ffc2b2'; ctx.font = 'bold 34px Consolas'; ctx.fillText('MOT DE PASSE : ' + (Math.floor(t * 2) % 2 ? '_' : ' '), 44, 212);
  ctx.fillStyle = '#ff3b2a'; ctx.font = '28px Consolas'; ctx.fillText('TENTATIVES ÉCHOUÉES : 48 213', 44, 292);
  ctx.fillStyle = 'rgba(255,106,78,.55)'; ctx.font = '22px Consolas'; ctx.fillText('> verrouillage : DÉSACTIVÉ', 44, 342);
  for (let y = 0; y < h; y += 4) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(0, y, w, 1); }
  termTex.needsUpdate = true;
}

// ---------- CURATOR hanging monitors (old CRTs on chains) ----------
const eyeTex = canvasTex(256, 160, () => {});
const curatorMonitors = [];
for (const [x, y, z, ry] of [[0, 3.35, -2.5, 0], [0, 3.35, -27, 0], [-1.9, 3.15, -47.5, 0.35]]) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
  g.add(box(0.95, 0.66, 0.5, toon(0x8b8f88)));
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.5), new THREE.MeshBasicMaterial({ map: eyeTex, fog: false })); sc.position.z = 0.252; g.add(sc);
  for (const e of [-0.3, 0.3]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 3), toon(0x2a2520)); c.position.set(e, 1.8, 0); g.add(c); }
  const L = new THREE.PointLight(0x46e1ff, 0, 5, 2); L.position.set(0, -0.2, 0.7); g.add(L);
  scene.add(g); curatorMonitors.push(L);
}
function drawEye(t, speaking, glitch) {
  const ctx = eyeTex.userData.ctx, w = 256, h = 160;
  ctx.fillStyle = '#01080a'; ctx.fillRect(0, 0, w, h);
  const cx = w / 2 + (glitch ? (hash(t * 50) - 0.5) * 30 : 0), cy = h / 2, a = speaking ? 1 : 0.45;
  ctx.strokeStyle = `rgba(70,225,255,${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, 80, 40, 0, 0, Math.PI * 2); ctx.stroke();
  const pr = speaking ? 18 + Math.sin(t * 22) * 5 : 16;
  ctx.fillStyle = `rgba(70,225,255,${a})`; ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#01080a'; ctx.beginPath(); ctx.arc(cx, cy, pr * 0.4, 0, Math.PI * 2); ctx.fill();
  if (glitch) for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(70,225,255,${hash(t * 7 + i) * 0.6})`; ctx.fillRect(0, hash(t * 13 + i) * h, w, 3 + hash(i + t) * 8); }
  for (let y = 0; y < h; y += 3) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, y, w, 1); }
  eyeTex.needsUpdate = true;
}

// ---------- pendant lamps, light shafts, rubble, statues, dust ----------
const lamps = [];
for (const z of [2, -6, -14, -22, -30, -38, -46]) {
  const g = new THREE.Group(); g.position.set(0, HT + 0.6, z);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.6), toon(0x2a2520)); chain.position.y = 0.2; g.add(chain);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.3, 12, 1, true), toon(0x8c8f86, { side: THREE.DoubleSide })); shade.position.y = -0.7; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0c0, fog: false })); bulb.position.y = -0.85; g.add(bulb);
  scene.add(g);
  const L = new THREE.PointLight(0xffe4bc, 7, 12, 1.3); L.position.set(0, HT - 0.4, z); scene.add(L);
  lamps.push({ L, bulb, z });
}
const shaftM = new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const shafts = [];
for (const z of [-4, -12, -20, -29, -35, -41]) {
  const s = new THREE.Mesh(new THREE.ConeGeometry(R(0.6, 0.9), HT + 2.5, 9, 1, true), shaftM.clone());
  s.position.set(R(-1.0, 1.0), (HT + 2.5) / 2, z); s.rotation.z = R(-0.25, -0.1); scene.add(s); shafts.push(s); noOutline.push(s);
  const holeC = new THREE.Mesh(new THREE.CircleGeometry(0.35, 7), new THREE.MeshBasicMaterial({ color: 0xfff4dc, fog: false })); holeC.position.set(s.position.x + 0.5, HT + 2.6, z); holeC.rotation.x = Math.PI / 2; scene.add(holeC);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(R(0.7, 1.0), 12), new THREE.MeshBasicMaterial({ color: 0xffe8c0, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(s.position.x - 0.4, 0.02, z); scene.add(pool); noOutline.push(pool);
}
const rubbleM = [toon(0xcdb68a), toon(0xb09a74), toon(0xe0d0ad)];
for (let i = 0; i < 120; i++) {
  const r = rand() < 0.85 ? R(0.05, 0.16) : R(0.2, 0.36);
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rubbleM[i % 3]);
  const side = rand() < 0.5 ? -1 : 1;
  m.position.set(side * R(1.4, HW - 0.3), r * 0.5, R(ZEND + 2, Z0 - 1)); m.rotation.set(R(0, 3), R(0, 3), R(0, 3)); m.scale.y = R(0.5, 1); scene.add(m);
}
// fallen statues on rubble piles (like the gallery illustration)
for (const [x, z, rot] of [[-2.2, -19, 0.4], [2.2, -35.5, -0.5]]) {
  const g = new THREE.Group(); g.position.set(x, 0.25, z); g.rotation.set(0, rot, Math.sign(x) * 1.2);
  const stone = toon(0xd9d2c2);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.1, 8), stone); body.position.y = 0.55; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), stone); head.position.y = 1.25; g.add(head);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 6), stone); arm.position.set(0.25, 0.8, 0.1); arm.rotation.z = -0.7; g.add(arm);
  scene.add(g);
  for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(R(0.1, 0.3), 0), rubbleM[i % 3]); r.position.set(x + R(-0.6, 0.6), R(0.05, 0.2), z + R(-0.8, 0.8)); r.rotation.set(R(0, 3), R(0, 3), R(0, 3)); scene.add(r); }
}
const paperM = toon(0xeee2c8, { side: THREE.DoubleSide });
for (let i = 0; i < 40; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), paperM); p.rotation.x = -Math.PI / 2; p.rotation.z = R(0, 6); p.position.set(R(-2.5, 2.5), 0.015, R(ZEND + 2, Z0 - 1)); scene.add(p); }

const DUST = 700; const dustBase = new Float32Array(DUST * 4);
for (let i = 0; i < DUST; i++) { dustBase[i * 4] = R(-HW, HW); dustBase[i * 4 + 1] = R(0.1, HT); dustBase[i * 4 + 2] = R(ZEND, Z0); dustBase[i * 4 + 3] = R(0, 100); }
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DUST * 3), 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xfff2d8, size: 0.025, transparent: true, opacity: 0.8, depthWrite: false }));
scene.add(dust); noOutline.push(dust);

// ---------- NOUR (from behind, as in the illustrations) ----------
function makeNour() {
  const root = new THREE.Group();
  const hoodie = toon(0xa9843c), pants = toon(0x3f434a), shoe = toon(0x2a231c), skin = toon(0xc79670), hair = toon(0x1d1a1a), pack = toon(0x6e6c47), packDark = toon(0x55533a);
  const legs = [];
  for (const sx of [-0.1, 0.1]) {
    const hip = new THREE.Group(); hip.position.set(sx, 0.82, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.6, 3, 8), pants); leg.position.y = -0.4; hip.add(leg);
    const foot = box(0.12, 0.08, 0.24, shoe); foot.position.set(0, -0.8, -0.05); hip.add(foot);
    root.add(hip); legs.push(hip);
  }
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.36, 4, 10), hoodie); torso.scale.set(1.12, 1, 0.75); torso.position.y = 1.12; root.add(torso);
  const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.08, 10), hoodie); hem.scale.z = 0.75; hem.position.y = 0.84; root.add(hem);
  const arms = [];
  for (const sx of [-0.27, 0.27]) {
    const sh = new THREE.Group(); sh.position.set(sx, 1.36, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.48, 3, 8), hoodie); arm.position.y = -0.3; sh.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), skin); hand.position.y = -0.6; sh.add(hand);
    sh.rotation.z = Math.sign(sx) * 0.08; root.add(sh); arms.push(sh);
  }
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), hoodie); hood.scale.set(1.2, 0.6, 1); hood.position.set(0, 1.4, 0.09); hood.rotation.x = -0.4; root.add(hood);
  const head = new THREE.Group(); head.position.y = 1.58; root.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), skin));
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), hair); hairCap.position.set(0, 0.02, 0.015); head.add(hairCap);
  const hr = mulberry32(7);
  for (let i = 0; i < 13; i++) { // messy tufts, swept up and back
    const th = hr() * Math.PI * 2, ph = 0.15 + hr() * 0.9;
    const dir = new THREE.Vector3(Math.sin(ph) * Math.cos(th) * 0.8, Math.cos(ph) + 0.2, Math.sin(ph) * Math.sin(th) + 0.25).normalize();
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.11 + hr() * 0.07, 5), hair);
    sp.position.copy(dir.clone().multiplyScalar(0.1)); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); head.add(sp);
  }
  // backpack
  const bp = new THREE.Group(); bp.position.set(0, 1.12, 0.2); root.add(bp);
  const bag = box(0.38, 0.46, 0.2, pack); bp.add(bag);
  const flap = box(0.39, 0.16, 0.22, packDark); flap.position.y = 0.17; flap.rotation.x = 0.08; bp.add(flap);
  for (const sx of [-0.1, 0.1]) { const pocket = box(0.14, 0.14, 0.06, packDark); pocket.position.set(sx, -0.1, 0.12); bp.add(pocket); }
  for (const sx of [-0.13, 0.13]) { const strap = box(0.05, 0.42, 0.04, packDark); strap.position.set(sx, 1.2, 0.12); root.add(strap); }
  root.userData = { legs, arms, head, torso };
  return root;
}
const nour = makeNour(); scene.add(nour);

// ---------- camera path (same flow as the first video, slightly higher: over-the-shoulder) ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const KEYS = [
  [0, V(0, 1.8, 5.5), V(0, 1.6, -10)],
  [5.5, V(0, 1.8, 4.5), V(0, 1.6, -10)],
  [9, V(0, 1.82, -3.6), V(-1.5, 1.6, -10)],
  [11.5, V(-0.6, 1.8, -7.0), V(-6, 1.45, -8.2)],
  [16.5, V(-0.85, 1.8, -7.4), V(-6.5, 1.55, -7.9)],
  [19, V(0.3, 1.8, -13.0), V(3, 1.5, -16)],
  [21, V(0.6, 1.8, -15.2), V(6, 1.55, -16.2)],
  [25.5, V(0.9, 1.8, -15.5), V(6.5, 1.65, -16.0)],
  [27.5, V(-0.3, 1.8, -21.0), V(-3, 1.1, -24)],
  [29.2, V(-0.6, 1.85, -23.0), V(-5.2, 0.3, -24.2)],
  [32, V(-0.8, 1.8, -23.5), V(-5.4, 0.45, -23.8)],
  [36, V(0, 1.8, -31), V(0, 1.7, -53)],
  [39.5, V(0, 1.8, -37.5), V(0, 1.8, -53)],
  [43.5, V(0, 1.85, -44.6), V(0, 2.0, -53)],
  [47, V(-0.2, 1.8, -47.0), V(0.2, 1.75, -53)],
  [50, V(0.9, 1.7, -49.6), V(2.0, 1.45, -52.9)],
  [53.5, V(1.7, 1.68, -50.9), V(2.15, 1.55, -52.9)],
  [62, V(1.8, 1.67, -51.15), V(2.15, 1.55, -52.9)],
];
function camAt(t) {
  let i = 0; while (i < KEYS.length - 2 && t >= KEYS[i + 1][0]) i++;
  const [ta, pa, la] = KEYS[i], [tb, pb, lb] = KEYS[i + 1];
  const u = smooth((t - ta) / (tb - ta));
  return [pa.clone().lerp(pb, u), la.clone().lerp(lb, u)];
}
// Nour's place relative to the camera: [t, distance ahead, sideways offset]
const NOURK = [[0, 2.0, 0.55], [9, 2.0, 0.55], [11.5, 1.75, 0.7], [17, 1.9, 0.55], [21, 1.75, -0.7], [26, 1.9, 0.55], [29.2, 1.7, 0.7], [33, 2.0, 0.55], [47, 2.0, 0.55], [50, 1.9, -0.85], [62, 1.8, -1.0]];
function nourAt(t) {
  let i = 0; while (i < NOURK.length - 2 && t >= NOURK[i + 1][0]) i++;
  const [ta, da, sa] = NOURK[i], [tb, db, sb] = NOURK[i + 1];
  const u = smooth((t - ta) / (tb - ta));
  return [da + (db - da) * u, sa + (sb - sa) * u];
}
// Nour moves slightly ahead of the camera in time, so the walk leads the shot
function placeNour(t, speed) {
  const [p, l] = camAt(Math.min(t + 0.25, DURATION));
  const f = l.clone().sub(p); f.y = 0; f.normalize();
  const right = new THREE.Vector3(-f.z, 0, f.x);
  const [d, s] = nourAt(t);
  const pos = p.clone().addScaledVector(f, d).addScaledVector(right, s); pos.y = 0;
  pos.x = clamp(pos.x, -HW + 0.4, HW - 0.4);
  nour.position.copy(pos);
  nour.rotation.y = Math.atan2(-f.x, -f.z);
  const { legs, arms, head } = nour.userData;
  const ph = t * 6.2, amp = speed;
  legs[0].rotation.x = Math.sin(ph) * 0.55 * amp; legs[1].rotation.x = -Math.sin(ph) * 0.55 * amp;
  arms[0].rotation.x = -Math.sin(ph) * 0.45 * amp; arms[1].rotation.x = Math.sin(ph) * 0.45 * amp;
  nour.position.y = Math.abs(Math.sin(ph)) * 0.035 * amp + Math.sin(t * 1.6) * 0.004;
  head.rotation.y = Math.sin(t * 0.5) * 0.12 * (1 - amp);
}

// ---------- ink post-process: outlines (depth + normals), hatching, sepia, paper ----------
const colorRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(W, H) });
const normalRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const normalMat = new THREE.MeshNormalMaterial();
const post = new THREE.ShaderMaterial({
  uniforms: { tColor: { value: colorRT.texture }, tDepth: { value: colorRT.depthTexture }, tNormal: { value: normalRT.texture }, res: { value: new THREE.Vector2(W, H) }, time: { value: 0 }, near: { value: camera.near }, far: { value: camera.far } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D tColor, tDepth, tNormal; uniform vec2 res; uniform float time, near, far; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
    float lin(vec2 uv){ float d = texture2D(tDepth, uv).x; return (near*far) / (far - d*(far-near)); }
    vec3 nrm(vec2 uv){ return texture2D(tNormal, uv).xyz * 2.0 - 1.0; }
    void main(){
      float boil = floor(time * 8.0);                          // "boiling" hand-drawn line wobble, 8 fps
      vec2 wob = (vec2(noise(vUv*55.0 + boil*3.1), noise(vUv*55.0 + 17.0 + boil*1.7)) - 0.5) * 2.2 / res;
      vec2 uv = vUv + wob;
      vec2 px = 1.25 / res;
      float d0 = lin(uv);
      float lap = abs(lin(uv-vec2(px.x,0.0)) + lin(uv+vec2(px.x,0.0)) + lin(uv+vec2(0.0,px.y)) + lin(uv-vec2(0.0,px.y)) - 4.0*d0) / d0;
      float eD = smoothstep(0.03, 0.09, lap);
      vec3 n0 = nrm(uv);
      float nd = (1.0-dot(n0, nrm(uv+vec2(px.x,0.0)))) + (1.0-dot(n0, nrm(uv-vec2(px.x,0.0)))) + (1.0-dot(n0, nrm(uv+vec2(0.0,px.y)))) + (1.0-dot(n0, nrm(uv-vec2(0.0,px.y))));
      float eN = smoothstep(0.35, 0.9, nd);
      float edge = max(eD, eN) * (1.0 - smoothstep(16.0, 38.0, d0)) * (0.75 + 0.25*noise(vUv*res*0.08 + boil));
      vec3 col = texture2D(tColor, vUv).rgb;
      col = pow(max(col, 0.0), vec3(1.0/2.2));                  // linear -> display
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      vec2 sp = gl_FragCoord.xy + wob*res*1.5;
      float h1 = 1.0 - smoothstep(0.08, 0.2, abs(fract((sp.x + sp.y)/6.0) - 0.5));
      float h2 = 1.0 - smoothstep(0.08, 0.2, abs(fract((sp.x - sp.y)/6.0) - 0.5));
      float hatch = h1 * (1.0 - smoothstep(0.16, 0.34, l)) + h2 * (1.0 - smoothstep(0.07, 0.18, l));
      col *= 1.0 - 0.33 * clamp(hatch, 0.0, 1.0);
      vec3 sep = vec3(dot(col, vec3(0.393,0.769,0.189)), dot(col, vec3(0.349,0.686,0.168)), dot(col, vec3(0.272,0.534,0.131)));
      float sat = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));
      col = mix(col, sep * 0.95, 0.42 * (1.0 - smoothstep(0.3, 0.6, sat)));
      col = mix(vec3(dot(col, vec3(0.333))), col, 0.82);   // sepia, but keep cyan/red tech glows
      col = (col - 0.45) * 1.18 + 0.43;
      float paper = 0.93 + 0.07*noise(gl_FragCoord.xy*0.35) + 0.03*(noise(gl_FragCoord.xy*vec2(0.04,0.7)) - 0.5);
      col *= paper;
      col = mix(col, vec3(0.13, 0.09, 0.06), clamp(edge, 0.0, 1.0) * 0.92);
      gl_FragColor = vec4(col, 1.0);
    }`,
  depthTest: false, depthWrite: false,
});
const postScene = new THREE.Scene(); const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));

// ---------- script (same as the first video) ----------
const LINES = [
  [6.6, 10.6, 'CURATOR', 'Veuillez traverser la Salle des Années. Chaque salle représente une année de progrès humain.'],
  [11.2, 13.9, 'NOUR', '2033. Un terminal d’IA personnel. Quelqu’un en a arraché le cœur.'],
  [13.9, 17.0, 'PLAQUE', '« Nos assistants savaient tout de nous. Nous n’avons jamais demandé ce dont ils se souvenaient. »'],
  [19.3, 21.9, 'NOUR', 'Serrures à empreintes. Scanners rétiniens. Clés vocales. Tous fracassés.'],
  [21.9, 25.0, 'CURATOR', 'Le saviez-vous ? En 2034, 81 % des intrusions commençaient encore par un mot de passe faible.'],
  [25.0, 26.6, 'NOUR', 'Évidemment.'],
  [28.0, 31.8, 'NOUR', 'Des drones de livraison. Des milliers. Un jour, ils sont juste... tombés du ciel.'],
  [32.6, 36.4, 'NOUR*', "Rien ici ne fonctionne. Rien ne vaut quoi que ce soit... Alors pourquoi le Conservateur surveille-t-il encore la salle ?"],
  [36.6, 39.4, 'CURATOR', 'Veuillez ne pas accéder à l’aile restreinte.'],
  [39.4, 42.8, 'NOUR', "Aile restreinte. Voilà une phrase qui me plaît."],
  [43.8, 47.0, 'NOUR*', 'Des traces de brûlure. Des marques de pied-de-biche. Un foret encore planté dans le cadre.'],
  [47.0, 50.0, 'NOUR', 'Quarante-huit mille tentatives ratées... et aucune n’est passée.'],
  [50.0, 53.4, 'CURATOR', 'L’exposition restreinte ne peut pas être forcée. Elle ne peut qu’être comprise.'],
  [53.4, 57.0, 'NOUR', 'Ils ont tous essayé de la casser. Personne n’a essayé de penser comme ceux qui l’ont construite.'],
];
const GLYPHS = '█▓▒░#@%&';
const $ = id => document.getElementById(id);
const els = { dlg: $('dlg'), name: $('name'), text: $('text'), loc: $('loc'), title: $('title'), card: $('card'), fade: $('fade'), cardIn: $('cardIn'), c: $('c') };
const grainCtx = $('grain').getContext('2d'); const grainImg = grainCtx.createImageData(640, 360);

function updateOverlay(t, frame) {
  els.title.style.opacity = win(t, 0.6, 5.6, 0.9);
  els.fade.style.opacity = Math.max(1 - ramp(t, 5.0, 7.0), ramp(t, 60.5, 62));
  els.loc.style.opacity = win(t, 7.2, 12.5, 0.6);
  const L = LINES.find(l => t >= l[0] && t < l[1]);
  if (L) {
    const [a, b, who, txt] = L;
    const thought = who.endsWith('*'), name = who.replace('*', '');
    els.dlg.className = name === 'CURATOR' ? 'cur' : name === 'PLAQUE' ? 'plq' : thought ? 'th' : '';
    els.name.textContent = name === 'PLAQUE' ? 'PLAQUE · 2033' : thought ? 'NOUR (pense)' : name === 'CURATOR' ? 'CONSERVATEUR' : name;
    let s = txt.slice(0, Math.floor((t - a) * 42));
    if (name === 'CURATOR') {
      const spike = hash(Math.floor(t * 6) + 3) > 0.75 ? 0.12 : 0.025;
      s = [...s].map((ch, i) => ch !== ' ' && hash(frame * 0.37 + i * 1.7) < spike ? GLYPHS[Math.floor(hash(i + frame) * GLYPHS.length)] : ch).join('');
    }
    els.text.textContent = s;
    let o = Math.min(ramp(t, a, a + 0.2), 1 - ramp(t, b - 0.15, b));
    if (LINES.some(l => Math.abs(l[0] - b) < 0.01) && t > b - 0.15) o = 1;
    if (LINES.some(l => Math.abs(l[1] - a) < 0.01) && t < a + 0.2) o = 1;
    els.dlg.style.opacity = o;
  } else els.dlg.style.opacity = 0;
  els.card.style.opacity = ramp(t, 57.3, 58.3);
  els.card.style.transform = `scale(${0.96 + 0.04 * smooth(ramp(t, 57.3, 58.5))})`;
  els.cardIn.textContent = 'MOT DE PASSE : ' + (Math.floor(t * 2) % 2 ? '_' : '');
  const curStart = LINES.some(l => l[2] === 'CURATOR' && t >= l[0] && t < l[0] + 0.35);
  els.c.style.transform = curStart ? `translateX(${(hash(frame) - 0.5) * 14}px)` : 'none';
  els.c.style.filter = curStart ? 'saturate(1.6) hue-rotate(-12deg)' : 'none';
  const d = grainImg.data; let seed = frame * 7919;
  for (let i = 0; i < d.length; i += 4) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; const v = (seed >> 16) & 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  grainCtx.putImageData(grainImg, 0, 0);
  return { curatorSpeaking: !!L && L[2] === 'CURATOR', curStart };
}

// ---------- frame ----------
const dp = dust.geometry.attributes.position;
window.renderFrame = (t) => {
  const frame = Math.round(t * 30);
  const [p, l] = camAt(t);
  const [p2] = camAt(t + 1 / 30);
  const speed = clamp(p.distanceTo(p2) * 30 / 2.2);
  p.y += Math.sin(t * 6.2 * 2) * 0.02 * speed + Math.sin(t * 1.3) * 0.008;
  camera.position.copy(p); camera.lookAt(l);
  placeNour(t, speed);

  for (let i = 0; i < DUST; i++) {
    const ph = dustBase[i * 4 + 3];
    dp.setXYZ(i, dustBase[i * 4] + Math.sin(t * 0.25 + ph) * 0.35, ((dustBase[i * 4 + 1] + t * 0.04 + Math.sin(t * 0.4 + ph) * 0.15) % HT), dustBase[i * 4 + 2] + Math.cos(t * 0.2 + ph) * 0.3);
  }
  dp.needsUpdate = true;
  shafts.forEach((s, i) => s.material.opacity = 0.06 + 0.025 * Math.sin(t * 0.7 + i * 1.9));
  lamps.forEach(({ L, bulb, z }) => { const on = hash(Math.floor(t * 10) + z * 3) > 0.96 ? 0.35 : 1; L.intensity = 7 * on; bulb.material.color.setScalar(on).multiply(new THREE.Color(0xfff0c0)); });
  roomLights.forEach(({ L, base, seed }) => L.intensity = base * (hash(Math.floor(t * 12) + seed) > 0.93 ? 0.4 : 1));
  flickers.forEach(f => { const v = f.fn(t); if (f._c === undefined) f._c = f.obj.clone(); f.obj.copy(f._c).multiplyScalar(v); if (f.light) f.light.intensity = 1.5 * v; });
  cyan.intensity = 2.5 + 1.5 * Math.sin(t * 2.2);

  const o = updateOverlay(t, frame);
  drawEye(t, o.curatorSpeaking, o.curStart || hash(Math.floor(t * 5)) > 0.9);
  curatorMonitors.forEach(L => L.intensity = o.curatorSpeaking ? 2.5 : 0.6);
  drawTerminal(t);

  // pass 1: colour + depth
  renderer.setRenderTarget(colorRT); renderer.render(scene, camera);
  // pass 2: normals (solid geometry only)
  noOutline.forEach(m => m.visible = false);
  scene.overrideMaterial = normalMat; scene.background = null;
  renderer.setClearColor(0x8080ff, 1);
  renderer.setRenderTarget(normalRT); renderer.clear(); renderer.render(scene, camera);
  scene.overrideMaterial = null; scene.background = BG;
  noOutline.forEach(m => m.visible = true);
  // pass 3: ink composite
  post.uniforms.time.value = t;
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
  return true;
};

window.DURATION = DURATION;
window.SWELL_AT = 40;
window.ready = true;

if (!new URLSearchParams(location.search).has('capture')) {
  const t0 = performance.now();
  const loop = () => { window.renderFrame(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
  loop();
}
