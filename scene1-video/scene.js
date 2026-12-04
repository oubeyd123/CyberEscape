// Scene 1 — The Hall of Years. Deterministic low-poly animatic.
// window.renderFrame(t) renders the exact frame at time t (seconds), so capture is frame-perfect.
import * as THREE from 'three';

const W = 1280, H = 720;
export const DURATION = 62;

// ---------- helpers ----------
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rand = mulberry32(1337);
const R = (a, b) => a + (b - a) * rand();
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const win = (t, a, b, f = 0.4) => Math.min(ramp(t, a, a + f), 1 - ramp(t, b - f, b)); // fade in/out window

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.92, metalness: 0.04, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

function textTexture(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'); draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  tex.userData = { ctx, draw }; return tex;
}

// low-poly jittered plane with per-triangle colour variation
function lowPolyPlane(w, d, sx, sz, base, jitter) {
  let g = new THREE.PlaneGeometry(w, d, sx, sz);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + R(-jitter, jitter));
  g = g.toNonIndexed(); g.computeVertexNormals();
  const cols = []; const c = new THREE.Color(base);
  for (let i = 0; i < g.attributes.position.count; i += 3) {
    const k = R(0.78, 1.12); for (let j = 0; j < 3; j++) cols.push(c.r * k, c.g * k, c.b * k);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  return new THREE.Mesh(g, mat(0xffffff, { vertexColors: true }));
}

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.55;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0806);
scene.fog = new THREE.FogExp2(0x1a120c, 0.034);
const camera = new THREE.PerspectiveCamera(60, W / H, 0.05, 120);

scene.add(new THREE.HemisphereLight(0x9a7a60, 0x24180f, 1.1));
scene.add(new THREE.AmbientLight(0x3a2a20, 0.35));

// ---------- corridor ----------
const HW = 3, HT = 4, Z0 = 6, ZEND = -53, DW = 1.8, DH = 2.7;
const DOORS = [
  { z: -8,  s: -1, year: '2033', name: 'L’ANNÉE DE L’ASSISTANT', kind: 'assistant', slab: 'floor' },
  { z: -16, s: 1,  year: '2034', name: 'L’ANNÉE DU VERROU',      kind: 'lock',      slab: 'floor' },
  { z: -24, s: -1, year: '2035', name: 'L’ANNÉE DE L’ESSAIM',     kind: 'swarm',     slab: 'none' },
  { z: -32, s: 1,  year: '2036', name: 'L’ANNÉE DU MIROIR',    kind: 'covered',   slab: 'hang' },
  { z: -38, s: -1, year: '2037', name: 'L’ANNÉE DU NUAGE',     kind: 'covered',   slab: 'floor' },
  { z: -44, s: 1,  year: '2038', name: 'L’ANNÉE DU SILENCE',       kind: 'covered',   slab: 'hang' },
];
const LEN = Z0 - ZEND, ZMID = (Z0 + ZEND) / 2;

const floor = lowPolyPlane(2 * HW, LEN, 10, 90, 0x6b5848, 0.035);
floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, ZMID); scene.add(floor);
const ceil = lowPolyPlane(2 * HW, LEN, 8, 60, 0x3a2e26, 0.08);
ceil.rotation.x = Math.PI / 2; ceil.position.set(0, HT, ZMID); scene.add(ceil);
// central runner carpet (torn)
for (let z = Z0 - 1; z > ZEND + 3; z -= 2.2) {
  if (rand() < 0.25) continue;
  const c = box(1.4, 0.02, R(1.4, 2.1), mat(0x5a1f1a)); c.position.set(R(-0.1, 0.1), 0.012, z); c.rotation.y = R(-0.05, 0.05); scene.add(c);
}

