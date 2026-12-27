// Tiszta számítások, felület nélkül.
import { FOODS, EXERCISES, COMPOUND, SPLITS, AREAS } from './data.js';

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
export function targets(p, adj = 0) {
  const m = p.height / 100;
  const bmi = p.weight / (m * m);
  // Mifflin–St Jeor
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161);
  const tdee = bmr * p.activity + adj;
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

// Minden, ami az eszközökhöz és a kímélendő területekhez illik
export const fits = (slot, p) => EXERCISES.filter(e => !e.old && e.slot === slot && EQ[p.equipment].includes(e.eq) && (!e.gym || p.equipment === 'gym')
  && !e.no.some(a => p.avoid.includes(a)));

export function candidates(slot, p) {
  const ok = fits(slot, p).filter(e => !e.hard);
  // Súlyos változat előnyben, ha van hozzá eszköz
  const loaded = ok.filter(e => e.eq !== 'bw');
  return loaded.length && slot !== 'core' && slot !== 'calf' ? loaded : ok;
}

/* Átvett terv: a megadott gyakorlatok, de ami nem illik az eszközökhöz vagy a kímélendő területekhez, helyettesítve */
function buildCustom(p, swaps, off, custom) {
  return custom.days.map(([name, ids], d) => {
    const used = new Set(), items = [];
    ids.forEach((id, i) => {
      const orig = EXERCISES.find(e => e.id === id), key = `${d}:${i}`;
      if (!orig) return;
      const all = fits(orig.slot, p), free = e => !used.has(e.id);
      const ex = all.find(e => e.id === swaps[key] && free(e)) || all.find(e => e.id === id && free(e))
        || candidates(orig.slot, p).find(e => free(e) && !ids.includes(e.id));
      if (!ex) return;
      used.add(ex.id);
      items.push({ key, ex, ...scheme(ex), off: !!off[key], replaced: !swaps[key] && ex.id !== id ? orig.name : '' });
    });
    return { name, items: items.filter(x => !x.off), removed: items.filter(x => x.off) };
  });
}

/* ---------- Saját felosztás testrészek szerint ---------- */
const ORDER = Object.keys(AREAS), LEGS = ['quad', 'glute', 'calf', 'core'], SMALL = ['tri', 'bi', 'calf', 'core'];
export const areaOf = slot => ORDER.find(a => AREAS[a].slots.includes(slot));
export const minutesOf = (n, p) => n <= COUNT[p.minutes] ? p.minutes : n * 10;

