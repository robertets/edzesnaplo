import { EXERCISES, MUSCLES, AREAS, PRESET } from './data.js';
import * as L from './logic.js';
import { rewards } from './rewards.js';
import { encodePlan, decodePlan } from './share.js';
import { qrSvg } from './qr.js';
import { TIPS } from './tips.js';
import { awake, isAwake, beepIn, cancelBeep } from './rest.js';
import { MOVES, warmFor, stretchFor, cardioFor } from './mobility.js';
import * as M from './menu.js';
import { BASICS } from './cook.js';
import { figure } from './figures.js';
import { analyzePhoto, listModels, shrink, searchProducts, byBarcode } from './api.js';

const KEY = 'edzesnaplo-v1', KEY_AI = 'edzesnaplo-gemini';
const fresh = () => ({ profile: null, swaps: {}, off: {}, custom: null, prev: null, split: null, menu: null, kitchen: { ...M.KITCHEN }, prices: {}, adj: { kcal: 0, at: 0 }, sound: true, meals: [], own: [], weights: [], history: [], active: null });
let S = load();
let ai = JSON.parse(localStorage.getItem(KEY_AI) || 'null') || { key: '', model: 'gemini-3.5-flash-lite' };
const ui = { tab: history.state?.tab ?? 'today', step: null, mview: 'menu', day: null, date: L.dayKey(), q: '', results: null, draft: null, meal: null, busy: '', err: '', photo: null, models: null, paste: false };
let rest = null;