const wallM = mat(0x6e5a48), trimM = mat(0x2d231c), pillarM = mat(0x85705c);
for (const s of [-1, 1]) {
  const x = s * HW;
  const ds = DOORS.filter(d => d.s === s).map(d => d.z).sort((a, b) => b - a);
  let zTop = Z0;
  const segs = [];
  for (const dz of ds) { segs.push([zTop, dz + DW / 2]); zTop = dz - DW / 2; }
  segs.push([zTop, ZEND]);
  for (const [a, b] of segs) {
    const len = a - b; if (len <= 0.01) continue;
    const w = box(0.3, HT, len, wallM); w.position.set(x + s * 0.15, HT / 2, (a + b) / 2); scene.add(w);
    const tr = box(0.06, 0.25, len, trimM); tr.position.set(x - s * 0.02, 0.125, (a + b) / 2); scene.add(tr);
    const co = box(0.12, 0.18, len, trimM); co.position.set(x - s * 0.04, HT - 0.3, (a + b) / 2); scene.add(co);
  }
  for (const dz of ds) {
    const l = box(0.3, HT - DH, DW, wallM); l.position.set(x + s * 0.15, DH + (HT - DH) / 2, dz); scene.add(l);
    // door frame
    for (const e of [-1, 1]) { const f = box(0.36, DH, 0.12, trimM); f.position.set(x + s * 0.12, DH / 2, dz + e * (DW / 2 + 0.04)); scene.add(f); }
    const fh = box(0.36, 0.12, DW + 0.2, trimM); fh.position.set(x + s * 0.12, DH + 0.04, dz); scene.add(fh);
  }
  for (let z = Z0 - 2; z > ZEND + 1.5; z -= 4) {
    if (ds.some(dz => Math.abs(dz - z) < 1.7)) continue;
    const p = box(0.5, HT, 0.6, pillarM); p.position.set(x - s * 0.2, HT / 2, z); scene.add(p);
  }
}

