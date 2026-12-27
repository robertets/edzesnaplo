/* Főzési adatok kezdőknek.
   frz: fagyasztható, side: közös köret, cut: darabolás, serve: teendő tálaláskor.
   chains: egymás utáni lépések: [aktív perc, várakozás, mit, [hogyan…], hely]. A hely alapból a főzőlap.
   { roast }: csirke, amit a mennyiségtől függően az air fryer vagy a sütő süt meg.
   Jelölők: {alapanyag} a teljes mennyiség, {tk:x} és {dl:x} adagonként x teáskanál vagy dl, {l:alapanyag:x} víz literben, {edény} a mennyiséghez illő lábos. */
const ONION = (paprika = true) => [7, 0, 'Pirítsd puhára a hagymát.', ['{edény}, közepes fokozat. Melegítsd benne az olajat ({oil}) 1 percig.', 'Tedd bele a hagymát, és kevergesd 5–6 percig, amíg puha és áttetsző. Ha barnul, vedd lejjebb.', ...(paprika ? ['Húzd le a tűzről, és csak most keverj bele {tk:0.75} teáskanál pirospaprikát. Túl forró olajban megég, és keserű lesz.'] : [])]];
const MINCE = more => [12, 0, 'Pirítsd meg a hagymát és a darált húst.', ['{edény}, közepes fokozat. Melegítsd benne az olajat ({oil}) 1 percig, majd pirítsd a hagymát 4–5 percig.', ...more, 'Vedd nagyobb fokozatra, tedd bele a darált húst ({mince}), és fakanállal törd apró darabokra.', 'Kevergesd 6–7 percig, amíg sehol sem rózsaszín.']];
const CHICKEN_OK = 'Kész, ha egy nagyobb darabot kettévágva belül sem rózsaszín, és a leve átlátszó. Húshőmérővel a közepe legalább 74 °C.';