/* A kiválasztott testrészek szétosztása a napokra */
export function distribute(areas, days, minutes) {
  const sel = ORDER.filter(a => areas.includes(a)), only = g => sel.filter(a => g.includes(a));
  if (days <= 3) {
    // Teljes test: a nagy izmok minden nap, a kicsik felváltva, hogy beleférjen az időbe
    const big = sel.filter(a => !SMALL.includes(a)), small = only(SMALL), room = Math.max(COUNT[minutes], big.length);
    return Array.from({ length: days }, (_, d) => {
      const s = small.filter((_, i) => i % days === d % days);
      small.forEach((_, i) => { const a = small[(d + i) % small.length]; if (big.length + s.length < room && !s.includes(a)) s.push(a); });
      if (!big.length && !s.length) s.push(small[d % small.length]);
      return ORDER.filter(a => big.includes(a) || s.includes(a));
    });
  }
  const upper = only(['chest', 'back', 'delts', 'tri', 'bi']), legs = only(LEGS), push = only(['chest', 'delts', 'tri']), pull = only(['back', 'bi']);
  const want = { 4: [upper, legs, upper, legs], 5: [upper, legs, push, pull, legs], 6: [push, pull, legs, push, pull, legs] }[days];
  if (want.every(x => x.length)) return want.map(x => [...x]);
  const groups = [push, pull, legs].filter(x => x.length);
  return Array.from({ length: days }, (_, d) => [...groups[d % groups.length]]);
}
export function dayNames(split) {
  const base = split.map(a => {
    const n = ORDER.filter(x => a.includes(x)).map((x, i) => i ? AREAS[x].name.toLowerCase() : AREAS[x].name).join(' + ').replace(',', ' és');
    return a.length <= 3 && n.length <= 28 ? n : a.every(x => LEGS.includes(x)) ? 'Alsótest' : a.some(x => LEGS.includes(x) && x !== 'core') ? 'Teljes test' : 'Felsőtest';
  });
  return base.map((n, i) => base.filter(x => x === n).length > 1 ? `${n} ${'ABCDEF'[base.slice(0, i).filter(x => x === n).length]}` : n);
}
function buildSplit(p, swaps, off, split) {
  const seen = {}, names = dayNames(split);
  return split.map((areas, d) => {
    const sel = ORDER.filter(a => areas.includes(a)), max = Math.max(COUNT[p.minutes], sel.length), used = new Set(), items = [];
    for (let round = 0; round < 4; round++) for (const a of sel) {
      const slot = AREAS[a].slots[round];
      if (!slot || items.length >= max) continue;
      // Ha ehhez a mintához nincs gyakorlat, a testrész másik mintájából választunk
      const from = [slot, ...AREAS[a].slots].map(s => candidates(s, p).filter(e => !used.has(e.id))).find(c => c.length);
      if (!from) continue;
      const key = `${d}:${a}${round}`, s = from[0].slot, all = candidates(s, p), n = seen[s] ?? 0;
      let ex = fits(s, p).find(e => e.id === swaps[key] && !used.has(e.id));
      for (let k = 0; !ex && k < all.length; k++) { const e = all[(n + k) % all.length]; if (!used.has(e.id)) ex = e; }
      seen[s] = n + 1; used.add(ex.id);
      items.push({ key, ex, ...scheme(ex), off: !!off[key] });
    }
    // Nehéz, több ízületes gyakorlatok előre, a törzs a végére
    const rank = x => x.ex.slot === 'core' ? 2 : COMPOUND.has(x.ex.slot) && !x.ex.iso ? 0 : 1;
    items.sort((a, b) => rank(a) - rank(b));
    return { name: names[d], items: items.filter(x => !x.off), removed: items.filter(x => x.off) };
  });
}

export function buildPlan(p, swaps = {}, off = {}, custom = null, split = null) {
  if (custom) return buildCustom(p, swaps, off, custom);
  if (split) return buildSplit(p, swaps, off, split);
  const seen = {};
  return SPLITS[p.days].map(([name, slots], d) => {
    const used = new Set(), items = [];
    const add = (slot, i, max) => {
      if (items.length >= max) return;
      const cand = candidates(slot, p);
      const n = seen[slot] ?? 0;
      const swapped = fits(slot, p).find(e => e.id === swaps[`${d}:${i}`] && !used.has(e.id));
      let ex = swapped;
      for (let k = 0; !ex && k < cand.length; k++) {
        const e = cand[(n + k) % cand.length];
        if (!used.has(e.id)) ex = e;
      }
      if (!ex) return;
      seen[slot] = n + 1;
      used.add(ex.id);
      items.push({ key: `${d}:${i}`, ex, ...scheme(ex), off: !!off[`${d}:${i}`] });
    };
    slots.forEach((slot, i) => add(slot, i, COUNT[p.minutes]));
    // Ha a kímélendő területek miatt kevés maradt, pótoljuk legalább 4-re
    FILL.forEach((slot, i) => add(slot, `p${i}`, 4));
    return { name, items: items.filter(x => !x.off), removed: items.filter(x => x.off) };
  });
}