// year plates
function plateTexture(year, name, restricted = false) {
  return textTexture(512, 160, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, restricted ? '#17262b' : '#5b4127'); g.addColorStop(1, restricted ? '#0b1316' : '#2f2013');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = restricted ? '#46e1ff' : '#c49a62'; ctx.lineWidth = 6; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = restricted ? '#bff6ff' : '#f2d7a8'; ctx.textAlign = 'center';
    ctx.font = 'bold 74px Georgia'; ctx.fillText(year, w / 2, 88);
    ctx.font = '22px Consolas'; ctx.fillStyle = restricted ? '#46e1ff' : '#d9b98c'; ctx.fillText(name, w / 2, 130);
    // wear
    for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(0,0,0,${R(0.05, 0.35)})`; ctx.fillRect(R(0, w), R(0, h), R(1, 5), R(1, 3)); }
  });
}
for (const d of DOORS) {
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshStandardMaterial({ map: plateTexture(d.year, d.name), roughness: 0.6, metalness: 0.3 }));
  pl.position.set(d.s * (HW - 0.02), DH + 0.55, d.z); pl.rotation.y = d.s > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(pl);
}

// ---------- rooms & exhibits ----------
const roomLights = [];
const flickers = []; // {obj, fn(t)}
for (const d of DOORS) {
  const cx = d.s * (HW + 3);
  const room = new THREE.Mesh(new THREE.BoxGeometry(6, HT, 6), mat(0x55443a, { side: THREE.BackSide }));
  room.position.set(cx, HT / 2, d.z); scene.add(room);
  const rf = lowPolyPlane(5.9, 5.9, 6, 6, 0x5d4c3f, 0.03); rf.rotation.x = -Math.PI / 2; rf.position.set(cx, 0.01, d.z); scene.add(rf);
  const L = new THREE.PointLight(0xffa860, d.kind === 'covered' ? 7 : 14, 9, 1.6); L.position.set(cx + d.s * 0.5, 3.4, d.z + 0.6); scene.add(L);
  roomLights.push({ L, base: L.intensity, seed: d.z });

  // broken door slab
  const slabM = mat(0x3b2f27);
  if (d.slab === 'hang') {
    const piv = new THREE.Group(); piv.position.set(d.s * HW, 0, d.z - DW / 2);
    const sl = box(0.07, DH - 0.05, DW * 0.95, slabM); sl.position.set(0, DH / 2, DW * 0.475); piv.add(sl);
    piv.rotation.y = d.s * 1.25; piv.rotation.z = d.s * 0.06; scene.add(piv);
  } else if (d.slab === 'floor') {
    const sl = box(DW * 0.95, 0.07, DH * 0.9, slabM); sl.position.set(d.s * (HW - 1.4), 0.05, d.z + 0.2); sl.rotation.y = 0.35; sl.rotation.z = d.s * 0.04; scene.add(sl);
  }

  // plaque on back wall
  const backX = d.s * (HW + 6) - d.s * 0.03;
  const plaque = (lines) => {
    const tex = textTexture(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d8c7a4'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#6a5233'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#2b1e12'; ctx.textAlign = 'center';
      ctx.font = 'bold 30px Georgia'; ctx.fillText(lines[0], w / 2, 62);
      ctx.font = 'italic 24px Georgia'; lines.slice(1).forEach((l, i) => ctx.fillText(l, w / 2, 118 + i * 34));
      for (let i = 0; i < 200; i++) { ctx.fillStyle = `rgba(60,40,20,${R(0.05, 0.3)})`; ctx.fillRect(R(0, w), R(0, h), R(1, 6), R(1, 3)); }
    });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.0), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
    p.position.set(backX, 1.7, d.z + 0.9); p.rotation.y = d.s > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(p);
  };

  if (d.kind === 'assistant') {
    plaque(['2033 · TERMINAL IA PERSONNEL', '« Nos assistants savaient tout de nous.', 'Nous n’avons jamais demandé ce dont ils se souvenaient. »']);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.0, 8), mat(0x9a8a78)); ped.position.set(cx, 0.5, d.z - 0.4); scene.add(ped);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.06, 6, 10), mat(0x2b3a3f, { emissive: 0x0f4652, emissiveIntensity: 0.6 }));
    ring.rotation.x = Math.PI / 2; ring.position.set(cx, 1.03, d.z - 0.4); scene.add(ring);
    flickers.push({ obj: ring.material, fn: t => 0.25 + (hash(Math.floor(t * 9)) > 0.8 ? 1.4 : 0) });
    // toppled holo-pedestal
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 1.3, 7), mat(0x7d6e60)); top.rotation.z = Math.PI / 2; top.rotation.y = 0.6; top.position.set(cx - d.s * 1.0, 0.36, d.z + 1.3); scene.add(top);
    // smashed glass case
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.4, 1.2, 1.4)), new THREE.LineBasicMaterial({ color: 0x9fc9cc, transparent: true, opacity: 0.55 }));
    edges.position.set(cx, 1.6, d.z - 0.4); edges.rotation.z = 0.08; scene.add(edges);
    const glassM = new THREE.MeshStandardMaterial({ color: 0xbfe6ea, transparent: true, opacity: 0.45, roughness: 0.1, metalness: 0.2, flatShading: true });
    for (let i = 0; i < 40; i++) { const sh = new THREE.Mesh(new THREE.TetrahedronGeometry(R(0.04, 0.14)), glassM); sh.position.set(cx + R(-2, 2), 0.03, d.z + R(-2, 2.4)); sh.rotation.set(R(0, 3), R(0, 3), R(0, 3)); scene.add(sh); }
  } else if (d.kind === 'lock') {
    plaque(['2034 · SÉCURITÉ BIOMÉTRIQUE', '« Votre corps est votre mot de passe.', 'Plus rien ne peut être volé. »']);
    const panelM = mat(0x2a2522), screenOff = mat(0x0d0f10, { roughness: 0.3 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      const k = r * 6 + c; const z = d.z - 2.0 + c * 0.75, y = 0.9 + r * 0.85;
      if (k === 2 || k === 9 || k === 16) continue; // missing ones
      const g = new THREE.Group();
      g.add(box(0.12, 0.62, 0.52, panelM));
      const sc = box(0.02, 0.3, 0.4, screenOff); sc.position.set(-d.s * 0.07, 0.08, 0); g.add(sc);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 5, 4), new THREE.MeshBasicMaterial({ color: k % 4 === 0 ? 0xff3322 : 0x441010 }));
      led.position.set(-d.s * 0.08, -0.18, 0.15); g.add(led);
      if (k % 4 === 0) flickers.push({ obj: led.material.color, color: true, fn: t => hash(Math.floor(t * 2) + k) > 0.4 ? 1 : 0.15 });
      g.position.set(backX - d.s * 0.07, y, z); g.rotation.x = R(-0.08, 0.08); scene.add(g);
    }
    for (let i = 0; i < 5; i++) { const g = box(0.12, 0.62, 0.52, panelM); g.position.set(cx + d.s * R(0.5, 2.2), 0.08, d.z + R(-2.3, 2.3)); g.rotation.set(Math.PI / 2, R(0, 3), 0); scene.add(g); }
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.1, 6, 12, Math.PI * 1.6), mat(0x8a8f94, { metalness: 0.5, roughness: 0.4 }));
    eye.position.set(cx - d.s * 0.6, 0.12, d.z + 1.4); eye.rotation.x = Math.PI / 2; scene.add(eye);
  } else if (d.kind === 'swarm') {
    plaque(['2035 · ESSAIM DE LIVRAISON AUTONOME', '« Tout, partout, en onze minutes. »', '']);
    const N = 150;
    const bodyM = mat(0xb9b2a6), rotorM = mat(0x2b2b2b);
    const bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.07, 0.28), bodyM, N);
    const rotors = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.09, 0.015, 6), rotorM, N * 4);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < N; i++) {
      const spill = i < 18; // some drones spill into the corridor
      const px = spill ? d.s * R(HW - 1.3, HW + 0.8) : cx + R(-2.7, 2.7), pz = d.z + (spill ? R(-1.1, 1.1) : R(-2.7, 2.7));
      e.set(R(-0.5, 0.5), R(0, 6.28), R(-0.5, 0.5)); q.setFromEuler(e);
      const pos = new THREE.Vector3(px, 0.06 + (rand() < 0.25 ? 0.07 : 0), pz);
      m4.compose(pos, q, sc); bodies.setMatrixAt(i, m4);
      for (let k = 0; k < 4; k++) {
        const off = new THREE.Vector3(k & 1 ? 0.17 : -0.17, 0.045, k & 2 ? 0.17 : -0.17).applyQuaternion(q).add(pos);
        m4.compose(off, q, sc); rotors.setMatrixAt(i * 4 + k, m4);
      }
    }
    scene.add(bodies, rotors);
    // the one drone still flickering
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), new THREE.MeshBasicMaterial({ color: 0x55ff99 }));
    scr.rotation.x = -Math.PI / 2 + 0.25; scr.position.set(d.s * (HW + 1.1), 0.12, d.z + 0.3); scene.add(scr);
    const sb = box(0.3, 0.07, 0.3, bodyM); sb.position.set(d.s * (HW + 1.1), 0.07, d.z + 0.3); scene.add(sb);
    const gl = new THREE.PointLight(0x55ff99, 1.5, 2, 2); gl.position.set(d.s * (HW + 1.1), 0.35, d.z + 0.3); scene.add(gl);
    flickers.push({ obj: scr.material.color, color: true, fn: t => hash(Math.floor(t * 14)) > 0.35 ? 1 : 0.1, light: gl });
  } else {
    // covered exhibits under dust sheets
    const clothM = mat(0xa59a88);
    for (let i = 0; i < 3; i++) {
      const c = new THREE.Mesh(new THREE.IcosahedronGeometry(R(0.6, 0.9), 0), clothM);
      c.scale.set(1, R(1.1, 1.6), 1); c.position.set(cx + R(-1.6, 1.6), 0.6, d.z + R(-1.8, 1.8)); c.rotation.y = R(0, 3); scene.add(c);
    }
  }
}

// ---------- sealed door ----------
const endWall = box(2 * HW, HT, 0.3, wallM); endWall.position.set(0, HT / 2, ZEND - 0.15); scene.add(endWall);
const frameM = mat(0x2a3036, { metalness: 0.5, roughness: 0.5 });
const fr = box(3.1, 3.55, 0.2, frameM); fr.position.set(0, 1.775, ZEND + 0.05); scene.add(fr);
const doorM = new THREE.MeshStandardMaterial({ color: 0x9aa6ae, metalness: 0.75, roughness: 0.28, flatShading: true });
for (const e of [-1, 1]) { const half = box(1.32, 3.25, 0.22, doorM); half.position.set(e * 0.67, 1.63, ZEND + 0.2); scene.add(half); }
const seamM = new THREE.MeshBasicMaterial({ color: 0x46e1ff });
const seams = [];
const addSeam = (w, h, x, y) => { const s = box(w, h, 0.04, seamM); s.position.set(x, y, ZEND + 0.33); scene.add(s); seams.push(s); };
addSeam(0.035, 3.2, 0, 1.63); addSeam(2.65, 0.03, 0, 3.24); addSeam(2.65, 0.03, 0, 0.03);
addSeam(0.9, 0.025, -0.67, 2.3); addSeam(0.9, 0.025, 0.67, 2.3); addSeam(0.9, 0.025, -0.67, 1.0); addSeam(0.9, 0.025, 0.67, 1.0);
const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 10), new THREE.MeshStandardMaterial({ color: 0x1b2328, metalness: 0.8, roughness: 0.3, emissive: 0x46e1ff, emissiveIntensity: 0.15, flatShading: true }));
hub.rotation.x = Math.PI / 2; hub.position.set(0, 1.65, ZEND + 0.34); scene.add(hub);
const cyan = new THREE.PointLight(0x46e1ff, 10, 14, 1.4); cyan.position.set(0, 2.2, ZEND + 2.2); scene.add(cyan);
const restrictedPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.55), new THREE.MeshBasicMaterial({ map: plateTexture('20██', 'EXPOSITION RESTREINTE', true) }));
restrictedPlate.position.set(0, 3.72, ZEND + 0.02); scene.add(restrictedPlate);
// scars of 50 years of looters: scorch marks, bullet holes, dents, a drill bit
const scorchM = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false });
for (let i = 0; i < 14; i++) {
  const r = R(0.15, 0.55); const c = new THREE.Mesh(new THREE.CircleGeometry(r, 7), scorchM);
  let x = R(-2.9, 2.9); if (Math.abs(x) < 1.6) x = Math.sign(x || 1) * R(1.6, 2.9);
  c.position.set(x, R(0.2, 3.6), ZEND + 0.005); c.rotation.z = R(0, 3); scene.add(c);
}
const holeM = new THREE.MeshBasicMaterial({ color: 0x050505 });
for (let i = 0; i < 26; i++) {
  const c = new THREE.Mesh(new THREE.CircleGeometry(R(0.02, 0.045), 6), holeM);
  c.position.set(R(-1.55, 1.55) * (rand() < 0.5 ? 1 : 1), R(0.3, 3.4), ZEND + 0.16); scene.add(c);
  if (Math.abs(c.position.x) < 1.33) c.position.z = ZEND + 0.315; // only on frame — the door itself is untouched
  if (Math.abs(c.position.x) < 1.33) { c.visible = false; }
}
const drill = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.55, 6), new THREE.MeshStandardMaterial({ color: 0x777777, metalness: 0.9, roughness: 0.35, flatShading: true }));
drill.rotation.x = -Math.PI / 2 - 0.25; drill.rotation.z = 0.35; drill.position.set(1.45, 1.15, ZEND + 0.42); scene.add(drill);
const pry = box(0.04, 0.9, 0.04, mat(0x6b1d12)); pry.position.set(-1.9, 0.45, ZEND + 0.45); pry.rotation.z = 0.22; pry.rotation.x = -0.3; scene.add(pry);

// keypad terminal
const kp = new THREE.Group(); kp.position.set(2.15, 1.4, ZEND + 0.08); scene.add(kp);
kp.add(box(0.72, 1.05, 0.14, mat(0x1c2024, { metalness: 0.6, roughness: 0.45 })));
const termTex = textTexture(640, 400, () => {});
const termScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.39), new THREE.MeshBasicMaterial({ map: termTex, toneMapped: false, fog: false }));
termScreen.position.set(0, 0.24, 0.075); kp.add(termScreen);
const keyM = mat(0x3a4148, { metalness: 0.4, roughness: 0.5 });
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const k = box(0.13, 0.07, 0.03, keyM); k.position.set(-0.16 + c * 0.16, -0.06 - r * 0.095, 0.08); kp.add(k); }
const kpLight = new THREE.PointLight(0x46e1ff, 1.8, 2.5, 2); kpLight.position.set(2.15, 1.65, ZEND + 0.6); scene.add(kpLight);

function drawTerminal(t) {
  const { ctx } = termTex.userData; const w = 640, h = 400;
  ctx.fillStyle = '#021116'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#46e1ff'; ctx.lineWidth = 4; ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.fillStyle = '#46e1ff'; ctx.font = 'bold 30px Consolas'; ctx.fillText('EXPOSITION RESTREINTE', 44, 78);
  ctx.font = '26px Consolas'; ctx.fillText('ANNÉE 20██ · ACCÈS AUTORISÉ SEULEMENT', 44, 120);
  ctx.fillStyle = '#b8f4ff'; ctx.font = 'bold 32px Consolas';
  ctx.fillText('MOT DE PASSE : ' + (Math.floor(t * 2) % 2 ? '_' : ' '), 44, 210);
  ctx.fillStyle = '#ff5b4a'; ctx.font = '26px Consolas'; ctx.fillText('TENTATIVES ÉCHOUÉES : 48 213', 44, 290);
  ctx.fillStyle = 'rgba(70,225,255,.5)'; ctx.font = '20px Consolas'; ctx.fillText('> verrouillage : DÉSACTIVÉ', 44, 340);
  for (let y = 0; y < h; y += 4) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, y, w, 1); }
  termTex.needsUpdate = true;
}

// ---------- CURATOR hanging monitors ----------
const eyeTex = textTexture(256, 160, () => {});
const curatorMonitors = [];
for (const [x, y, z, ry] of [[0, 3.15, -2.5, 0], [0, 3.15, -27, 0], [-1.9, 3.0, -47.5, 0.35]]) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
  g.add(box(1.0, 0.62, 0.1, mat(0x15181a)));
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.53), new THREE.MeshBasicMaterial({ map: eyeTex, toneMapped: false, fog: false })); sc.position.z = 0.055; g.add(sc);
  for (const e of [-0.35, 0.35]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, HT - y), mat(0x111111)); c.position.set(e, (HT - y) / 2 + 0.3, 0); g.add(c); }
  const L = new THREE.PointLight(0x46e1ff, 0, 5, 2); L.position.set(0, -0.2, 0.5); g.add(L);
  scene.add(g); curatorMonitors.push(L);
}
function drawEye(t, speaking, glitch) {
  const { ctx } = eyeTex.userData; const w = 256, h = 160;
  ctx.fillStyle = '#01080a'; ctx.fillRect(0, 0, w, h);
  const cx = w / 2 + (glitch ? (hash(t * 50) - 0.5) * 30 : 0), cy = h / 2;
  const a = speaking ? 1 : 0.45;
  ctx.strokeStyle = `rgba(70,225,255,${a})`; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, cy, 80, 40, 0, 0, Math.PI * 2); ctx.stroke();
  const pr = speaking ? 18 + Math.sin(t * 22) * 5 : 16;
  ctx.fillStyle = `rgba(70,225,255,${a})`; ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#01080a'; ctx.beginPath(); ctx.arc(cx, cy, pr * 0.4, 0, Math.PI * 2); ctx.fill();
  if (glitch) for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(70,225,255,${hash(t * 7 + i) * 0.6})`; ctx.fillRect(0, hash(t * 13 + i) * h, w, 3 + hash(i + t) * 8); }
  for (let y = 0; y < h; y += 3) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, y, w, 1); }
  eyeTex.needsUpdate = true;
}