export const COOK = {
  chickrice: { frz: 1, side: 'rice', cut: { chicken: 'kockára', garlic: 'apróra' }, chains: [
    { roast: 'kocka', spice: '{tk:0.25} teáskanál sóval, {tk:0.5} teáskanál pirospaprikával és kevés borssal', mid: 'A fokhagymát is ekkor keverd hozzá, mert az elejétől sütve megégne.' },
    [[3, 8, 'Párold meg a brokkolit.', ['Kisebb lábos, kb. 1 cm víz az alján, nagy fokozat. Fagyasztva tedd bele a brokkolit ({broccoli}), ne olvaszd ki.', 'Tedd rá a fedőt. Amikor forr, vedd közepes fokozatra, és párold 5 percig.', 'Kész, ha a villa könnyen beleszalad, de még élénkzöld. Öntsd le róla a vizet.']]]] },
  paprikash: { frz: 1, side: 'pasta', cut: { chicken: 'kockára', onion: 'apróra', pepper: 'csíkokra' }, serve: 'Melegítés után, a tűzről levéve keverd bele a skyrt. Forrón vagy fagyasztva kicsapódna.', chains: [[ONION(),
    [6, 20, 'Add hozzá a csirkét, és főzd fedő alatt.', ['Tedd vissza közepes fokozatra. Add hozzá a csirkét ({chicken}), a paprikát és {tk:0.25} teáskanál sót. Kevergesd 3–4 percig, amíg a hús kívül kifehéredik.', 'Önts hozzá {dl:0.4} dl vizet. Amikor forr, vedd kis fokozatra, és tedd rá a fedőt.', 'Félidőben keverd meg. Ha leég az alja, önts hozzá fél dl vizet.', CHICKEN_OK]]]] },
  chili: { frz: 1, side: 'rice', cut: { onion: 'apróra' }, chains: [[MINCE([]),
    [4, 15, 'Add hozzá a babot, a kukoricát és a paradicsomot.', ['Szűrőben öblítsd le a babot ({beans}) és a kukoricát ({corn}).', 'Öntsd a húshoz a paradicsommal ({passata}) együtt. Fűszerezd {tk:0.25} teáskanál sóval, {tk:0.25} teáskanál köménnyel és egy csipet chilivel.', 'Amikor bugyog, vedd kis fokozatra, és főzd félig rátett fedővel. 5 percenként keverd meg, hogy ne égjen le.', 'Kész, ha sűrű szósz lett belőle.']]]] },
  bolognese: { frz: 1, side: 'pasta', cut: { onion: 'apróra', carrot: 'reszelve', garlic: 'apróra' }, chains: [[MINCE(['Add hozzá a reszelt répát, és pirítsd még 2 percig.']),
    [3, 20, 'Öntsd fel a paradicsommal, és főzd össze.', ['Add hozzá a paradicsomot ({passata}), a fokhagymát, {tk:0.25} teáskanál sót és {tk:0.25} teáskanál oregánót.', 'Amikor bugyog, vedd kis fokozatra, és főzd félig rátett fedővel. 5 percenként keverd meg.', 'Kész, ha sűrű, és a répa puha.']]]] },
  stew: { side: 'potato', cut: { potato: 'meghámozva, 3 cm-es darabokra', pork: 'kockára', onion: 'apróra', pepper: 'csíkokra' }, chains: [[ONION(),
    [7, 60, 'Add hozzá a húst, és főzd puhára fedő alatt.', ['Tedd vissza közepes fokozatra. Add hozzá a sertéshúst ({pork}) és {tk:0.25} teáskanál sót, és kevergesd 4–5 percig, amíg kívül kifehéredik.', 'Add hozzá a paprikát és {dl:0.6} dl vizet. Amikor forr, vedd kis fokozatra, és tedd rá a fedőt.', '15 percenként keverd meg. Mindig legyen alatta egy kis lé, ha elfőtt, önts hozzá 1 dl vizet.', 'Kész, ha a hús villával könnyen szétnyomható. Ha még rágós, főzd tovább 10–15 percig.']]]] },
  traychicken: { cut: { chicken: 'kockára', potato: 'meghámozva, 2 cm-es kockákra', carrot: 'karikára', onion: 'cikkekre' }, chains: [[
    [7, 20, 'Tedd a sütőbe a krumplit és a zöldséget.', ['Bélelj ki 2 tepsit sütőpapírral. Tedd rá a krumplit, a répát és a hagymát.', 'Locsold meg az olaj ({oil}) kétharmadával, szórd meg {tk:0.25} teáskanál sóval és pirospaprikával, és forgasd össze kézzel. Egy rétegben terítsd el.', 'Told be a 200 °C-os sütőbe.'], 'sütő'],
    [5, 25, 'Tedd rá a csirkét, és süsd tovább.', ['Keverd össze a csirkét ({chicken}) a maradék olajjal, {tk:0.25} teáskanál sóval és borssal.', 'Vedd ki a tepsiket kesztyűvel, forgasd át a krumplit, oszd el rajta a húst, és told vissza. Cseréld meg a két tepsi helyét.', CHICKEN_OK, 'A krumpli akkor jó, ha a villa könnyen beleszalad.'], 'sütő']]] },
  lentil: { frz: 1, cut: { chicken: 'szeletekre', carrot: 'karikára', onion: 'apróra' }, serve: 'Melegítés után, a tűzről levéve keverd bele a skyrt. Forrón vagy fagyasztva kicsapódna.', chains: [
    [[5, 35, 'Tedd fel főni a lencsét.', ['Szűrőben mosd át a lencsét ({lentil}). Áztatni nem kell.', '{edény}: tedd bele a lencsét, a répát, a hagymát, egy babérlevelet és {l:lentil:3} l vizet. Nagy fokozaton forrald fel.', 'Vedd kis fokozatra, és főzd félig rátett fedővel. 10 percenként keverd meg, és ha elfogy róla a víz, pótold.', 'Kész, ha a lencse ujjal szétnyomható.']],
      [3, 0, 'Ízesítsd a főzeléket.', ['Vedd ki a babérlevelet. Keverj bele {tk:0.25} teáskanál sót és {tk:0.5} teáskanál mustárt.', 'Ha túl híg, főzd fedő nélkül még pár percig, vagy nyomj szét benne egy kevés lencsét.']]],
    { roast: 'szelet', spice: '{tk:0.25} teáskanál sóval, {tk:0.25} teáskanál pirospaprikával és kevés borssal' }] },
  fishpotato: { cut: { potato: 'meghámozva, 1 cm vastag hasábokra', cucumber: 'reszelve' }, serve: 'A halat és a krumplit melegítsd meg, az uborkás skyrt hidegen edd hozzá.', chains: [[
    [6, 20, 'Tedd a sütőbe a krumplit.', ['Bélelj ki 2 tepsit sütőpapírral. Forgasd össze a krumplit az olajjal ({oil}) és {tk:0.25} teáskanál sóval, és terítsd el egy rétegben.', 'Told be a 200 °C-os sütőbe.'], 'sütő'],
    [5, 16, 'Tedd mellé a halat, és süsd tovább.', ['Itasd le a halat ({fish}) papírtörlővel, és szórd meg {tk:0.25} teáskanál sóval, borssal és pirospaprikával. Ha fagyos, előző este tedd át a hűtőbe.', 'Vedd ki a tepsiket kesztyűvel, forgasd át a krumplit, tedd mellé a halat, és told vissza.', 'Kész, ha a hal villával lemezekre esik, és belül sem áttetsző. Húshőmérővel legalább 63 °C.'], 'sütő']],
    [[3, 0, 'Keverd ki az uborkás skyrt.', ['Nyomkodd ki a reszelt uborka levét, és keverd a skyrbe ({skyr}) egy csipet sóval. Külön dobozba tedd.'], 'pult']]] },
  cabbagerice: { frz: 1, side: 'rice', cut: { cabbage: 'vékony csíkokra', carrot: 'reszelve', onion: 'apróra' }, chains: [[MINCE([]),
    [5, 18, 'Add hozzá a káposztát, és párold puhára.', ['Add hozzá a répát, {tk:0.5} teáskanál sót és {tk:0.25} teáskanál köményt, majd több részletben a káposztát. Hamar összeesik, csak elsőre tűnik soknak.', 'Önts alá {dl:0.2} dl vizet, tedd rá a fedőt, és párold kis–közepes fokozaton. 5 percenként keverd meg.', 'Kész, ha a káposzta puha.']]]] },
  ricemeat: { frz: 1, cut: { chicken: 'kockára', carrot: 'karikára', onion: 'apróra' }, serve: 'Melegítés után szórd rá a sajtot.', chains: [[
    [11, 0, 'Pirítsd meg a hagymát, a csirkét és a répát.', ['{edény}, közepes fokozat. Melegítsd benne az olajat ({oil}) 1 percig, majd pirítsd a hagymát 4–5 percig.', 'Add hozzá a csirkét ({chicken}) és a répát, és kevergesd 5 percig, amíg a hús kívül kifehéredik.']],
    [4, 16, 'Add hozzá a rizst és a vizet.', ['Keverj bele {tk:0.5} teáskanál pirospaprikát, {tk:0.5} teáskanál sót és a rizst ({rice}).', 'Öntsd fel {l:rice:2} l vízzel. Amikor forr, vedd a legkisebb fokozatra, tedd rá a fedőt, és ne keverd.']],
    [2, 6, 'Keverd bele a borsót, és főzd készre.', ['Fagyasztva tedd bele a borsót ({peas}), keverd át egyszer, és tedd vissza a fedőt.', 'Kész, ha a rizs puha, és elfőtt a víz. Ha még kemény, önts hozzá 1 dl forró vizet, és várj 5 percet.', CHICKEN_OK]]]] },
  tunapasta: { frz: 1, side: 'pasta', cut: { onion: 'apróra' }, chains: [[ONION(false),
    [2, 10, 'Öntsd rá a paradicsomot.', ['Add hozzá a paradicsomot ({passata}), {tk:0.25} teáskanál sót és {tk:0.25} teáskanál oregánót.', 'Amikor bugyog, vedd kis fokozatra, és főzd félig rátett fedővel, mert fröcsög.']],
    [3, 0, 'Keverd bele a tonhalat és a kukoricát.', ['Nyisd ki a konzerveket, és öntsd le a levüket. Keverd bele a tonhalat ({tuna}) és a kukoricát ({corn}), és melegítsd át 2 percig.']]]] },
  lecso: { cut: { chicken: 'kockára', pepper: 'csíkokra', tomato: 'kockára', onion: 'apróra' }, serve: 'Kenyérrel edd.', chains: [[
    [11, 0, 'Pirítsd meg a hagymát és a csirkét.', ['{edény}, közepes fokozat. Melegítsd benne az olajat ({oil}) 1 percig, majd pirítsd a hagymát 4–5 percig.', 'Add hozzá a csirkét ({chicken}) és {tk:0.25} teáskanál sót, és kevergesd 5 percig, amíg kívül kifehéredik.']],
    [3, 17, 'Add hozzá a paprikát és a paradicsomot.', ['Keverj bele {tk:0.5} teáskanál pirospaprikát, a paprikát és a paradicsomot. Víz nem kell, levet enged.', 'Tedd rá a fedőt, és párold kis–közepes fokozaton. Félidőben keverd meg.', CHICKEN_OK]],
    [5, 0, 'Keverd bele a tojást.', ['Üsd egy tálba a tojásokat ({egg}), verd fel villával, és öntsd a lecsóba.', 'Kevergesd 3–4 percig, amíg teljesen megszilárdul, és sehol sem folyós.']]]] },
  chickbread: { frz: 1, cut: { chicken: 'szeletekre' }, serve: 'Tedd kenyérre a felszeletelt paradicsommal.', chains: [{ roast: 'szelet', spice: '{tk:0.25} teáskanál sóval, {tk:0.25} teáskanál pirospaprikával és kevés borssal' }] },
  chicksnack: { frz: 1, cut: { chicken: 'kockára' }, serve: 'Kenyérrel és paradicsommal edd, hidegen is jó.', chains: [{ roast: 'kocka', spice: '{tk:0.25} teáskanál sóval, {tk:0.25} teáskanál pirospaprikával és kevés borssal' }] }
};