export function scheme(ex) {
  if (ex.secs) return { sets: 3, lo: 20, hi: 45, rest: 60 };
  if (COMPOUND.has(ex.slot) && !ex.iso) return { sets: 3, lo: 8, hi: 12, rest: 120 };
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

/* ---------- Bemelegítés ---------- */
const GROUP = { squat: 'láb', hinge: 'láb', lunge: 'láb', hpush: 'nyomás', vpush: 'nyomás', hpull: 'húzás', vpull: 'húzás' };
/* before: az edzésben előtte lévő gyakorlatok. Ha azok már bemelegítették az izmot, egy sorozat elég. */
export function warmup(ex, w, before = []) {
  if (ex.eq === 'bw' || ex.iso || !COMPOUND.has(ex.slot) || !(w > 0)) return [];
  const warm = before.some(b => GROUP[b.slot] === GROUP[ex.slot] && b.eq !== 'bw' && !b.iso);
  const step = ex.eq === 'db' ? 1 : 2.5;
  const at = (pct, r) => ({ w: Math.round(w * pct / step) * step, r });
  let sets;
  if (ex.eq === 'bb') sets = warm ? [at(0.7, 5)] : [{ w: 20, r: 10 }, at(0.58, 6), at(0.82, 3)];
  else sets = warm ? [at(0.7, 5)] : [at(0.5, 10), at(0.75, 5)];
  const min = ex.eq === 'bb' ? 20 : step;
  // Csak a munkasúlynál könnyebb, egymás után növekvő sorozatok maradnak
  return sets.filter(s => s.w >= min && s.w < w).filter((s, i, a) => i === 0 || s.w > a[i - 1].w);
}

/* ---------- Kalóriacél pontosítása ---------- */
const KCAL_PER_KG = 7700, DAY = 864e5;
export const NEED = { span: 14, weights: 8, meals: 10, cover: 0.75 };
/* A naplózott bevitelből és a testsúly trendjéből becsli a valódi napi felhasználást.
   Minél zajosabb a mérés, annál kevésbé tér el az eddigi becsléstől. */
export function calibrate(profile, meals, weights, adj = 0, today = dayKey()) {
  const end = Date.parse(today), inWin = d => { const x = (end - Date.parse(d)) / DAY; return x >= 0 && x <= 28; };
  const ws = weights.filter(w => inWin(w.date)).sort((a, b) => a.date.localeCompare(b.date));
  const byDay = {};
  meals.forEach(m => { if (inWin(m.date) && m.date !== today) byDay[m.date] = (byDay[m.date] || 0) + m.k * m.g / 100; });
  const first = ws[0]?.date, last = ws.at(-1)?.date;
  const span = ws.length ? Math.round((Date.parse(last) - Date.parse(first)) / DAY) : 0;
  // 800 kcal alatti nap szinte biztosan hiányos napló
  const days = Object.entries(byDay).filter(([d, k]) => k >= 800 && d >= first && d <= last).map(([, k]) => k);
  const total = Object.values(byDay).filter(k => k >= 800).length;
  const progress = { span, weights: ws.length, meals: ws.length ? days.length : total };
  if (profile.age < 18) return { state: 'off' };
  if (span < NEED.span || ws.length < NEED.weights || days.length < NEED.meals || days.length < span * NEED.cover)
    return { state: 'wait', progress: { ...progress, needMeals: Math.max(NEED.meals, Math.ceil(span * NEED.cover)) } };

  const xs = ws.map(w => (Date.parse(w.date) - Date.parse(first)) / DAY), n = ws.length;
  const mx = xs.reduce((a, b) => a + b) / n, my = ws.reduce((a, w) => a + w.kg, 0) / n;
  const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  const slope = xs.reduce((a, x, i) => a + (x - mx) * (ws[i].kg - my), 0) / sxx;
  const sd = Math.max(0.3, Math.sqrt(xs.reduce((a, x, i) => a + (ws[i].kg - my - slope * (x - mx)) ** 2, 0) / (n - 2)));
  const se = KCAL_PER_KG * sd / Math.sqrt(sxx);
  const intake = days.reduce((a, b) => a + b) / days.length;
  const now = targets(profile, adj);
  const trust = 250 ** 2 / (250 ** 2 + se ** 2);
  const diff = intake - slope * KCAL_PER_KG - now.tdee;
  let delta = clamp(trust * diff, -250, 250);
  const bmi = profile.weight / (profile.height / 100) ** 2;
  if (bmi < 20) delta = Math.max(0, delta);
  delta = Math.round(delta / 10) * 10;
  const next = targets(profile, adj + delta);
  return { // Csak akkor javaslunk, ha az eltérés egyértelműen nagyobb a mérési zajnál
    state: Math.abs(next.kcal - now.kcal) >= 70 && Math.abs(diff) > 1.8 * se ? 'suggest' : 'ok', delta, now: now.kcal, next: next.kcal, perWeek: slope * 7, intake: Math.round(intake), span };
}

/* Becsült idő percben: általános és bemelegítő sorozatok, sorozatok pihenővel, gépváltás, kardió, nyújtás */
export const duration = (items, cardio = 0) => Math.round((8 + 5 + items.reduce((m, x) => m + (x.sets * 45 + (x.sets - 1) * x.rest + 90) / 60, 0) + cardio + 5) / 5) * 5;