// ---------- atmosphere: light shafts, rubble, dust ----------
const shaftM = new THREE.MeshBasicMaterial({ color: 0xffc78a, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const shafts = [];
const sconces = [];
for (const z of [2, -6, -14, -22, -30, -38, -46]) {
  const L = new THREE.PointLight(0xffb070, 9, 11, 1.3); L.position.set(0, HT - 0.4, z); scene.add(L); sconces.push({ L, z });
}
for (const z of [-4, -12, -20, -29, -35, -41]) {
  const s = new THREE.Mesh(new THREE.ConeGeometry(R(0.7, 1.1), HT, 9, 1, true), shaftM.clone());
  s.position.set(R(-1.2, 1.2), HT / 2, z); s.rotation.z = R(-0.15, 0.15); s.rotation.x = R(-0.1, 0.1); scene.add(s); shafts.push(s);
  const crack = new THREE.Mesh(new THREE.CircleGeometry(0.25, 6), new THREE.MeshBasicMaterial({ color: 0xffd9a8 }));
  crack.rotation.x = Math.PI / 2; crack.position.set(s.position.x, HT - 0.01, z); scene.add(crack);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(R(0.8, 1.2), 9), new THREE.MeshBasicMaterial({ color: 0xffb070, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(s.position.x + R(-0.3, 0.3), 0.02, z); scene.add(pool);
}
const rubbleM = [mat(0x7a6d62), mat(0x5c5047), mat(0x8e8276)];
for (let i = 0; i < 140; i++) {
  const r = rand() < 0.85 ? R(0.04, 0.16) : R(0.2, 0.38);
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rubbleM[i % 3]);
  const side = rand() < 0.5 ? -1 : 1;
  m.position.set(side * R(1.2, HW - 0.3), r * 0.6, R(ZEND + 1.5, Z0 - 1)); m.rotation.set(R(0, 3), R(0, 3), R(0, 3)); m.scale.y = R(0.5, 1); scene.add(m);
}
const paperM = new THREE.MeshStandardMaterial({ color: 0xd9ccb2, side: THREE.DoubleSide, flatShading: true });
for (let i = 0; i < 40; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), paperM); p.rotation.x = -Math.PI / 2; p.rotation.z = R(0, 6); p.position.set(R(-2.5, 2.5), 0.015, R(ZEND + 2, Z0 - 1)); scene.add(p); }
for (let i = 0; i < 5; i++) { const pnl = box(R(0.8, 1.4), 0.06, R(0.8, 1.4), mat(0x3f332a)); pnl.position.set(R(-2, 2), 0.1, R(ZEND + 6, -2)); pnl.rotation.set(R(-0.3, 0.3), R(0, 3), R(-0.25, 0.25)); scene.add(pnl); }

const DUST = 900; const dustBase = new Float32Array(DUST * 4);
for (let i = 0; i < DUST; i++) { dustBase[i * 4] = R(-HW, HW); dustBase[i * 4 + 1] = R(0.1, HT); dustBase[i * 4 + 2] = R(ZEND, Z0); dustBase[i * 4 + 3] = R(0, 100); }
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DUST * 3), 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffdcae, size: 0.028, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
scene.add(dust);