function load() {
  try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return fresh(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch { toast('Nem sikerült menteni: betelt a tárhely.'); }
}

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r0 = n => Math.round(n).toLocaleString('hu-HU');
const kg = n => (Math.round(n * 100) / 100).toLocaleString('hu-HU');
const exById = id => EXERCISES.find(e => e.id === id);
const unit = ex => ex.secs ? 'mp' : 'ism.';
const fmtDate = k => new Date(k + 'T12:00').toLocaleDateString('hu-HU', { month: 'long', day: 'numeric', weekday: 'long' });
const MEALS = ['Reggeli', 'Ebéd', 'Vacsora', 'Nasi'];
const mealNow = () => { const h = new Date().getHours(); return h < 10 ? 'Reggeli' : h >= 11 && h < 15 ? 'Ebéd' : h >= 18 && h < 22 ? 'Vacsora' : 'Nasi'; };

let toastT, undo = null;
function toast(msg, back = null) {
  const t = $('#toast'); t.textContent = msg; undo = back;
  if (back) t.insertAdjacentHTML('beforeend', '<button data-act="undo">Visszavonás</button>');
  t.classList.add('on');
  // Amíg a Visszavonás gombon van a fókusz, az üzenet nem tűnik el
  const hide = () => { if (t.contains(document.activeElement)) toastT = setTimeout(hide, 1000); else hideToast(); };
  clearTimeout(toastT); toastT = setTimeout(hide, back ? 8000 : 3500);
}
function hideToast() { undo = null; $('#toast').classList.remove('on'); $('#toast button')?.remove(); }
function cutOut(list, i) { const [x] = list.splice(i, 1); return () => list.splice(i, 0, x); }

// A forgó csomag első körében elég 2 sorozat, hogy az izmok és az ízületek hozzászokjanak
const easy = () => !!S.custom?.preset && S.history.filter(h => h.at >= S.custom.since).length < S.custom.days.length;
const plan = () => {
  const p = L.buildPlan(S.profile, S.swaps, S.off, S.custom, S.split);
  if (easy()) p.forEach(d => d.items.forEach(x => { x.sets = Math.min(2, x.sets); }));
  return p;
};
const weekGoal = () => S.custom?.weekly ?? S.profile.days;
const earned = () => rewards(S.history, S.meals, weekGoal());
const goal = () => L.targets(S.profile, S.adj.kcal);
function nextDay() {
  const last = S.history.at(-1);
  return last ? (last.day + 1) % S.profile.days : 0;
}

/* ================= Nézetek ================= */
function render(keepScroll = true) {
  const y = scrollY;
  const setup = !S.profile;
  $('#nav').hidden = setup;
  $('#gear').hidden = setup;
  const tab = setup ? 'settings' : ui.tab;
  $('#main').innerHTML = { today: vToday, food: vFood, menu: vMenu, train: vTrain, progress: vProgress, settings: vSettings }[tab]();
  document.querySelectorAll('#nav button').forEach(b => b.toggleAttribute('aria-current', b.dataset.tab === tab));
  // A telefon Vissza gombja az előző fülre visz
  if (!setup && history.state?.tab !== tab) history[history.state?.tab ? 'pushState' : 'replaceState']({ tab }, '');
  if (tab === 'progress') wireChart();
  awake(!!S.active && tab === 'train' && ui.day === null).then(() => {
    if ($('#awake')) $('#awake').textContent = isAwake() ? 'Amíg ez a lap nyitva van, a képernyő nem alszik el.' : 'A telefon most nem engedi ébren tartani a képernyőt. Kapcsold ki az energiatakarékos módot.';
  });
  scrollTo(0, keepScroll ? y : 0);
}

const cal = () => L.calibrate(S.profile, S.meals, S.weights, S.adj.kcal);
const signed = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${kg(Math.abs(n))}`;
function calCard() {
  if (Date.now() - S.adj.at < 14 * 864e5) return '';
  const c = cal();
  if (c.state !== 'suggest') return '';
  const pace = Math.round(c.perWeek * 100) / 100;
  return `<section class="card"><h2>Pontosítsuk a kalóriacélod?</h2>
    <p>Az elmúlt ${c.span} napban átlag ${r0(c.intake)} kcal-t naplóztál, a súlyod heti ${signed(pace)} kg-mal változott. Ez alapján ${c.next > c.now ? 'többet' : 'kevesebbet'} használsz fel, mint a képlet becsülte.</p>
    <p><b>Új napi cél: ${r0(c.next)} kcal</b> <span class="muted">(most ${r0(c.now)})</span></p>
    <div class="two"><button class="btn ghost" data-act="calno">Most nem</button><button class="btn" data-act="calyes">Elfogadom</button></div></section>`;
}
function calStatus() {
  const c = cal();
  if (c.state === 'off') return '';
  let t;
  if (c.state === 'wait') {
    const p = c.progress, row = (l, v, n) => `<li><span>${l}</span><span>${Math.min(v, n)} / ${n}</span></li>`;
    t = `<p>Ha elég adat gyűlt össze az elmúlt 4 hétből, az app a tényleges súlyváltozásodhoz igazítja a kalóriacélt.</p>
      <ul class="list">${row('Eltelt nap az első és az utolsó mérés között', p.span, L.NEED.span)}${row('Testsúlymérés', p.weights, L.NEED.weights)}${row('Teljesen naplózott nap', p.meals, p.needMeals)}</ul>
      <p class="muted">Reggel, evés előtt mérd magad, és írj be mindent, amit eszel. A 800 kcal alatti napokat hiányosnak veszem.</p>`;
  } else if (c.state === 'ok') t = '<p>A naplód és a súlyváltozásod alapján nincs egyértelmű eltérés, ezért nem javaslok módosítást.</p>';
  else t = `<p>${Date.now() - S.adj.at < 14 * 864e5 ? 'Nemrég döntöttél a célodról. Két hét után újra megnézem.' : 'Van egy javaslatom, a Ma lapon találod.'}</p>`;
  return `<section class="card"><h2>Kalóriacél pontosítása</h2>${t}${S.adj.kcal ? `<p>Jelenlegi korrekció: ${signed(S.adj.kcal)} kcal naponta a képlethez képest.</p><button class="link" data-act="calreset">Korrekció törlése</button>` : ''}</section>`;
}

/* ---------- Jutalmak ---------- */
const plate = b => `<span class="plate ${b.got ? 'got' : ''}" aria-hidden="true">${b.plate}</span>`;
function weekLine(R) {
  const left = R.week.goal - R.week.n;
  return `<div class="week" role="img" aria-label="${R.week.n} edzésnap a heti ${R.week.goal}-ból">${Array.from({ length: R.week.goal }, (_, i) => `<i class="${i < R.week.n ? 'on' : ''}"></i>`).join('')}</div>
    <p>${left > 0 ? `Még ${left} edzés ezen a héten.` : 'A heti terved megvan. A pihenés is az edzés része.'}</p>`;
}
const streakText = R => R.streak ? `${R.streak} hetes sorozat` : 'Teljesíts egy hetet, és elindul a sorozatod';
function rewardToday() {
  const R = earned();
  return `<section class="card"><div class="row"><h2>${streakText(R)}</h2><button class="link slim" data-act="tab" data-tab="progress">${R.level}. szint</button></div>${weekLine(R)}</section>`;
}
function levelBar(R) {
  return `<div class="hero"><span class="big">${R.level}</span><span>${R.title}<br><span class="muted">${r0(R.points)} pont</span></span></div>
    ${R.to ? `<div class="track tall"><i style="width:${(R.points - R.from) / (R.to - R.from) * 100}%"></i></div><p class="muted">Még ${r0(R.to - R.points)} pont a következő szintig</p>` : '<p class="muted">Elérted a legmagasabb szintet.</p>'}`;
}
function rewardCard() {
  const R = earned(), got = R.badges.filter(b => b.got).length;
  return `<section class="card"><h2>Szinted</h2>${levelBar(R)}
    <h3>${streakText(R)}</h3>${weekLine(R)}
    <p class="muted">Leghosszabb sorozatod: ${R.longest} hét. ${R.freezeLeft ? 'Ebben a hónapban egy kihagyott hét még belefér.' : 'Ebben a hónapban a kihagyott heted már elhasználtad.'}</p>
    <details><summary>Jelvények: ${got} / ${R.badges.length}</summary><ul class="badges">${R.badges.map(b => `<li>${plate(b)}<div><b>${b.name}</b><small>${b.desc}${b.got ? '' : b.need > 1 ? `: ${r0(b.have)} / ${r0(b.need)}` : ''}</small></div><span class="muted">${b.got ? 'Megvan' : ''}</span></li>`).join('')}</ul></details>
    <details><summary>Miért jár pont?</summary><ul class="list"><li><span>Edzés, a heti tervedig</span><span>100</span></li><li><span>Teljesített heti terv</span><span>100</span></li><li><span>Edzés egyéni csúccsal</span><span>25</span></li><li><span>Teljes napi ételnapló</span><span>10</span></li></ul>
      <p class="muted">Fogyásért és a terven felüli edzésért nem jár pont, mert a pihenés és az elég étel is kell a fejlődéshez.</p></details></section>`;
}
function celebrate(before, after) {
  const fresh = after.badges.filter((b, i) => b.got && !before.badges[i].got), up = after.level > before.level;
  $('#dlg').innerHTML = `<div class="row"><h2>Edzés kész</h2><button class="icon" data-act="closedlg" aria-label="Bezárás">×</button></div>
    <div class="hero"><span class="big">+${r0(after.points - before.points)}</span><span>pont</span></div>
    ${after.points === before.points ? '<p>A heti terved már megvolt, ezért ezért az edzésért nem járt pont. Hagyj időt a pihenésre is.</p>' : ''}
    ${up ? `<p><b>${after.level}. szint: ${after.title}</b></p>` : ''}
    ${after.lastBests.length ? `<h3>Egyéni csúcs</h3><ul class="list">${after.lastBests.map(b => `<li><span>${esc(b.name)}</span><span>${b.w ? `${kg(b.w)} kg × ` : ''}${b.r}</span></li>`).join('')}</ul>` : ''}
    ${fresh.length ? `<h3>Új jelvény</h3><ul class="badges">${fresh.map(b => `<li>${plate(b)}<div><b>${b.name}</b><small>${b.desc}</small></div></li>`).join('')}</ul>` : ''}
    <h3>${streakText(after)}</h3>${weekLine(after)}<button class="btn wide" data-act="closedlg">Rendben</button>`;
  $('#dlg').showModal();
}

/* ---------- Megosztás ---------- */
let incoming = null;
const planLink = name => `${location.origin}${location.pathname}#terv=${encodePlan(name, plan().map(d => [d.name, d.items.map(i => i.ex.id)]))}`;
function readLink() {
  const m = location.hash.match(/^#terv=([\w-]+)$/); if (!m) return;
  history.replaceState(history.state, '', location.pathname + location.search);
  incoming = decodePlan(m[1]);
  if (!incoming) return toast('Ez a tervlink hibás vagy hiányos. Kérd el újra.');
  if (S.profile) showIncoming(); else render(false);
}
function showIncoming() {
  const p = L.buildPlan(S.profile, {}, {}, incoming), empty = p.some(d => !d.items.length);
  const changed = p.flatMap(d => d.items).filter(i => i.replaced).length;
  $('#dlg').innerHTML = `<div class="row"><h2>${incoming.preset ? esc(incoming.name) : `Kapott terv: ${esc(incoming.name)}`}</h2><button class="icon" data-act="closedlg" aria-label="Bezárás">×</button></div>
    ${incoming.preset ? `<p>Három teljes testes edzés, amelyek sorban forognak: mindig a következőt csinálod, akárhányszor jutsz el egy héten.</p>
    <ul class="plain"><li>Heti 2–3 alkalom az ideális. Két edzés között legyen legalább egy pihenőnap.</li><li>Az első körben 2, utána 3 sorozat gyakorlatonként.</li><li>Minden sorozatnál állj meg, amikor még 1–3 ismétlés menne.</li><li>A végén 20 perc közepes kardió. Az egész belefér 2 órába.</li></ul>` : ''}
    <p>${incoming.preset ? '' : `Heti ${incoming.days.length} edzés.`}${changed ? ` ${changed} gyakorlatot kicseréltem, hogy illjen az eszközeidhez és ahhoz, amit kímélsz.` : ''}</p>
    ${p.map(d => `<h3>${esc(d.name)}${incoming.preset ? `, kb. ${L.duration(d.items, incoming.cardio)} perc` : ''}</h3><ul class="list">${d.items.map(i => `<li><span>${i.ex.name}${i.replaced ? `<small>${i.replaced} helyett</small>` : ''}</span><span>${i.sets} × ${i.lo}–${i.hi}</span></li>`).join('')}</ul>`).join('')}
    ${empty ? '<p class="error">Van olyan nap, amelyhez egyetlen gyakorlat sem illik a beállításaidhoz, ezért ezt a tervet nem tudod átvenni.</p>' : `<p class="muted">A mostani terved megmarad, bármikor visszaválthatsz rá. A naplód nem változik.</p>
    <div class="two"><button class="btn ghost" data-act="closedlg">Mégse</button><button class="btn" data-act="adopt" ${S.active ? 'disabled' : ''}>Átveszem</button></div>${S.active ? '<p class="muted">Előbb fejezd be a folyamatban lévő edzést.</p>' : ''}`}`;
  $('#dlg').showModal();
}

function meter(label, val, goal, cls) {
  return `<div class="meter ${cls}"><div class="row"><span>${label}</span><span><b>${r0(val)}</b> / ${r0(goal)} g</span></div>
    <div class="track"><i style="width:${Math.min(100, val / goal * 100 || 0)}%"></i></div></div>`;
}

function vToday() {
  const t = goal(), day = S.meals.filter(m => m.date === ui.date), s = L.sum(day);
  const left = t.kcal - s.k, isToday = ui.date === L.dayKey();
  const d = plan()[S.active?.day ?? nextDay()];
  const w = S.weights.find(x => x.date === ui.date);
  return `
  <div class="datebar"><button class="icon" data-act="date" data-d="-1" aria-label="Előző nap">‹</button>
    <h1>${isToday ? 'Ma' : esc(fmtDate(ui.date))}</h1>
    <button class="icon" data-act="date" data-d="1" aria-label="Következő nap" ${isToday ? 'disabled' : ''}>›</button></div>
  <section class="card">
    <div class="hero"><span class="big">${r0(Math.abs(left))}</span><span>${left >= 0 ? 'kcal maradt' : 'kcal a cél felett'}</span></div>
    <div class="track tall"><i style="width:${Math.min(100, s.k / t.kcal * 100)}%"></i></div>
    <p class="muted">Eddig ${r0(s.k)} kcal, a napi cél ${r0(t.kcal)} kcal</p>
    ${meter('Fehérje', s.p, t.protein, 'p')}${meter('Szénhidrát', s.c, t.carbs, 'c')}${meter('Zsír', s.f, t.fat, 'f')}
    <button class="btn wide" data-act="tab" data-tab="food">Étel hozzáadása</button>
  </section>
  ${isToday ? rewardToday() : ''}
  ${isToday ? calCard() : ''}
  ${isToday ? `<section class="card split"><div><h2>${S.active ? 'Folyamatban' : 'Következő edzés'}</h2>
    <p>${esc(d.name)}<br><span class="muted">${d.items.length} gyakorlat${S.custom ? `, kb. ${L.duration(d.items, S.custom.cardio)} perc` : `, kb. ${L.minutesOf(d.items.length, S.profile)} perc`}</span></p></div>
    <button class="btn" data-act="${S.active ? 'resume' : 'start'}" data-day="${nextDay()}">${S.active ? 'Folytatás' : 'Indítás'}</button></section>` : ''}
  <section class="card"><h2>Étkezések</h2>
    ${day.length ? MEALS.filter(m => day.some(e => e.meal === m)).map(m => {
      const es = day.filter(e => e.meal === m);
      return `<h3 class="row"><span>${m}</span><span>${r0(L.sum(es).k)} kcal</span></h3><ul class="list">${es.map(e => `<li><span>${esc(e.name)}<small>${e.src === 'menü' ? '1 adag' : `${r0(e.g)} g`}${e.src === 'AI-becslés' ? ', AI-becslés' : ''}</small></span>
        <span>${r0(e.k * e.g / 100)}</span><button class="icon" data-act="delmeal" data-id="${esc(e.id)}" aria-label="${esc(e.name)} törlése">×</button></li>`).join('')}</ul>`;
    }).join('') : '<p class="muted">Erre a napra még nincs rögzített étel.</p>'}
  </section>
  <form class="card split" data-form="weight"><label>Testsúly${w ? ' (rögzítve)' : ''}<span class="suffix"><input name="kg" inputmode="decimal" value="${w ? kg(w.kg) : ''}" placeholder="${kg(S.profile.weight)}"><em>kg</em></span></label>
    <button class="btn ghost">Mentés</button></form>`;
}

/* ---------- Étel ---------- */
function vFood() {
  if (ui.draft) return vDraft();
  const recent = [...new Map([...S.meals].reverse().map(m => [m.name, m])).values()].slice(0, 6);
  const own = S.own;
  return `<h1>Étel hozzáadása</h1>
  <section class="card"><h2>Fotóról</h2>
    ${ui.busy === 'photo' ? `<div class="busy">${ui.photo ? `<img src="${ui.photo}" alt="A kiválasztott fotó">` : ''}<p role="status">Elemzem a képet…</p></div>` : `
    ${ai.key ? `<div class="two"><label class="btn file">Fotózás<input type="file" accept="image/*" capture="environment" data-photo></label>
      <label class="btn ghost file">Galériából<input type="file" accept="image/*" data-photo></label></div>
      <p class="muted">A kép a Google Geminihez kerül elemzésre. Az app nem tárolja.</p>`
    : `<p>Az automatikus felismeréshez egy ingyenes Gemini API-kulcs kell.</p><button class="btn wide" data-act="tab" data-tab="settings">Kulcs beállítása</button>`}
    <button class="link" data-act="paste">${ui.paste ? 'Bezárás' : 'Inkább a Gemini-appomat használom'}</button>
    ${ui.paste ? `<ol><li>Másold ki az utasítást, és küldd el a Gemini-appban a fotóval együtt.</li><li>A kapott választ másold vissza ide.</li></ol>
      <button class="btn ghost wide" data-act="copyprompt">Utasítás másolása</button>
      <form data-form="paste"><label>Gemini válasza<textarea name="text" rows="4" required></textarea></label><button class="btn wide">Beolvasás</button></form>` : ''}`}
    ${ui.err ? `<p class="error" role="alert">${esc(ui.err)}</p>` : ''}
  </section>
  <section class="card"><h2>Kereséssel</h2>
    <form data-form="product" class="search"><label class="sr" for="q">Étel neve vagy vonalkód</label>
      <input id="q" name="q" value="${esc(ui.q)}" placeholder="Étel neve vagy vonalkód" autocomplete="off" data-q>
      <button class="btn ghost" ${ui.busy === 'product' ? 'disabled' : ''}>${ui.busy === 'product' ? 'Keresek…' : 'Bolti termék'}</button></form>
    <div id="hits">${hits()}</div>
  </section>
  ${!ui.q && recent.length ? `<section class="card"><h2>Legutóbbiak</h2>${foodList(recent, 'recent')}</section>` : ''}
  <details class="card"><summary>Saját étel felvétele</summary><form data-form="own" class="grid">
    <label class="full">Név<input name="name" required maxlength="80"></label>
    ${[['k', 'Kalória', 'kcal'], ['p', 'Fehérje', 'g'], ['c', 'Szénhidrát', 'g'], ['f', 'Zsír', 'g']].map(([n, l, u]) => `<label>${l} / 100 g<span class="suffix"><input name="${n}" inputmode="decimal" required><em>${u}</em></span></label>`).join('')}
    <button class="btn full">Felvétel</button></form>
    ${own.length ? `<ul class="list">${own.map((f, i) => `<li><span>${esc(f.name)}</span><span>${r0(f.k)}</span><button class="icon" data-act="delown" data-i="${i}" aria-label="${esc(f.name)} törlése">×</button></li>`).join('')}</ul>` : ''}</details>`;
}
let shown = {};
function foodList(list, group) {
  shown[group] = list;
  return `<ul class="list pick">${list.map((f, i) => `<li><button data-act="pick" data-group="${group}" data-i="${i}"><span>${esc(f.name)}${f.brand ? `<small>${esc(f.brand)}</small>` : ''}</span><span>${r0(f.k)}<small>kcal / 100 g</small></span></button></li>`).join('')}</ul>`;
}
function hits() {
  const local = L.searchFoods(ui.q, S.own);
  let h = local.length ? foodList(local, 'local') : ui.q.trim() && !ui.results ? '<p class="muted">Nincs ilyen az alaplistában. Keresd bolti termékként, vagy vedd fel saját ételként.</p>' : '';
  if (ui.results) h += `<h3>Bolti termékek</h3>${ui.results.length ? foodList(ui.results, 'off') : '<p class="muted">Nincs találat tápértékadattal.</p>'}<p class="muted">Forrás: Open Food Facts (ODbL)</p>`;
  return h;
}
function vDraft() {
  return `<h1>Ellenőrzés</h1><p class="muted">Javítsd a grammokat, ha eltérnek. Fotónál az olaj és a szósz a legbizonytalanabb.</p>
  <section class="card"><ul class="draft">${ui.draft.map((f, i) => `<li>
    <div><b>${esc(f.name)}</b><small>${r0(f.k)} kcal / 100 g, ${esc(f.src)}${f.low ? ', bizonytalan' : ''}</small></div>
    <span class="suffix"><input inputmode="decimal" value="${f.g}" data-gram="${i}" aria-label="${esc(f.name)}, gramm"><em>g</em></span>
    <span class="kc" data-kc="${i}">${r0(f.k * f.g / 100)}</span>
    <button class="icon" data-act="deldraft" data-i="${i}" aria-label="${esc(f.name)} eltávolítása">×</button></li>`).join('')}</ul>
    <p id="dtotal" class="total">${draftTotal()}</p>
    <label>Étkezés<select data-meal>${MEALS.map(m => `<option ${m === ui.meal ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
    ${ui.date !== L.dayKey() ? `<p class="muted">Nap: ${esc(fmtDate(ui.date))}</p>` : ''}
    <div class="two"><button class="btn ghost" data-act="canceldraft">Mégse</button><button class="btn" data-act="savedraft">Mentés</button></div></section>`;
}
function draftTotal() {
  const s = L.sum(ui.draft);
  return `<b>${r0(s.k)} kcal</b> <span>F ${r0(s.p)} g, Sz ${r0(s.c)} g, Zs ${r0(s.f)} g</span>`;
}
function openDraft(items) {
  ui.draft = items; ui.meal = mealNow(); ui.err = ''; render(false);
}

/* ---------- Menü ---------- */
const lei = (n, d = 0) => `${n.toLocaleString('hu-HU', { minimumFractionDigits: d, maximumFractionDigits: d })} lej`;
const amount = (id, g) => { const x = M.ING[id]; return x.piece ? `${Math.round(g / x.piece)} db` : g >= 1000 ? `${kg(g / 1000)} kg` : `${r0(g)} g`; };
const blockName = i => { const b = S.menu.blocks, from = i ? b[0].days + 1 : 1; return `${from}–${from + b[i].days - 1}. nap`; };
function menuForm() {
  const m = S.menu || { days: 7, people: 1, no: [], cook: 1 }, sel = (n, l, o) => `<label>${l}<select name="${n}">${o.map(([v, t]) => `<option value="${v}" ${m[n] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  return `<form class="card grid" data-form="menu">${sel('days', 'Hány napra?', [[3, '3 nap'], [5, '5 nap'], [7, '7 nap']])}${sel('people', 'Hány főre?', [1, 2, 3, 4].map(n => [n, `${n} fő`]))}<div class="full">${sel('cook', 'Mennyit főznél?', [[1, '1 főzőnap, 2 főétel (kevesebb munka)'], [2, '2 főzőnap, 4 főétel (változatosabb)']])}<p class="muted">3 napra mindig egy főzőnap van. Egy főzőnapnál a 4. naptól fagyasztott adagot eszel.</p></div>
    <fieldset class="full"><legend>Mit hagyjak ki?</legend>${Object.entries(M.NO).map(([k, t]) => `<label class="tick"><input type="checkbox" name="no" value="${k}" ${m.no.includes(k) ? 'checked' : ''}>${t}</label>`).join('')}
    <p class="muted">Allergia esetén mindig olvasd el a termék címkéjét is.</p></fieldset>
    <button class="btn full">${S.menu ? 'Új menü összeállítása' : 'Menü összeállítása'}</button></form>`;
}
function vMenu() {
  const t = goal();
  if (!S.menu) return `<h1>Menü</h1><p>Összerakok egy olcsó heti étrendet a napi ${r0(t.kcal)} kcal és ${t.protein} g fehérje célodhoz, a romániai Lidl kínálatára írt bevásárlólistával és főzési tervvel.</p>${menuForm()}`;
  const m = S.menu, shop = M.shopping(m, S.prices), old = Math.abs(m.target.kcal - t.kcal) > 60;
  const tabs = [['menu', 'Étrend'], ['shop', 'Bevásárlás'], ['cook', 'Főzés']];
  return `<h1>Menü</h1>
  <div class="chips" role="group" aria-label="Nézet">${tabs.map(([k, n]) => `<button data-act="mview" data-v="${k}" aria-pressed="${ui.mview === k}">${n}</button>`).join('')}</div>
  ${old ? `<section class="card"><p>A kalóriacélod közben ${r0(t.kcal)} kcal lett, ez a menü ${r0(m.target.kcal)} kcal-hoz készült.</p><button class="btn ghost wide" data-act="mretarget">Adagok átszámolása</button></section>` : ''}
  ${{ menu: mDays, shop: mShop, cook: mCook }[ui.mview](m, shop)}`;
}
function mDays(m, shop) {
  return `${m.blocks.map((b, i) => {
    const day = M.dayOf(b, m.target), k = day.reduce((s, x) => s + x.k, 0), p = day.reduce((s, x) => s + x.p, 0);
    return `<section class="card"><h2>${blockName(i)}</h2><p class="muted">Naponta kb. ${r0(k)} kcal, ${r0(p)} g fehérje fejenként</p>
      <ul class="meals">${day.map(x => `<li><small>${x.name}</small><b>${x.r.name}</b><span class="muted">${r0(x.k)} kcal, ${r0(x.p)} g fehérje, ${x.r.min} perc</span>
        <div class="tools"><button class="link" data-act="mrecipe" data-i="${i}" data-s="${x.s}" aria-label="${x.r.name}, recept">Recept</button><button class="link" data-act="mswap" data-i="${i}" data-s="${x.s}" aria-label="${x.r.name} cseréje">Csere</button><button class="link" data-act="mate" data-i="${i}" data-s="${x.s}" aria-label="${x.r.name} beírása a mai naplóba">Megettem</button></div></li>`).join('')}</ul></section>`;
  }).join('')}
  <p class="muted">A kosár ára kb. ${lei(shop.total)}. Edzésnapon a fő étkezést 2–3 órával, a nasit kb. 1 órával edzés előtt edd. A „Megettem” a mai naplódba írja az adagot.</p>
  <h2>Új menü</h2>${menuForm()}`;
}
function mShop(m, shop) {
  const row = i => { const x = M.ING[i.id], on = m.ticks.includes(i.id), packs = i.packs ? i.packs.map(([n, g]) => `${n} × ${x.piece ? `${Math.round(g / x.piece)} db` : `${r0(g)} g`}`).join(' + ') : `kb. ${amount(i.id, i.g)}`;
    return `<li><button data-act="mtick" data-id="${i.id}" aria-pressed="${on}"><i>✓</i><img src="img/food/${i.id}.webp" width="64" height="64" alt="" loading="lazy"><span><b>${x.name}</b><small lang="ro">${x.ro}</small><small>${packs}${x.note ? ` (${x.note})` : ''}, ebből ${amount(i.id, i.need)} kell</small></span><span>${lei(i.cost, 2)}${x.promo && S.prices[i.id] === undefined ? '<small>akciós</small>' : ''}</span></button></li>`; };
  return `<section class="card"><div class="hero"><span class="big">${r0(shop.total)}</span><span>lej körül<br><span class="muted">${lei(shop.total / m.days / m.people)} naponta fejenként</span></span></div>
    <p class="muted">Egész csomagokkal számolva. Erre a menüre ebből kb. ${lei(shop.used)} értékű fogy el, a többi megmarad.</p>
    ${M.SECTIONS.map((n, k) => { const l = shop.items.filter(i => M.ING[i.id].sec === k); return l.length ? `<h3>${n}</h3><ul class="shop">${l.map(row).join('')}</ul>` : ''; }).join('')}
    <h3>Nézd meg, van-e otthon</h3><p>${shop.home.map(i => `${M.ING[i.id].name.toLowerCase()} (${amount(i.id, i.need)})`).join(', ')}${shop.home.length ? ', ' : ''}só, bors, pirospaprika, kömény, oregánó, chili, fahéj, mustár, babérlevél. Ezek nincsenek az árban.</p>
    <button class="btn wide" data-act="mshare">Lista küldése</button></section>
  <details class="card"><summary>Árak javítása</summary><p class="muted">Ha a boltban más árat látsz, írd át. Az összeg azonnal frissül, és az app megjegyzi.</p>
    ${shop.items.map(({ id }) => { const x = M.ING[id]; return `<label>${x.name}, ${x.loose ? '1 kg' : x.piece ? `${x.packs[0][0] / x.piece} db` : `${x.packs[0][0]} g`}<span class="suffix"><input inputmode="decimal" data-price="${id}" value="${String(S.prices[id] ?? x.loose ?? x.packs[0][1]).replace('.', ',')}"><em>lej</em></span></label>`; }).join('')}
    ${Object.keys(S.prices).length ? '<button class="link" data-act="mprices">Eredeti árak visszaállítása</button>' : ''}</details>
  <p class="muted">Az árak a román versenyhivatal <a href="https://monitorulpreturilor.info" target="_blank" rel="noopener">Monitorul Prețurilor</a> oldalának romániai Lidl-adatai ${esc(new Date(M.PRICE_DATE + 'T12:00').toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' }))} állapot szerint. Az akciós árak bármikor visszaállhatnak. A készletet az app nem látja. Az app nem áll kapcsolatban a Lidllel.</p>
  <p class="muted">A fotók tájékoztatók, a polcon más csomagolás is lehet. Forrás: Open Food Facts és Wikimedia Commons, <a href="https://github.com/robertets/edzesnaplo/blob/main/img/food/LICENSE.md" target="_blank" rel="noopener">szerzők és licencek</a>.</p>`;
}
const ingList = (ing, q = 1) => `<ul class="list">${Object.entries(ing).map(([i, g]) => `<li><span>${M.ING[i].name}</span><span>${amount(i, g * q)}</span></li>`).join('')}</ul>`;
const stepList = r => `<ol class="steps">${r.steps.map(x => `<li>${x}</li>`).join('')}</ol>`;
/* Egy recept 1 adagra: a főzési láncból épül, hogy ugyanazt írja, mint a főzési terv */
function recipeSteps(x) {
  if (x.r.steps) return stepList(x.r);
  const p = M.schedule([{ r: x.r, n: 1, ing: x.ing }], 1, S.kitchen);
  return `<ol class="steps">${[...p.prep, ...p.cook].map(q => `<li><b>${q.text}</b>${q.how.map(h => `<p>${h}</p>`).join('')}${q.wait ? `<p class="muted">Utána kb. ${q.wait} perc, amíg elkészül.</p>` : ''}</li>`).join('')}${x.r.serve ? `<li><b>Tálalás</b><p>${x.r.serve}</p></li>` : ''}</ol>`;
}
function kitchenForm() {
  const sel = (k, l, o) => `<label>${l}<select data-kitchen="${k}">${o.map(([v, t]) => `<option value="${v}" ${S.kitchen[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  return `<details class="card"><summary>A konyhád</summary>${sel('hobs', 'Hány főzőlapot használnál egyszerre?', [[1, '1'], [2, '2, kezdőknek ez a kényelmes'], [3, '3'], [4, '4']])}${sel('basket', 'Air fryer', [[600, 'Kisebb, kb. 3–5 literes'], [1000, 'Nagyobb, 6 literes vagy kétkosaras'], [0, 'Nincs']])}
    <p class="muted">Ebből számolom, mi mehet egyszerre. A kisebb csirkeadag az air fryerbe kerül, a nagy a sütőbe, mert tepsin egyszerre megsül. Ha módosítod, a főzési pipák törlődnek.</p></details>`;
}
function mCook(m) {
  const done = m.done || [];
  const step = (i, id, head, text, how = [], sub = '') => { const k = `${i}:${id}`, on = done.includes(k); return `<li><button data-act="mdone" data-k="${k}" aria-pressed="${on}"><i>✓</i><span>${head ? `<small>${head}</small>` : ''}<span class="do">${text}</span>${how.map(h => `<span class="how">${h}</span>`).join('')}${sub ? `<small>${sub}</small>` : ''}</span></button></li>`; };
  return `${m.blocks.map((b, i) => {
    const p = M.cookPlan(m, i, S.kitchen), first = i ? m.blocks[0].days + 1 : 1, t0 = +m.t0?.[i] || 0;
    const clock = min => t0 ? new Date(t0 + min * 6e4).toLocaleTimeString('hu-HU', { hour: 'numeric', minute: '2-digit' }) : `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
    const daily = p.day.filter(x => !x.r.chains), mains = p.dishes.filter(d => d.r.slot === 'm');
    const kit = ['Vágódeszka, külön a nyers húsnak, éles kés, hámozó, reszelő, konyhamérleg, szűrő', ...(p.pots ? [`${p.pots} lábos vagy fazék fedővel. Egyszerre ${p.hobs} főzőlap kell.`] : []), ...(p.fryer ? ['Air fryer'] : []), ...(p.oven ? ['Sütő, 2 tepsi, sütőpapír, edényfogó kesztyű'] : []), `${mains.reduce((s, d) => s + d.n, 0)} ételes doboz`, 'Húshőmérő, ha van'];
    return `<section class="card"><h2>${m.blocks.length > 1 ? `${i + 1}. főzőnap: ${first}. nap` : 'Főzőnap: 1. nap'}</h2>
      <p>${p.dishes.map(d => `${d.r.name} (${d.n} adag)`).join(', ')}.</p>
      <p class="muted">Összesen kb. ${p.total} perc. Az idő becslés, első alkalommal számolj legalább fél órával többel.</p>
      <h3>Készítsd ki</h3><ul class="plain">${kit.map(x => `<li>${x}</li>`).join('')}</ul>
      <h3>1. Előkészítés, kb. ${p.prepMin} perc</h3><p class="muted">Mindent darabolj fel, mielőtt főzni kezdesz, a nyers húst utoljára. Utána moss kezet, és mosd el a kést meg a deszkát.</p>
      <ul class="shop todo">${p.prep.map(x => step(i, x.id, '', x.text, x.how, x.split)).join('')}</ul>
      <h3>2. Főzés, kb. ${p.cookMin} perc</h3><p class="muted">Sorban haladj. Ha csúszol, nem baj: a sorrend a fontos, és az, hogy miről látszik, hogy kész.</p>
      <button class="btn ${t0 ? 'ghost' : ''} wide" data-act="mstart" data-i="${i}">${t0 ? `Kezdés: ${clock(0)}. Óra törlése` : 'Most kezdem a főzést'}</button>
      ${t0 ? '' : '<p class="muted">Ha megnyomod, a lépéseknél valódi óraidő látszik.</p>'}
      <ul class="shop todo">${p.cook.map(x => step(i, x.id, `${clock(x.at)} · ${x.place} · ${x.dish}`, x.text, x.how, x.wait ? `Ezután kb. ${x.wait} percig készül, ${clock(x.end + x.wait)}-ig. Közben jöhet a következő lépés.` : '')).join('')}</ul>
      <h3>3. Dobozolás, kb. 10 perc</h3><ul class="shop todo">${p.dishes.map(d => { const times = d.n / p.n, fr = p.fridge * times, fz = p.freeze * times; return step(i, 'b-' + d.r.id, '', `${d.r.name}: oszd el ${d.n} egyforma adagra${d.r.side ? ', a körettel együtt' : ''}.`, d.r.serve ? [`Evéskor: ${d.r.serve}`] : [], fz ? `${fr} adag a hűtőbe, ${fz} adag a fagyasztóba` : `${fr} adag a hűtőbe`); }).join('')}</ul>
      ${daily.length ? `<h3>Naponta frissen</h3>${daily.map(x => `<details><summary>${x.r.name}, ${x.r.min} perc</summary><p class="muted">1 adag: ${Object.entries(x.ing).map(([k, g]) => `${M.ING[k].name.toLowerCase()} ${amount(k, g)}`).join(', ')}</p>${stepList(x.r)}${x.r.keep ? `<p class="muted">${x.r.keep}</p>` : ''}</details>`).join('')}` : ''}</section>`;
  }).join('')}
  ${kitchenForm()}
  <details class="card"><summary>Alapok kezdőknek</summary>${BASICS.map(([h, t]) => `<h3>${h}</h3><p>${t}</p>`).join('')}</details>
  <section class="card"><h2>Tárolás</h2><ul class="plain"><li>A kész ételt 2 órán belül tedd lapos dobozokban a hűtőbe. A rizst ennél is hamarabb hűtsd le.</li><li>Hűtőben 3 napig tartsd. A többit fagyaszd le aznap, amikor főzted, és előző este vedd át a hűtőbe.</li><li>Melegítéskor legyen végig forró, és egy adagot csak egyszer melegíts újra.</li>${m.blocks.length > 1 ? '<li>A második főzőnap húsát fagyaszd le, vagy vedd meg frissen aznap.</li>' : ''}</ul></section>`;
}
function menuText() {
  const shop = M.shopping(S.menu, S.prices);
  return `Bevásárlólista, ${S.menu.days} nap, ${S.menu.people} fő\n${M.SECTIONS.map((n, k) => { const l = shop.items.filter(i => M.ING[i.id].sec === k && !S.menu.ticks.includes(i.id)); return l.length ? `\n${n}\n${l.map(i => `- ${M.ING[i.id].name} (${M.ING[i.id].ro}): ${i.packs ? i.packs.map(([c, g]) => `${c} × ${M.ING[i.id].piece ? `${Math.round(g / M.ING[i.id].piece)} db` : `${g} g`}`).join(' + ') : amount(i.id, i.g)}`).join('\n')}\n` : ''; }).join('')}\nKb. ${lei(shop.items.filter(i => !S.menu.ticks.includes(i.id)).reduce((t, i) => t + i.cost, 0))}`;
}

/* ---------- Edzés ---------- */
function vTrain() {
  if (S.active && ui.day === null) return vWorkout();
  const pl = plan(), cur = ui.day ?? nextDay(), d = pl[cur];
  return `<h1>Edzésterv</h1>
  <div class="chips" role="group" aria-label="Edzésnapok">${pl.map((x, i) => `<button data-act="day" data-i="${i}" aria-pressed="${i === cur}">${esc(x.name)}</button>`).join('')}</div>
  <section class="card"><ol class="exlist">${d.items.map(it => `<li>${figure(it.ex, '', 'zoom')}<div><b>${it.ex.name}</b><small>${it.sets} × ${it.lo}–${it.hi} ${unit(it.ex)}</small>${facts(it.ex)}</div>
    ${exTools(it.ex, `data-day="${cur}" data-key="${it.key}"`)}</li>`).join('')}</ol>
    ${d.items.length ? '' : '<p>Erről a napról minden gyakorlatot kivettél.</p>'}
    ${removedList(d.removed.map(it => ({ ex: it.ex, attrs: `data-key="${it.key}"` })))}
    ${S.active ? '<button class="btn wide" data-act="resume">Vissza a folyamatban lévő edzéshez</button>' : `<button class="btn wide" data-act="start" data-day="${cur}">Edzés indítása</button>`}</section>
  ${moveInfo('Bemelegítés edzés előtt', warmFor(areasOf(d.items.map(i => i.ex)), S.profile))}
  ${moveInfo('Nyújtás edzés után', stretchFor(areasOf(d.items.map(i => i.ex)), S.profile))}
  ${S.custom?.preset || S.profile.equipment !== 'gym' ? '' : `<section class="card"><h2>Forgó csomag</h2><p>Három teljes testes edzés kardióval, legfeljebb 2 órában. Akkor is működik, ha hetente máskor és máshányszor érsz rá.</p><button class="btn ghost wide" data-act="preset">Megnézem</button></section>`}
  <section class="card"><h2>Mit szeretnél edzeni?</h2><p>${S.split && !S.custom ? 'Ezt a tervet te állítottad össze. Bármikor átalakíthatod.' : 'Válaszd ki a testrészeket és a napokat, és összerakom belőlük a tervet.'}</p>
    <button class="btn ghost wide" data-act="builder">${S.split && !S.custom ? 'Terv átalakítása' : 'Saját terv összeállítása'}</button>
    ${S.split && !S.custom ? '<button class="link" data-act="unsplit">Vissza az automatikus tervhez</button>' : ''}</section>
  <section class="card">${S.custom ? `<h2>${S.custom.preset ? '' : 'Átvett terv: '}${esc(S.custom.name)}</h2>${S.custom.preset ? `<p>Mindig a soron következő edzést csináld. ${easy() ? 'Az első körben gyakorlatonként 2 sorozat elég.' : 'Sorozatonként 1–3 ismétlést hagyj magadban.'}</p>
    <label>Heti célod<select data-weekly>${[1, 2, 3, 4].map(n => `<option value="${n}" ${n === S.custom.weekly ? 'selected' : ''}>${n} edzés</option>`).join('')}</select></label>` : ''}<p class="muted">Az „Egy edzés” hossza a Beállításokban erre a tervre nem hat.</p><button class="link" data-act="unadopt">Vissza a saját tervemhez</button>` : '<h2>Megosztás</h2>'}
    <p>Küldd el a tervedet másnak. A linkben csak a gyakorlatok vannak, a naplód és a testsúlyod nem.</p><button class="btn ghost wide" data-act="share">Terv megosztása</button></section>
  <p class="muted">Éles vagy sugárzó fájdalomnál hagyd abba a gyakorlatot.</p>`;
}

const cardioLine = () => {
  const min = S.history.filter(h => Date.now() - h.at < 7 * 864e5).reduce((n, h) => n + (h.cardio || 0), 0);
  return S.custom?.cardio || min ? `<p>Edzés utáni kardió az elmúlt 7 napban: ${min} perc. Tempós sétával együtt érdemes heti 150 perc fölé jutni.</p>` : '';
};
/* Bemelegítés és nyújtás */
const areasOf = list => Object.keys(AREAS).filter(a => list.some(e => L.areaOf(e.slot) === a));
const moveById = id => MOVES.find(m => m.id === id);
const dose = m => m.dose || `30 mp${m.side ? ' oldalanként' : ''}`;
const moveBody = m => `${m.img ? figure(m) : ''}<div><b>${m.name}</b><small>${dose(m)}</small><p>${m.cue}</p></div>`;
const moveVideo = m => `<a class="link" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(m.en)}" aria-label="${m.name}, videók a YouTube-on">Videó</a>`;
const moveInfo = (title, list) => list.length ? `<details class="card"><summary>${title}</summary><ul class="exlist moves">${list.map(m => `<li class="${m.img ? '' : 'noimg'}">${moveBody(m)}<div class="tools">${moveVideo(m)}</div></li>`).join('')}</ul></details>` : '';
function moveList(kind) {
  const a = S.active, areas = areasOf(a.ex.map(x => exById(x.id)));
  return (a[kind] ??= (kind === 'pre' ? warmFor(areas, S.profile) : kind === 'cardio' ? S.custom?.cardio ? cardioFor(S.profile) : [] : stretchFor(areas, S.profile)).map(m => ({ id: m.id, done: false }))).filter(x => moveById(x.id));
}

/* Edzés közben egyszerre egy lépés van nyitva: bemelegítés, egy gyakorlat, kardió vagy nyújtás */
const stepDone = k => {
  const x = S.active.ex.find(e => e.id === k);
  return x ? x.sets.every(s => s.done) : moveList(k).every(m => m.done) || (k === 'pre' && S.active.ex.some(e => e.sets.some(s => s.done)));
};
function nextStep(from) {
  const ids = S.active.ex.map(x => x.id), at = ids.indexOf(from) + 1;
  return [...ids.slice(at), ...ids.slice(0, at), 'cardio', 'post'].find(k => !stepDone(k)) ?? '';
}
function stepCard(k, title, list, body) {
  const n = list.filter(x => x.done).length, open = ui.step === k;
  return `<section class="card step" data-step="${k}"><h2><button data-act="step" data-k="${k}" aria-expanded="${open}"><span>${title}</span><span class="${n === list.length ? 'full-n' : ''}">${n === list.length ? '✓ ' : ''}${n}/${list.length}</span></button></h2>${open ? body() : ''}</section>`;
}
function showStep() {
  const el = $(`[data-step="${ui.step}"]`) ?? $('[data-act=finish]');
  el.scrollIntoView({ block: el.dataset.step ? 'start' : 'center' }); (el.querySelector('button') ?? el).focus({ preventScroll: true });
}

function moveCard(kind) {
  const warm = kind === 'pre', cardio = kind === 'cardio', list = moveList(kind);
  if (!list.length) return '';
  return stepCard(kind, warm ? 'Bemelegítés' : cardio ? 'Kardió' : 'Nyújtás', list, () => `<p class="muted">${warm ? 'Lassan indulj, a végére legyen meleged.' : cardio ? 'A súlyzós rész után jön, hogy arra maradjon a legtöbb erőd. Ha kevés az időd, tedd át másik napra.' : 'Ha az utolsó sorozat is megvan. Enyhe feszülésig menj, ne rugózz, és ne fájjon. Nem kötelező, de jólesik.'}</p>
    <ul class="exlist moves">${list.map(x => { const m = moveById(x.id), sec = m.sec || (m.dose ? 0 : 30); return `<li class="${m.img ? '' : 'noimg'}">${moveBody(m)}
      <div class="tools">${sec ? `<button class="link" data-act="timer" data-sec="${sec}" aria-label="${m.name}, időzítő indítása">Időzítő</button>` : ''}${moveVideo(m)}<button class="check" data-act="moved" data-kind="${kind}" data-id="${m.id}" aria-pressed="${x.done}" aria-label="${m.name} kész">✓</button></div></li>`; }).join('')}</ul>`);
}

/* Saját terv testrészek és napok szerint */
let build = null;
function builder() {
  const p = { ...S.profile, days: build.split.length }, days = L.buildPlan(p, {}, {}, null, build.split);
  const chip = (act, a, on, extra = '') => `<button type="button" data-act="${act}" data-a="${a}" ${extra} aria-pressed="${on}">${AREAS[a].name}</button>`;
  const all = build.split.flat(), none = Object.keys(AREAS).filter(a => all.includes(a) && !AREAS[a].slots.some(s => L.candidates(s, p).length));
  const twin = build.split.some((a, i) => i && a.some(x => x !== 'core' && x !== 'calf' && build.split[i - 1].includes(x)));
  $('#dlg').innerHTML = `<div class="row"><h2>Saját terv</h2><button class="icon" data-act="closedlg" aria-label="Bezárás">×</button></div>
    <h3>Mit edzenél?</h3><div class="picks" role="group" aria-label="Testrészek">${Object.keys(AREAS).map(a => chip('barea', a, build.areas.includes(a))).join('')}</div>
    <label>Hány nap egy héten?<select data-bdays>${[2, 3, 4, 5, 6].map(n => `<option value="${n}" ${n === build.split.length ? 'selected' : ''}>${n} nap</option>`).join('')}</select></label>
    ${build.areas.length ? `<p class="muted">Szétosztottam a napokra. Ha mást szeretnél, naponként átállíthatod.</p>
    ${days.map((d, i) => `<fieldset class="bday"><legend>${i + 1}. nap: ${d.name || 'üres'}</legend><div class="picks">${Object.keys(AREAS).filter(a => build.areas.includes(a)).map(a => chip('bday', a, build.split[i].includes(a), `data-i="${i}"`)).join('')}</div>
      <p class="muted">${d.items.length ? `${d.items.map(x => x.ex.name).join(', ')}. Kb. ${L.minutesOf(d.items.length, p)} perc.` : 'Válassz legalább egy testrészt.'}</p></fieldset>`).join('')}
    ${none.length ? `<p class="error">Ehhez nincs gyakorlat a mostani eszközeiddel és kímélendő területeiddel: ${none.map(a => AREAS[a].name.toLowerCase()).join('; ')}.</p>` : ''}
    ${twin ? '<p>Van olyan testrész, amely két egymás utáni edzésen is szerepel. Ezek közé tegyél legalább egy pihenőnapot.</p>' : ''}
    ${build.areas.length < 5 ? '<p class="muted">Hosszabb távon érdemes az egész tested edzeni, hogy ne alakuljon ki egyoldalú terhelés.</p>' : ''}` : '<p>Válassz legalább egy testrészt.</p>'}
    <button class="btn wide" data-act="bsave" ${build.areas.length && days.every(d => d.items.length) ? '' : 'disabled'}>Terv elkészítése</button>`;
}
function rebuild(focus) {
  const top = $('#dlg').scrollTop; builder(); $('#dlg').scrollTop = top; $(focus)?.focus({ preventScroll: true });
}
const facts = ex => ex.gear ? `<dl><dt>Eszköz</dt><dd>${ex.gear}</dd><dt>Izom</dt><dd>${ex.mus || MUSCLES[ex.slot]}</dd></dl>` : '';
const tips = ex => TIPS[ex.id] ? `<div class="tips"><h3>Így csináld</h3><ul class="good">${TIPS[ex.id].good.map(t => `<li>${t}</li>`).join('')}</ul>
  <h3>Ezt kerüld</h3><ul class="bad">${TIPS[ex.id].bad.map(t => `<li>${t}</li>`).join('')}</ul>
  <p class="muted">Éles, szúró vagy sugárzó fájdalomnál, szédülésnél hagyd abba a gyakorlatot.</p></div>` : '';
function exTools(ex, attrs) {
  return `<div class="tools">${TIPS[ex.id] ? `<button class="link" data-act="zoom" data-id="${ex.id}" aria-label="${ex.name}, helyes technika">Technika</button>` : ''}<button class="link" data-act="choose" ${attrs} aria-label="${ex.name} cseréje">Csere</button>
    <button class="link" data-act="remove" ${attrs} aria-label="${ex.name} kivétele">Kivétel</button>
    <a class="link" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ex.en + ' proper form')}" aria-label="${ex.name}, videók a YouTube-on">Videó</a></div>`;
}
function removedList(list) {
  return list.length ? `<div class="removed"><h3>Kivett gyakorlatok</h3><ul class="list">${list.map(x => `<li><span>${x.ex.name}</span><button class="link" data-act="restore" ${x.attrs} aria-label="${x.ex.name} visszatétele">Visszatétel</button></li>`).join('')}</ul></div>` : '';
}
// Csereválasztó: a tervből (key) vagy a futó edzésből (i) nyílik
let pick = null;
function choose(d) {
  const live = d.i !== undefined;
  const day = live ? null : plan()[+d.day];
  const cur = live ? exById(S.active.ex[+d.i].id) : day.items.find(x => x.key === d.key).ex;
  const used = live ? [...S.active.ex, ...(S.active.off || [])].map(x => x.id) : [...day.items, ...day.removed].map(x => x.ex.id);
  const list = L.fits(cur.slot, S.profile).filter(e => !used.includes(e.id));
  pick = { live, i: +d.i, key: d.key };
  $('#dlg').innerHTML = `<div class="row"><h2>Csere: ${cur.name}</h2><button class="icon" data-act="closedlg" aria-label="Bezárás">×</button></div>
    ${list.length ? `<ul class="exlist">${list.map(e => `<li>${figure(e)}<div><b>${e.name}</b>${facts(e)}</div>
      <button class="btn wide" data-act="choice" data-id="${e.id}" aria-label="${e.name} választása">Ezt választom</button></li>`).join('')}</ul>`
    : '<p>Erre az izomcsoportra nincs másik gyakorlat, ami illik az eszközeidhez és a kímélendő területekhez. A gyakorlatot ki is veheted.</p>'}`;
  $('#dlg').showModal();
}
function liveEx(ex, sets = easy() ? 2 : L.scheme(ex).sets) {
  const s = L.suggest(ex, S.history);
  return { id: ex.id, note: s.note, sets: Array.from({ length: sets }, () => ({ w: s.w, r: s.r, done: false })) };
}
const okToLose = x => !x.sets.some(s => s.done) || confirm('Ennél a gyakorlatnál már van kipipált sorozat, ami elveszik. Folytatod?');

function vWorkout() {
  const a = S.active;
  if (ui.step === null) ui.step = stepDone('pre') ? nextStep() : 'pre';
  return `<h1>${esc(a.name)}</h1>
  <label class="tick"><input type="checkbox" data-sound ${S.sound ? 'checked' : ''}>Hangjelzés a pihenő végén</label>
  <p class="muted" id="awake">&nbsp;</p>
  ${moveCard('pre')}
  ${a.ex.map((x, i) => {
    const ex = exById(x.id), sc = L.scheme(ex), bw = ex.eq === 'bw';
    return stepCard(x.id, ex.name, x.sets, () => `${figure(ex, 'wide')}${facts(ex)}${ex.cue ? `<p>${ex.cue}</p>` : ''}<p class="muted">${x.sets.length} × ${sc.lo}–${sc.hi} ${unit(ex)}${ex.eq === 'db' ? ', súly kézisúlyzónként' : ''}</p>
    <p class="hint">${esc(x.note)}</p>
    <div data-warmbox="${i}">${warmBox(i)}</div>
    ${x.sets.map((s, j) => `<div class="set ${s.done ? 'done' : ''} ${bw ? 'bw' : ''}"><span>${j + 1}.</span>
      ${bw ? '' : `<span class="suffix"><input inputmode="decimal" value="${s.w ?? ''}" data-set="${i},${j},w" aria-label="${j + 1}. sorozat súlya"><em>kg</em></span>`}
      <span class="suffix"><input inputmode="numeric" value="${s.r ?? ''}" data-set="${i},${j},r" aria-label="${j + 1}. sorozat, ${ex.secs ? 'másodperc' : 'ismétlés'}"><em>${unit(ex)}</em></span>
      <button class="check" data-act="set" data-i="${i}" data-j="${j}" aria-pressed="${!!s.done}" aria-label="${j + 1}. sorozat kész">✓</button></div>`).join('')}
    ${ex.eq === 'bb' ? `<div data-bar="${i}">${barbell(x.sets.find(s => !s.done)?.w ?? x.sets.at(-1).w)}</div>` : ''}
    <button class="link" data-act="addset" data-i="${i}">Még egy sorozat</button>
    ${exTools(ex, `data-i="${i}"`)}`);
  }).join('')}
  ${a.off?.length ? `<section class="card">${removedList(a.off.map((x, i) => ({ ex: exById(x.id), attrs: `data-i="${i}"` })))}</section>` : ''}
  ${moveCard('cardio')}
  ${moveCard('post')}
  <div class="two"><button class="btn ghost" data-act="abort">Elvetés</button><button class="btn" data-act="finish">Edzés befejezése</button></div>`;
}
function warmBox(i) {
  const x = S.active.ex[i], ex = exById(x.id);
  if (x.sets.some(s => s.done)) return '';
  const before = S.active.ex.slice(0, i).map(y => exById(y.id));
  if (!L.warmup(ex, 100, before).length) return '';
  const list = L.warmup(ex, x.sets[0].w, before);
  if (!list.length) return x.sets[0].w ? '' : '<p class="muted">Írd be a munkasúlyt, és kiszámolom a bemelegítő sorozatokat.</p>';
  return `<div class="warm"><h3>Bemelegítés</h3>${list.map((s, j) => {
    const p = ex.eq === 'bb' ? L.plates(s.w) : null;
    return `<button data-act="warm" data-i="${i}" data-j="${j}" aria-pressed="${!!x.warm?.[j]}"><span><b>${p && !p.out.length ? 'Üres rúd' : `${kg(s.w)} kg`} × ${s.r}</b>${p?.out.length ? `<small>oldalanként ${p.out.map(kg).join(' + ')} kg</small>` : ''}</span><i>✓</i></button>`;
  }).join('')}<p class="muted">Ezek könnyűek, köztük elég fél–egy perc pihenő. A naplóba nem számítanak bele.</p></div>`;
}
function barbell(w) {
  if (!w) return '';
  const p = L.plates(w);
  if (!p) return '<p class="muted">Ez könnyebb, mint a 20 kg-os rúd. Kérj könnyebb rudat.</p>';
  return `<div class="bar" aria-hidden="true"><span class="sleeve"></span>${p.out.map(x => `<i class="pl p${String(x).replace('.', '_')}">${kg(x)}</i>`).join('')}<span class="end"></span></div>
    <p class="muted">${p.out.length ? `Oldalanként: ${p.out.map(kg).join(' + ')} kg` : 'Csak az üres rúd'} (20 kg-os rúddal)${p.rest ? `, ${kg(p.rest)} kg nem rakható ki` : ''}</p>`;
}
function start(day) {
  const d = plan()[day];
  if (!d.items.length) return toast('Ezen a napon nincs gyakorlat. Tegyél vissza legalább egyet.');
  S.active = { day, name: d.name, at: Date.now(), ex: d.items.map(it => liveEx(it.ex)), off: [] };
  save(); ui.tab = 'train'; ui.day = null; ui.step = null; render(false);
}
function startRest(sec, label = 'Pihenő') {
  rest = { end: Date.now() + sec * 1000, label }; if (S.sound) beepIn(sec); tick();
}
function tick() {
  const el = $('#rest');
  if (!rest) { el.hidden = true; return; }
  const left = Math.ceil((rest.end - Date.now()) / 1000);
  if (left <= 0) { el.hidden = true; navigator.vibrate?.([200, 100, 200]); toast(rest.label === 'Pihenő' ? 'Lejárt a pihenő, jöhet a következő sorozat.' : 'Letelt az idő.'); rest = null; return; }
  el.hidden = false;
  $('#restlabel').textContent = rest.label;
  $('#resttime').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
}
setInterval(() => rest && tick(), 500);

/* ---------- Haladás ---------- */
let pts = [];
function vProgress() {
  const all = L.trend([...S.weights].sort((a, b) => a.date.localeCompare(b.date)));
  const last = all.at(-1);
  const prev = last && [...all].reverse().find(x => Date.parse(last.date) - Date.parse(x.date) >= 7 * 864e5);
  const best = {};
  S.history.forEach(h => h.ex.forEach(x => x.sets.forEach(s => {
    if (s.w && (!best[x.id] || s.w > best[x.id].w || (s.w === best[x.id].w && s.r > best[x.id].r))) best[x.id] = s;
  })));
  const week = S.history.filter(h => Date.now() - h.at < 7 * 864e5).length;
  return `<h1>Haladás</h1>
  ${rewardCard()}
  <section class="card viz"><h2>Testsúly</h2>
    ${last ? `<div class="hero"><span class="big">${kg(Math.round(last.avg * 10) / 10)}</span><span>kg, 7 napos átlag${prev ? `<br>${last.avg - prev.avg > 0 ? '+' : ''}${kg(Math.round((last.avg - prev.avg) * 10) / 10)} kg ${fmtShort(prev.date)} óta` : ''}</span></div>` : ''}
    ${all.length > 1 ? chart(all) : `<p class="muted">${all.length ? 'Még egy mérés kell a grafikonhoz.' : 'Rögzítsd a testsúlyodat a Ma lapon, és itt látod majd a változást.'}</p>`}
    ${all.length ? `<details><summary>Mérések táblázatban</summary><table><thead><tr><th>Nap</th><th>Mért</th><th>Átlag</th></tr></thead><tbody>${[...all].reverse().map(x => `<tr><td>${x.date}</td><td>${kg(x.kg)} kg</td><td>${kg(Math.round(x.avg * 10) / 10)} kg</td></tr>`).join('')}</tbody></table></details>` : ''}
  </section>
  ${calStatus()}
  <section class="card"><h2>Edzések</h2><p>${week} edzés az elmúlt 7 napban, a célod heti ${weekGoal()}.</p>${cardioLine()}
    ${S.history.length ? `<ul class="list">${S.history.slice(-10).reverse().map(h => `<li><span>${esc(h.name)}<small>${esc(fmtDate(L.dayKey(new Date(h.at))))}</small></span><span>${h.ex.reduce((n, x) => n + x.sets.length, 0)} sorozat</span></li>`).join('')}</ul>` : '<p class="muted">Az első befejezett edzésed itt jelenik meg.</p>'}</section>
  ${Object.keys(best).length ? `<section class="card"><h2>Legnagyobb súlyok</h2><ul class="list">${Object.entries(best).map(([id, s]) => `<li><span>${exById(id)?.name ?? esc(id)}</span><span>${kg(s.w)} kg × ${s.r}</span></li>`).join('')}</ul></section>` : ''}`;
}
const fmtShort = k => new Date(k + 'T12:00').toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' });
function chart(all) {
  const d = all.slice(-90), W = 340, H = 170, l = 34, r = 10, t = 10, b = 24;
  const x0 = Date.parse(d[0].date), x1 = Date.parse(d.at(-1).date);
  const ys = d.flatMap(p => [p.kg, p.avg]);
  let lo = Math.floor(Math.min(...ys) - 0.3), hi = Math.ceil(Math.max(...ys) + 0.3);
  const step = Math.max(1, Math.ceil((hi - lo) / 4)); hi = lo + Math.ceil((hi - lo) / step) * step;
  const X = k => l + (Date.parse(k) - x0) / (x1 - x0 || 1) * (W - l - r), Y = v => t + (hi - v) / (hi - lo) * (H - t - b);
  pts = d.map(p => ({ ...p, x: X(p.date), y: Y(p.avg) }));
  let grid = '';
  for (let v = lo; v <= hi; v += step) grid += `<line class="gl" x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  return `<div class="legend"><span><i class="ln"></i>7 napos átlag</span><span><i class="dt"></i>mért érték</span></div>
  <div class="plot" tabindex="0" role="img" aria-label="Testsúly ${d[0].date} és ${d.at(-1).date} között, ${kg(d[0].kg)} kg-ról ${kg(d.at(-1).kg)} kg-ra"><svg viewBox="0 0 ${W} ${H}">${grid}
    <text x="${l}" y="${H - 6}">${fmtShort(d[0].date)}</text><text x="${W - r}" y="${H - 6}" text-anchor="end">${fmtShort(d.at(-1).date)}</text>
    <line id="cross" class="cross" y1="${t}" y2="${H - b}" x1="-9" x2="-9"/>
    ${d.map(p => `<circle class="raw" cx="${X(p.date)}" cy="${Y(p.kg)}" r="2.5"/>`).join('')}
    <polyline class="avg" points="${pts.map(p => `${p.x},${p.y}`).join(' ')}"/><circle class="enddot" cx="${pts.at(-1).x}" cy="${pts.at(-1).y}" r="4"/></svg><div id="tip" hidden></div></div>`;
}
function wireChart() {
  const el = $('.plot'); if (!el) return;
  let at = pts.length - 1;
  const show = i => {
    at = L.clamp(i, 0, pts.length - 1); const p = pts[at], tip = $('#tip');
    $('#cross').setAttribute('x1', p.x); $('#cross').setAttribute('x2', p.x);
    tip.textContent = `${kg(p.kg)} kg mért, ${kg(Math.round(p.avg * 10) / 10)} kg átlag, ${fmtShort(p.date)}`;
    tip.hidden = false;
  };
  const hide = () => { $('#tip').hidden = true; $('#cross').setAttribute('x1', -9); $('#cross').setAttribute('x2', -9); };
  const move = e => { const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 340; show(pts.reduce((m, p, i) => Math.abs(p.x - x) < Math.abs(pts[m].x - x) ? i : m, 0)); };
  el.addEventListener('pointermove', move); el.addEventListener('pointerdown', move);
  el.addEventListener('pointerleave', hide); el.addEventListener('blur', hide); el.addEventListener('focus', () => show(at));
  el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
}

/* ---------- Beállítások ---------- */
function vSettings() {
  const p = S.profile || { sex: '', age: '', height: '', weight: '', activity: 1.375, goal: 'recomp', days: 3, minutes: 60, equipment: 'gym', avoid: [] };
  const sel = (n, l, o) => `<label>${l}<select name="${n}" required>${o.map(([v, t]) => `<option value="${v}" ${String(p[n]) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const inp = (n, l, u) => `<label>${l}<span class="suffix"><input name="${n}" inputmode="decimal" required value="${p[n]}"><em>${u}</em></span></label>`;
  const t = S.profile && goal();
  return `<h1>${S.profile ? 'Beállítások' : 'Kezdjük az alapokkal'}</h1>
  ${!S.profile && incoming ? `<p class="card"><b>Kaptál egy edzéstervet: ${esc(incoming.name)}.</b> Add meg az adataidat, és utána átveheted.</p>` : ''}
  ${S.profile ? '' : '<p>Ezekből számolom a napi kalóriacélt és az edzéstervet. Minden adat ezen az eszközön marad.</p>'}
  <form class="card grid" data-form="profile">
    ${sel('goal', 'Cél', [['recomp', 'Izomépítés és fogyás'], ['cut', 'Főleg fogyás'], ['bulk', 'Főleg izomépítés'], ['keep', 'Szinten tartás']]).replace('<label>', '<label class="full">')}
    ${sel('sex', 'Nem (a képlethez)', [['', 'Válassz'], ['m', 'Férfi'], ['f', 'Nő']])}
    ${inp('age', 'Életkor', 'év')}${inp('height', 'Magasság', 'cm')}${inp('weight', 'Testsúly', 'kg')}
    ${sel('activity', 'Napi mozgás', [[1.2, 'Ülőmunka, kevés séta'], [1.375, 'Ülőmunka és heti pár edzés'], [1.55, 'Sokat vagy talpon, és edzel'], [1.725, 'Fizikai munka és edzés']]).replace('<label>', '<label class="full">')}
    ${S.custom || S.split ? '<p class="full muted">Ha itt átírod az edzésnapok számát, új automatikus terv készül, és a mostani saját vagy átvett terved elvész.</p>' : ''}${sel('days', 'Edzés hetente', [2, 3, 4, 5, 6].map(d => [d, `${d} nap`]))}
    ${sel('minutes', 'Egy edzés', [30, 45, 60, 75].map(d => [d, `${d} perc`]))}
    ${sel('equipment', 'Eszközök', [['gym', 'Konditerem'], ['home', 'Otthon, kézisúlyzóval'], ['body', 'Csak saját testsúly']]).replace('<label>', '<label class="full">')}
    <fieldset class="full"><legend>Mit kíméljünk?</legend>${[['knee', 'Térd'], ['back', 'Derék'], ['shoulder', 'Váll'], ['wrist', 'Csukló']].map(([v, l]) => `<label class="tick"><input type="checkbox" name="avoid" value="${v}" ${p.avoid.includes(v) ? 'checked' : ''}>${l}</label>`).join('')}
      <p class="muted">Az app ezeknél kihagyja a jobban terhelő gyakorlatokat. Friss sérülésnél kérdezz meg orvost vagy gyógytornászt.</p></fieldset>
    <button class="btn full">${S.profile ? 'Mentés' : 'Terv elkészítése'}</button>
    ${t ? `<p class="full muted">Becsült napi felhasználás: ${r0(t.tdee)} kcal. Cél: ${r0(t.kcal)} kcal. ${t.note} Elég napló és mérés után az app javaslatot tesz a cél pontosítására.</p>` : ''}
  </form>
  ${S.profile ? `<form class="card" data-form="ai"><h2>Fotós felismerés</h2>
    <p>Hozz létre kulcsot a <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studióban</a>, és illeszd be ide. Számlázást ne kapcsolj be hozzá, így az ingyenes keretet használja.</p>
    <label>Gemini API-kulcs<input name="key" type="password" autocomplete="off" value="${esc(ai.key)}"></label>
    <label>Modell${ui.models ? `<select name="model">${ui.models.map(m => `<option ${m === ai.model ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select>` : `<input name="model" value="${esc(ai.model)}">`}</label>
    <div class="two"><button class="btn ghost" type="button" data-act="models">Kulcs tesztelése</button><button class="btn">Mentés</button></div>
    <p class="muted">A kulcs titkosítás nélkül, csak ezen az eszközön tárolódik, és a biztonsági mentésbe nem kerül bele.</p></form>
  <section class="card"><h2>Biztonsági mentés</h2><p class="muted">Ha törlöd a böngésző adatait, a napló is elvész. Időnként ments.</p>
    <div class="two"><button class="btn ghost" data-act="export">Mentés fájlba</button><label class="btn ghost file">Visszaállítás<input type="file" accept="application/json,.json" data-import></label></div></section>
  <p class="muted">Gyakorlatképek: <a href="https://github.com/everkinetic/data" target="_blank" rel="noopener">Everkinetic</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.hu" target="_blank" rel="noopener">CC BY-SA 4.0</a>, átméretezve és körbevágva. Három bemelegítő és nyújtó rajz: <a href="https://wger.de" target="_blank" rel="noopener">wger</a> közösség, ugyanezzel a licenccel, vágva és tükrözve.</p>` : ''}`;
}

/* ================= Események ================= */
const actions = {
  tab: d => { ui.tab = d.tab; ui.day = null; ui.err = ''; render(false); },
  date: d => { const x = new Date(ui.date + 'T12:00'); x.setDate(x.getDate() + +d.d); const k = L.dayKey(x); if (k <= L.dayKey()) ui.date = k; render(); },
  undo: () => { const back = undo; hideToast(); back?.(); save(); render(); },
  delmeal: d => { const i = S.meals.findIndex(m => m.id === d.id), { name } = S.meals[i], back = cutOut(S.meals, i); save(); render(); toast(`${name} törölve.`, back); },
  delown: d => { const { name } = S.own[+d.i], back = cutOut(S.own, +d.i); save(); render(); toast(`${name} törölve.`, back); },
  paste: () => { ui.paste = !ui.paste; render(); },
  copyprompt: async () => { try { await navigator.clipboard.writeText(L.PROMPT); toast('Utasítás a vágólapon.'); } catch { toast('A másolás nem sikerült. Engedélyezd a vágólapot a böngészőben.'); } },
  pick: d => { const f = shown[d.group][+d.i]; openDraft([{ name: f.name, k: f.k, p: f.p, c: f.c, f: f.f, g: f.g || 100, src: f.src || 'adatbázis' }]); },
  deldraft: d => { const list = ui.draft, { name } = list[+d.i], back = cutOut(list, +d.i); if (!list.length) ui.draft = null; render(); toast(`${name} törölve.`, () => { back(); ui.draft = list; }); },
  canceldraft: () => { ui.draft = null; render(false); },
  savedraft: () => {
    if (ui.draft.some(f => !(f.g > 0))) return toast('Minden tételhez adj meg 0-nál nagyobb grammot.');
    S.meals.push(...ui.draft.map(({ low, ...f }) => ({ ...f, id: crypto.randomUUID?.() ?? String(Math.random()), date: ui.date, meal: ui.meal })));
    save(); ui.draft = null; ui.q = ''; ui.results = null; ui.paste = false; ui.tab = 'today'; render(false); toast('Étel elmentve.');
  },
  calyes: () => { const c = cal(); S.adj = { kcal: S.adj.kcal + c.delta, at: Date.now() }; save(); render(); toast(`Az új napi célod ${r0(goal().kcal)} kcal.`); },
  calno: () => { S.adj.at = Date.now(); save(); render(); toast('Rendben, két hét múlva újra megnézem.'); },
  calreset: () => { S.adj = { kcal: 0, at: 0 }; save(); render(); toast('A korrekció törölve.'); },
  day: d => { ui.day = +d.i; render(); },
  share: () => {
    if (plan().some(d => !d.items.length)) return toast('Van üres edzésnapod. Tegyél vissza legalább egy gyakorlatot.');
    const name = S.custom?.name || 'Edzéstervem';
    $('#dlg').innerHTML = `<div class="row"><h2>Terv megosztása</h2><button class="icon" data-act="closedlg" aria-label="Bezárás">×</button></div>
      <label>Terv neve<input data-planname maxlength="40" value="${esc(name)}"></label>
      <div id="qr">${qrSvg(planLink(name))}</div><p class="muted">A másik telefon kamerájával beolvasható.</p>
      <button class="btn wide" data-act="sendlink">Link küldése</button>`;
    $('#dlg').showModal();
  },
  sendlink: async () => {
    const name = $('[data-planname]').value.trim() || 'Edzéstervem', url = planLink(name);
    if (navigator.share) { try { await navigator.share({ title: `Edzésterv: ${name}`, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); $('#dlg').close(); toast('A link a vágólapon van.'); } catch { toast('Nem sikerült a másolás. Használd a QR-kódot.'); }
  },
  adopt: () => {
    S.prev ??= { days: S.profile.days, swaps: S.swaps, off: S.off };
    S.custom = incoming.preset ? { ...incoming, since: Date.now() } : incoming; S.profile.days = incoming.days.length; S.swaps = {}; S.off = {}; incoming = null;
    save(); $('#dlg').close(); ui.tab = 'train'; ui.day = 0; render(false); toast('Átvetted a tervet.');
  },
  unadopt: () => {
    if (S.active) return toast('Előbb fejezd be a folyamatban lévő edzést.');
    S.profile.days = S.prev.days; S.swaps = S.prev.swaps; S.off = S.prev.off; S.custom = S.prev = null;
    save(); ui.day = null; render(false); toast('Visszaállt a saját terved.');
  },
  pause: (d, el) => el.classList.toggle('paused'),
  timer: d => startRest(+d.sec, 'Idő'),
  moved: d => { const x = S.active[d.kind].find(m => m.id === d.id); x.done = !x.done; save(); const next = moveList(d.kind).every(m => m.done); if (next) ui.step = nextStep(); render(); if (next) showStep(); else $(`[data-act=moved][data-id="${d.id}"]`)?.focus({ preventScroll: true }); },
  step: d => { const open = ui.step !== d.k; ui.step = open ? d.k : ''; render(); if (open) showStep(); else $(`[data-act=step][data-k="${d.k}"]`).focus({ preventScroll: true }); },
  mview: d => { ui.mview = d.v; render(false); },
  mtick: d => { const t = S.menu.ticks; S.menu.ticks = t.includes(d.id) ? t.filter(x => x !== d.id) : [...t, d.id]; save(); render(); $(`[data-act=mtick][data-id=${d.id}]`)?.focus({ preventScroll: true }); },
  mdone: d => { const t = S.menu.done || []; S.menu.done = t.includes(d.k) ? t.filter(x => x !== d.k) : [...t, d.k]; save(); render(); $(`[data-k="${d.k}"]`)?.focus({ preventScroll: true }); },
  mstart: d => { const t = S.menu.t0 ??= {}; if (t[d.i]) delete t[d.i]; else t[d.i] = Date.now(); save(); render(); $(`[data-act=mstart][data-i="${d.i}"]`).focus({ preventScroll: true }); },
  mretarget: () => { const t = goal(); S.menu.target = { kcal: t.kcal, protein: t.protein }; save(); render(); toast('Az adagok átszámolva. Nézd át újra a bevásárlólistát.'); },
  mprices: () => { S.prices = {}; save(); render(); toast('Visszaálltak az eredeti árak.'); },
  mrecipe: d => {
    const b = S.menu.blocks[+d.i], x = M.dayOf(b, S.menu.target).find(m => m.s === d.s);
    $('#dlg').innerHTML = `<div class="row"><h2>${x.r.name}</h2><button class="icon" data-act="closedlg" aria-label="Bezárás">×</button></div>
      <p class="muted">1 adag: ${r0(x.k)} kcal, fehérje ${r0(x.p)} g, szénhidrát ${r0(x.c)} g, zsír ${r0(x.f)} g. ${x.r.min} perc.</p><h3>1 adaghoz, nyersen mérve</h3>${ingList(x.ing)}<h3>Elkészítés</h3>${recipeSteps(x)}${x.r.keep ? `<p class="muted">${x.r.keep}</p>` : ''}`;
    $('#dlg').showModal(); $('#dlg').scrollTop = 0;
  },
  mswap: d => {
    const m = S.menu, [, name, share, type] = M.SLOTS.find(s => s[0] === d.s), used = type === 'm' ? m.blocks.flatMap(b => [b.l, b.d]) : [m.blocks[+d.i][d.s]];
    const list = M.allowed(type, m.no, m.blocks[+d.i].days).filter(r => !used.includes(r.id));
    $('#dlg').innerHTML = `<div class="row"><h2>Csere: ${name.toLowerCase()}</h2><button class="icon" data-act="closedlg" aria-label="Bezárás">×</button></div>
      ${list.length ? `<ul class="meals">${list.map(r => { const x = M.portion(r.id, m.target.kcal * share); return `<li><b>${r.name}</b><span class="muted">${r0(x.k)} kcal, ${r0(x.p)} g fehérje, ${r.min} perc</span><button class="btn ghost wide" data-act="mpick" data-i="${d.i}" data-s="${d.s}" data-id="${r.id}" aria-label="${r.name} választása">Ezt választom</button></li>`; }).join('')}</ul>` : '<p>Nincs több recept, ami illik a kihagyott ételekhez.</p>'}`;
    $('#dlg').showModal(); $('#dlg').scrollTop = 0;
  },
  mpick: d => { S.menu.blocks[+d.i][d.s] = d.id; S.menu.done = []; S.menu.t0 = {}; save(); $('#dlg').close(); render(); toast('Kicserélve, a bevásárlólista is frissült.'); },
  mate: d => {
    const x = M.dayOf(S.menu.blocks[+d.i], S.menu.target).find(m => m.s === d.s), g = Object.values(x.ing).reduce((a, b) => a + b, 0), q = 100 / g;
    S.meals.push({ id: crypto.randomUUID?.() ?? String(Math.random()), date: L.dayKey(), meal: x.name, name: x.r.name, k: x.k * q, p: x.p * q, c: x.c * q, f: x.f * q, g, src: 'menü' });
    save(); toast(`${x.r.name} beírva a mai naplóba.`);
  },
  mshare: async () => {
    const text = menuText();
    if (navigator.share) { try { await navigator.share({ title: 'Bevásárlólista', text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(text); toast('A lista a vágólapon van.'); } catch { toast('Nem sikerült a másolás.'); }
  },
  preset: () => { incoming = structuredClone(PRESET); showIncoming(); },
  builder: () => {
    if (S.active) return toast('Előbb fejezd be a folyamatban lévő edzést.');
    const areas = S.split ? [...new Set(S.split.flat())] : Object.keys(AREAS);
    build = { areas, split: S.split && !S.custom ? S.split.map(a => [...a]) : L.distribute(areas, S.profile.days, S.profile.minutes) };
    builder(); $('#dlg').showModal(); $('#dlg').scrollTop = 0;
  },
  barea: d => {
    build.areas = build.areas.includes(d.a) ? build.areas.filter(a => a !== d.a) : [...build.areas, d.a];
    if (build.areas.length) build.split = L.distribute(build.areas, build.split.length, S.profile.minutes);
    rebuild(`[data-act=barea][data-a=${d.a}]`);
  },
  bday: d => {
    const s = build.split[+d.i]; build.split[+d.i] = s.includes(d.a) ? s.filter(a => a !== d.a) : [...s, d.a];
    rebuild(`[data-act=bday][data-a=${d.a}][data-i="${d.i}"]`);
  },
  bsave: () => {
    S.split = build.split; S.profile.days = build.split.length; S.swaps = {}; S.off = {}; S.custom = S.prev = null;
    save(); $('#dlg').close(); ui.tab = 'train'; ui.day = 0; render(false); toast('Kész a saját terved.');
  },
  unsplit: () => {
    if (S.active) return toast('Előbb fejezd be a folyamatban lévő edzést.');
    S.split = null; S.swaps = {}; S.off = {}; save(); ui.day = null; render(false); toast('Visszaállt az automatikus terv.');
  },
  zoom: d => {
    const ex = exById(d.id);
    $('#dlg').innerHTML = `<div class="row"><h2>${ex.name}</h2><button class="icon" data-act="closedlg" aria-label="Bezárás">×</button></div>${figure(ex, 'wide')}${facts(ex)}
      <p>${ex.cue}</p>${tips(ex)}<p class="muted">Angol neve: ${ex.en}</p>`;
    $('#dlg').showModal(); $('#dlg').scrollTop = 0;
  },
  choose: d => choose(d),
  closedlg: () => $('#dlg').close(),
  choice: d => {
    if (pick.live) { if (!okToLose(S.active.ex[pick.i])) return; S.active.ex[pick.i] = liveEx(exById(d.id)); ui.step = d.id; }
    else S.swaps[pick.key] = d.id;
    save(); $('#dlg').close(); render(); toast(pick.live ? 'Kicserélve erre az edzésre.' : 'Kicserélve a tervben.');
  },
  remove: d => {
    if (d.i !== undefined) {
      if (!okToLose(S.active.ex[+d.i])) return;
      const [x] = S.active.ex.splice(+d.i, 1); x.sets.forEach(s => { s.done = false; });
      (S.active.off ??= []).push(x); ui.step = S.active.ex[+d.i]?.id ?? nextStep();
    } else S.off[d.key] = true;
    save(); render(); toast('Kivéve. A lista alján visszateheted.');
  },
  restore: d => {
    if (d.i !== undefined) S.active.ex.push(...S.active.off.splice(+d.i, 1)); else delete S.off[d.key];
    save(); render();
  },
  start: d => start(+d.day),
  resume: () => { ui.tab = 'train'; ui.day = null; render(false); },
  set: d => {
    const x = S.active.ex[+d.i], ex = exById(x.id), s = x.sets[+d.j];
    if (!s.done && (!(s.r > 0) || (ex.eq !== 'bw' && !(s.w > 0)))) return toast(ex.eq === 'bw' ? 'Írd be, mennyi ment.' : 'Írd be a súlyt és az ismétlést.');
    s.done = !s.done; save();
    const next = s.done && stepDone(x.id); if (next) ui.step = nextStep(x.id);
    render(); if (next) showStep(); else $(`[data-act=set][data-i="${d.i}"][data-j="${d.j}"]`)?.focus({ preventScroll: true });
    if (s.done) startRest(L.scheme(ex).rest);
  },
  warm: d => { const x = S.active.ex[+d.i]; (x.warm ??= [])[+d.j] = !x.warm[+d.j]; save(); $(`[data-warmbox="${d.i}"]`).innerHTML = warmBox(+d.i); $(`[data-act=warm][data-i="${d.i}"][data-j="${d.j}"]`)?.focus({ preventScroll: true }); },
  addset: d => { const x = S.active.ex[+d.i]; x.sets.push({ ...x.sets.at(-1), done: false }); save(); render(); },
  finish: () => {
    const a = S.active, ex = a.ex.map(x => ({ id: x.id, sets: x.sets.filter(s => s.done).map(({ w, r }) => ({ w, r })) })).filter(x => x.sets.length);
    if (!ex.length) return toast('Még nincs kipipált sorozat.');
    const open = a.ex.some(x => x.sets.some(s => !s.done));
    if (open && !confirm('Van még kipipálatlan sorozat. Így is befejezed?')) return;
    const before = earned();
    S.history.push({ day: a.day, name: a.name, at: Date.now(), goal: weekGoal(), ex, ...(a.cardio?.some(x => x.done) ? { cardio: 20 } : {}) }); S.active = null; rest = null; cancelBeep(); tick(); save();
    ui.tab = 'progress'; render(false); celebrate(before, earned());
  },
  abort: () => { if (!confirm('Elveted ezt az edzést? A beírt sorozatok elvesznek.')) return; S.active = null; rest = null; cancelBeep(); tick(); save(); render(false); },
  skiprest: () => { rest = null; cancelBeep(); tick(); },
  models: async (_, el) => {
    const f = el.closest('form'), key = f.key.value.trim();
    if (!key) return toast('Előbb illeszd be a kulcsot.');
    el.disabled = true; el.textContent = 'Tesztelés…';
    try {
      ui.models = await listModels(key); ai.key = key;
      if (!ui.models.includes(ai.model)) ai.model = ui.models.find(m => /flash-lite/.test(m)) || ui.models[0] || ai.model;
      localStorage.setItem(KEY_AI, JSON.stringify(ai)); toast('A kulcs működik, elmentve.');
    } catch (e) { toast(e.message); }
    render();
  },
  export: () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
    a.download = `edzesnaplo-${L.dayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) actions[b.dataset.act](b.dataset, b); });

const forms = {
  menu: f => {
    if (S.menu?.ticks.length && !confirm('Új menüt készítek, és a kipipált tételek elvesznek. Folytatod?')) return;
    const t = goal(), m = M.makeMenu({ days: +f.days.value, people: +f.people.value, cook: +f.cook.value, no: [...f.querySelectorAll('[name=no]:checked')].map(x => x.value) }, { kcal: t.kcal, protein: t.protein });
    if (!m) return toast('Ennyi kihagyással nincs elég recept. Vegyél ki egyet.');
    S.menu = m; ui.mview = 'menu'; save(); render(false); toast('Kész a menüd.');
  },
  weight: f => {
    const v = L.num(f.kg.value); if (!(v >= 30 && v <= 350)) return toast('30 és 350 kg közötti értéket írj be.');
    S.weights = [...S.weights.filter(x => x.date !== ui.date), { date: ui.date, kg: v }];
    S.profile.weight = [...S.weights].sort((a, b) => a.date.localeCompare(b.date)).at(-1).kg; save(); render(); toast('Testsúly elmentve.');
  },
  profile: f => {
    const n = k => L.num(f[k].value), p = { sex: f.sex.value, age: n('age'), height: n('height'), weight: n('weight'), activity: n('activity'), goal: f.goal.value, days: n('days'), minutes: n('minutes'), equipment: f.equipment.value, avoid: [...f.querySelectorAll('[name=avoid]:checked')].map(x => x.value) };
    if (!(p.age >= 14 && p.age <= 100)) return toast('Az életkor 14 és 100 év között lehet.');
    if (!(p.height >= 120 && p.height <= 230)) return toast('A magasság 120 és 230 cm között lehet.');
    if (!(p.weight >= 30 && p.weight <= 350)) return toast('A testsúly 30 és 350 kg között lehet.');
    const first = !S.profile;
    if (!first && S.profile.days !== p.days) { S.swaps = {}; S.off = {}; S.custom = S.prev = S.split = null; }
    if (first || S.profile.weight !== p.weight) S.weights = [...S.weights.filter(x => x.date !== L.dayKey()), { date: L.dayKey(), kg: p.weight }];
    // Ha a képlet alapadatai változnak, a korábbi korrekció már nem érvényes
    if (!first && ['sex', 'age', 'height', 'activity'].some(k => S.profile[k] !== p[k])) S.adj = { kcal: 0, at: 0 };
    S.profile = p; save(); ui.tab = first ? 'today' : 'settings'; render(!first); toast(first ? 'Kész a terved.' : 'Beállítások elmentve.'); if (first && incoming) showIncoming();
  },
  ai: f => { ai = { key: f.key.value.trim(), model: f.model.value.trim() }; localStorage.setItem(KEY_AI, JSON.stringify(ai)); toast('Elmentve.'); },
  own: f => {
    const v = k => L.num(f[k].value), o = { name: f.name.value.trim(), k: v('k'), p: v('p'), c: v('c'), f: v('f'), g: 100, src: 'saját' };
    // f.name az űrlap saját mezője, mert van ilyen nevű input
    if (!o.name || [o.k, o.p, o.c, o.f].some(x => x === null || x < 0) || o.k > 900 || o.p + o.c + o.f > 101) return toast('Ellenőrizd az értékeket: 100 g-ra add meg őket.');
    S.own.push(o); save(); openDraft([{ ...o }]);
  },
  paste: f => { try { const it = L.parseAI(f.text.value); if (!it.length) throw new Error('A Gemini nem talált ételt a képen.'); openDraft(it); } catch (e) { ui.err = e.message; render(); } },
  product: async f => {
    ui.q = f.q.value.trim(); if (!ui.q) return;
    ui.busy = 'product'; ui.err = ''; ui.results = null; render();
    try {
      if (/^\d{8,14}$/.test(ui.q)) { ui.results = await byBarcode(ui.q); }
      else ui.results = await searchProducts(ui.q);
    } catch (e) { toast(e.message); }
    ui.busy = ''; if (ui.tab === 'food') render();
  }
};
document.addEventListener('submit', e => { e.preventDefault(); forms[e.target.dataset.form]?.(e.target); });

document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.gram !== undefined) {
    const f = ui.draft[+t.dataset.gram]; f.g = Math.max(0, L.num(t.value) ?? 0);
    $(`[data-kc="${t.dataset.gram}"]`).textContent = r0(f.k * f.g / 100); $('#dtotal').innerHTML = draftTotal();
  } else if (t.dataset.set) {
    const [i, j, k] = t.dataset.set.split(','), sets = S.active.ex[i].sets, v = L.num(t.value);
    sets[j][k] = v;
    // A beírt súly a hátralévő sorozatokra is érvényes
    if (k === 'w') sets.forEach((s, n) => { if (n > j && !s.done) { s.w = v; $(`[data-set="${i},${n},w"]`).value = t.value; } });
    const bar = $(`[data-bar="${i}"]`); if (bar && k === 'w') bar.innerHTML = barbell(v);
    if (k === 'w' && +j === 0) $(`[data-warmbox="${i}"]`).innerHTML = warmBox(+i);
    save();
  } else if (t.dataset.planname !== undefined) { $('#qr').innerHTML = qrSvg(planLink(t.value.trim() || 'Edzéstervem'));
  } else if (t.dataset.q !== undefined) { ui.q = t.value; ui.results = null; $('#hits').innerHTML = hits(); }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.meal !== undefined) ui.meal = t.value;
  if (t.dataset.sound !== undefined) { S.sound = t.checked; save(); if (!S.sound) cancelBeep(); else beepIn(rest ? Math.max(0, (rest.end - Date.now()) / 1000) : 0); }
  if (t.dataset.photo !== undefined && t.files[0]) {
    const file = t.files[0]; ui.busy = 'photo'; ui.err = ''; ui.photo = null; render();
    let items;
    try {
      const url = await shrink(file); ui.photo = url; if (ui.tab === 'food') render();
      items = L.parseAI(await analyzePhoto(ai, L.PROMPT, url));
      if (!items.length) throw new Error('Nem találtam ételt a képen. Próbáld felülről, jó fényben.');
    } catch (err) { ui.err = err.message; }
    ui.busy = ''; ui.photo = null;
    if (items?.length) { ui.tab = 'food'; openDraft(items); } else if (ui.tab === 'food') render();
  }
  if (t.dataset.price !== undefined) {
    const v = L.num(t.value); if (!(v > 0 && v < 1000)) { render(); return toast('Írj be egy érvényes árat.'); }
    const x = M.ING[t.dataset.price]; if (v === (x.loose ?? x.packs[0][1])) delete S.prices[t.dataset.price]; else S.prices[t.dataset.price] = v;
    save(); render(); const box = $('[data-price]')?.closest('details'); if (box) box.open = true;
  }
  if (t.dataset.kitchen) { S.kitchen[t.dataset.kitchen] = +t.value; S.menu.done = []; save(); render(); const el = $(`[data-kitchen=${t.dataset.kitchen}]`); el.closest('details').open = true; el.focus({ preventScroll: true }); toast('A főzési terv átszámolva.'); }
  if (t.dataset.weekly !== undefined) { S.custom.weekly = +t.value; save(); toast('Heti cél elmentve.'); }
  if (t.dataset.bdays !== undefined) { build.split = L.distribute(build.areas, +t.value, S.profile.minutes); rebuild('[data-bdays]'); }
  if (t.dataset.import !== undefined && t.files[0]) {
    try {
      const d = JSON.parse(await t.files[0].text());
      if (!d.profile || !['meals', 'weights', 'history', 'own'].every(k => Array.isArray(d[k]))) throw 0;
      if (confirm('A mentés felülírja a mostani naplót. Folytatod?')) { S = { ...fresh(), ...d };
        if (!M.validMenu(S.menu)) S.menu = null;
        S.kitchen = { hobs: [1, 2, 3, 4].includes(S.kitchen?.hobs) ? S.kitchen.hobs : M.KITCHEN.hobs, basket: [0, 600, 1000].includes(S.kitchen?.basket) ? S.kitchen.basket : M.KITCHEN.basket };
        S.prices = Object.fromEntries(Object.entries(S.prices || {}).filter(([k, v]) => Object.hasOwn(M.ING, k) && v > 0 && v < 1000));
        const c = S.custom;
        try { S.custom = S.custom && S.prev ? decodePlan(encodePlan(S.custom.name, S.custom.days)) : null; } catch { S.custom = null; }
        if (!S.custom) S.prev = null;
        else if (c.preset === true) Object.assign(S.custom, { preset: true, cardio: 20, weekly: [1, 2, 3, 4].includes(c.weekly) ? c.weekly : 2, since: +c.since || 0 });
        S.split = Array.isArray(S.split) && S.split.length === (S.prev?.days ?? S.profile.days) && S.split.every(a => Array.isArray(a) && a.length && a.every(x => Object.hasOwn(AREAS, x))) ? S.split : null;
        save(); render(false); toast('Napló visszaállítva.'); }
    } catch { toast('Ez nem az app mentésfájlja.'); }
    t.value = '';
  }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

history.scrollRestoration = 'manual';
render(false);
readLink();
window.addEventListener('hashchange', readLink);
window.addEventListener('popstate', e => {
  if (!e.state?.tab || !S.profile) return;
  $('#dlg').close(); ui.tab = e.state.tab; ui.day = null; ui.err = ''; render(false);
});
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