export const SIDES = {
  rice: ['rizs', 5, 25, 'Főzd meg a rizst ({x}).', ['Szűrőben öblítsd át hideg vízzel.', 'Tedd fazékba {l:rice:2} l vízzel és {tk:0.25} teáskanál sóval, és nagy fokozaton forrald fel. Vízforralóval gyorsabb.', 'Amikor forr, vedd a legkisebb fokozatra, tedd rá a fedőt, és főzd 15 percig. Közben ne keverd, és ne emelgesd a fedőt.', 'Vedd le a tűzről, és hagyd fedő alatt még 5 percig. Kész, ha puha, és nincs alatta víz.']],
  pasta: ['tészta', 5, 20, 'Főzd ki a tésztát ({x}).', ['Nagy fazékban forralj fel {víz} l vizet {só} evőkanál sóval, nagy fokozaton, fedő alatt.', 'Amikor erősen forr, tedd bele a tésztát, keverd meg, és fedő nélkül főzd. Egy perccel kevesebb ideig hagyd benne, mint amit a csomag ír.', 'Kóstold meg: kívül puha, a közepe még kicsit harapható. Szűrd le a mosogatóban, óvatosan a gőzzel.']],
  potato: ['krumpli', 5, 28, 'Főzd meg a krumplit ({x}).', ['Tedd fazékba, önts rá annyi hideg vizet, hogy ellepje, és adj hozzá {tk:0.25} teáskanál sót.', 'Nagy fokozaton forrald fel, majd közepes fokozaton, félig rátett fedővel főzd 15–20 percig.', 'Kész, ha a villa könnyen beleszalad. Szűrd le.']]
};

