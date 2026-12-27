// Heti menü, meal prep és bevásárlólista. A tápértékek nyers, 100 g-ra vonatkozó átlagok.
// Árak lejben: romániai Lidl, a Monitorul Prețurilor adataiból, PRICE_DATE napján. ro: a termék neve a polcon. promo: akciós ár.
import { COOK, SIDES, CUT_TIPS, roast } from './cook.js';
export const PRICE_DATE = '2026-12-26';
export const SECTIONS = ['Zöldség, gyümölcs', 'Hús, hal', 'Tejtermék, tojás', 'Pékáru', 'Tartós élelmiszer', 'Fagyasztott'];
const I = (name, ro, sec, k, p, c, f, buy, opt = {}) => ({ name, ro, sec, k, p, c, f, ...buy, ...opt });
const kg = lei => ({ loose: lei }), pk = (...packs) => ({ packs }), promo = true;
export const ING = {
  chicken: I('Csirkemellfilé', 'Piept de pui dezosat', 1, 110, 23, 0, 1.5, kg(32.9)),
  pork: I('Sertéscomb, csont nélkül', 'Pulpă de porc fără os', 1, 135, 21, 0, 5.5, kg(19.9), { tag: 'pork' }),
  mince: I('Csirke darálthús', 'Carne tocată de pui', 1, 150, 18.5, 0, 8.5, pk([500, 11.99])),
  fish: I('Alaszkai tőkehalfilé', 'File de cod de Alaska', 5, 75, 17.5, 0, 0.6, pk([500, 19.99], [800, 24.99]), { tag: 'fish' }),
  tuna: I('Tonhal saját lében, 195 g-os', 'File de ton în suc propriu', 4, 110, 25, 0, 1, pk([150, 9.69]), { tag: 'fish', note: 'lecsepegtetve kb.' }),
  egg: I('Tojás, M', 'Ouă M', 2, 143, 12.6, 0.7, 9.9, pk([550, 10.99], [1650, 29.99]), { tag: 'egg', piece: 55 }),
  quark: I('Tehéntúró', 'Brânză de vaci', 2, 100, 14, 3.5, 3.3, pk([275, 6.99], [1000, 20.99]), { tag: 'dairy' }),
  // A Lidl 2%-os „stil grecesc” joghurtjában csak kb. 3,6 g fehérje van, ezért skyr az alap
  skyr: I('Natúr skyr vagy görög joghurt', 'Skyr natur Pilos', 2, 62, 11, 4, 0.2, pk([500, 8.79]), { tag: 'dairy' }),
  milk: I('Tej, 1,5%', 'Lapte UHT 1,5%', 2, 46, 3.4, 4.8, 1.5, pk([1000, 4.75]), { tag: 'dairy' }),
  cheese: I('Sajt', 'Cașcaval Dalia', 2, 350, 25, 1, 27, pk([300, 11.49]), { tag: 'dairy' }),
  rice: I('Hosszú szemű rizs', 'Orez bob lung', 4, 350, 7, 78, 0.7, pk([1000, 5.99])),
  pasta: I('Durumtészta', 'Spaghete din grâu dur', 4, 355, 12.5, 71, 1.6, pk([500, 3.79])),
  oats: I('Zabpehely', 'Fulgi de ovăz', 4, 372, 13, 59, 7, pk([500, 2.69])),
  lentil: I('Zöld lencse, száraz', 'Linte verde', 4, 350, 24, 52, 1.5, pk([1000, 10.59]), { tag: 'legume' }),
  beans: I('Vörösbab, 425 ml-es', 'Fasole roșie', 4, 100, 7, 15, 0.5, pk([240, 3.45]), { tag: 'legume', note: 'lecsepegtetve kb.' }),
  corn: I('Csemegekukorica, 425 ml-es', 'Porumb dulce', 4, 80, 2.7, 16, 1.2, pk([285, 4.99]), { note: 'lecsepegtetve kb.' }),
  passata: I('Passzírozott paradicsom', 'Roșii pasate', 4, 30, 1.5, 5, 0.2, pk([500, 5.49])),
  bread: I('Teljes kiőrlésű kenyér', 'Pâine integrală', 3, 245, 10, 44, 3, pk([500, 4.09])),
  peas: I('Fagyasztott zöldborsó', 'Mazăre fină congelată', 5, 80, 5.5, 11, 0.5, pk([450, 3.99]), { tag: 'legume' }),
  broccoli: I('Fagyasztott brokkoli', 'Broccoli congelat', 5, 34, 2.8, 4, 0.4, pk([450, 4.49]), { promo }),
  potato: I('Burgonya', 'Cartofi albi', 0, 77, 2, 17, 0.1, kg(2.59)),
  onion: I('Vöröshagyma', 'Ceapă roșie', 0, 40, 1.1, 9, 0.1, kg(2.49), { promo }),
  carrot: I('Sárgarépa', 'Morcovi', 0, 41, 0.9, 9, 0.2, kg(2.29), { promo }),
  cabbage: I('Fejes káposzta', 'Varză albă', 0, 25, 1.3, 5, 0.1, kg(1.99), { promo }),
  pepper: I('Zöld húsos paprika', 'Ardei gras verde', 0, 25, 1, 5, 0.3, kg(7.99), { promo }),
  tomato: I('Paradicsom', 'Roșii', 0, 18, 0.9, 3.9, 0.2, kg(9.99), { promo }),
  cucumber: I('Uborka', 'Castraveți', 0, 15, 0.7, 3, 0.1, kg(4.99), { promo }),
  apple: I('Alma', 'Mere Golden', 0, 52, 0.3, 13, 0.2, kg(4.99)),
  banana: I('Banán', 'Banane', 0, 89, 1.1, 22, 0.3, kg(6.99)),
  oil: I('Napraforgóolaj', 'Ulei de floarea-soarelui', 4, 884, 0, 0, 100, pk([920, 7.49]), { home: true }),
  garlic: I('Fokhagyma', 'Usturoi', 0, 140, 6, 30, 0.5, pk([250, 7.49]), { home: true })
};
// slot: b reggeli, m főétel, s nasi. fresh: frissen készül, nem előre. Ahol nincs steps, ott a cook.js lépései érvényesek
const R = (id, slot, name, min, ing, steps = null, opt = {}) => ({ id, slot, name, min, ing, steps, ...opt });
export const RECIPES = [
  R('oatapple', 'b', 'Almás-túrós zabkása', 10, { oats: 70, milk: 250, quark: 125, apple: 120 }, ['Tedd a zabot és a tejet kis lábosba, közepes fokozatra. Kevergesd, mert a tej könnyen leég és kifut.', 'Amikor bugyog, vedd kis fokozatra, és főzd 4–5 percig, amíg besűrűsödik.', 'Vedd le a tűzről. Reszeld bele az almát, keverd hozzá a túrót, és szórd meg fahéjjal.'], { fresh: true }),
  R('overnight', 'b', 'Banános zab hűtőből', 5, { oats: 70, skyr: 200, quark: 100, banana: 120 }, ['Keverd össze a zabot, a skyrt, a túrót és kb. 1 dl vizet egy dobozban.', 'Tedd a hűtőbe egy éjszakára.', 'Reggel szeleteld rá a banánt.'], { keep: 'Dobozonként 3 napra előre elkészítheted, a banán nélkül.' }),
  R('eggbread', 'b', 'Rántotta kenyérrel, paradicsommal', 10, { egg: 165, bread: 110, tomato: 120, onion: 30, oil: 5 }, ['Vágd apróra a hagymát. Üsd egy tálba a tojásokat, sózd meg, és verd fel villával.', 'Serpenyőben, közepes fokozaton melegítsd az olajat 1 percig, majd pirítsd a hagymát 3–4 percig, amíg puha.', 'Vedd kicsit lejjebb, öntsd rá a tojást, és lassan kevergesd 2–3 percig, amíg sehol sem folyós.', 'Vedd le azonnal, mert a forró serpenyőben tovább szárad. Kenyérrel és paradicsommal edd.'], { fresh: true }),
  R('quarkbread', 'b', 'Körözött kenyérrel, uborkával', 10, { quark: 200, skyr: 40, onion: 20, bread: 120, cucumber: 100 }, ['Keverd ki a túrót a skyrrel, a reszelt hagymával, pirospaprikával és sóval.', 'Kend a kenyérre, és uborkával edd.'], { keep: 'A körözött 3 napig eláll a hűtőben, zárt dobozban.' }),
  R('oatpancake', 'b', 'Banános zabpalacsinta túróval', 15, { oats: 65, egg: 110, banana: 120, quark: 100, oil: 4 }, ['Villával törd péppé a banánt, keverd össze a tojással és a zabbal, vagy turmixold simára. Pihentesd 5 percig, hogy a zab megszívja magát.', 'Kend ki vékonyan olajjal a serpenyőt, és melegítsd közepes fokozaton 2 percig.', 'Tegyél bele tenyérnyi halmokat. Kb. 2 perc után, amikor a széle megszilárdult, fordítsd meg lapáttal, és süsd még 1–2 percig.', 'Ha kívül gyorsan barnul, de belül nyers, vedd lejjebb. Tálald a túróval.'], { fresh: true }),
  R('chickbread', 'b', 'Csirkés szendvics', 15, { chicken: 130, bread: 130, tomato: 100, oil: 6 }, null, { keep: 'A megsült hús 3 napig eláll a hűtőben, a többit fagyaszd le adagonként.' }),

  R('chickrice', 'm', 'Fokhagymás csirke rizzsel, brokkolival', 30, { chicken: 200, rice: 90, broccoli: 150, garlic: 5, oil: 10 }),
  R('paprikash', 'm', 'Paprikás csirke tésztával', 35, { chicken: 200, pasta: 85, onion: 70, pepper: 60, skyr: 50, oil: 8 }),
  R('chili', 'm', 'Chilis bab darált hússal', 30, { mince: 150, beans: 120, corn: 60, passata: 150, onion: 50, rice: 60, oil: 4 }),
  R('bolognese', 'm', 'Bolognai, sok zöldséggel', 35, { mince: 165, pasta: 85, passata: 180, carrot: 80, onion: 50, garlic: 4, oil: 4 }),
  R('stew', 'm', 'Sertéspörkölt főtt krumplival', 70, { pork: 210, potato: 350, onion: 110, pepper: 60, oil: 9 }),
  R('traychicken', 'm', 'Tepsis csirke krumplival, répával', 45, { chicken: 200, potato: 350, carrot: 120, onion: 60, oil: 12 }),
  R('lentil', 'm', 'Lencsefőzelék csirkével', 45, { lentil: 85, chicken: 150, carrot: 60, onion: 50, skyr: 40, oil: 8 }),
  R('fishpotato', 'm', 'Sült tőkehal krumplival, uborkás skyrrel', 35, { fish: 235, potato: 380, skyr: 100, cucumber: 100, oil: 14 }),
  R('cabbagerice', 'm', 'Káposztás darált hús rizzsel', 30, { mince: 165, cabbage: 250, rice: 75, carrot: 60, onion: 50, oil: 4 }),
  R('ricemeat', 'm', 'Csirkés rizses hús borsóval', 40, { chicken: 190, rice: 85, peas: 100, carrot: 60, onion: 50, oil: 7, cheese: 15 }),
  R('tunapasta', 'm', 'Tonhalas paradicsomos tészta', 20, { tuna: 130, pasta: 95, passata: 150, corn: 70, onion: 40, oil: 7 }),
  R('lecso', 'm', 'Csirkés lecsó tojással', 30, { chicken: 140, egg: 110, pepper: 220, tomato: 180, onion: 70, bread: 100, oil: 8 }),

  R('quarkapple', 's', 'Fahéjas túró almával', 5, { quark: 200, apple: 150 }, ['Reszeld a túróba az almát, és szórd meg fahéjjal.'], { fresh: true }),
  R('yogbanana', 's', 'Banános-túrós skyr', 5, { skyr: 150, quark: 90, banana: 90 }, ['Keverd össze a skyrt a túróval, és szeleteld bele a banánt.'], { fresh: true }),
  R('eggsnack', 's', 'Főtt tojás kenyérrel', 10, { egg: 110, bread: 50, cucumber: 60 }, ['Forralj vizet kis lábosban, és kanállal óvatosan engedd bele a tojásokat.', 'Közepes fokozaton főzd 10 percig, ekkor a sárgája is kemény.', 'Tedd hideg vízbe 5 percre, így könnyebb meghámozni. Kenyérrel és uborkával edd.'], { keep: 'A héjas főtt tojás a hűtőben több napig eláll.' }),
  R('chicksnack', 's', 'Csirkefalatok kenyérrel', 15, { chicken: 110, bread: 50, tomato: 60, oil: 3 }, null, { keep: 'A megsült hús 3 napig eláll a hűtőben, a többit fagyaszd le adagonként.' })
];
RECIPES.forEach(r => Object.assign(r, COOK[r.id]));
const show = (id, g) => { const u = ING[id].piece; return u ? `${Math.round(g / u)} db` : g >= 1000 ? `${(g / 1000).toLocaleString('hu-HU', { maximumFractionDigits: 1 })} kg` : `${Math.round(g)} g`; };