// ---------- camera path ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const KEYS = [
  [0, V(0, 1.6, 5.5), V(0, 1.6, -10)],
  [5.5, V(0, 1.6, 4.5), V(0, 1.6, -10)],
  [9, V(0, 1.62, -3.6), V(-1.5, 1.6, -10)],
  [11.5, V(-1.15, 1.6, -7.6), V(-6, 1.45, -8.2)],
  [16.5, V(-1.4, 1.6, -8.0), V(-6.5, 1.55, -7.9)],
  [19, V(0.3, 1.6, -13.4), V(3, 1.5, -16)],
  [21, V(1.15, 1.6, -15.8), V(6, 1.55, -16.2)],
  [25.5, V(1.45, 1.6, -16.1), V(6.5, 1.65, -16.0)],
  [27.5, V(-0.3, 1.6, -21.4), V(-3, 1.1, -24)],
  [29.2, V(-1.15, 1.65, -23.6), V(-5.2, 0.3, -24.2)],
  [32, V(-1.35, 1.6, -24.1), V(-5.4, 0.45, -23.8)],
  [36, V(0, 1.6, -31), V(0, 1.7, -53)],
  [39.5, V(0, 1.6, -37.5), V(0, 1.8, -53)],
  [43.5, V(0, 1.7, -44.8), V(0, 2.05, -53)],
  [47, V(-0.2, 1.65, -47.2), V(0.2, 1.75, -53)],
  [50, V(1.0, 1.55, -49.8), V(2.0, 1.45, -52.9)],
  [53.5, V(1.85, 1.66, -51.2), V(2.15, 1.62, -52.9)],
  [62, V(1.95, 1.65, -51.45), V(2.15, 1.62, -52.9)],
];
function camAt(t) {
  let i = 0; while (i < KEYS.length - 2 && t >= KEYS[i + 1][0]) i++;
  const [ta, pa, la] = KEYS[i], [tb, pb, lb] = KEYS[i + 1];
  const u = smooth((t - ta) / (tb - ta));
  return [pa.clone().lerp(pb, u), la.clone().lerp(lb, u)];
}