/* Csirke sütése. Kis adag az air fryerbe megy, a nagy adag egyszerre, tepsin a sütőbe. */
const TRAY = 1100;
export function roast(spec, g, amount, basket) {
  const cube = spec.roast === 'kocka', mix = `Egy tálban keverd össze a csirkét (${amount}) az olajjal ({oil}), ${spec.spice}.`;
  const half = `Félidőben ${cube ? 'rázd meg a kosarat' : 'fordítsd meg a szeleteket'}.${spec.mid ? ` ${spec.mid}` : ''}`;
  if (basket) {
    const rounds = Math.ceil(g / basket), w = cube ? 12 : 14, of = k => rounds > 1 ? `${k}. adag csirke` : 'Csirke';
    return [
      [5, w, `${of(1)} az air fryerbe: 200 °C, ${w} perc.`, [mix, 'Tedd a kosárba egy rétegben, kis hézagokkal. Ha egymáson fekszik, párolódik, és nem sül meg.', half, CHICKEN_OK + ' Ha nem, adj neki még 2–3 percet.'], 'air fryer'],
      ...Array.from({ length: rounds - 1 }, (_, k) => [3, w, `${of(k + 2)} az air fryerbe: 200 °C, ${w} perc.`, ['Az előző adagot tedd tiszta tányérra, ne abba a tálba, amiben a nyers hús volt.', half, CHICKEN_OK], 'air fryer']),
      [2, 0, 'Vedd ki a csirkét.', ['Tedd tiszta tányérra, és hagyd 3 percig pihenni, így szaftos marad.'], 'air fryer']
    ];
  }
  const trays = Math.ceil(g / TRAY), w = cube ? 18 : 20;
  return [
    [6, w, `Csirke a sütőbe: 200 °C, ${w} perc.`, [`Bélelj ki ${trays} tepsit sütőpapírral.`, mix, `Terítsd el egy rétegben${trays > 1 ? ', elosztva a tepsiken' : ''}, és told be ${trays > 1 ? 'mindet' : 'középre'}.${trays > 2 ? ' Ha nem fér be egyszerre, süsd két körben.' : ''}`, `Félidőben ${cube ? 'forgasd át' : 'fordítsd meg a szeleteket'}${trays > 1 ? ', és cseréld meg a tepsik helyét' : ''}.${spec.mid ? ` ${spec.mid}` : ''}`], 'sütő'],
    [2, 0, 'Vedd ki a csirkét a sütőből.', [CHICKEN_OK + ' Ha nem, süsd még 3–5 percig.'], 'sütő']
  ];
}