/* A konyha: ennyi főzőlapot használ egyszerre, és ennyi gramm hús fér egy rétegben az air fryerbe (0: nincs) */
export const KITCHEN = { hobs: 2, basket: 600 };
const num = x => x.toLocaleString('hu-HU', { maximumFractionDigits: 1 });
const half = x => num(Math.max(0.5, Math.round(x * 2) / 2));
const fill = (t, ing, n) => t.replace(/\{tk:([\d.]+)\}/g, (_, q) => half(q * n)).replace(/\{dl:([\d.]+)\}/g, (_, q) => half(q * n)).replace(/\{l:(\w+):(\d)\}/g, (_, i, q) => num(ing[i] * q / 1000))
  .replace('{edény}', n > 3 ? 'Nagy, 4–5 literes lábos' : 'Közepes lábos').replace(/\{(\w+)\}/g, (_, i) => show(i, ing[i] || 0));

/* Egy főzőnap: közös előkészítés, majd időzítés egy szakácsra. Mindig azt kezdjük, amiből a legtöbb van hátra. */
export function cookPlan(menu, bi, kitchen) {
  const b = menu.blocks[bi], n = b.days * menu.people, day = dayOf(b, menu.target);
  const dishes = Object.values(day.filter(x => x.r.chains).reduce((o, x) => { const d = o[x.r.id] ??= { r: x.r, n: 0, ing: {} }; d.n += n; for (const [i, g] of Object.entries(x.ing)) d.ing[i] = (d.ing[i] || 0) + g * n; return o; }, {}));
  return { n, day, dishes, ...schedule(dishes, n, kitchen), fridge: Math.min(3, b.days) * menu.people, freeze: Math.max(0, b.days - 3) * menu.people };
}
export function schedule(dishes, n, { hobs, basket } = KITCHEN) {
  // Az air fryer a legkisebb csirkeadagot kapja, ha két körben megsül (ha a sütő is foglalt, háromban). A többi egyszerre a sütőbe megy
  const roasts = dishes.filter(d => d.r.chains.some(c => c.roast)).sort((a, z) => a.ing.chicken - z.ing.chicken);
  const shared = roasts.length > 1 || dishes.some(d => d.r.chains.some(c => c[0]?.[4] === 'sütő'));
  const fry = roasts[0]?.ing.chicken <= basket * (shared ? 3 : 2) ? roasts[0] : null;
  // 1. darabolás alapanyagonként, a nyers hús a végén
  const cuts = {};
  dishes.forEach(d => Object.entries(d.r.cut || {}).forEach(([i, how]) => (cuts[i] ??= []).push({ how, g: d.ing[i], name: d.r.name })));
  const raw = i => ING[i].sec === 1;
  const prep = Object.entries(cuts).sort((a, z) => raw(a[0]) - raw(z[0])).map(([i, l]) => {
    const ways = Object.entries(l.reduce((o, x) => { o[x.how] = (o[x.how] || 0) + x.g; return o; }, {}));
    const total = l.reduce((s, x) => s + x.g, 0);
    return { id: 'c-' + i, raw: raw(i), min: Math.max(1, Math.round(total / (raw(i) ? 180 : 130))), text: `${ING[i].name}, ${show(i, total)}: ${ways.length > 1 ? ways.map(([h, g]) => `${show(i, g)} ${h}`).join(', ') : ways[0][0]}.`,
      how: [...new Set(ways.map(([h]) => CUT_TIPS[`${i} ${h}`] ?? CUT_TIPS[i]))], split: l.length > 1 ? l.map(x => `${x.name}: ${show(i, x.g)}`).join(', ') : '' };
  });
  // 2. főzés
  const slow = Math.min(1.6, Math.max(1, 0.7 + n * 0.06));
  const chains = dishes.flatMap(d => d.r.chains.map((c, k) => {
    const steps = c.roast ? roast(c, d.ing.chicken, show('chicken', d.ing.chicken), d === fry ? basket : 0) : c;
    return { key: `${d.r.id}${k}`, dish: d.r.name, at: steps[0][4] ?? 'főzőlap', steps: steps.map(([a, w, t, how]) => ({ a: Math.round(a * slow), w, t, how: how.map(x => fill(x, d.ing, d.n)) })) };
  }));
  for (const [k, [name, a, w, t, how]] of Object.entries(SIDES)) {
    const l = dishes.filter(d => d.r.side === k), x = l.reduce((s, d) => s + d.ing[k], 0), portions = l.reduce((s, d) => s + d.n, 0), water = Math.min(5, Math.max(1, Math.ceil(x / 100)));
    if (l.length) chains.push({ key: k, dish: `Köret: ${name}`, at: 'főzőlap', steps: [{ a, w, t: t.replace('{x}', show(k, x)), how: [...how.map(h => fill(h.replace('{víz}', water).replace('{só}', half(water / 2)), { [k]: x }, portions)),
      ...(x > 800 ? ['Ennyihez nagy, legalább 5 literes fazék kell. Ha nincs, főzd meg két részletben.'] : []), ...(l.length > 1 ? [`Ebből ${l.map(d => `${show(k, d.ing[k])} megy ide: ${d.r.name}`).join(', ')}.`] : [])] }] });
  }
  const oven = chains.some(c => c.at === 'sütő');
  if (oven) prep.splice(prep.findIndex(x => x.raw) < 0 ? prep.length : prep.findIndex(x => x.raw), 0, { id: 'oven', min: 1, text: 'Kapcsold be a sütőt 200 °C-ra, alsó-felső sütésre.', how: ['Kb. 10–15 perc alatt melegszik fel, általában kialszik a lámpája, amikor kész. Légkeverésen elég 180 °C.'], split: '' });
  // Egyszerre legfeljebb ennyi lánc fér el egy helyen
  const room = { 'főzőlap': hobs, 'air fryer': 1, 'sütő': 1, pult: 9 };
  chains.forEach(c => Object.assign(c, { i: 0, ready: 0 }));
  const hot = c => c.at === 'sütő' || c.at === 'air fryer';
  const left = c => c.steps.slice(c.i).reduce((s, x) => s + x.a + x.w, 0), cook = [];
  let t = 0;
  while (chains.some(c => c.i < c.steps.length)) {
    const busy = at => chains.filter(c => c.at === at && c.i > 0 && (c.i < c.steps.length || c.ready > t)).length;
    // Nem kezdünk olyanba, ami miatt a közben elkészülő hús vagy tészta 4 percnél tovább várna
    const next = Math.min(...chains.filter(c => c.ready > t).map(c => c.ready));
    const can = chains.filter(c => c.i < c.steps.length && c.ready <= t && (c.i > 0 || busy(c.at) < room[c.at]) && t + c.steps[c.i].a <= next + 4).sort((a, z) => (z.i > 0) - (a.i > 0) || (a.i ? hot(z) - hot(a) || a.steps[a.i].a - z.steps[z.i].a : left(z) - left(a)))[0];
    if (!can) { t = next; continue; }
    const s = can.steps[can.i]; cook.push({ id: `s-${can.key}-${can.i}`, at: t, end: t + s.a, wait: s.w, dish: can.dish, place: can.at, text: s.t, how: s.how });
    t += s.a; can.i++; can.ready = t + s.w;
  }
  const prepMin = Math.ceil(prep.reduce((s, x) => s + x.min, 0) / 5) * 5, cookMin = Math.max(0, ...chains.map(c => c.ready)), pots = chains.filter(c => c.at === 'főzőlap').length;
  return { prep, cook, prepMin, cookMin, total: Math.ceil((prepMin + cookMin + 10) / 5) * 5, oven, fryer: !!fry, pots, hobs: Math.min(hobs, pots) };
}
export const NO = { pork: 'Sertés', fish: 'Hal', dairy: 'Tejtermék', egg: 'Tojás', legume: 'Hüvelyes' };
export const SLOTS = [['b', 'Reggeli', 0.25, 'b'], ['l', 'Ebéd', 0.33, 'm'], ['d', 'Vacsora', 0.30, 'm'], ['s', 'Nasi', 0.12, 's']];
export const recipe = id => RECIPES.find(r => r.id === id);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const macros = ing => Object.entries(ing).reduce((t, [id, g]) => { for (const x of ['k', 'p', 'c', 'f']) t[x] += ING[id][x] * g / 100; return t; }, { k: 0, p: 0, c: 0, f: 0 });

