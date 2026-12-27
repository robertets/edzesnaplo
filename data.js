// Ételek: [név, kcal, fehérje, szénhidrát, zsír, szokásos adag (g)] – értékek 100 g-ra.
// Kerekített, tájékoztató átlagértékek; a házi ételek receptenként eltérnek.
export const FOODS = [
  ['Csirkemell, sült', 165, 31, 0, 3.6, 150], ['Csirkecomb, sült, bőrrel', 230, 25, 0, 14, 150],
  ['Rántott csirkemell', 260, 21, 15, 13, 150], ['Rántott sertésszelet', 300, 20, 15, 18, 150],
  ['Pulykamell, sült', 147, 30, 0, 2, 150], ['Sertéskaraj, sült', 210, 27, 0, 11, 150],
  ['Sertéstarja, sült', 270, 24, 0, 19, 150], ['Marhahús, párolt', 220, 30, 0, 11, 150],
  ['Darált marhahús, sült', 250, 26, 0, 16, 150], ['Fasírt', 250, 16, 11, 16, 120],
  ['Lazac, sült', 206, 22, 0, 12, 150], ['Tonhal, sós lében', 110, 25, 0, 1, 120],
  ['Hekk, sült', 200, 17, 9, 11, 200], ['Tojás, főtt', 155, 13, 1.1, 11, 110],
  ['Rántotta', 190, 12, 1.5, 15, 150], ['Tofu', 120, 13, 2, 7, 120],
  ['Sonka', 115, 19, 1.5, 3.5, 50], ['Párizsi', 230, 11, 3, 19, 50],
  ['Kolbász', 420, 22, 2, 36, 60], ['Virsli', 260, 12, 3, 22, 100], ['Szalonna, sült', 500, 32, 1, 41, 30],
  ['Rizs, főtt', 130, 2.7, 28, 0.3, 200], ['Barna rizs, főtt', 123, 2.7, 26, 1, 200],
  ['Tészta, főtt', 158, 5.8, 31, 0.9, 200], ['Burgonya, főtt', 87, 1.9, 20, 0.1, 250],
  ['Burgonyapüré', 110, 2, 16, 4, 250], ['Sült burgonya, hasáb', 312, 3.4, 41, 15, 150],
  ['Édesburgonya, sült', 90, 2, 21, 0.2, 200], ['Bulgur, főtt', 83, 3, 19, 0.2, 200],
  ['Kuszkusz, főtt', 112, 3.8, 23, 0.2, 200], ['Hajdina, főtt', 92, 3.4, 20, 0.6, 200],
  ['Nokedli', 190, 6, 33, 3.5, 200], ['Zabpehely, száraz', 379, 13, 67, 6.5, 60],
  ['Zabkása, tejjel', 105, 4.5, 16, 2.7, 300], ['Müzli', 390, 9, 65, 10, 60],
  ['Fehér kenyér', 260, 8.5, 50, 2, 60], ['Teljes kiőrlésű kenyér', 245, 11, 42, 3.5, 60],
  ['Zsemle', 280, 9, 55, 2, 55], ['Kifli', 290, 9, 56, 3, 45], ['Pogácsa, tepertős', 400, 10, 42, 21, 60],
  ['Kakaós csiga', 380, 7, 54, 15, 100], ['Tortilla lap', 300, 8, 50, 7, 60],
  ['Tej, 2,8%', 60, 3.3, 4.7, 2.8, 250], ['Tej, 1,5%', 46, 3.4, 4.8, 1.5, 250],
  ['Joghurt, natúr', 62, 3.7, 4.8, 3, 150], ['Görög joghurt', 115, 6, 4, 8.5, 150],
  ['Skyr, natúr', 63, 11, 4, 0.2, 150], ['Kefir', 55, 3.3, 4, 2.8, 175],
  ['Túró, félzsíros', 120, 15, 4, 5, 125], ['Tejföl, 12%', 135, 3, 4, 12, 50],
  ['Trappista sajt', 350, 25, 1, 27, 40], ['Mozzarella', 250, 18, 2, 19, 60],
  ['Feta', 265, 14, 4, 21, 50], ['Cottage cheese', 98, 11, 3.4, 4.3, 150],
  ['Vaj', 720, 0.8, 0.7, 81, 10], ['Étolaj', 884, 0, 0, 100, 10], ['Olívaolaj', 884, 0, 0, 100, 10],
  ['Majonéz', 680, 1, 2, 75, 15], ['Ketchup', 105, 1.2, 25, 0.1, 20],
  ['Mogyoróvaj', 590, 25, 20, 50, 20], ['Mandula', 580, 21, 22, 50, 30], ['Dió', 654, 15, 14, 65, 30],
  ['Fehérjepor', 390, 78, 8, 5, 30], ['Fehérjeszelet', 360, 33, 35, 11, 55],
  ['Alma', 52, 0.3, 14, 0.2, 180], ['Banán', 89, 1.1, 23, 0.3, 120], ['Narancs', 47, 0.9, 12, 0.1, 180],
  ['Szőlő', 69, 0.7, 18, 0.2, 150], ['Eper', 32, 0.7, 7.7, 0.3, 150], ['Áfonya', 57, 0.7, 14, 0.3, 100],
  ['Őszibarack', 39, 0.9, 10, 0.3, 150], ['Görögdinnye', 30, 0.6, 7.6, 0.2, 300],
  ['Avokádó', 160, 2, 9, 15, 80], ['Paradicsom', 18, 0.9, 3.9, 0.2, 100],
  ['Uborka', 15, 0.7, 3.6, 0.1, 100], ['Paprika', 26, 1, 6, 0.3, 100], ['Fejes saláta', 15, 1.4, 2.9, 0.2, 60],
  ['Sárgarépa', 41, 0.9, 10, 0.2, 80], ['Brokkoli, párolt', 35, 2.4, 7, 0.4, 150],
  ['Vegyes párolt zöldség', 60, 2.8, 11, 0.5, 150], ['Savanyú káposzta', 19, 0.9, 4.3, 0.1, 100],
  ['Uborkasaláta', 40, 0.7, 9, 0.1, 150], ['Kukorica, konzerv', 80, 2.7, 16, 1.2, 80],
  ['Lencse, főtt', 116, 9, 20, 0.4, 200], ['Csicseriborsó, főtt', 164, 9, 27, 2.6, 150],
  ['Bab, főtt', 127, 8.7, 23, 0.5, 150], ['Hummusz', 240, 7, 14, 17, 50],
  ['Gulyásleves', 75, 5.5, 6, 3.2, 400], ['Húsleves, tésztával', 45, 3.5, 4.5, 1.4, 400],
  ['Bableves, csülkös', 105, 6.5, 9, 5, 400], ['Halászlé', 65, 7.5, 2.5, 2.8, 400],
  ['Sertéspörkölt', 175, 16, 3, 11, 200], ['Marhapörkölt', 155, 17, 3, 8.5, 200],
  ['Paprikás csirke', 135, 13, 3.5, 7.7, 250], ['Töltött káposzta', 120, 6.5, 7, 7.5, 400],
  ['Töltött paprika', 95, 5.5, 8, 4.5, 400], ['Lecsó', 70, 2.5, 5, 4.5, 300],
  ['Lecsó, kolbásszal', 120, 5, 5, 9, 300], ['Rakott krumpli', 170, 7, 13, 10, 350],
  ['Rakott káposzta', 130, 7, 7, 8.5, 350], ['Túrós csusza', 240, 10, 24, 12, 300],
  ['Mákos tészta', 260, 7, 40, 8.5, 250], ['Lencsefőzelék', 95, 5, 13, 2.5, 350],
  ['Tökfőzelék', 60, 1.3, 6.5, 3.2, 350], ['Spenótfőzelék', 75, 3.3, 6, 4.3, 300],
  ['Bolognai spagetti', 140, 7.5, 17, 4.5, 350], ['Milánói makaróni', 165, 7, 21, 6, 350],
  ['Carbonara', 210, 9, 23, 9, 300], ['Lasagne', 150, 8, 13, 7.5, 350], ['Rizottó, csirkés', 140, 8, 18, 4, 350],
  ['Pizza, sonkás', 250, 11, 30, 9, 350], ['Pizza, margherita', 240, 10, 31, 8.5, 350],
  ['Hamburger', 250, 13, 24, 12, 250], ['Gyros pitában', 215, 11, 20, 10, 350],
  ['Gyros tál', 175, 11, 13, 9, 450], ['Lángos, sajtos-tejfölös', 320, 8, 33, 17, 250],
  ['Hot dog', 260, 10, 23, 14, 150], ['Melegszendvics', 270, 12, 28, 12, 150],
  ['Cézár saláta, csirkés', 130, 11, 5, 7.5, 300], ['Sushi', 145, 5.5, 25, 2.5, 200],
  ['Palacsinta, lekváros', 230, 6, 35, 7, 150], ['Palacsinta, kakaós', 260, 6.5, 36, 9.5, 150],
  ['Étcsokoládé', 550, 7, 46, 36, 25], ['Tejcsokoládé', 535, 7.5, 59, 30, 25],
  ['Túró Rudi', 370, 12, 37, 19, 30], ['Fagylalt', 200, 3.5, 24, 10, 100], ['Keksz', 480, 6, 67, 20, 30],
  ['Chips', 535, 6.5, 52, 33, 50], ['Méz', 304, 0.3, 82, 0, 15], ['Lekvár', 250, 0.4, 60, 0.1, 20],
  ['Cukor', 400, 0, 100, 0, 5], ['Kóla', 42, 0, 10.6, 0, 330], ['Narancslé', 45, 0.7, 10, 0.2, 250],
  ['Sör', 43, 0.5, 3.6, 0, 500], ['Bor, száraz', 82, 0.1, 2.6, 0, 150], ['Tejeskávé', 35, 1.8, 3.5, 1.6, 200]
].map(([name, k, p, c, f, g]) => ({ name, k, p, c, f, g }));

