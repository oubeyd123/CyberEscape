// Collects every line the game reads aloud, with its speaker, into tools/lines.json (input for gen-voices.py).
//   node tools/extract-lines.mjs
// Each line gets an id = voiceId(who, text), the same hash sfx.js computes at runtime to find voice/<id>.mp3.
// Sources: the story LINES (prologue, scenes 01–02), the dialogue box (terminal/owl.js say, terminal/scene3.js),
// and everything the Curator says in the terminals (hints, quips, curator(...) calls).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/** Keep in sync with voiceId() in sfx.js. */
export function voiceId(who, text) {
  let h = 0x811c9dc5;
  for (const ch of `${who}|${String(text).normalize('NFC').trim()}`) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

const YEARS = [2026, 2027, 2028, 2029, 2030];        // years the game may be played in (scene3.js clockLine / NOUR>)
let YEAR = YEARS[0];
const QUOTE = ['', 'Robert Swan'];
const LIT = String.raw`("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\x60(?:[^\x60\\]|\\.)*\x60)`;
// eslint-disable-next-line no-new-func
const evalLit = (lit) => Function('YEAR', 'QUOTE', `return ${lit};`)(YEAR, QUOTE);
const lines = new Map();
const add = (who, text, file) => {
  text = String(text).normalize('NFC').trim();
  if (!text) return;
  const id = voiceId(who, text);
  if (!lines.has(id)) lines.set(id, { id, who, text, file });
};

// 1 · story LINES: [start, end, 'WHO', 'text']
for (const f of ['story.js', 'story2.js']) {
  const src = read(f);
  for (const m of src.matchAll(new RegExp(String.raw`\[\s*[\d.]+,\s*[\d.]+,\s*'(\w+\*?)',\s*` + LIT + String.raw`\s*\]`, 'g'))) add(m[1], evalLit(m[2]), f);
}
// prologue: the narrator (N, NE), the year card and the quote, said the way prologue.js says them
{
  const src = read('prologue.js');
  const q = src.match(new RegExp(String.raw`const QUOTE = \[` + LIT + String.raw`,\s*` + LIT));
  QUOTE[0] = evalLit(q[1]); QUOTE[1] = evalLit(q[2]);
  add('NARRATOR', `${QUOTE[0]} ${QUOTE[1]}.`, 'prologue.js');
  for (const m of src.matchAll(new RegExp(String.raw`\[\s*[\d.]+,\s*[\d.]+,\s*'(N|NE|YEAR)',\s*` + LIT + String.raw`\s*\]`, 'g'))) {
    const t = evalLit(m[2]);
    add('NARRATOR', m[1] === 'YEAR' ? `Nous sommes en ${t}.` : t, 'prologue.js');
  }
}
// 2 · the dialogue box: say(dlg, "WHO", "text") in owl.js; owl("…") and ["WHO", "…"] in scene3.js
{
  const src = read('terminal/owl.js');
  for (const m of src.matchAll(new RegExp(String.raw`say\(dlg, "([A-Z]+[*>]?)", ` + LIT + String.raw`\)`, 'g'))) add(m[1], evalLit(m[2]), 'owl.js');
}
// scene3.js reads the player's clock (YEAR): record the lines that mention it for the next few years too
for (const year of YEARS) {
  YEAR = year;
  const src = read('terminal/scene3.js');
  for (const m of src.matchAll(new RegExp(String.raw`owl\(` + LIT + String.raw`\)`, 'g'))) add('OWL', evalLit(m[1]), 'scene3.js');
  for (const m of src.matchAll(new RegExp(String.raw`\["(NOUR\*?|NOUR>|OWL>|CURATOR)", ` + LIT + String.raw`\]`, 'g'))) add(m[1], evalLit(m[2]), 'scene3.js');
  // clockLine: the variant for that year
  const c = src.match(new RegExp(String.raw`const clockLine = YEAR === 2026\s*\?\s*` + LIT + String.raw`\s*:\s*` + LIT));
  add('OWL>', evalLit(YEAR === 2026 ? c[1] : c[2]), 'scene3.js');
}
// 3 · the Curator in the terminals: hint / quip arrays and every curator(…) call
for (const f of ['terminal/xterm-panel.js', 'terminal/deck-panel.js', 'terminal/net-panel.js', 'terminal/shell.js']) {
  const src = read(f);
  for (const m of src.matchAll(/const (HINTS|QUIPS|CURATOR_LINES|OWL_CURATOR_LINES) = \[([\s\S]*?)\];/g)) {
    for (const l of m[2].matchAll(new RegExp(LIT, 'g'))) add('CURATOR', evalLit(l[1]), f);
  }
  for (const m of src.matchAll(/(?<![\w.])(?:sh\.)?curator\(([^;]*?)\);/g)) {
    for (const l of m[1].matchAll(new RegExp(LIT, 'g'))) if (!l[1].includes('${')) add('CURATOR', evalLit(l[1]), f);
  }
  for (const m of src.matchAll(new RegExp(String.raw`(?<![\w.])curator\(` + LIT + String.raw`\)`, 'g'))) if (!m[1].includes('${')) add('CURATOR', evalLit(m[1]), f);
}

const out = [...lines.values()];
fs.writeFileSync(path.join(ROOT, 'tools', 'lines.json'), JSON.stringify(out, null, 1));
const by = out.reduce((a, l) => ((a[l.who] = (a[l.who] || 0) + 1), a), {});
console.log(`${out.length} lines ·`, by);
