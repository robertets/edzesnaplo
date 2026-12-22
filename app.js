import { EXERCISES, MUSCLES } from './data.js';
import * as L from './logic.js';
import { TIPS } from './tips.js';
import { awake, isAwake, beepIn, cancelBeep } from './rest.js';
import { figure } from './figures.js';
import { analyzePhoto, listModels, shrink, searchProducts, byBarcode } from './api.js';

const KEY = 'edzesnaplo-v1', KEY_AI = 'edzesnaplo-gemini';
const fresh = () => ({ profile: null, swaps: {}, off: {}, adj: { kcal: 0, at: 0 }, sound: true, meals: [], own: [], weights: [], history: [], active: null });
let S = load();
let ai = JSON.parse(localStorage.getItem(KEY_AI) || 'null') || { key: '', model: 'gemini-3.5-flash-lite' };
const ui = { tab: 'today', day: null, date: L.dayKey(), q: '', results: null, draft: null, meal: null, busy: '', err: '', photo: null, models: null, paste: false };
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

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3500);
}

const plan = () => L.buildPlan(S.profile, S.swaps, S.off);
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
  $('#main').innerHTML = { today: vToday, food: vFood, train: vTrain, progress: vProgress, settings: vSettings }[tab]();
  document.querySelectorAll('#nav button').forEach(b => b.toggleAttribute('aria-current', b.dataset.tab === tab));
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
  ${isToday ? calCard() : ''}
  ${isToday ? `<section class="card split"><div><h2>${S.active ? 'Folyamatban' : 'Következő edzés'}</h2>
    <p>${d.name}<br><span class="muted">${d.items.length} gyakorlat, kb. ${S.profile.minutes} perc</span></p></div>
    <button class="btn" data-act="${S.active ? 'resume' : 'start'}" data-day="${nextDay()}">${S.active ? 'Folytatás' : 'Indítás'}</button></section>` : ''}
  <section class="card"><h2>Étkezések</h2>
    ${day.length ? MEALS.filter(m => day.some(e => e.meal === m)).map(m => {
      const es = day.filter(e => e.meal === m);
      return `<h3 class="row"><span>${m}</span><span>${r0(L.sum(es).k)} kcal</span></h3><ul class="list">${es.map(e => `<li><span>${esc(e.name)}<small>${r0(e.g)} g${e.src === 'AI-becslés' ? ', AI-becslés' : ''}</small></span>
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

/* ---------- Edzés ---------- */
function vTrain() {
  if (S.active && ui.day === null) return vWorkout();
  const pl = plan(), cur = ui.day ?? nextDay(), d = pl[cur];
  return `<h1>Edzésterv</h1>
  <div class="chips" role="group" aria-label="Edzésnapok">${pl.map((x, i) => `<button data-act="day" data-i="${i}" aria-pressed="${i === cur}">${x.name}</button>`).join('')}</div>
  <section class="card"><ol class="exlist">${d.items.map(it => `<li>${figure(it.ex, '', 'zoom')}<div><b>${it.ex.name}</b><small>${it.sets} × ${it.lo}–${it.hi} ${unit(it.ex)}</small>${facts(it.ex)}</div>
    ${exTools(it.ex, `data-day="${cur}" data-key="${it.key}"`)}</li>`).join('')}</ol>
    ${d.items.length ? '' : '<p>Erről a napról minden gyakorlatot kivettél.</p>'}
    ${removedList(d.removed.map(it => ({ ex: it.ex, attrs: `data-key="${it.key}"` })))}
    ${S.active ? '<button class="btn wide" data-act="resume">Vissza a folyamatban lévő edzéshez</button>' : `<button class="btn wide" data-act="start" data-day="${cur}">Edzés indítása</button>`}</section>
  <p class="muted">Kezdj 5–10 perc bemelegítéssel, és az első gyakorlatnál csinálj 1–2 könnyű sorozatot. Éles vagy sugárzó fájdalomnál hagyd abba.</p>`;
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
function liveEx(ex) {
  const s = L.suggest(ex, S.history);
  return { id: ex.id, note: s.note, sets: Array.from({ length: L.scheme(ex).sets }, () => ({ w: s.w, r: s.r, done: false })) };
}
const okToLose = x => !x.sets.some(s => s.done) || confirm('Ennél a gyakorlatnál már van kipipált sorozat, ami elveszik. Folytatod?');

function vWorkout() {
  const a = S.active;
  return `<h1>${esc(a.name)}</h1>
  <label class="tick"><input type="checkbox" data-sound ${S.sound ? 'checked' : ''}>Hangjelzés a pihenő végén</label>
  <p class="muted" id="awake">&nbsp;</p>
  ${a.ex.map((x, i) => {
    const ex = exById(x.id), sc = L.scheme(ex), bw = ex.eq === 'bw';
    return `<section class="card ex"><h2>${ex.name}</h2>${figure(ex, 'wide')}${facts(ex)}${ex.cue ? `<p>${ex.cue}</p>` : ''}<p class="muted">${sc.sets} × ${sc.lo}–${sc.hi} ${unit(ex)}${ex.eq === 'db' ? ', súly kézisúlyzónként' : ''}</p>
    <p class="hint">${esc(x.note)}</p>
    <div data-warmbox="${i}">${warmBox(i)}</div>
    ${x.sets.map((s, j) => `<div class="set ${s.done ? 'done' : ''} ${bw ? 'bw' : ''}"><span>${j + 1}.</span>
      ${bw ? '' : `<span class="suffix"><input inputmode="decimal" value="${s.w ?? ''}" data-set="${i},${j},w" aria-label="${j + 1}. sorozat súlya"><em>kg</em></span>`}
      <span class="suffix"><input inputmode="numeric" value="${s.r ?? ''}" data-set="${i},${j},r" aria-label="${j + 1}. sorozat, ${ex.secs ? 'másodperc' : 'ismétlés'}"><em>${unit(ex)}</em></span>
      <button class="check" data-act="set" data-i="${i}" data-j="${j}" aria-pressed="${!!s.done}" aria-label="${j + 1}. sorozat kész">✓</button></div>`).join('')}
    ${ex.eq === 'bb' ? `<div data-bar="${i}">${barbell(x.sets.find(s => !s.done)?.w ?? x.sets.at(-1).w)}</div>` : ''}
    <button class="link" data-act="addset" data-i="${i}">Még egy sorozat</button>
    ${exTools(ex, `data-i="${i}"`)}</section>`;
  }).join('')}
  ${a.off?.length ? `<section class="card">${removedList(a.off.map((x, i) => ({ ex: exById(x.id), attrs: `data-i="${i}"` })))}</section>` : ''}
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
  save(); ui.tab = 'train'; ui.day = null; render(false);
}
function startRest(sec) {
  rest = { end: Date.now() + sec * 1000 }; if (S.sound) beepIn(sec); tick();
}
function tick() {
  const el = $('#rest');
  if (!rest) { el.hidden = true; return; }
  const left = Math.ceil((rest.end - Date.now()) / 1000);
  if (left <= 0) { rest = null; el.hidden = true; navigator.vibrate?.([200, 100, 200]); toast('Lejárt a pihenő, jöhet a következő sorozat.'); return; }
  el.hidden = false;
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
  <section class="card viz"><h2>Testsúly</h2>
    ${last ? `<div class="hero"><span class="big">${kg(Math.round(last.avg * 10) / 10)}</span><span>kg, 7 napos átlag${prev ? `<br>${last.avg - prev.avg > 0 ? '+' : ''}${kg(Math.round((last.avg - prev.avg) * 10) / 10)} kg ${fmtShort(prev.date)} óta` : ''}</span></div>` : ''}
    ${all.length > 1 ? chart(all) : `<p class="muted">${all.length ? 'Még egy mérés kell a grafikonhoz.' : 'Rögzítsd a testsúlyodat a Ma lapon, és itt látod majd a változást.'}</p>`}
    ${all.length ? `<details><summary>Mérések táblázatban</summary><table><thead><tr><th>Nap</th><th>Mért</th><th>Átlag</th></tr></thead><tbody>${[...all].reverse().map(x => `<tr><td>${x.date}</td><td>${kg(x.kg)} kg</td><td>${kg(Math.round(x.avg * 10) / 10)} kg</td></tr>`).join('')}</tbody></table></details>` : ''}
  </section>
  ${calStatus()}
  <section class="card"><h2>Edzések</h2><p>${week} edzés az elmúlt 7 napban, a terved heti ${S.profile.days}.</p>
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
  ${S.profile ? '' : '<p>Ezekből számolom a napi kalóriacélt és az edzéstervet. Minden adat ezen az eszközön marad.</p>'}
  <form class="card grid" data-form="profile">
    ${sel('goal', 'Cél', [['recomp', 'Izomépítés és fogyás'], ['cut', 'Főleg fogyás'], ['bulk', 'Főleg izomépítés'], ['keep', 'Szinten tartás']]).replace('<label>', '<label class="full">')}
    ${sel('sex', 'Nem (a képlethez)', [['', 'Válassz'], ['m', 'Férfi'], ['f', 'Nő']])}
    ${inp('age', 'Életkor', 'év')}${inp('height', 'Magasság', 'cm')}${inp('weight', 'Testsúly', 'kg')}
    ${sel('activity', 'Napi mozgás', [[1.2, 'Ülőmunka, kevés séta'], [1.375, 'Ülőmunka és heti pár edzés'], [1.55, 'Sokat vagy talpon, és edzel'], [1.725, 'Fizikai munka és edzés']]).replace('<label>', '<label class="full">')}
    ${sel('days', 'Edzés hetente', [2, 3, 4, 5, 6].map(d => [d, `${d} nap`]))}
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
  <p class="muted">Gyakorlatképek: <a href="https://github.com/everkinetic/data" target="_blank" rel="noopener">Everkinetic</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.hu" target="_blank" rel="noopener">CC BY-SA 4.0</a>, átméretezve és körbevágva.</p>` : ''}`;
}

/* ================= Események ================= */
const actions = {
  tab: d => { ui.tab = d.tab; ui.day = null; ui.err = ''; render(false); },
  date: d => { const x = new Date(ui.date + 'T12:00'); x.setDate(x.getDate() + +d.d); const k = L.dayKey(x); if (k <= L.dayKey()) ui.date = k; render(); },
  delmeal: d => { S.meals = S.meals.filter(m => m.id !== d.id); save(); render(); },
  delown: d => { S.own.splice(+d.i, 1); save(); render(); },
  paste: () => { ui.paste = !ui.paste; render(); },
  copyprompt: async () => { try { await navigator.clipboard.writeText(L.PROMPT); toast('Utasítás a vágólapon.'); } catch { toast('A másolás nem sikerült. Engedélyezd a vágólapot a böngészőben.'); } },
  pick: d => { const f = shown[d.group][+d.i]; openDraft([{ name: f.name, k: f.k, p: f.p, c: f.c, f: f.f, g: f.g || 100, src: f.src || 'adatbázis' }]); },
  deldraft: d => { ui.draft.splice(+d.i, 1); if (!ui.draft.length) ui.draft = null; render(); },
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
  pause: (d, el) => el.classList.toggle('paused'),
  zoom: d => {
    const ex = exById(d.id);
    $('#dlg').innerHTML = `<div class="row"><h2>${ex.name}</h2><button class="icon" data-act="closedlg" aria-label="Bezárás">×</button></div>${figure(ex, 'wide')}${facts(ex)}
      <p>${ex.cue}</p>${tips(ex)}<p class="muted">Angol neve: ${ex.en}</p>`;
    $('#dlg').showModal(); $('#dlg').scrollTop = 0;
  },
  choose: d => choose(d),
  closedlg: () => $('#dlg').close(),
  choice: d => {
    if (pick.live) { if (!okToLose(S.active.ex[pick.i])) return; S.active.ex[pick.i] = liveEx(exById(d.id)); }
    else S.swaps[pick.key] = d.id;
    save(); $('#dlg').close(); render(); toast(pick.live ? 'Kicserélve erre az edzésre.' : 'Kicserélve a tervben.');
  },
  remove: d => {
    if (d.i !== undefined) {
      if (!okToLose(S.active.ex[+d.i])) return;
      const [x] = S.active.ex.splice(+d.i, 1); x.sets.forEach(s => { s.done = false; });
      (S.active.off ??= []).push(x);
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
    s.done = !s.done; save(); render();
    if (s.done) startRest(L.scheme(ex).rest);
  },
  warm: d => { const x = S.active.ex[+d.i]; (x.warm ??= [])[+d.j] = !x.warm[+d.j]; save(); $(`[data-warmbox="${d.i}"]`).innerHTML = warmBox(+d.i); $(`[data-act=warm][data-i="${d.i}"][data-j="${d.j}"]`)?.focus({ preventScroll: true }); },
  addset: d => { const x = S.active.ex[+d.i]; x.sets.push({ ...x.sets.at(-1), done: false }); save(); render(); },
  finish: () => {
    const a = S.active, ex = a.ex.map(x => ({ id: x.id, sets: x.sets.filter(s => s.done).map(({ w, r }) => ({ w, r })) })).filter(x => x.sets.length);
    if (!ex.length) return toast('Még nincs kipipált sorozat.');
    const open = a.ex.some(x => x.sets.some(s => !s.done));
    if (open && !confirm('Van még kipipálatlan sorozat. Így is befejezed?')) return;
    S.history.push({ day: a.day, name: a.name, at: Date.now(), ex }); S.active = null; rest = null; cancelBeep(); tick(); save();
    ui.tab = 'progress'; render(false); toast('Edzés elmentve.');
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
    if (!first && S.profile.days !== p.days) { S.swaps = {}; S.off = {}; }
    if (first || S.profile.weight !== p.weight) S.weights = [...S.weights.filter(x => x.date !== L.dayKey()), { date: L.dayKey(), kg: p.weight }];
    // Ha a képlet alapadatai változnak, a korábbi korrekció már nem érvényes
    if (!first && ['sex', 'age', 'height', 'activity'].some(k => S.profile[k] !== p[k])) S.adj = { kcal: 0, at: 0 };
    S.profile = p; save(); ui.tab = first ? 'today' : 'settings'; render(!first); toast(first ? 'Kész a terved.' : 'Beállítások elmentve.');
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
  if (t.dataset.import !== undefined && t.files[0]) {
    try {
      const d = JSON.parse(await t.files[0].text());
      if (!d.profile || !['meals', 'weights', 'history', 'own'].every(k => Array.isArray(d[k]))) throw 0;
      if (confirm('A mentés felülírja a mostani naplót. Folytatod?')) { S = { ...fresh(), ...d }; save(); render(false); toast('Napló visszaállítva.'); }
    } catch { toast('Ez nem az app mentésfájlja.'); }
    t.value = '';
  }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

render(false);
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
