// Heti menü, meal prep és bevásárlólista. A tápértékek nyers, 100 g-ra vonatkozó átlagok.
// Árak lejben: romániai Lidl, a Monitorul Prețurilor adataiból, PRICE_DATE napján. ro: a termék neve a polcon. promo: akciós ár.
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
// slot: b reggeli, m főétel, s nasi. fresh: frissen készül, nem előre
const R = (id, slot, name, min, ing, steps, opt = {}) => ({ id, slot, name, min, ing, steps, ...opt });
export const RECIPES = [
  R('oatapple', 'b', 'Almás-túrós zabkása', 10, { oats: 70, milk: 250, quark: 125, apple: 120 }, ['Főzd a zabot a tejben 5 percig, közben kevergesd.', 'Reszeld bele az almát, szórd meg fahéjjal.', 'Vedd le a tűzről, és keverd hozzá a túrót.'], { fresh: true }),
  R('overnight', 'b', 'Banános zab hűtőből', 5, { oats: 70, skyr: 200, quark: 100, banana: 120 }, ['Keverd össze a zabot, a skyrt, a túrót és kb. 1 dl vizet egy dobozban.', 'Tedd a hűtőbe egy éjszakára.', 'Reggel szeleteld rá a banánt.'], { keep: 'Dobozonként 3 napra előre elkészítheted, a banán nélkül.' }),
  R('eggbread', 'b', 'Rántotta kenyérrel, paradicsommal', 10, { egg: 165, bread: 110, tomato: 120, onion: 30, oil: 5 }, ['Pirítsd meg a hagymát a kevés olajon.', 'Üsd rá a tojásokat, és keverd, amíg megszilárdul.', 'Kenyérrel és paradicsommal edd.'], { fresh: true }),
  R('quarkbread', 'b', 'Körözött kenyérrel, uborkával', 10, { quark: 200, skyr: 40, onion: 20, bread: 120, cucumber: 100 }, ['Keverd ki a túrót a skyrrel, a reszelt hagymával, pirospaprikával és sóval.', 'Kend a kenyérre, és uborkával edd.'], { keep: 'A körözött 3 napig eláll a hűtőben, zárt dobozban.' }),
  R('oatpancake', 'b', 'Banános zabpalacsinta túróval', 15, { oats: 65, egg: 110, banana: 120, quark: 100, oil: 4 }, ['Turmixold vagy villával törd össze a banánt a tojással és a zabbal. Pihentesd 5 percig.', 'Süss belőle kis palacsintákat kevés olajon, oldalanként 2 percig.', 'Tálald a túróval.'], { fresh: true }),
  R('chickbread', 'b', 'Csirkés szendvics', 15, { chicken: 130, bread: 130, tomato: 100, oil: 6 }, ['Vágd vékony szeletekre a húst, fűszerezd, és süsd át serpenyőben oldalanként 4–5 percig.', 'Tedd kenyérre a paradicsommal.'], { keep: 'A megsült hús 3 napig eláll a hűtőben, a többit fagyaszd le adagonként.' }),

  R('chickrice', 'm', 'Fokhagymás csirke rizzsel, brokkolival', 30, { chicken: 200, rice: 90, broccoli: 150, garlic: 5, oil: 10 }, ['Főzd meg a rizst kétszeres mennyiségű sós vízben.', 'Kockázd fel a csirkét, fűszerezd sóval, borssal, pirospaprikával.', 'Süsd át az olajon 8–10 perc alatt, a végén add hozzá a fokhagymát.', 'Párold a brokkolit 5 percig, és oszd dobozokba.']),
  R('paprikash', 'm', 'Paprikás csirke tésztával', 35, { chicken: 200, pasta: 85, onion: 70, pepper: 60, skyr: 50, oil: 8 }, ['Pirítsd üvegesre a hagymát, húzd le a tűzről, és keverd bele a pirospaprikát.', 'Add hozzá a kockázott csirkét és a paprikát, önts alá kevés vizet, és főzd 20 percig.', 'Főzd ki a tésztát, és keverd össze.', 'Tálaláskor, a tűzről levéve keverd bele a skyrt. Forrón vagy fagyasztva kicsapódna.']),
  R('chili', 'm', 'Chilis bab darált hússal', 30, { mince: 150, beans: 120, corn: 60, passata: 150, onion: 50, rice: 60, oil: 4 }, ['Pirítsd meg a hagymát és a darált húst, amíg már nem rózsaszín.', 'Add hozzá a paradicsomot, a lecsepegtetett babot és kukoricát, köménnyel és chilivel.', 'Főzd 15 percig kis lángon, közben készítsd el a rizst.']),
  R('bolognese', 'm', 'Bolognai, sok zöldséggel', 35, { mince: 165, pasta: 85, passata: 180, carrot: 80, onion: 50, garlic: 4, oil: 4 }, ['Pirítsd meg a hagymát, a reszelt répát és a húst.', 'Öntsd fel a paradicsommal, tegyél bele oregánót vagy bazsalikomot, és főzd 20 percig.', 'Főzd ki a tésztát, és oszd dobozokba a szósszal.']),
  R('stew', 'm', 'Sertéspörkölt főtt krumplival', 70, { pork: 210, potato: 350, onion: 110, pepper: 60, oil: 9 }, ['Pirítsd meg a hagymát, húzd le a tűzről, és keverd bele a pirospaprikát.', 'Add hozzá a kockázott húst és a paprikát, önts alá kevés vizet.', 'Fedő alatt főzd puhára, kb. 50–60 percig.', 'Közben főzd meg a krumplit sós vízben.']),
  R('traychicken', 'm', 'Tepsis csirke krumplival, répával', 45, { chicken: 200, potato: 350, carrot: 120, onion: 60, oil: 12 }, ['Melegítsd elő a sütőt 200 fokra.', 'Vágd kockára a krumplit, a répát és a hagymát, forgasd össze az olajjal és fűszerekkel.', 'Süsd 20 percig, majd tedd rá a csirkét, és süsd még 20–25 percig, amíg a hús teljesen átsül.']),
  R('lentil', 'm', 'Lencsefőzelék csirkével', 45, { lentil: 85, chicken: 150, carrot: 60, onion: 50, skyr: 40, oil: 8 }, ['Főzd puhára a lencsét a répával és a hagymával, babérlevéllel, kb. 30 percig. Keverj bele kevés mustárt.', 'Süsd át a csirkét szeletben, és tedd a tetejére.', 'Tálaláskor, a tűzről levéve keverd bele a skyrt. Forrón vagy fagyasztva kicsapódna.']),
  R('fishpotato', 'm', 'Sült tőkehal krumplival, uborkás skyrrel', 35, { fish: 235, potato: 380, skyr: 100, cucumber: 100, oil: 14 }, ['Vágd hasábra a krumplit, forgasd meg az olaj felében, és süsd 200 fokon 30 percig.', 'Fűszerezd a halat, és süsd a krumpli mellett az utolsó 15 percben.', 'Reszeld a skyrbe az uborkát, sózd meg.']),
  R('cabbagerice', 'm', 'Káposztás darált hús rizzsel', 30, { mince: 165, cabbage: 250, rice: 75, carrot: 60, onion: 50, oil: 4 }, ['Pirítsd meg a hagymát és a húst.', 'Add hozzá a vékonyra vágott káposztát és a répát, köménnyel, és párold 15 percig.', 'Közben főzd meg a rizst, és keverd össze.']),
  R('ricemeat', 'm', 'Csirkés rizses hús borsóval', 40, { chicken: 190, rice: 85, peas: 100, carrot: 60, onion: 50, oil: 7, cheese: 15 }, ['Pirítsd meg a hagymát, a kockázott csirkét és a répát.', 'Szórj rá pirospaprikát, add hozzá a rizst, és önts rá kétszeres mennyiségű vizet.', 'Főzd fedő alatt 18 percig, az utolsó 5 percben add hozzá a borsót.', 'Tálaláskor szórd rá a sajtot.']),
  R('tunapasta', 'm', 'Tonhalas paradicsomos tészta', 20, { tuna: 130, pasta: 95, passata: 150, corn: 70, onion: 40, oil: 7 }, ['Pirítsd meg a hagymát, öntsd rá a paradicsomot, és főzd 10 percig.', 'Keverd bele a lecsepegtetett tonhalat és a kukoricát.', 'Forgasd össze a kifőtt tésztával.']),
  R('lecso', 'm', 'Csirkés lecsó tojással', 30, { chicken: 140, egg: 110, pepper: 220, tomato: 180, onion: 70, bread: 100, oil: 8 }, ['Pirítsd meg a hagymát és a csirkét.', 'Add hozzá a paprikát és a paradicsomot, és párold 15 percig.', 'Keverd bele a felvert tojást, amíg megszilárdul. Kenyérrel edd.']),

  R('quarkapple', 's', 'Fahéjas túró almával', 5, { quark: 200, apple: 150 }, ['Reszeld a túróba az almát, és szórd meg fahéjjal.'], { fresh: true }),
  R('yogbanana', 's', 'Banános-túrós skyr', 5, { skyr: 150, quark: 90, banana: 90 }, ['Keverd össze a skyrt a túróval, és szeleteld bele a banánt.'], { fresh: true }),
  R('eggsnack', 's', 'Főtt tojás kenyérrel', 10, { egg: 110, bread: 50, cucumber: 60 }, ['Főzd a tojást 10 percig, majd hűtsd le hideg vízben.', 'Kenyérrel és uborkával edd.'], { keep: 'A héjas főtt tojás a hűtőben több napig eláll.' }),
  R('chicksnack', 's', 'Csirkefalatok kenyérrel', 15, { chicken: 110, bread: 50, tomato: 60, oil: 3 }, ['Kockázd fel és fűszerezd a húst, majd süsd át 8–10 perc alatt.', 'Kenyérrel és paradicsommal edd, hidegen is jó.'], { keep: 'A megsült hús 3 napig eláll a hűtőben, a többit fagyaszd le adagonként.' })
];
/* Meal prep adatok: frz = fagyasztható, side = közös köret, cut = előkészítés, chains = egymás utáni lépések [aktív perc, várakozás, szöveg, hely].
   A {név} helyére a teljes főzendő mennyiség kerül. */
