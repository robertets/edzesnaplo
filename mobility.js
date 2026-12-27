// Bemelegítés és nyújtás. A sorrend számít: egy testrészhez az első megfelelőt választjuk.
// sec: időzített gyakorlat, side: oldalanként, no: kímélendő terület, eq: csak ilyen eszköznél
export const WARM = [
  { id: 'cardio', areas: ['*'], eq: ['gym'], name: 'Szobabicikli, futópad vagy ellipszis', dose: '5 perc', sec: 300, en: 'gym cardio warm up', cue: 'Könnyű tempó: melegedj ki, de még tudj közben beszélni.', no: [] },
  { id: 'march', img: 'm983', areas: ['*'], eq: ['home', 'body'], name: 'Helyben járás térdemeléssel', dose: '3 perc', sec: 180, en: 'marching in place high knees', cue: 'Kezdd lassan, és csak addig emeld a térded, amíg kényelmes. A karod is mozogjon.', no: [] },
  { id: 'jacks', img: 'm320', areas: ['*'], eq: ['home', 'body'], name: 'Terpeszugrás', dose: '30 mp', sec: 30, en: 'jumping jacks', cue: 'Puhán érkezz, a térded maradjon kissé hajlítva. Ugrás helyett oldalra is léphetsz.', no: ['knee', 'shoulder', 'back'] },
  { id: 'wsquat', img: '0136', areas: ['quad', 'glute'], name: 'Lassú guggolás padra', dose: '10 ism.', en: 'bodyweight box squat', cue: 'Súly nélkül, kontrolláltan ülj le, és állj fel.', no: ['knee'] },
  { id: 'wbridge', img: '0109', areas: ['glute', 'quad', 'core'], name: 'Csípőemelés földön', dose: '10 ism.', en: 'glute bridge', cue: 'Fent szorítsd össze a farizmod egy másodpercre.', no: [] },
  { id: 'warms', areas: ['chest', 'delts', 'tri', 'bi', 'back'], name: 'Karkörzés', dose: '10 előre, 10 hátra', en: 'arm circles warm up', cue: 'Kis körökkel kezdd, és fokozatosan növeld. Csak fájdalommentesen.', no: [] },
  { id: 'wpush', img: '0077', areas: ['chest', 'tri'], name: 'Fekvőtámasz padra támaszkodva', dose: '8 ism.', en: 'incline push up', cue: 'Tedd a kezed padra vagy falra, hogy könnyű legyen. A képen a talajon végzett változat látszik.', no: ['wrist', 'shoulder'] },
  { id: 'wscap', areas: ['back', 'delts', 'chest', 'bi'], name: 'Lapockazárás állva', dose: '12 ism.', en: 'standing scapular squeeze', cue: 'Húzd hátra és kissé lefelé a lapockáid, tartsd 2 másodpercig, majd engedd el. A vállad ne emeld.', no: [] },
  { id: 'wankle', img: '0270', areas: ['calf', 'quad'], name: 'Bokakörzés', dose: '10 ism. oldalanként', en: 'ankle circles', cue: 'Emeld el a lábfejed, és rajzolj lassú köröket mindkét irányba.', no: [] },
  { id: 'wcat', areas: ['core', 'back', 'glute'], name: 'Macskahát, négykézláb', dose: '8 ism.', en: 'cat cow exercise', cue: 'Lassan domborítsd, majd engedd vissza a hátad, a légzésed ütemében. Csak kényelmes tartományban.', no: ['wrist', 'knee'] },
  { id: 'wknee', img: '0277', areas: ['quad', 'calf'], name: 'Térdkörzés', dose: '8 ism. irányonként', en: 'knee circles warm up', cue: 'Kissé hajlított térddel, kis köröket írj le. Ne erőltesd.', no: ['knee'] }
];
export const STRETCH = [
  { id: 'schest', areas: ['chest'], name: 'Mellnyújtás ajtófélfánál', side: true, en: 'doorway chest stretch', cue: 'Tedd az alkarod az ajtófélfára, a könyök vállmagasság alatt. Lépj egy kicsit előre, amíg a mellkasod elöl feszül.', no: ['shoulder'] },
  { id: 'schest2', areas: ['chest', 'delts'], name: 'Mellkasnyitás hátul összefogott kézzel', en: 'standing chest opener stretch', cue: 'Fogd össze a kezed a hátad mögött, húzd hátra a vállad, és emeld meg a mellkasod. A karod ne feszítsd fel.', no: [] },
  { id: 'schild', img: 'm1002', one: true, areas: ['back', 'glute'], name: 'Gyermekpóz', en: "child's pose stretch", cue: 'Ülj a sarkadra, és nyújtózz előre a karoddal. Lélegezz lassan a hátadba.', no: ['knee'] },
  { id: 'sback', areas: ['back', 'bi'], name: 'Hátnyújtás stabil állványba kapaszkodva', en: 'standing lat stretch holding rack', cue: 'Fogj meg egy rögzített állványt, told hátra a csípőd, és hagyd, hogy a hátad oldala megnyúljon.', no: ['shoulder', 'back'] },
  { id: 'sdelt', areas: ['delts', 'back'], name: 'Hátsó váll nyújtása keresztbe húzott karral', side: true, en: 'cross body shoulder stretch', cue: 'Húzd a karod a mellkasod elé a másik kezeddel, a könyököd felett fogva. A vállad maradjon lent.', no: [] },
  { id: 'stri', areas: ['tri'], name: 'Tricepsznyújtás fej fölött', side: true, en: 'overhead triceps stretch', cue: 'Hajlítsd a karod a fejed mögé, és a másik kezeddel finoman húzd a könyököd. Ne homoríts.', no: ['shoulder'] },
  { id: 'sbi', areas: ['bi'], name: 'Bicepsznyújtás falnál', side: true, en: 'wall biceps stretch', cue: 'Tedd a tenyered a falra vállmagasság alatt, nyújtott karral, és lassan fordulj el a faltól.', no: ['shoulder', 'wrist'] },
  { id: 'squad', areas: ['quad'], name: 'Combfeszítő nyújtása állva', side: true, en: 'standing quad stretch', cue: 'Kapaszkodj meg, és húzd a sarkad a feneked felé. A két térded maradjon egymás mellett.', no: ['knee'] },
  { id: 'ship', areas: ['quad', 'glute'], name: 'Csípőhajlító nyújtása kilépő állásban', side: true, en: 'standing hip flexor stretch', cue: 'Lépj hosszan előre, a hátsó sarkad emelkedjen. Billentsd magad alá a medencéd, amíg a hátsó csípőd elöl feszül.', no: [] },
  { id: 'sham', areas: ['glute'], name: 'Combhajlító nyújtása hanyatt, törölközővel', side: true, en: 'lying hamstring stretch with towel', cue: 'Akaszd a törölközőt a talpadra, és emeld a lábad, amíg a combod hátul enyhén feszül. A térded kissé hajlítva maradhat.', no: [] },
  { id: 'sglute', areas: ['glute', 'core'], name: 'Farizom nyújtása hanyatt, négyes ülésben', side: true, en: 'figure four stretch', cue: 'Tedd az egyik bokád a másik térded fölé, és húzd magad felé az alsó combod.', no: ['knee'] },
  { id: 'scalf', areas: ['calf'], name: 'Vádlinyújtás falnál', side: true, en: 'wall calf stretch', cue: 'Támaszkodj a falnak, lépj hátra az egyik lábaddal, és nyomd le a sarkad. A hátsó térded maradjon nyújtva.', no: [] },
  { id: 'score', areas: ['core'], name: 'Oldalnyújtás állva', side: true, en: 'standing side bend stretch', cue: 'Emeld fel az egyik karod, és hajolj lassan oldalra. Ne dőlj előre vagy hátra.', no: ['back', 'shoulder'] }
];
export const CARDIO = [
  { id: 'cgym', eq: ['gym'], name: 'Emelkedős séta futópadon, bicikli vagy ellipszis', dose: '20 perc', sec: 1200, en: 'incline treadmill walk zone 2', cue: 'Közepes tempó: beszélni még tudsz, énekelni már nem. Ha a térded érzékeny, a bicikli vagy az ellipszis kíméletesebb, mint a futás.', no: [] },
  { id: 'chome', eq: ['home', 'body'], name: 'Tempós séta', dose: '20 perc', sec: 1200, en: 'brisk walking technique', cue: 'Közepes tempó: beszélni még tudsz, énekelni már nem.', no: [] }
];
export const cardioFor = p => CARDIO.filter(x => x.eq.includes(p.equipment));
export const MOVES = [...WARM, ...STRETCH, ...CARDIO];

const ok = (x, p) => (!x.eq || x.eq.includes(p.equipment)) && !x.no.some(a => p.avoid.includes(a));
const choose = (list, areas, p, max) => {
  const out = [];
  // Előbb minden testrész kap egyet, aztán töltjük fel a maradék helyeket
  areas.forEach(a => { if (out.length < max && !out.some(x => x.areas[0] === a)) { const free = list.filter(x => ok(x, p) && !out.includes(x)), m = free.find(x => x.areas[0] === a) || free.find(x => x.areas.includes(a)); if (m) out.push(m); } });
  return out;
};
export const warmFor = (areas, p) => [...WARM.filter(x => x.areas[0] === '*' && ok(x, p)), ...choose(WARM, areas, p, 4)];
export const stretchFor = (areas, p) => choose(STRETCH, areas, p, 6);