// ---------- script ----------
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
  // title card & fades
  els.title.style.opacity = win(t, 0.6, 5.6, 0.9);
  const fadeIn = 1 - ramp(t, 5.0, 7.0);
  const fadeOut = ramp(t, 60.5, 62);
  els.fade.style.opacity = Math.max(fadeIn, fadeOut);
  els.loc.style.opacity = win(t, 7.2, 12.5, 0.6);
  // dialogue
  const L = LINES.find(l => t >= l[0] && t < l[1]);
  if (L) {
    const [a, b, who, txt] = L;
    const thought = who.endsWith('*'); const name = who.replace('*', '');
    els.dlg.className = name === 'CURATOR' ? 'cur' : name === 'PLAQUE' ? 'plq' : thought ? 'th' : '';
    els.name.textContent = name === 'PLAQUE' ? 'PLAQUE · 2033' : thought ? 'NOUR (pense)' : name === 'CURATOR' ? 'CONSERVATEUR' : name;
    const n = Math.floor((t - a) * 42);
    let s = txt.slice(0, n);
    if (name === 'CURATOR') {
      const spike = hash(Math.floor(t * 6) + 3) > 0.75 ? 0.12 : 0.025;
      s = [...s].map((ch, i) => ch !== ' ' && hash(frame * 0.37 + i * 1.7) < spike ? GLYPHS[Math.floor(hash(i + frame) * GLYPHS.length)] : ch).join('');
    }
    els.text.textContent = s;
    els.dlg.style.opacity = Math.min(ramp(t, a, a + 0.2), 1 - ramp(t, b - 0.15, b));
    // keep box visible across back-to-back lines
    const next = LINES.find(l => Math.abs(l[0] - b) < 0.01);
    if (next && t > b - 0.15) els.dlg.style.opacity = 1;
    const prev = LINES.find(l => Math.abs(l[1] - a) < 0.01);
    if (prev && t < a + 0.2) els.dlg.style.opacity = 1;
  } else els.dlg.style.opacity = 0;
  // challenge card
  els.card.style.opacity = ramp(t, 57.3, 58.3);
  els.card.style.transform = `scale(${0.96 + 0.04 * smooth(ramp(t, 57.3, 58.5))})`;
  els.cardIn.textContent = 'MOT DE PASSE : ' + (Math.floor(t * 2) % 2 ? '_' : '');
  // screen glitch when the curator starts talking
  const curStart = LINES.filter(l => l[2] === 'CURATOR').some(l => t >= l[0] && t < l[0] + 0.35);
  els.c.style.transform = curStart ? `translateX(${(hash(frame) - 0.5) * 14}px)` : 'none';
  els.c.style.filter = curStart ? 'saturate(1.6) hue-rotate(-12deg)' : 'none';
  // film grain
  const d = grainImg.data; let seed = frame * 7919;
  for (let i = 0; i < d.length; i += 4) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; const v = (seed >> 16) & 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  grainCtx.putImageData(grainImg, 0, 0);
  return { curatorSpeaking: L && L[2] === 'CURATOR', curStart };
}