/* Egy adag a célkalóriához igazítva, konyhában is kimérhető mennyiségekre kerekítve */
export function portion(id, kcal) {
  const r = recipe(id), q = clamp(kcal / macros(r.ing).k, 0.6, 1.9), ing = {};
  for (const [i, g] of Object.entries(r.ing)) {
    const x = g * q, u = ING[i].piece;
    ing[i] = u ? Math.max(1, Math.round(x / u)) * u : x < 20 ? Math.max(1, Math.round(x)) : x < 60 ? Math.round(x / 5) * 5 : Math.round(x / 10) * 10;
  }
  return { r, ing, ...macros(ing) };
}
export const splitDays = (n, cook = 2) => n <= 4 || cook === 1 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)];
export const dayOf = (block, target) => SLOTS.map(([s, name, share]) => ({ s, name, ...portion(block[s], target.kcal * share) }));
// 3 napnál hosszabb adaghoz csak fagyasztható főétel jó
export const allowed = (type, no, days = 1) => RECIPES.filter(r => r.slot === type && (type !== 'm' || days <= 3 || r.frz) && !Object.keys(r.ing).some(i => no.includes(ING[i].tag)));

/* Bevásárlás: mennyi kell, melyik kiszerelésből, mennyiért */
function buy(id, need, prices) {
  const x = ING[id], ref = x.loose ?? x.packs[0][1], q = (prices[id] ?? ref) / ref;
  if (x.loose) { const g = Math.ceil(need / 100) * 100; return { g, cost: g / 1000 * x.loose * q, text: '' }; }
  const [small, big] = x.packs; let best = null;
  for (let b = 0; b <= (big ? Math.ceil(need / big[0]) : 0); b++) {
    const s = Math.max(0, Math.ceil((need - b * (big?.[0] ?? 0)) / small[0])), cost = (s * small[1] + b * (big?.[1] ?? 0)) * q;
    if (!best || cost < best.cost) best = { cost, s, b, g: s * small[0] + b * (big?.[0] ?? 0) };
  }
  return { ...best, packs: [[best.b, big?.[0]], [best.s, small[0]]].filter(p => p[0]) };
}
export function shopping(menu, prices = {}) {
  const need = {};
  menu.blocks.forEach(b => dayOf(b, menu.target).forEach(m => Object.entries(m.ing).forEach(([i, g]) => { need[i] = (need[i] || 0) + g * b.days * menu.people; })));
  const items = Object.entries(need).map(([id, g]) => { const x = buy(id, g, prices); return { id, need: g, ...x, used: x.cost * g / x.g }; });
  const shop = items.filter(i => !ING[i.id].home);
  return { items: shop, home: items.filter(i => ING[i.id].home), total: shop.reduce((s, i) => s + i.cost, 0), used: shop.reduce((s, i) => s + i.used, 0) };
}