// eq: bb = rúd, m = gép/csiga, db = kézisúlyzó, bw = saját testsúly
// no: ezt a területet terheli; érzékenység esetén az app kihagyja
// img: illusztráció száma; gear: a gép vagy eszköz neve; en: angol név (a gépeken és a videóknál gyakran ez szerepel)
// opt.gym: csak teremben; opt.hard: magától nem kerül a tervbe, csak cserével; opt.iso: egyízületes
const E = (id, img, name, slot, eq, gear, en, cue, no = [], opt = {}) => ({ id, img, name, slot, eq, gear, en, cue, no, ...opt });
const FLOOR = 'Eszköz nélkül';
export const EXERCISES = [
  E('legpress', '0127', 'Lábtolás gépen', 'squat', 'm', 'Lábtoló gép', 'leg press', 'A derekad végig maradjon a támlán, a térd kövesse a lábfej irányát.', ['knee'], { inc: 5 }),
  E('squat', '0122', 'Guggolás rúddal', 'squat', 'bb', 'Rúd és guggolóállvány', 'barbell squat', 'Feszes törzs, teljes talp a földön. Állíts be biztonsági támaszt.', ['knee', 'back', 'shoulder'], { inc: 2.5 }),
  E('smith', '0124', 'Guggolás Smith-keretben', 'squat', 'm', 'Smith-keret', 'smith machine squat', 'A felrakott tárcsák súlyát írd be. Állítsd be az ütközőt, mielőtt kezded.', ['knee', 'back', 'shoulder'], { inc: 5 }),
  E('dbsquat', '0130', 'Guggolás kézisúlyzóval', 'squat', 'db', 'Kézisúlyzók', 'dumbbell squat', 'A súlyzók a tested mellett, a mellkas emelt, teljes talpról nyomj.', ['knee']),
  E('boxsquat', '0136', 'Guggolás padra', 'squat', 'bw', 'Pad vagy szék', 'bodyweight box squat', 'Ülj hátra kontrolláltan, ne zuttyanj le. A képen súlyzóval látod, te végezd súly nélkül.'),
  E('rdl', '0118', 'Román felhúzás rúddal', 'hinge', 'bb', 'Rúd és tárcsák', 'romanian deadlift', 'Csípőből dőlj, a hát egyenes, a rúd végig a combod közelében.', ['back'], { inc: 2.5 }),
  E('rdldb', '0107', 'Román felhúzás kézisúlyzóval', 'hinge', 'db', 'Kézisúlyzók', 'dumbbell romanian deadlift', 'Told hátra a csípőd, a térd csak enyhén hajlik.', ['back']),
  E('hyper', '0103', 'Törzsemelés padon', 'hinge', 'bw', 'Hiperhajlító pad', 'hyperextension bench', 'Csak egyenes testig emelkedj, ne homoríts túl.', ['back'], { gym: true }),
  E('bridge', '0109', 'Csípőemelés földön', 'hinge', 'bw', FLOOR, 'glute bridge', 'Sarokból nyomj, fent tarts meg egy másodpercig.'),
  E('superman', '0105', 'Superman emelés', 'hinge', 'bw', FLOOR, 'superman exercise', 'Hason fekve emeld a karod és a lábad, a nyakad maradjon laza.', ['back'], { mus: 'derék, far' }),
  E('chestpress', '0066', 'Mellnyomás gépen', 'hpush', 'm', 'Mellnyomó gép', 'machine chest press', 'Lapockák hátrahúzva, a fogantyú a mellkas közepénél.', [], { inc: 2.5 }),
  E('bench', '0042', 'Fekvenyomás rúddal', 'hpush', 'bb', 'Fekvenyomó pad és rúd', 'barbell bench press', 'Lapockák össze, talp a földön. Kérj segítőt vagy használj biztonsági támaszt.', ['shoulder', 'wrist'], { inc: 2.5 }),
  E('benchdb', '0055', 'Fekvenyomás kézisúlyzóval', 'hpush', 'db', 'Pad és kézisúlyzók', 'dumbbell bench press', 'A könyök kb. 45 fokban legyen a törzshöz képest.', ['shoulder']),
  E('incpress', '0084', 'Ferde mellnyomás gépen', 'hpush', 'm', 'Ferde mellnyomó gép', 'incline chest press machine', 'A vállad maradjon lent, ne told előre a mozdulat végén.', ['shoulder'], { inc: 2.5 }),
  E('incdb', '0061', 'Ferde fekvenyomás kézisúlyzóval', 'hpush', 'db', 'Ferde pad és kézisúlyzók', 'incline dumbbell press', 'A pad kb. 30 fokos legyen, a súlyzó a felső mellkas mellé menjen.', ['shoulder']),
  E('pecdeck', '0047', 'Tárogatás gépen', 'hpush', 'm', 'Pillangógép', 'pec deck butterfly machine', 'Mellből zárd össze, lassan engedd vissza.', ['shoulder'], { inc: 2.5, iso: true, hard: true, mus: 'mell' }),
  E('pushupinc', '0077', 'Fekvőtámasz megemelt kézzel', 'hpush', 'bw', 'Pad vagy stabil asztal', 'incline push up', 'Tedd a kezed padra: minél magasabban van, annál könnyebb. A képen a földön végzett változat van.', ['wrist']),
  E('pushup', '0077', 'Fekvőtámasz', 'hpush', 'bw', FLOOR, 'push up', 'Feszes has és far, a mellkas menjen a föld közelébe.', ['wrist', 'shoulder']),
  E('shoulderdb', '0012', 'Vállból nyomás kézisúlyzóval, ülve', 'vpush', 'db', 'Pad és kézisúlyzók', 'seated dumbbell shoulder press', 'Ne homoríts, a súlyzó kissé a fej előtt mozogjon.', ['shoulder']),
  E('shoulderm', '0003', 'Vállnyomás gépen', 'vpush', 'm', 'Vállnyomó gép', 'shoulder press machine', 'A hát a támlán, a vállat ne húzd a füledhez.', ['shoulder'], { inc: 2.5 }),
  E('row', '0025', 'Ülő evezés csigán', 'hpull', 'm', 'Ülő evezőgép, alsó csiga', 'seated cable row', 'Előbb a lapockát húzd hátra, utána a könyököt.', [], { inc: 2.5 }),
  E('rowdb', '0024', 'Egykezes evezés padon', 'hpull', 'db', 'Pad és kézisúlyzó', 'one arm dumbbell row', 'Húzd fel a könyököt, a törzs ne forduljon. Oldalanként számold.'),
  E('tbar', '0029', 'T-rudas evezés', 'hpull', 'm', 'T-rudas evezőgép', 't-bar row', 'Egyenes háttal dőlj előre. A felrakott tárcsák súlyát írd be.', ['back'], { inc: 2.5 }),
  E('invrow', '0086', 'Fordított evezés stabil rúdon', 'hpull', 'bw', 'Stabil, alacsony rúd', 'inverted row', 'Csak rögzített, stabil rudat használj. A test egyenes.'),
  E('pulldown', '0097', 'Lehúzás mellhez, széles fogással', 'vpull', 'm', 'Lehúzógép, felső csiga', 'lat pulldown', 'A rudat a kulcscsont felé húzd, ne lendületből.', [], { inc: 2.5 }),
  E('pullneutral', '0096', 'Lehúzás szűk fogással', 'vpull', 'm', 'Lehúzógép, V-fogantyú', 'v-bar lat pulldown', 'Tenyerek egymás felé, a könyök a bordák felé megy.', [], { inc: 2.5 }),
  E('pullover', '0079', 'Áthúzás kézisúlyzóval, fekve', 'vpull', 'db', 'Pad és kézisúlyzó', 'dumbbell pullover', 'Könnyű súllyal, a borda ne emelkedjen el.', ['shoulder'], { mus: 'hát, mell' }),
  E('pullup', '0087', 'Húzódzkodás', 'vpull', 'bw', 'Húzódzkodórúd', 'pull up', 'Teljes nyújtásból indulj, lendület nélkül.', ['shoulder'], { hard: true }),
  E('splitsquat', '0115', 'Kitörés kézisúlyzóval', 'lunge', 'db', 'Kézisúlyzók', 'dumbbell lunge', 'Függőlegesen süllyedj, a súly az elülső lábon. Oldalanként számold.', ['knee']),
  E('stepup', '0137', 'Fellépés padra', 'lunge', 'bw', 'Pad vagy stabil doboz', 'bodyweight step up', 'Az elülső lábbal emeld magad. A képen súlyzóval látod, te végezd súly nélkül.', ['knee']),
  E('legext', '0142', 'Lábnyújtás gépen', 'quad', 'm', 'Lábnyújtó gép', 'leg extension', 'Fent állj meg egy pillanatra, lassan engedd vissza.', ['knee'], { inc: 2.5 }),
  E('legcurl', '0117', 'Combhajlítás gépen, fekve', 'ham', 'm', 'Fekvő combhajlító gép', 'lying leg curl', 'A csípő maradjon a párnán, lassú visszaengedés.', [], { inc: 2.5 }),
  E('legcurlseat', '0119', 'Combhajlítás gépen, ülve', 'ham', 'm', 'Ülő combhajlító gép', 'seated leg curl', 'A combpárna legyen szoros, húzd a sarkad a szék alá.', [], { inc: 2.5 }),
  E('lateral', '0018', 'Oldalemelés', 'delt', 'db', 'Kézisúlyzók', 'dumbbell lateral raise', 'Könnyű súly, vállmagasságig, lendület nélkül.', ['shoulder']),
  E('reardelt', '0023', 'Hátsó vállemelés padon', 'delt', 'db', 'Pad és kézisúlyzók', 'lying rear delt raise', 'Könnyű súllyal, enyhén hajlított könyökkel nyiss oldalra.', [], { mus: 'hátsó váll' }),
  E('rearcable', '0035', 'Hátsó vállemelés csigán', 'delt', 'm', 'Kétoldali alsó csiga', 'seated rear delt cable raise', 'Dőlj előre egyenes háttal, a karokat oldalra nyisd.', ['back'], { inc: 1, mus: 'hátsó váll' }),
  E('curl', '0224', 'Bicepsz kézisúlyzóval', 'biceps', 'db', 'Kézisúlyzók', 'dumbbell bicep curl', 'A könyök maradjon a törzs mellett.'),
  E('cablecurl', '0212', 'Bicepsz csigán', 'biceps', 'm', 'Alsó csiga, egyenes fogantyú', 'cable bicep curl', 'Lassan engedd vissza, teljes nyújtásig.', [], { inc: 2.5 }),
  E('preacher', '0236', 'Bicepsz gépen', 'biceps', 'm', 'Bicepszgép', 'preacher curl machine', 'A felkar végig a párnán marad.', [], { inc: 2.5 }),
  E('pushdown', '0205', 'Tricepsz letolás csigán', 'triceps', 'm', 'Felső csiga, egyenes fogantyú', 'triceps pushdown', 'Csak az alkar mozog, a könyök helyben marad.', [], { inc: 2.5 }),
  E('rope', '0206', 'Tricepsz letolás kötéllel', 'triceps', 'm', 'Felső csiga, kötél', 'rope triceps pushdown', 'Lent kissé nyisd szét a kötél két végét.', [], { inc: 2.5 }),
  E('trikick', '0184', 'Tricepsz nyújtás kézisúlyzóval, fekve', 'triceps', 'db', 'Pad és kézisúlyzók', 'lying dumbbell triceps extension', 'A felkar függőleges, a súlyzó a fej mellé megy.', ['wrist']),
  E('kickback', '0204', 'Tricepsz hátranyújtás padon', 'triceps', 'db', 'Pad és kézisúlyzó', 'dumbbell triceps kickback', 'A felkar vízszintes és mozdulatlan. Oldalanként számold.'),
  E('closepush', '0188', 'Szűk fekvőtámasz', 'triceps', 'bw', FLOOR, 'close grip push up', 'A könyök a törzs mellett halad. Könnyítésként tedd a kezed padra.', ['wrist']),
  E('benchdip', '0162', 'Tolódzkodás padon', 'triceps', 'bw', 'Két pad vagy szék', 'bench dip', 'Csak addig ereszkedj, amíg a vállad kényelmes.', ['shoulder', 'wrist'], { hard: true }),
  E('calfm', '0282', 'Vádliemelés gépen, állva', 'calf', 'm', 'Álló vádligép', 'standing calf raise machine', 'Alul nyújts, fent állj meg egy pillanatra.', [], { inc: 5 }),
  E('calfseat', '0279', 'Vádliemelés gépen, ülve', 'calf', 'm', 'Ülő vádligép', 'seated calf raise machine', 'Lassan engedd le a sarkad, ne rugózz.', [], { inc: 2.5 }),
  E('calf', '0281', 'Vádliemelés állva', 'calf', 'bw', 'Lépcsőfok', 'bodyweight calf raise', 'Kapaszkodj, és járd végig a teljes mozgást. A képen rúddal látod, te végezd súly nélkül.'),
  E('sideplank', '0113', 'Oldalsó plank', 'core', 'bw', FLOOR, 'side plank', 'A tested egyenes, a csípő ne essen be. Oldalanként számold.', [], { secs: true }),
  E('crunch', '0291', 'Hasprés', 'core', 'bw', 'Pad vagy szék a lábnak', 'crunch', 'Csak a lapockákig emelkedj, a nyakad ne húzd.', ['back']),
  E('hipraise', '0287', 'Csípőemelés hasra', 'core', 'bw', FLOOR, 'reverse crunch', 'Hasból gördítsd fel a csípőt, ne lendíts.', ['back']),
  E('bicycle', '0284', 'Biciklizés hasra', 'core', 'bw', FLOOR, 'bicycle crunch', 'Lassan, könyök az ellentétes térd felé. Oldalanként számold.', ['back']),
  E('cablecrunch', '0288', 'Hasprés csigán', 'core', 'm', 'Felső csiga, kötél', 'cable crunch', 'A hasaddal hajolj, ne a karoddal húzz.', ['back'], { inc: 2.5 }),
  // Korábbi gyakorlatok, amelyekhez nincs illusztráció: a régi naplóbejegyzések miatt maradnak
  ...[['goblet', 'Goblet guggolás', 'squat', 'db'], ['hipthrust', 'Csípőemelés rúddal', 'hinge', 'bb'], ['pike', 'Csúcsos fekvőtámasz', 'vpush', 'bw'],
    ['rowchest', 'Evezés mellkastámasszal', 'hpull', 'm'], ['pronepull', 'Hason fekvő lehúzás', 'vpull', 'bw'], ['wallsit', 'Falnál ülés', 'quad', 'bw', { secs: true }],
    ['slidercurl', 'Csúszó combhajlítás földön', 'ham', 'bw'], ['facepull', 'Arcig húzás csigán', 'delt', 'm'], ['ytw', 'Y-T-W emelés hason fekve', 'delt', 'bw'],
    ['plank', 'Plank', 'core', 'bw', { secs: true }], ['deadbug', 'Dead bug', 'core', 'bw'], ['pallof', 'Pallof-nyomás csigán', 'core', 'm']
  ].map(([id, name, slot, eq, opt]) => E(id, '', name, slot, eq, '', name, '', [], { ...opt, old: true }))
];