// ---------- frame ----------
const dp = dust.geometry.attributes.position;
window.renderFrame = (t) => {
  const frame = Math.round(t * 30);
  const [p, l] = camAt(t);
  const [p2] = camAt(t + 1 / 30);
  const speed = clamp(p.distanceTo(p2) * 30 / 2.5);
  p.y += Math.sin(t * 7.5) * 0.035 * speed + Math.sin(t * 1.3) * 0.01;
  p.x += Math.cos(t * 3.75) * 0.02 * speed;
  camera.position.copy(p); camera.lookAt(l);

  for (let i = 0; i < DUST; i++) {
    const ph = dustBase[i * 4 + 3];
    dp.setXYZ(i, dustBase[i * 4] + Math.sin(t * 0.25 + ph) * 0.35, ((dustBase[i * 4 + 1] + t * 0.04 + Math.sin(t * 0.4 + ph) * 0.15) % HT), dustBase[i * 4 + 2] + Math.cos(t * 0.2 + ph) * 0.3);
  }
  dp.needsUpdate = true;
  shafts.forEach((s, i) => s.material.opacity = 0.055 + 0.025 * Math.sin(t * 0.7 + i * 1.9));
  sconces.forEach(({ L, z }) => L.intensity = 9 * (hash(Math.floor(t * 10) + z * 3) > 0.96 ? 0.4 : 1));
  roomLights.forEach(({ L, base, seed }) => L.intensity = base * (hash(Math.floor(t * 12) + seed) > 0.93 ? 0.35 : 1));
  flickers.forEach(f => {
    const v = f.fn(t);
    if (f.color) { if (f._c === undefined) f._c = f.obj.clone(); f.obj.copy(f._c).multiplyScalar(v); if (f.light) f.light.intensity = 1.5 * v; }
    else f.obj.emissiveIntensity = v;
  });
  const pulse = 0.75 + 0.25 * Math.sin(t * 2.2);
  seamM.color.setRGB(0.27 * pulse * 1.4, 0.88 * pulse * 1.2, 1.0 * pulse * 1.1);
  cyan.intensity = 8 + 4 * Math.sin(t * 2.2);
  hub.material.emissiveIntensity = 0.12 + 0.12 * pulse;

  const o = updateOverlay(t, frame);
  drawEye(t, o.curatorSpeaking, o.curStart || hash(Math.floor(t * 5)) > 0.9);
  curatorMonitors.forEach(L => L.intensity = o.curatorSpeaking ? 2.5 : 0.6);
  drawTerminal(t);
  renderer.render(scene, camera);
  return true;
};

window.DURATION = DURATION;
window.ready = true;

// live preview mode (open the page normally in a browser)
if (!new URLSearchParams(location.search).has('capture')) {
  const t0 = performance.now();
  const loop = () => { window.renderFrame(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
  loop();
}
