// Jutalmak: mindig a naplóból számolva, így törlés vagy visszaállítás után is pontosak.
// Fogyásért, kevés kalóriáért és a terven felüli edzésért szándékosan nem jár pont.
import { EXERCISES } from './data.js';
import { dayKey } from './logic.js';

const PT = { workout: 100, week: 100, best: 25, food: 10 };
export const LEVELS = ['Kezdő', 'Belelendült', 'Rendszeres', 'Kitartó', 'Erősödő', 'Haladó', 'Edzett', 'Tapasztalt', 'Rutinos', 'Mester'];
const floorOf = n => 150 * n * (n - 1); // az n. szint alsó határa

const monday = key => { const d = new Date(key + 'T12:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayKey(d); };
const addDays = (key, n) => { const d = new Date(key + 'T12:00'); d.setDate(d.getDate() + n); return dayKey(d); };
const better = (a, b) => (a.w ?? 0) > (b.w ?? 0) || ((a.w ?? 0) === (b.w ?? 0) && a.r > b.r);

export function rewards(history, meals, goalNow, today = dayKey()) {
  const hist = [...history].sort((a, b) => a.at - b.at);
  // Egyéni csúcsok: csak akkor, ha már volt mihez mérni
  const best = {}; let bests = 0, volume = 0, comeback = false;
  const weeks = {}; let lastBests = [];
  hist.forEach((h, i) => {
    const day = dayKey(new Date(h.at));
    lastBests = [];
    h.ex.forEach(x => {
      const top = x.sets.reduce((m, s) => !m || better(s, m) ? s : m, null);
      if (!top) return;
      if (best[x.id] && better(top, best[x.id])) lastBests.push({ id: x.id, name: EXERCISES.find(e => e.id === x.id)?.name ?? x.id, ...top });
      if (!best[x.id] || better(top, best[x.id])) best[x.id] = top;
      x.sets.forEach(s => { volume += (s.w || 0) * s.r; });
    });
    if (lastBests.length) bests++;
    if (i && h.at - hist[i - 1].at > 14 * 864e5) comeback = true;
    const w = weeks[monday(day)] ??= { days: new Set(), goal: goalNow };
    w.days.add(day); w.goal = h.goal || goalNow;
  });

  const thisWeek = monday(today);
  let streak = 0, longest = 0, points = 0, done = 0, frozenMonth = '', freezeLeft = true;
  const first = Object.keys(weeks).sort()[0];
  for (let k = first; k && k <= thisWeek; k = addDays(k, 7)) {
    const w = weeks[k], n = w?.days.size ?? 0, goal = w?.goal ?? goalNow, met = n >= goal;
    points += Math.min(n, goal) * PT.workout + (met ? PT.week : 0);
    if (met) { streak++; done++; }
    else if (k !== thisWeek && k !== first) {
      // Havonta egy kihagyott hét nem töri meg a sorozatot
      if (streak && frozenMonth !== k.slice(0, 7)) frozenMonth = k.slice(0, 7); else streak = 0;
    }
    longest = Math.max(longest, streak);
  }
  freezeLeft = frozenMonth !== thisWeek.slice(0, 7);

  const kcal = {};
  meals.forEach(m => { if (m.date <= today) kcal[m.date] = (kcal[m.date] || 0) + m.k * m.g / 100; });
  const full = Object.keys(kcal).filter(d => kcal[d] >= 800).sort();
  let run = 0, foodRun = 0;
  full.forEach((d, i) => { run = i && addDays(full[i - 1], 1) === d ? run + 1 : 1; foodRun = Math.max(foodRun, run); });
  points += bests * PT.best + full.length * PT.food;

  let level = 1; while (level < LEVELS.length && points >= floorOf(level + 1)) level++;
  const n = hist.length, B = (id, plate, name, desc, have, need) => ({ id, plate, name, desc, have: Math.min(have, need), need, got: have >= need });
  const badges = [
    B('w1', '1', 'Az első lépés', 'Fejezd be az első edzésed', n, 1),
    B('w10', '10', 'Tízes', '10 befejezett edzés', n, 10),
    B('w25', '25', 'Huszonötös', '25 befejezett edzés', n, 25),
    B('w50', '50', 'Ötvenes', '50 befejezett edzés', n, 50),
    B('w100', '100', 'Százas', '100 befejezett edzés', n, 100),
    B('s1', '1h', 'Teljes hét', 'Egy héten minden tervezett edzés megvan', done, 1),
    B('s4', '4h', 'Négy hét', '4 hetes sorozat', longest, 4),
    B('s12', '12h', 'Tizenkét hét', '12 hetes sorozat', longest, 12),
    B('p1', 'PR', 'Egyéni csúcs', 'Dönts meg egy korábbi eredményed', bests, 1),
    B('p10', '10×', 'Csúcsdöntő', 'Egyéni csúcs 10 edzésen', bests, 10),
    B('v10', '10 t', 'Tíz tonna', 'Összesen 10 000 kg megmozgatott súly', Math.round(volume), 10000),
    B('v100', '100 t', 'Száz tonna', 'Összesen 100 000 kg megmozgatott súly', Math.round(volume), 100000),
    B('f7', '7 n', 'Pontos napló', 'Teljes ételnapló 7 egymást követő napon', foodRun, 7),
    B('back', '↩', 'Újra itt', 'Térj vissza két hétnél hosszabb kihagyás után', comeback ? 1 : 0, 1)
  ];
  const cur = weeks[thisWeek];
  return { points, level, title: LEVELS[level - 1], from: floorOf(level), to: level < LEVELS.length ? floorOf(level + 1) : null,
    streak, longest, freezeLeft, week: { n: cur?.days.size ?? 0, goal: cur?.goal ?? goalNow }, badges, lastBests };
}