export const MUSCLES = { squat: 'comb, far', hinge: 'far, combhajlító, derék', hpush: 'mell, tricepsz', vpush: 'váll, tricepsz', hpull: 'hát, bicepsz', vpull: 'hát, bicepsz',
  lunge: 'comb, far', quad: 'combfeszítő', ham: 'combhajlító', delt: 'váll', biceps: 'bicepsz', triceps: 'tricepsz', calf: 'vádli', core: 'has, törzs' };

export const COMPOUND = new Set(['squat', 'hinge', 'hpush', 'vpush', 'hpull', 'vpull', 'lunge']);

const UPPER = ['hpush', 'hpull', 'vpush', 'vpull', 'delt', 'biceps', 'triceps'];
const LOWER = ['squat', 'hinge', 'lunge', 'ham', 'calf', 'core', 'quad'];
const PUSH = ['hpush', 'vpush', 'hpush', 'delt', 'triceps', 'core', 'triceps'];
const PULL = ['vpull', 'hpull', 'hpull', 'delt', 'biceps', 'core', 'biceps'];
const FULL = [
  ['squat', 'hpush', 'hpull', 'hinge', 'core', 'delt', 'biceps'],
  ['hinge', 'vpull', 'vpush', 'lunge', 'core', 'triceps', 'calf'],
  ['squat', 'hpull', 'hpush', 'ham', 'core', 'delt', 'calf']
];
export const SPLITS = {
  2: [['Teljes test A', FULL[0]], ['Teljes test B', FULL[1]]],
  3: [['Teljes test A', FULL[0]], ['Teljes test B', FULL[1]], ['Teljes test C', FULL[2]]],
  4: [['Felsőtest A', UPPER], ['Alsótest A', LOWER], ['Felsőtest B', UPPER], ['Alsótest B', LOWER]],
  5: [['Felsőtest', UPPER], ['Alsótest', LOWER], ['Nyomó nap', PUSH], ['Húzó nap', PULL], ['Láb', LOWER]],
  6: [['Nyomó nap A', PUSH], ['Húzó nap A', PULL], ['Láb A', LOWER], ['Nyomó nap B', PUSH], ['Húzó nap B', PULL], ['Láb B', LOWER]]
};