/* Hogyan darabold: alapanyag + mód, vagy csak alapanyag */
export const CUT_TIPS = {
  'chicken kockára': 'Kb. 2 cm-es, egyforma kockák, így egyszerre sülnek át.', 'chicken szeletekre': 'Kb. 2 cm vastag, egyforma szeletek.', pork: 'Kb. 2–3 cm-es, egyforma kockák.',
  onion: 'Vágd félbe, húzd le a héját, vágd csíkokra, majd keresztbe is.', garlic: 'Nyomd szét a kés lapjával, így lejön a héja, majd vágd apróra.',
  pepper: 'Vedd ki a csumáját és a magját, és vágd kb. 1 cm-es csíkokra.', tomato: 'Mosd meg, vágd ki a csumáját, és kockázd fel.',
  'carrot karikára': 'Hámozd meg, és vágd fél cm-es karikákra.', 'carrot reszelve': 'Hámozd meg, és a reszelő nagy lyukú oldalán reszeld le.',
  cabbage: 'Negyedeld el, vágd ki a kemény torzsát, és szeleteld minél vékonyabbra.', cucumber: 'Mosd meg, és reszeld le héjastul.', potato: 'Egyforma darabok legyenek, hogy egyszerre készüljenek el.'
};

export const BASICS = [
  ['Fokozatok', 'Ha a főzőlapod 9-ig megy: kis fokozat 2–3, közepes 5–6, nagy 8–9. Villanylap lassan reagál: ha valami túl forró, húzd félre az edényt.'],
  ['„Amikor forr”', 'Sok nagy buborék jön fel. Kis fokozaton már csak itt-ott bugyog, ez a jó a szószokhoz.'],
  ['Nyers hús', 'Ne mosd le, mert szétfröcsköli a baktériumokat. Utána mosd meg szappannal a kezed, a kést és a deszkát.'],
  ['Mikor kész a hús?', 'A húshőmérő a legbiztosabb: szárnyas és darált szárnyas 74 °C, hal és egyben sült sertés 63 °C. A szín önmagában nem mindig megbízható.'],
  ['Air fryer', 'Csak félig-háromnegyedig töltsd, egy rétegben. Sütőpapírt üresen ne tegyél bele, mert a ventilátor a fűtőszálra fújhatja. Az első alkalommal nézz rá 3 perccel hamarabb, mert a gépek eltérnek.'],
  ['Ha meggyullad az olaj', 'Kapcsold ki a lapot, és tedd rá a fedőt. Vizet soha ne önts rá.'],
  ['Só', 'Inkább kevesebbel kezdd, a végén kóstold meg, és pótold.']
];
