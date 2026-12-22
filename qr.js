// QR-kód készítése (ISO/IEC 18004), bájt mód, L hibajavítás. Visszaadja a sötét modulok négyzetes mátrixát.
const ECC = [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26];
const BLOCKS = [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12];
const raw = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const n = (v / 7 | 0) + 2; r -= (25 * n - 10) * n - 55; if (v > 6) r -= 36; } return r; };
const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
function rs(data, deg) {
  const gen = Array(deg).fill(0); gen[deg - 1] = 1;
  for (let i = 0, root = 1; i < deg; i++, root = mul(root, 2)) for (let j = 0; j < deg; j++) { gen[j] = mul(gen[j], root); if (j + 1 < deg) gen[j] ^= gen[j + 1]; }
  const res = Array(deg).fill(0);
  for (const b of data) { const f = b ^ res.shift(); res.push(0); gen.forEach((c, i) => { res[i] ^= mul(c, f); }); }
  return res;
}
const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2,
  (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

export function qr(text) {
  const bytes = [...new TextEncoder().encode(text)];
  let v = 1; const cap = v => (raw(v) >> 3) - ECC[v] * BLOCKS[v];
  while (v < 26 && 4 + (v < 10 ? 8 : 16) + bytes.length * 8 > cap(v) * 8) v++;
  if (v === 23) v = 24; // elterjedt olvasók (jsQR) hibásan kezelik a 23-as méretet
  if (v > 25) return null;
  const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
  put(0, Math.min(4, cap(v) * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  for (let p = 0xec; bits.length < cap(v) * 8; p ^= 0xec ^ 0x11) put(p, 8);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  // Blokkokra bontás, hibajavítás, összefésülés
  const nb = BLOCKS[v], total = raw(v) >> 3, short = nb - total % nb, len = total / nb | 0, blocks = [];
  for (let i = 0, k = 0; i < nb; i++) { const n = len - ECC[v] + (i < short ? 0 : 1), d = data.slice(k, k + n); k += n; blocks.push([d, rs(d, ECC[v])]); }
  const out = [];
  for (let i = 0; i <= len - ECC[v]; i++) blocks.forEach(([d]) => { if (i < d.length) out.push(d[i]); });
  for (let i = 0; i < ECC[v]; i++) blocks.forEach(([, e]) => out.push(e[i]));

  const size = v * 4 + 17, M = Array.from({ length: size }, () => Array(size).fill(false)), F = M.map(r => r.map(() => false));
  const set = (x, y, d) => { M[y][x] = !!d; F[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const x = cx + dx, y = cy + dy, r = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && y >= 0 && x < size && y < size) set(x, y, r !== 2 && r !== 4);
  }
  if (v > 1) {
    const n = (v / 7 | 0) + 2, step = Math.ceil((size - 13) / (n * 2 - 2)) * 2, pos = [6];
    for (let p = size - 7; pos.length < n; p -= step) pos.splice(1, 0, p);
    pos.forEach((cx, i) => pos.forEach((cy, j) => {
      if ((!i && !j) || (!i && j === n - 1) || (i === n - 1 && !j)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));
  }
  if (v > 6) {
    let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = v << 12 | r;
    for (let i = 0; i < 18; i++) { const d = (b >>> i) & 1, a = size - 11 + i % 3, c = i / 3 | 0; set(a, c, d); set(c, a, d); }
  }
  const format = m => {
    const d = 1 << 3 | m; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = (d << 10 | r) ^ 0x5412, g = i => (b >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, g(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, g(i));
    set(8, size - 8, 1);
  };
  format(0);
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let k = 0; k < size; k++) for (let j = 0; j < 2; j++) {
      const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - k : k;
      if (!F[y][x] && i < out.length * 8) { M[y][x] = !!((out[i >> 3] >>> (7 - (i & 7))) & 1); i++; }
    }
  }
  const flip = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && MASKS[m](x, y) === 0) M[y][x] = !M[y][x]; };
  const penalty = () => {
    let s = 0, dark = 0;
    for (let a = 0; a < size; a++) for (const get of [b => M[a][b], b => M[b][a]]) {
      let run = 1, row = '';
      for (let b = 0; b < size; b++) { row += get(b) ? 1 : 0; if (b && get(b) === get(b - 1)) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else run = 1; }
      s += 40 * ((row.match(/(?=10111010000)|(?=00001011101)/g) || []).length);
    }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { dark += M[y][x]; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) s += 3; }
    return s + 10 * Math.floor(Math.abs(dark / size / size - 0.5) * 20);
  };
  let bestM = 0, low = Infinity;
  for (let m = 0; m < 8; m++) { format(m); flip(m); const p = penalty(); if (p < low) { low = p; bestM = m; } flip(m); }
  format(bestM); flip(bestM);
  return M;
}
export function qrSvg(text) {
  const m = qr(text); if (!m) return '';
  const n = m.length + 8;
  const d = m.map((r, y) => r.map((on, x) => on ? `M${x + 4} ${y + 4}h1v1h-1z` : '').join('')).join('');
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="QR-kód a terv linkjével" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