/* Választható testrészek: melyik mozgásmintákból épüljön a nap, fontossági sorrendben */
export const AREAS = {
  quad: { name: 'Comb elöl', slots: ['squat', 'quad', 'lunge', 'squat'] },
  glute: { name: 'Far, comb hátul', slots: ['hinge', 'ham', 'ham', 'hinge'] },
  chest: { name: 'Mell', slots: ['hpush', 'hpush', 'hpush', 'hpush'] },
  back: { name: 'Hát', slots: ['vpull', 'hpull', 'vpull', 'hpull'] },
  delts: { name: 'Váll', slots: ['vpush', 'delt', 'delt'] },
  tri: { name: 'Tricepsz', slots: ['triceps', 'triceps', 'triceps'] },
  bi: { name: 'Bicepsz', slots: ['biceps', 'biceps', 'biceps'] },
  calf: { name: 'Vádli', slots: ['calf', 'calf'] },
  core: { name: 'Has, törzs', slots: ['core', 'core', 'core'] }
};

/* Kész csomag: három teljes testes edzés, amelyek egymás után forognak, bárhány edzés jut egy hétre.
   Minden nagy izom minden edzésen kap 3 sorozatot, a végén kardióval. */
export const PRESET = { preset: true, name: 'Forgó csomag', cardio: 20, weekly: 2, days: [
  ['A edzés', ['legpress', 'chestpress', 'row', 'legcurlseat', 'lateral', 'rope', 'cablecurl', 'cablecrunch']],
  ['B edzés', ['rdldb', 'pulldown', 'incdb', 'legext', 'rearcable', 'preacher', 'calfm', 'hipraise']],
  ['C edzés', ['dbsquat', 'shoulderm', 'pullneutral', 'pecdeck', 'legcurl', 'lateral', 'pushdown', 'sideplank']]
] };