const COOK = {
  chickrice: { frz: 1, side: 'rice', cut: { chicken: 'kockára', garlic: 'apróra' }, chains: [[[12, 0, 'Süsd át a csirkét az olajon ({oil}), több részletben. Sózd, borsozd, szórd meg pirospaprikával, a végén add hozzá a fokhagymát.']], [[2, 6, 'Párold a fagyasztott brokkolit ({broccoli}) kevés vízen, fedő alatt.']]] },
  paprikash: { frz: 1, side: 'pasta', cut: { chicken: 'kockára', onion: 'apróra', pepper: 'csíkokra' }, chains: [[[6, 0, 'Pirítsd üvegesre a hagymát az olajon ({oil}). Húzd le a tűzről, és keverd bele a pirospaprikát.'], [5, 20, 'Add hozzá a csirkét és a paprikát, önts alá kevés vizet, és főzd fedő alatt.'], [2, 0, 'Vedd le a tűzről. A skyrt (összesen {skyr}) csak tálaláskor, melegítés után keverd az adagodhoz, különben kicsapódik.']]] },
  chili: { frz: 1, side: 'rice', cut: { onion: 'apróra' }, chains: [[[10, 0, 'Pirítsd meg a hagymát az olajon ({oil}), majd a darált húst ({mince}), amíg már sehol nem rózsaszín.'], [4, 15, 'Add hozzá a paradicsomot ({passata}), a lecsepegtetett babot ({beans}) és kukoricát ({corn}), köménnyel és chilivel. Főzd kis lángon.']]] },
  bolognese: { frz: 1, side: 'pasta', cut: { onion: 'apróra', carrot: 'reszelve', garlic: 'apróra' }, chains: [[[12, 0, 'Pirítsd meg az olajon ({oil}) a hagymát, a répát és a darált húst ({mince}), amíg már sehol nem rózsaszín.'], [3, 20, 'Öntsd fel a paradicsommal ({passata}), add hozzá a fokhagymát és az oregánót. Főzd kis lángon.']]] },
  stew: { side: 'potato', cut: { potato: 'meghámozva, darabokra', pork: 'kockára', onion: 'apróra', pepper: 'csíkokra' }, chains: [[[6, 0, 'Pirítsd üvegesre a hagymát az olajon ({oil}). Húzd le a tűzről, és keverd bele a pirospaprikát.'], [6, 55, 'Add hozzá a sertéshúst és a paprikát, önts alá kevés vizet, és főzd fedő alatt puhára.']]] },
  traychicken: { cut: { chicken: 'kockára', potato: 'meghámozva, kockára', carrot: 'karikára', onion: 'cikkekre' }, chains: [[[6, 20, 'Forgasd össze a krumplit, a répát és a hagymát az olajjal ({oil}) és fűszerekkel. Tedd a 200 fokos sütőbe.', 'sütő'], [3, 25, 'Tedd rá a befűszerezett csirkét, és süsd tovább, amíg a hús teljesen átsül.', 'sütő']]] },
  lentil: { frz: 1, cut: { chicken: 'szeletekre', carrot: 'karikára', onion: 'apróra' }, chains: [[[4, 32, 'Tedd fel főni a lencsét ({lentil}) a répával, a hagymával és egy babérlevéllel, bő vízben.'], [3, 0, 'Vedd ki a babérlevelet, és keverj bele kevés mustárt. A skyrt (összesen {skyr}) csak tálaláskor, melegítés után keverd az adagodhoz, különben kicsapódik.']], [[12, 0, 'Süsd át a csirkeszeleteket az olajon ({oil}), oldalanként 4–5 percig.']]] },
  fishpotato: { cut: { potato: 'meghámozva, hasábokra', cucumber: 'reszelve' }, chains: [[[5, 15, 'Forgasd meg a krumplit az olajban ({oil}), és tedd a 200 fokos sütőbe.', 'sütő'], [4, 16, 'Tedd mellé a sózott, fűszerezett halat ({fish}), és süsd tovább.', 'sütő']], [[3, 0, 'Keverd a skyrbe ({skyr}) az uborkát, és sózd meg. Külön dobozba tedd.', 'pult']]] },
  cabbagerice: { frz: 1, side: 'rice', cut: { cabbage: 'vékony csíkokra', carrot: 'reszelve', onion: 'apróra' }, chains: [[[10, 0, 'Pirítsd meg az olajon ({oil}) a hagymát és a darált húst ({mince}), amíg már sehol nem rózsaszín.'], [4, 15, 'Add hozzá a káposztát, a répát és a köményt, és párold fedő alatt.']]] },
  ricemeat: { frz: 1, cut: { chicken: 'kockára', carrot: 'karikára', onion: 'apróra' }, chains: [[[10, 0, 'Pirítsd meg az olajon ({oil}) a hagymát, a csirkét és a répát.'], [4, 13, 'Szórd meg pirospaprikával, add hozzá a rizst ({rice}) és kétszeres mennyiségű vizet. Főzd fedő alatt.'], [2, 5, 'Keverd bele a zöldborsót ({peas}), és főzd készre. A sajtot ({cheese}) tálaláskor szórd rá.']]] },
  tunapasta: { frz: 1, side: 'pasta', cut: { onion: 'apróra' }, chains: [[[5, 0, 'Pirítsd meg a hagymát az olajon ({oil}).'], [2, 10, 'Öntsd rá a paradicsomot ({passata}), és főzd kis lángon.'], [3, 0, 'Keverd bele a lecsepegtetett tonhalat ({tuna}) és a kukoricát ({corn}).']]] },
  lecso: { cut: { chicken: 'kockára', pepper: 'csíkokra', tomato: 'kockára', onion: 'apróra' }, chains: [[[10, 0, 'Pirítsd meg az olajon ({oil}) a hagymát és a csirkét.'], [3, 15, 'Add hozzá a paprikát és a paradicsomot, és párold.'], [5, 0, 'Keverd bele a felvert tojást ({egg}), amíg teljesen megszilárdul.']]] },
  chickbread: { frz: 1, cut: { chicken: 'szeletekre' }, chains: [[[10, 0, 'Süsd át a szendvicshez való csirkeszeleteket az olajon ({oil}), oldalanként 4–5 percig.']]] },
  chicksnack: { frz: 1, cut: { chicken: 'kockára' }, chains: [[[9, 0, 'Süsd át a nasihoz való csirkefalatokat az olajon ({oil}).']]] }
};
RECIPES.forEach(r => Object.assign(r, COOK[r.id]));
const SIDES = {
  rice: ['rizs', 4, 18, 'Tedd fel főni az összes rizst ({x}) kétszeres mennyiségű sós vízben, fedő alatt.'],
  pasta: ['tészta', 5, 15, 'Tedd fel a tésztavizet, és főzd ki az összes tésztát ({x}). Egy perccel hamarabb vedd ki, mint amit a csomag ír.'],
  potato: ['krumpli', 4, 25, 'Tedd fel főni a megpucolt, feldarabolt krumplit ({x}) sós vízben.']
};
const show = (id, g) => { const u = ING[id].piece; return u ? `${Math.round(g / u)} db` : g >= 1000 ? `${(g / 1000).toLocaleString('hu-HU', { maximumFractionDigits: 1 })} kg` : `${Math.round(g)} g`; };

