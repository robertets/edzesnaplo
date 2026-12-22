// Tiszta számítások, felület nélkül.
import { FOODS, EXERCISES, COMPOUND, SPLITS } from './data.js';

export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export const num = v => {
  const n = parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/* ---------- Napi cél ---------- */
const GOAL_FACTOR = { recomp: 0.85, cut: 0.8, bulk: 1.08, keep: 1 };
export function targets(p) {
  const m = p.height / 100;
  const bmi = p.weight / (m * m);
  // Mifflin–St Jeor
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161);
  const tdee = bmr * p.activity;
  let factor = GOAL_FACTOR[p.goal] ?? 1;
  let note = '';
  if (factor < 1 && p.age < 18) { factor = 1; note = '18 év alatt az app nem ad kalóriadeficitet. Fogyáshoz kérj orvosi vagy dietetikusi tanácsot.'; }
  else if (factor < 1 && bmi < 20) { factor = 1; note = 'A testsúlyod a magasságodhoz képest alacsony, ezért az app szinten tartást számol deficit helyett.'; }
  let kcal = tdee * factor;
  const floor = Math.max(p.sex === 'm' ? 1500 : 1200, Math.min(bmr, tdee));
  if (kcal < floor) { kcal = floor; note ||= 'A cél az alapanyagcseréd közelében van, ennél lejjebb az app nem megy.'; }
  // Nagy testsúlynál a fehérjét 27-es BMI-hez tartozó súlyra számoljuk
  const ref = Math.min(p.weight, 27 * m * m);
  const protein = Math.round(ref * 1.8);
  const fat = Math.round(ref * 0.8);
  kcal = Math.round(kcal / 10) * 10;
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, fat, carbs, tdee: Math.round(tdee / 10) * 10, note };
}

export function sum(entries) {
  return entries.reduce((t, e) => {
    const q = e.g / 100;
    t.k += e.k * q; t.p += e.p * q; t.c += e.c * q; t.f += e.f * q;
    return t;
  }, { k: 0, p: 0, c: 0, f: 0 });
}

/* ---------- Edzésterv ---------- */
const EQ = { gym: ['m', 'bb', 'db', 'bw'], home: ['db', 'bw'], body: ['bw'] };
const COUNT = { 30: 4, 45: 5, 60: 6, 75: 7 };

const FILL = ['hpull', 'core', 'hinge', 'squat', 'ham', 'core', 'calf', 'vpull'];

export function candidates(slot, p) {
  const ok = EXERCISES.filter(e => e.slot === slot && EQ[p.equipment].includes(e.eq)
    && !e.no.some(a => p.avoid.includes(a)));
  // Súlyos változat előnyben, ha van hozzá eszköz
  const loaded = ok.filter(e => e.eq !== 'bw');
  return loaded.length && slot !== 'core' && slot !== 'calf' ? loaded : ok;
}

export function buildPlan(p, swaps = {}) {
  const seen = {};
  return SPLITS[p.days].map(([name, slots], d) => {
    const used = new Set(), items = [];
    const add = (slot, i, max) => {
      if (items.length >= max) return;
      const cand = candidates(slot, p);
      const n = seen[slot] ?? 0;
      const swapped = cand.find(e => e.id === swaps[`${d}:${i}`] && !used.has(e.id));
      let ex = swapped;
      for (let k = 0; !ex && k < cand.length; k++) {
        const e = cand[(n + k) % cand.length];
        if (!used.has(e.id)) ex = e;
      }
      if (!ex) return;
      seen[slot] = n + 1;
      used.add(ex.id);
      items.push({ key: `${d}:${i}`, ex, ...scheme(ex), options: cand.length });
    };
    slots.forEach((slot, i) => add(slot, i, COUNT[p.minutes]));
    // Ha a kímélendő területek miatt kevés maradt, pótoljuk legalább 4-re
    FILL.forEach((slot, i) => add(slot, `p${i}`, 4));
    return { name, items };
  });
}

export function nextSwap(p, plan, dayIdx, key) {
  const day = plan[dayIdx], item = day.items.find(x => x.key === key);
  const cand = candidates(item.ex.slot, p);
  const others = new Set(day.items.filter(x => x !== item).map(x => x.ex.id));
  const at = cand.findIndex(e => e.id === item.ex.id);
  for (let k = 1; k < cand.length; k++) {
    const e = cand[(at + k) % cand.length];
    if (!others.has(e.id)) return e.id;
  }
  return null;
}

export function scheme(ex) {
  if (ex.secs) return { sets: 3, lo: 20, hi: 45, rest: 60 };
  if (COMPOUND.has(ex.slot)) return { sets: 3, lo: 8, hi: 12, rest: 120 };
  return { sets: 3, lo: 10, hi: 15, rest: 75 };
}

