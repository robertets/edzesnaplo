// Külső szolgáltatások: Gemini és Open Food Facts
import { num } from './logic.js';

const G = 'https://generativelanguage.googleapis.com/v1beta/models';

async function call(url, opt = {}, ms = 60000) {
  let r;
  try { r = await fetch(url, { ...opt, signal: AbortSignal.timeout(ms) }); }
  catch (e) { throw new Error(e.name === 'TimeoutError' ? 'A szolgáltatás nem válaszolt időben. Próbáld újra.' : 'Nincs kapcsolat a szolgáltatással. Ellenőrizd az internetet.'); }
  return r;
}
async function gemini(url, opt) {
  const r = await call(url, opt);
  if (r.ok) return r.json();
  const msg = (await r.json().catch(() => null))?.error?.message || '';
  if (r.status === 429) throw new Error('Elfogyott az ingyenes keret. Várj egy kicsit, vagy használd a Gemini-appot.');
  if (r.status === 404) throw new Error('Ez a modell nem érhető el. A Beállításokban teszteld a kulcsot, és válassz másikat.');
  if (r.status === 401 || r.status === 403 || /api key/i.test(msg)) throw new Error('A Gemini nem fogadta el a kulcsot. Ellenőrizd a Beállításokban.');
  if (r.status >= 500) throw new Error('A Gemini most túlterhelt. Próbáld újra pár perc múlva.');
  throw new Error(`Gemini-hiba (${r.status}): ${msg.slice(0, 160)}`);
}

export async function listModels(key) {
  const d = await gemini(`${G}?pageSize=1000`, { headers: { 'x-goog-api-key': key } });
  return (d.models || [])
    .filter(m => m.supportedGenerationMethods?.includes('generateContent') && /flash/.test(m.name) && !/image|tts|live|audio|embedding/.test(m.name))
    .map(m => m.name.replace('models/', ''));
}

export async function analyzePhoto({ key, model }, prompt, dataUrl) {
  const d = await gemini(`${G}/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: dataUrl.split(',')[1] } }] }],
      generationConfig: { responseMimeType: 'application/json' }
    })
  });
  const text = d.candidates?.[0]?.content?.parts?.filter(p => p.text && !p.thought).map(p => p.text).join('');
  if (!text) throw new Error('A Gemini nem adott választ erre a képre. Próbálj másikat.');
  return text;
}

// Kicsinyítés: gyorsabb feltöltés, és a helyadatok (EXIF) is kikerülnek a képből
export async function shrink(file) {
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { throw new Error('Ezt a képformátumot a böngésző nem tudja megnyitni. Próbáld JPG-vel.'); }
  const s = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82);
}

const FIELDS = 'code,product_name,product_name_hu,brands,nutriments';
function toFood(p) {
  const n = p.nutriments || {}, k = num(n['energy-kcal_100g']);
  const name = p.product_name_hu || p.product_name;
  if (!name || k === null) return null;
  const brand = [p.brands].flat().filter(Boolean).map(b => String(b).replace(/^\w\w:/, '')).join(', ');
  return { name: String(name), brand, k, p: num(n.proteins_100g) ?? 0, c: num(n.carbohydrates_100g) ?? 0, f: num(n.fat_100g) ?? 0, g: 100, src: 'Open Food Facts' };
}
function check(r) {
  if (r.status === 429 || r.status === 503) throw new Error('Túl sok keresés egymás után. Várj egy percet.');
  if (!r.ok) throw new Error('Az Open Food Facts most nem elérhető.');
}
export async function searchProducts(q) {
  // A keresőszintaxis különleges jeleit kivesszük
  const clean = q.replace(/[^\p{L}\p{N}\s]/gu, ' ');
  const r = await call(`https://search.openfoodfacts.org/search?page_size=15&fields=${FIELDS}&q=${encodeURIComponent(clean)}`, {}, 15000);
  check(r);
  return ((await r.json()).hits || []).map(toFood).filter(Boolean);
}
export async function byBarcode(code) {
  const r = await call(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${FIELDS}`, {}, 15000);
  if (r.status === 404) return [];
  check(r);
  const f = toFood((await r.json()).product || {});
  return f ? [f] : [];
}