/* Egy főzőnap: közös előkészítés, majd időzítés egy szakácsra. Mindig azt kezdjük, amiből a legtöbb van hátra. */
export function cookPlan(menu, bi) {
  const b = menu.blocks[bi], n = b.days * menu.people, day = dayOf(b, menu.target);
  const dishes = Object.values(day.filter(x => x.r.chains).reduce((o, x) => { const d = o[x.r.id] ??= { r: x.r, n: 0, ing: {} }; d.n += n; for (const [i, g] of Object.entries(x.ing)) d.ing[i] = (d.ing[i] || 0) + g * n; return o; }, {}));
  // 1. darabolás alapanyagonként, a nyers hús a végén
  const cuts = {};
  dishes.forEach(d => Object.entries(d.r.cut || {}).forEach(([i, how]) => (cuts[i] ??= []).push({ how, g: d.ing[i], name: d.r.name })));
  const raw = i => ING[i].sec === 1;
  const prep = Object.entries(cuts).sort((a, z) => raw(a[0]) - raw(z[0])).map(([i, l]) => {
    const ways = Object.entries(l.reduce((o, x) => { o[x.how] = (o[x.how] || 0) + x.g; return o; }, {}));
    const total = l.reduce((s, x) => s + x.g, 0);
    return { id: 'c-' + i, raw: raw(i), min: Math.max(1, Math.round(total / (raw(i) ? 250 : 180))), text: `${ING[i].name}, ${show(i, total)}: ${ways.length > 1 ? ways.map(([h, g]) => `${show(i, g)} ${h}`).join(', ') : ways[0][0]}.`, split: l.length > 1 ? l.map(x => `${x.name}: ${show(i, x.g)}`).join(', ') : '' };
  });
  // 2. főzés
  const slow = Math.min(1.6, Math.max(1, 0.7 + n * 0.06)), fill = (t, ing) => t.replace(/\{(\w+)\}/g, (_, i) => show(i, ing[i] || 0));
  const chains = dishes.flatMap(d => d.r.chains.map((c, k) => ({ key: `${d.r.id}${k}`, dish: d.r.name, steps: c.map(([a, w, t, at]) => ({ a: Math.round(a * slow), w, at, t: fill(t, d.ing) })) })));
  for (const [k, [name, a, w, t]] of Object.entries(SIDES)) {
    const l = dishes.filter(d => d.r.side === k), x = l.reduce((s, d) => s + d.ing[k], 0);
    if (l.length) chains.push({ key: k, dish: `Köret: ${name}`, steps: [{ a, w, t: t.replace('{x}', show(k, x)) + (x > 800 ? ' Ehhez nagy fazék kell, vagy főzd két részletben.' : '') + (l.length > 1 ? ` Ebből ${l.map(d => `${show(k, d.ing[k])} megy ide: ${d.r.name}`).join(', ')}.` : '') }] });
  }
  chains.forEach(c => Object.assign(c, { i: 0, ready: 0, hob: !c.steps[0].at }));
  const left = c => c.steps.slice(c.i).reduce((s, x) => s + x.a + x.w, 0), cook = [];
  let t = 0;
  while (chains.some(c => c.i < c.steps.length)) {
    const busy = chains.filter(c => c.hob && c.i > 0 && (c.i < c.steps.length || c.ready > t)).length;
    const can = chains.filter(c => c.i < c.steps.length && c.ready <= t && (c.i > 0 || !c.hob || busy < 3)).sort((a, z) => (z.i > 0) - (a.i > 0) || left(z) - left(a))[0];
    if (!can) { t = Math.min(...chains.filter(c => c.ready > t).map(c => c.ready)); continue; }
    const s = can.steps[can.i]; cook.push({ id: `s-${can.key}-${can.i}`, at: t, end: t + s.a, wait: s.w, dish: can.dish, text: s.t });
    t += s.a; can.i++; can.ready = t + s.w;
  }
  const prepMin = Math.ceil(prep.reduce((s, x) => s + x.min, 0) / 5) * 5, cookMin = Math.max(0, ...chains.map(c => c.ready));
  return { n, day, dishes, prep, cook, prepMin, cookMin, total: Math.ceil((prepMin + cookMin + 10) / 5) * 5, oven: chains.some(c => c.steps[0].at === 'sütő'), hobs: Math.min(3, chains.filter(c => c.hob).length), fridge: Math.min(3, b.days) * menu.people, freeze: Math.max(0, b.days - 3) * menu.people };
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