/* Menü: sok véletlen összeállításból olyat választunk, ami hozza a fehérjét és olcsó */
export function makeMenu({ days, people, no, cook = 1 }, target, rnd = Math.random) {
  const parts = splitDays(days, cook), pool = { b: allowed('b', no), s: allowed('s', no) }, mainPool = parts.map(d => allowed('m', no, d));
  if (!pool.b.length || !pool.s.length || mainPool.some(p => p.length < 2)) return null;
  const any = a => a[Math.floor(rnd() * a.length)];
  const list = Array.from({ length: 160 }, () => {
    // Egész hétre egyféle reggeli és nasi, főzőnaponként két főétel: kevesebb munka és kevesebb alapanyag
    const b = any(pool.b).id, s = any(pool.s).id, used = [];
    const blocks = parts.map((n, i) => {
      const fresh = mainPool[i].filter(r => !used.includes(r.id)), l = any(fresh.length > 1 ? fresh : mainPool[i]);
      const d = any((fresh.length > 1 ? fresh : mainPool[i]).filter(r => r !== l)); used.push(l.id, d.id);
      return { days: n, b, l: l.id, d: d.id, s };
    });
    const menu = { days, people, no, cook: parts.length, target, blocks };
    const short = blocks.reduce((s, b) => { const t = dayOf(b, target).reduce((a, m) => ({ k: a.k + m.k, p: a.p + m.p }), { k: 0, p: 0 }); return s + Math.max(0, target.protein - t.p) * 4 + Math.max(0, Math.abs(t.k - target.kcal) - target.kcal * 0.04) * 0.12; }, 0);
    const shop = shopping(menu), work = blocks.reduce((s, _, i) => s + cookPlan(menu, i).total, 0);
    return { menu, score: short * people + shop.total + shop.items.length * 2 + work * 0.3 };
  }).sort((a, b) => a.score - b.score);
  // A legjobbak közül véletlenül, hogy hétről hétre változzon
  return { ...list[Math.floor(rnd() * 12)].menu, ticks: [], done: [] };
}
export function validMenu(m) {
  try {
    return m && [3, 5, 7].includes(m.days) && [1, 2, 3, 4].includes(m.people) && m.target.kcal > 800 && m.target.kcal < 8000 && m.target.protein > 0 && [1, 2].includes(m.blocks.length)
      && (m.cook === undefined || [1, 2].includes(m.cook)) && (m.done === undefined || Array.isArray(m.done)) && m.blocks.length === splitDays(m.days, m.blocks.length).length
      && m.blocks.every((b, i) => b.days === splitDays(m.days, m.blocks.length)[i] && SLOTS.every(([s, , , t]) => recipe(b[s])?.slot === t)) && Array.isArray(m.no) && Array.isArray(m.ticks);
  } catch { return false; }
}