/* Dupla progresszió: előbb az ismétlés nő, aztán a súly. */
export function suggest(ex, history, now = Date.now()) {
  const { sets, lo, hi } = scheme(ex);
  const unit = ex.secs ? 'mp' : 'ismétlés';
  const last = [...history].reverse().find(h => h.ex.some(x => x.id === ex.id && x.sets.length));
  if (!last) {
    return { w: null, r: lo, note: ex.eq === 'bw'
      ? `Első alkalom: állj meg, amikor még 2–3 ${unit} menne.`
      : 'Első alkalom: olyan súlyt válassz, amivel a sorozat végén még 2–3 ismétlés menne.' };
  }
  const done = last.ex.find(x => x.id === ex.id).sets;
  if (ex.eq === 'bw') {
    const min = Math.min(...done.map(s => s.r));
    const step = ex.secs ? 5 : 1;
    if (min >= hi) return { w: null, r: hi, note: `Megvan a ${hi} ${unit}. Lassíts a leengedésen, vagy cseréld nehezebb változatra.` };
    return { w: null, r: clamp(min + step, 1, hi), note: `Legutóbb legalább ${min} ${unit} ment minden sorozatban.` };
  }
  const inc = ex.inc ?? (COMPOUND.has(ex.slot) ? 2 : 1);
  const top = Math.max(...done.map(s => s.w));
  const reps = done.filter(s => s.w === top).map(s => s.r);
  const lower = () => Math.max(inc, Math.floor(top * 0.9 / inc) * inc);
  if (now - last.at > 21 * 864e5) return { w: lower(), r: lo, note: 'Több mint 3 hét kimaradt, kezdd kicsit könnyebben.' };
  if (reps.length >= sets && reps.every(r => r >= hi)) return { w: top + inc, r: lo, note: `Legutóbb megvolt a ${hi} ismétlés, ma ${String(inc).replace('.', ',')} kg-mal több.` };
  if (reps.every(r => r < lo)) return { w: lower(), r: lo, note: 'Legutóbb nehéz volt, ma kicsit könnyebb súllyal.' };
  return { w: top, r: clamp(Math.min(...reps) + 1, lo, hi), note: 'Ugyanaz a súly, próbálj eggyel több ismétlést.' };
}

export function plates(total, bar = 20) {
  let side = (total - bar) / 2;
  if (side < 0) return null;
  const out = [];
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (side >= p - 1e-9) { out.push(p); side -= p; }
  return { out, rest: Math.round(side * 200) / 100 };
}

/* ---------- Ételkeresés és AI-válasz ---------- */
export function searchFoods(q, own = []) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return [...own, ...FOODS]
    .filter(f => words.every(w => fold(f.name).includes(w)))
    .sort((a, b) => fold(b.name).startsWith(words[0]) - fold(a.name).startsWith(words[0]))
    .slice(0, 12);
}

export const PROMPT = `Táplálkozási elemző vagy. A mellékelt fotón azonosítsd az összes ételt és italt, és becsüld meg az ehető rész tömegét grammban. Méretviszonyításhoz használd a tányért és az evőeszközt. Az összetett fogást bontsd fő összetevőkre, és a látható vagy valószínű sütőolajat, szószt külön tételként add meg.

Ha egy tétel jól megfelel az alábbi lista valamelyik elemének, a "db" mezőbe pontosan azt a nevet írd, különben null legyen:
${FOODS.map(f => f.name).join('; ')}

Csak érvényes JSON-t adj vissza, magyarázat nélkül, ebben a formában:
{"items":[{"name":"magyar név","db":"listaelem vagy null","grams":150,"kcal100":165,"protein100":31,"carbs100":0,"fat100":3.6,"confidence":"magas|közepes|alacsony"}]}
A 100-ra végződő mezők 100 grammra vonatkoznak. Ha nincs étel a képen: {"items":[]}`;

export function parseAI(text) {
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('A válaszban nem találtam feldolgozható adatot.');
  let data;
  try { data = JSON.parse(text.slice(a, b + 1)); } catch { throw new Error('A válasz hiányos vagy hibás. Próbáld újra.'); }
  if (!Array.isArray(data.items)) throw new Error('A válaszban nincs étellista.');
  return data.items.slice(0, 20).map(i => {
    const g = Math.round(clamp(num(i.grams) ?? 100, 1, 3000));
    const hit = i.db && FOODS.find(f => fold(f.name) === fold(String(i.db)));
    const low = i.confidence === 'alacsony';
    if (hit) return { ...hit, g, src: 'adatbázis', low };
    const v = (x, hi) => clamp(num(x) ?? 0, 0, hi);
    return { name: String(i.name || 'Ismeretlen étel').slice(0, 80), g, k: v(i.kcal100, 900), p: v(i.protein100, 100), c: v(i.carbs100, 100), f: v(i.fat100, 100), src: 'AI-becslés', low };
  });
}

/* 7 napos mozgóátlag a naptári napok szerint */
export function trend(weights) {
  return weights.map(w => {
    const t = Date.parse(w.date);
    const win = weights.filter(x => { const d = (t - Date.parse(x.date)) / 864e5; return d >= 0 && d < 7; });
    return { ...w, avg: win.reduce((s, x) => s + x.kg, 0) / win.length };
  });
}
