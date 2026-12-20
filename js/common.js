/* Umumiy (ikki tilli) ma'lumotlar: gimnastika, massaj, so'rovnoma, yosh, nuqsonlar, lug'at */

/* ---------- Artikulyatsion gimnastika, mimika, massaj ---------- */
const G = (e, sec, type, uzN, uzT, ruN, ruT) => ({ e, sec, type, name: { uz: uzN, ru: ruN }, text: { uz: uzT, ru: ruT } });
SN.GYM = {
  jilmayish: G('😁', 5, 'gym', 'Jilmayish', "Keng jilmaying, tishlar ko'rinsin. 5 gacha sanab turing.", 'Улыбка', 'Широко улыбнитесь, чтобы были видны зубы. Держите до 5.'),
  karnay: G('😗', 5, 'gym', 'Karnaycha', "Lablarni oldinga cho'zib karnay qiling. 5 gacha sanang.", 'Трубочка', 'Вытяните губы вперёд трубочкой. Держите до 5.'),
  jilmayish_karnay: G('😁😗', 10, 'gym', 'Jilmayish – karnay', 'Navbatma-navbat: jilmayish, keyin karnaycha. 5 marta.', 'Улыбка – трубочка', 'Чередуйте улыбку и трубочку 5 раз.'),
  kosacha: G('👅', 5, 'gym', 'Kosacha', "Tilni chiqarib, chetlarini ko'tarib kosacha qiling. Shu holda 5 soniya turing.", 'Чашечка', 'Высуньте язык, поднимите края – получится чашечка. Держите 5 секунд.'),
  otcha: G('🐴', 10, 'gym', 'Otcha', "Til bilan tanglayni urib, otning tuyog'i kabi \"chiq-chiq\" qiling. 10 marta.", 'Лошадка', 'Пощёлкайте языком, как цокает лошадка. 10 раз.'),
  rassom: G('🖌️', 8, 'gym', 'Rassom', "Til uchi bilan tanglayni oldindan orqaga \"bo'yang\". 5 marta.", 'Маляр', 'Кончиком языка «покрасьте» нёбо от зубов назад. 5 раз.'),
  barabanchi: G('🥁', 8, 'gym', 'Barabanchi', 'Til uchi bilan tishlar orqasini urib "d-d-d" deng. Tez va aniq.', 'Барабанщик', 'Стучите кончиком языка за верхними зубами: «д-д-д».'),
  motor: G('🏍️', 10, 'gym', 'Motor', "\"d-d-d\" deyotganda barmoq bilan til ostini tez-tez silkiting – motor yonadi!", 'Моторчик', 'Говорите «д-д-д» и быстро двигайте пальцем под языком – заводится моторчик!'),
  belkurak: G('🥄', 5, 'gym', 'Belkurak', "Keng, yumshoq tilni pastki labga qo'ying. 5 soniya.", 'Лопатка', 'Положите широкий мягкий язык на нижнюю губу. 5 секунд.'),
  til_pastga: G('⛰️', 5, 'gym', 'Tepalik', "Til uchini pastki tishlar orqasiga tirang, tilni tepalik qilib ko'taring.", 'Горка', 'Кончик языка упирается в нижние зубы, спинка выгнута горкой.'),
  til_orqa: G('👄', 8, 'gym', 'Til orqasi', "Og'izni oching, til uchini pastda tutib, \"k-k-k\", \"g-g-g\" deng.", 'Спинка языка', 'Откройте рот, кончик языка внизу, говорите «к-к-к», «г-г-г».'),
  esnash: G('🥱', 5, 'gym', 'Esnash', "Og'izni katta ochib esnang, tomoq qanday kengayishini his qiling.", 'Зевок', 'Широко зевните, почувствуйте, как расширяется горло.'),
  tomoq: G('💧', 8, 'gym', 'Chayqash', 'Boshni orqaga tashlab, tomoqda suv chayqagandek "g\'-g\'-g\'" qiling (suvsiz).', 'Полоскание', 'Запрокиньте голову и «полощите горло» без воды: «г-г-г».'),
  chayqash: G('🐦', 6, 'gym', "Qarg'a", "Qarg'a kabi \"g'aq-g'aq\" deng. 5 marta.", 'Ворона', 'Покаркайте как ворона: «кар-кар». 5 раз.'),
  puflash: G('🤲', 6, 'gym', 'Isitish', 'Kaftlarga "hhh" deb iliq havo puflang, qo\'llarni isiting.', 'Греем руки', 'Подышите тёплым воздухом на ладони: «ххх».'),
  sovuq_shamol: G('🌬️', 6, 'gym', 'Sovuq shamol', 'Jilmayib, til ustidan sovuq havo puflang. Kaftga tegishini his qiling.', 'Холодный ветерок', 'Улыбнитесь и подуйте по языку холодной струёй. Почувствуйте ладонью.'),
  iliq_shamol: G('♨️', 6, 'gym', 'Iliq shamol', 'Lablar karnay, til kosacha – iliq havo puflang.', 'Тёплый ветерок', 'Губы трубочкой, язык чашечкой – подуйте тёплым воздухом.'),
  chivin: G('🦟', 6, 'gym', 'Chivin', 'Tomoqqa qo\'lingizni qo\'yib "zzz" deng – tebranish bormi?', 'Комарик', 'Положите руку на горло и скажите «ззз» – есть вибрация?'),
  burun: G('👃', 8, 'gym', 'Burun', "Og'iz yopiq \"mmm\", keyin og'iz ochiq \"ng-ng\" deng. Burun qanotlariga barmoq qo'yib tebranishni seziling.", 'Носик', 'С закрытым ртом «ммм». Пальцы на крыльях носа – чувствуете вибрацию?'),
  // Mimika (dizartriya, afaziya)
  m_qosh: G('🤨', 6, 'mimic', "Hayron bo'lish", "Qoshlarni yuqoriga ko'taring, 3 soniya, so'ng bo'shating.", 'Удивление', 'Поднимите брови вверх на 3 секунды и расслабьте.'),
  m_ko_z: G('😌', 6, 'mimic', "Ko'zni yumish", "Ko'zlarni mahkam yuming, keyin keng oching. 5 marta.", 'Зажмурки', 'Крепко зажмурьтесь, потом широко откройте глаза. 5 раз.'),
  m_lunj: G('🐹', 6, 'mimic', 'Xomyak', "Lunjlarni havo bilan shishiring, so'ng sekin chiqaring.", 'Хомячок', 'Надуйте щёки воздухом, затем медленно выпустите.'),
  m_ochiq: G('😮', 6, 'mimic', 'Baqa – fil', "Og'izni keng ochib-yoping, pastki jag'ni sekin harakatlantiring.", 'Окошко', 'Медленно открывайте и закрывайте рот, двигая нижней челюстью.'),
  // Logopedik massaj (faqat kattalar bajaradi)
  ms_yuz: G('🫳', 30, 'massage', 'Yuzni silash', "Barmoqlar bilan peshonadan chakkagacha, so'ng lunjlarni aylana harakat bilan sekin silang. 5–6 marta.", 'Поглаживание лица', 'Пальцами мягко поглаживайте от середины лба к вискам, затем щёки круговыми движениями. 5–6 раз.'),
  ms_lab: G('👄', 30, 'massage', 'Lablar massaji', "Ko'rsatkich barmoq bilan yuqori va pastki labni o'rtadan chetga qarab silang va yengil chimchilang.", 'Массаж губ', 'Указательным пальцем поглаживайте губы от середины к уголкам, слегка пощипывайте.'),
  ms_jag: G('🙂', 30, 'massage', "Jag' bo'shashishi", "Ikkala qo'l bilan pastki jag' burchaklarini aylana harakat bilan uqalang. Bola og'zini erkin ochib-yopsin.", 'Расслабление челюсти', 'Круговыми движениями помассируйте углы нижней челюсти. Ребёнок свободно открывает и закрывает рот.'),
  ms_til: G('👅', 30, 'massage', 'Til massaji (zond/shpatel)', "Toza shpatel yoki massaj zondi bilan til uchidan o'rtasigacha yengil bosib harakatlantiring. Bola qarshilik qilsa – to'xtating.", 'Массаж языка (зонд/шпатель)', 'Чистым шпателем или зондом мягко надавливайте от кончика к середине языка. Если ребёнок сопротивляется – остановитесь.'),
  ms_vibro: G('📳', 20, 'massage', 'Vibratsion massaj', "Yumshoq tebranuvchi massajyor bilan lunj va iyak sohasini 3–5 soniyadan stimullang.", 'Вибромассаж', 'Мягким вибромассажёром стимулируйте щёки и подбородок по 3–5 секунд.')
};

/* ---------- Sensor tanaffus kartalari (kategoriya va yosh bilan) ---------- */
const B = (e, cat, minAge, uz, ru) => ({ e, cat, minAge, text: { uz, ru } });
SN.BREAKS = [
  B('🐸', 'vestibular', 2, 'Baqa kabi 5 marta sakra!', 'Попрыгай как лягушка 5 раз!'),
  B('🐢', 'vestibular', 3, 'Toshbaqa kabi sekin aylan.', 'Медленно повернись как черепашка.'),
  B('🌳', 'vestibular', 4, "Daraxt bo'l: qo'llarni yuqoriga cho'z, bir oyoqda tur.", 'Стань деревом: руки вверх, постой на одной ноге.'),
  B('🦩', 'vestibular', 5, 'Laylak kabi 10 soniya bir oyoqda tur.', 'Постой как цапля на одной ноге 10 секунд.'),
  B('🤗', 'proprio', 2, "O'zingni mahkam quchoqla, 5 gacha sana.", 'Крепко обними себя и посчитай до 5.'),
  B('🧱', 'proprio', 3, "Devorni itar – kuchli bo'l! 5 soniya.", 'Толкай стену – ты сильный! 5 секунд.'),
  B('🐻', 'proprio', 3, "Ayiqcha kabi to'rt oyoqda yur.", 'Пройди как медвежонок на четвереньках.'),
  B('🎒', 'proprio', 5, "Og'irroq yostiqni ko'tarib xonani aylanib chiq.", 'Пронеси подушку по комнате.'),
  B('👏', 'tactile', 2, 'Qarsak chal: 3 tez, 3 sekin.', 'Похлопай: 3 быстро, 3 медленно.'),
  B('✋', 'tactile', 3, "Kaftlarni bir-biriga ishqalab isit, yuzingga qo'y.", 'Потри ладошки, согрей и приложи к щекам.'),
  B('🫘', 'tactile', 3, "Yorma solingan idishga qo'lingni solib, o'yinchoq top.", 'Найди игрушку в коробке с крупой.'),
  B('🫁', 'calm', 2, 'Chuqur nafas ol (gulni hidla), sekin chiqar (shamni puf).', 'Вдохни глубоко (понюхай цветок), выдохни медленно (задуй свечу).'),
  B('🧊', 'calm', 4, "Muz bo'l – qotib qol! Endi eriy – bo'shash.", 'Стань льдинкой – замри! Теперь растай – расслабься.'),
  B('🐱', 'calm', 3, 'Mushuk kabi kerishib, sekin cho\'zil.', 'Потянись как кошечка.')
];

/* ---------- Sensor profil so'rovnomasi (skrining) ---------- */
SN.DOMAINS = {
  audio: { uz: 'Eshitish', ru: 'Слух' }, visual: { uz: "Ko'rish", ru: 'Зрение' }, tactile: { uz: 'Teri / tegish', ru: 'Тактильность' },
  vestibular: { uz: 'Muvozanat / harakat', ru: 'Равновесие / движение' }, proprio: { uz: 'Mushak / tana sezgisi', ru: 'Проприоцепция' }, oral: { uz: "Og'iz sezgisi", ru: 'Оральная сенсорика' }
};
const Q = (d, t, uz, ru) => ({ d, t, q: { uz, ru } });
SN.QUESTIONS = [
  Q('audio', 'over', "Baland ovozlardan (changyutgich, fen) qulog'ini yopadi yoki yig'laydi.", 'Закрывает уши или плачет от громких звуков (пылесос, фен).'),
  Q('audio', 'over', 'Shovqinli joyda diqqatini jamlay olmaydi.', 'Не может сосредоточиться в шумном месте.'),
  Q('audio', 'under', "Ismini aytib chaqirganda ko'pincha javob bermaydi.", 'Часто не откликается на имя.'),
  Q('visual', 'over', "Yorqin chiroq yoki quyoshdan ko'zini qisadi, bezovtalanadi.", 'Щурится и беспокоится от яркого света.'),
  Q('visual', 'over', "Ko'p rangli, harakatli ekranlardan tez charchaydi.", 'Быстро устаёт от ярких, подвижных экранов.'),
  Q('visual', 'seek', 'Aylanuvchi, yaltiroq narsalarga uzoq tikilib turadi.', 'Долго смотрит на вращающиеся, блестящие предметы.'),
  Q('tactile', 'over', "Kiyim yorlig'i, ba'zi matolar yoki tegishni yoqtirmaydi.", 'Не любит бирки, некоторые ткани или прикосновения.'),
  Q('tactile', 'over', "Yuzi yoki og'ziga tegishga qarshilik qiladi.", 'Сопротивляется прикосновениям к лицу или рту.'),
  Q('tactile', 'seek', "Hamma narsani ushlab, silab ko'rishni yaxshi ko'radi.", 'Любит всё трогать и гладить.'),
  Q('vestibular', 'over', "Arg'imchoq, aylanishdan qo'rqadi.", 'Боится качелей и кружения.'),
  Q('vestibular', 'seek', "Doim aylanadi, sakraydi, tinch o'tira olmaydi.", 'Постоянно кружится, прыгает, не может сидеть спокойно.'),
  Q('proprio', 'seek', "Kuchli quchoqlash, itarish, og'ir narsa ko'tarishni yoqtiradi.", 'Любит крепкие объятия, толкать, носить тяжёлое.'),
  Q('proprio', 'under', 'Narsalarni juda qattiq yoki juda bo\'sh ushlaydi, tez-tez qoqiladi.', 'Держит предметы слишком сильно или слабо, часто спотыкается.'),
  Q('oral', 'over', "Ovqat tanlaydi, ma'lum teksturadagi ovqatni yemaydi.", 'Избирателен в еде, не ест определённые текстуры.'),
  Q('oral', 'over', 'Tish yuvishga qarshilik qiladi.', 'Сопротивляется чистке зубов.'),
  Q('oral', 'seek', "Narsalarni og'ziga soladi, kiyimini chaynaydi.", 'Тянет предметы в рот, жуёт одежду.')
];
SN.SCALE = { uz: ['Hech qachon', 'Kamdan-kam', "Ba'zan", "Ko'pincha", 'Doim'], ru: ['Никогда', 'Редко', 'Иногда', 'Часто', 'Всегда'] };

/* ---------- Yosh guruhlari ---------- */
SN.AGES = {
  '2-3': { label: { uz: '2–3 yosh', ru: '2–3 года' }, n: 2, steps: ['gym', 'iso', 'word'], items: 4, gymCount: 2, gymMul: 0.6, breakEvery: 3, breath: 1.5, hold: 1.5, asr: 0.6, font: 1.12 },
  '3-5': { label: { uz: '3–5 yosh', ru: '3–5 лет' }, n: 3, steps: ['gym', 'iso', 'syl', 'word'], items: 6, gymCount: 3, gymMul: 0.8, breakEvery: 4, breath: 2.5, hold: 2.5, asr: 0.7, font: 1.06 },
  '5-7': { label: { uz: '5–7 yosh', ru: '5–7 лет' }, n: 5, steps: ['gym', 'iso', 'syl', 'word', 'phrase'], items: 8, gymCount: 4, gymMul: 1, breakEvery: 5, breath: 4, hold: 3, asr: 0.8, font: 1 },
  '7-9': { label: { uz: '7–9 yosh', ru: '7–9 лет' }, n: 7, steps: ['gym', 'iso', 'syl', 'word', 'phrase', 'tw'], items: 10, gymCount: 4, gymMul: 1.2, breakEvery: 6, breath: 6, hold: 4, asr: 0.85, font: 1 }
};
SN.ageCfg = c => SN.AGES[(c && c.ageGroup) || '5-7'] || SN.AGES['5-7'];
SN.ageFromYears = y => (y <= 2 ? '2-3' : y <= 4 ? '3-5' : y <= 6 ? '5-7' : '7-9');

/* ---------- Modullar ro'yxati (minAge – eng kichik yosh) ---------- */
SN.MODULES = {
  sounds: { e: '🔤', minAge: 2, go: '#/sounds', t: { uz: 'Tovushlar', ru: 'Звуки' }, s: { uz: "Tovush, bo'g'in, so'z, gap", ru: 'Звук, слог, слово, фраза' } },
  gym: { e: '👅', minAge: 2, go: '#/gym/gym', t: { uz: 'Artikulyatsion gimnastika', ru: 'Артикуляционная гимнастика' }, s: { uz: 'Oyna oldida', ru: 'Перед зеркалом' } },
  mimic: { e: '🤨', minAge: 3, go: '#/gym/mimic', t: { uz: 'Mimika mashqlari', ru: 'Мимическая гимнастика' }, s: { uz: 'Yuz mushaklari', ru: 'Мышцы лица' } },
  massage: { e: '🫳', minAge: 2, go: '#/gym/massage', t: { uz: 'Logopedik massaj', ru: 'Логопедический массаж' }, s: { uz: 'Kattalar bajaradi', ru: 'Выполняет взрослый' } },
  breath: { e: '⛵', minAge: 2, go: '#/game/breath', t: { uz: 'Qayiqchani puf', ru: 'Подуй на кораблик' }, s: { uz: 'Nutq nafasi', ru: 'Речевое дыхание' } },
  rocket: { e: '🚀', minAge: 3, go: '#/game/rocket', t: { uz: 'Ovoz raketasi', ru: 'Ракета голоса' }, s: { uz: "Ovoz kuchi, cho'zib gapirish", ru: 'Сила голоса, плавность' } },
  voicing: { e: '💡', minAge: 3, go: '#/game/voicing', t: { uz: 'Jarangli chiroq', ru: 'Звонкая лампочка' }, s: { uz: 'Jarangli / jarangsiz', ru: 'Звонкий / глухой' } },
  sibilant: { e: '🐍', minAge: 4, go: '#/game/sibilant', t: { uz: 'Ilon va poyezd', ru: 'Змейка и ветер' }, s: { uz: 'S va Sh farqi', ru: 'С и Ш' } },
  pitch: { e: '🐦', minAge: 3, go: '#/game/pitch', t: { uz: 'Qushcha (ovoz ohangi)', ru: 'Птичка (высота голоса)' }, s: { uz: 'Ingichka – yo\'g\'on ovoz', ru: 'Высокий – низкий голос' } },
  softOnset: { e: '🌸', minAge: 4, go: '#/game/softOnset', t: { uz: 'Yumshoq boshlash', ru: 'Мягкое начало' }, s: { uz: 'Duduqlanishda', ru: 'При заикании' } },
  rhythm: { e: '🥁', minAge: 3, go: '#/game/rhythm', t: { uz: 'Ritm bilan gapir', ru: 'Говорим в ритме' }, s: { uz: "Bo'g'inlab, metronom bilan", ru: 'По слогам, с метрономом' } },
  phonemic: { e: '👂', minAge: 3, go: '#/lex/phonemic', t: { uz: 'Eshit va top', ru: 'Услышь и найди' }, s: { uz: 'Fonematik eshitish', ru: 'Фонематический слух' } },
  imitation: { e: '🐮', minAge: 2, go: '#/lex/imitation', t: { uz: 'Kim qanday gapiradi?', ru: 'Кто как говорит?' }, s: { uz: 'Tovushga taqlid', ru: 'Звукоподражание' } },
  naming: { e: '🖼️', minAge: 2, go: '#/lex/naming', t: { uz: 'Bu nima?', ru: 'Что это?' }, s: { uz: "Lug'at, nomlash", ru: 'Словарь, называние' } },
  comprehension: { e: '👆', minAge: 2, go: '#/lex/comprehension', t: { uz: "Qani? Ko'rsat!", ru: 'Где? Покажи!' }, s: { uz: 'Tushunish', ru: 'Понимание' } },
  oddone: { e: '🧩', minAge: 4, go: '#/lex/oddone', t: { uz: 'Ortiqchasini top', ru: 'Четвёртый лишний' }, s: { uz: 'Umumlashtirish', ru: 'Обобщение' } },
  phrase: { e: '💬', minAge: 3, go: '#/lex/phrase', t: { uz: 'Gap tuz', ru: 'Составь фразу' }, s: { uz: 'Kim? Nima qilyapti?', ru: 'Кто? Что делает?' } },
  sequences: { e: '🔢', minAge: 4, go: '#/lex/sequences', t: { uz: 'Qatorlar', ru: 'Ряды' }, s: { uz: 'Sanash, hafta kunlari', ru: 'Счёт, дни недели' } },
  complete: { e: '✍️', minAge: 4, go: '#/lex/complete', t: { uz: 'Gapni tugat', ru: 'Закончи фразу' }, s: { uz: "So'z topish", ru: 'Поиск слова' } },
  tools: { e: '🧰', minAge: 2, go: '#/tools', t: { uz: 'Tanaffus instrumentlari', ru: 'Инструменты для перерыва' }, s: { uz: 'Taymer, nafas, metronom, kamera', ru: 'Таймер, дыхание, метроном, камера' } },
  relax: { e: '🧘', minAge: 3, go: '#/tool/relax', t: { uz: "Bo'shashish", ru: 'Релаксация' }, s: { uz: 'Muz va suv', ru: 'Лёд и вода' } }
};

/* ---------- Nutq nuqsonlari va tavsiya dasturlari ---------- */
SN.DISORDERS = {
  dislalia: { e: '🔤', t: { uz: 'Dislaliya', ru: 'Дислалия' },
    d: { uz: "Tovush talaffuzi buzilishi (funksional yoki mexanik): sigmatizm, rotatsizm, lambdatsizm, kappatsizm, jarangsizlantirish va boshqalar.", ru: 'Нарушение звукопроизношения (функциональная или механическая): сигматизм, ротацизм, ламбдацизм, каппацизм, дефекты озвончения и др.' },
    program: ['gym', 'sounds', 'phonemic', 'voicing', 'sibilant', 'breath'],
    types: { sigma1: { uz: 'Sigmatizm (hushtakli: s, z, ts)', ru: 'Сигматизм свистящих (с, з, ц)' }, sigma2: { uz: 'Sigmatizm (shivirlovchi: sh, j, ch)', ru: 'Сигматизм шипящих (ш, ж, ч, щ)' },
      rota: { uz: 'Rotatsizm (r)', ru: 'Ротацизм (р)' }, lambda: { uz: 'Lambdatsizm (l)', ru: 'Ламбдацизм (л)' }, kappa: { uz: 'Kappatsizm / gammatsizm (q, k, g, g\', x)', ru: 'Каппацизм / гаммацизм (к, г, х)' },
      voice: { uz: 'Jarangsizlantirish (z→s, j→sh)', ru: 'Дефекты озвончения' } } },
  dysarthria: { e: '👄', t: { uz: 'Dizartriya', ru: 'Дизартрия' },
    d: { uz: "Nutq apparati innervatsiyasi buzilishi: talaffuz, ovoz, nafas va prosodiya zaif.", ru: 'Нарушение иннервации речевого аппарата: страдают произношение, голос, дыхание, просодия.' },
    program: ['massage', 'mimic', 'gym', 'breath', 'rocket', 'pitch', 'rhythm', 'sounds'] },
  stuttering: { e: '🌊', t: { uz: 'Duduqlanish', ru: 'Заикание' },
    d: { uz: "Nutq ravonligi buzilishi: takrorlash, cho'zish, tutilish. Asosiy maqsad: yumshoq boshlash, sekin ritmik nutq, bo'shashish.", ru: 'Нарушение плавности речи: повторы, растяжки, блоки. Цель: мягкое начало, медленная ритмичная речь, расслабление.' },
    program: ['relax', 'breath', 'softOnset', 'rhythm', 'rocket', 'sequences'] },
  alalia: { e: '🧒', t: { uz: 'Alaliya', ru: 'Алалия' },
    d: { uz: "Nutqning tizimli rivojlanmaganligi (motor, sensor, aralash). Maqsad: taqlid, lug'at, tushunish, gap tuzish.", ru: 'Системное недоразвитие речи (моторная, сенсорная, смешанная). Цель: подражание, словарь, понимание, фраза.' },
    program: ['imitation', 'naming', 'comprehension', 'phrase', 'oddone', 'rhythm', 'breath'] },
  aphasia: { e: '🧠', t: { uz: 'Afaziya (bolalar)', ru: 'Афазия (детская)' },
    d: { uz: "Shakllangan nutqning miya zararlanishi tufayli yo'qolishi. Maqsad: tushunish, nomlash, avtomatlashgan qatorlar, gapni to'ldirish.", ru: 'Утрата сформированной речи вследствие поражения мозга. Цель: понимание, называние, автоматизированные ряды, дополнение фраз.' },
    program: ['comprehension', 'naming', 'sequences', 'complete', 'phrase', 'rhythm', 'pitch'] }
};
// dislaliya turi -> tavsiya etilgan tovushlar
SN.DISLALIA_SOUNDS = { sigma1: ['s', 'z', 'ts'], sigma2: ['sh', 'zh', 'j', 'ch', 'sch'], rota: ['r'], lambda: ['l'], kappa: ['q', 'gh', 'x', 'k', 'g', 'h'], voice: ['z', 'j', 'zh', 'g', 'gh'] };

/* ---------- Lug'at (rasm + uz + ru) ---------- */
const W = (e, uz, ru) => ({ e, uz, ru });
SN.LEXICON = [
  { id: 'animals', e: '🐾', t: { uz: 'Hayvonlar', ru: 'Животные' }, items: [W('🐱', 'mushuk', 'кошка'), W('🐶', 'kuchuk', 'собака'), W('🐄', 'sigir', 'корова'), W('🐎', 'ot', 'лошадь'), W('🐑', "qo'y", 'овца'), W('🐰', 'quyon', 'заяц'), W('🦁', 'sher', 'лев'), W('🐘', 'fil', 'слон')] },
  { id: 'birds', e: '🐦', t: { uz: 'Qushlar', ru: 'Птицы' }, items: [W('🐓', "xo'roz", 'петух'), W('🦆', "o'rdak", 'утка'), W('🦉', 'boyqush', 'сова'), W('🕊️', 'kaptar', 'голубь'), W('🦚', 'tovus', 'павлин'), W('🐧', 'pingvin', 'пингвин')] },
  { id: 'fruits', e: '🍎', t: { uz: 'Mevalar', ru: 'Фрукты' }, items: [W('🍎', 'olma', 'яблоко'), W('🍐', 'nok', 'груша'), W('🍇', 'uzum', 'виноград'), W('🍉', 'tarvuz', 'арбуз'), W('🍌', 'banan', 'банан'), W('🍑', "o'rik", 'абрикос'), W('🍋', 'limon', 'лимон')] },
  { id: 'veg', e: '🥕', t: { uz: 'Sabzavotlar', ru: 'Овощи' }, items: [W('🥕', 'sabzi', 'морковь'), W('🥔', 'kartoshka', 'картошка'), W('🍅', 'pomidor', 'помидор'), W('🥒', 'bodring', 'огурец'), W('🧅', 'piyoz', 'лук'), W('🌽', "jo'xori", 'кукуруза')] },
  { id: 'transport', e: '🚗', t: { uz: 'Transport', ru: 'Транспорт' }, items: [W('🚗', 'mashina', 'машина'), W('🚌', 'avtobus', 'автобус'), W('🚂', 'poyezd', 'поезд'), W('✈️', 'samolyot', 'самолёт'), W('🚲', 'velosiped', 'велосипед'), W('🚢', 'kema', 'корабль')] },
  { id: 'body', e: '🧍', t: { uz: "Tana a'zolari", ru: 'Части тела' }, items: [W('👁️', "ko'z", 'глаз'), W('👂', 'quloq', 'ухо'), W('👃', 'burun', 'нос'), W('👄', "og'iz", 'рот'), W('✋', "qo'l", 'рука'), W('🦶', 'oyoq', 'нога')] },
  { id: 'clothes', e: '👕', t: { uz: 'Kiyimlar', ru: 'Одежда' }, items: [W('👕', "ko'ylak", 'рубашка'), W('👖', 'shim', 'брюки'), W('🧢', 'shapka', 'кепка'), W('🧦', 'paypoq', 'носки'), W('👟', 'krossovka', 'кроссовки'), W('🧥', 'kurtka', 'куртка')] },
  { id: 'home', e: '🏠', t: { uz: "Uy-ro'zg'or", ru: 'Дом и посуда' }, items: [W('🥄', 'qoshiq', 'ложка'), W('🍵', 'piyola', 'пиала'), W('🪑', 'stul', 'стул'), W('🛏️', 'karavot', 'кровать'), W('🚪', 'eshik', 'дверь'), W('🔑', 'kalit', 'ключ')] },
  { id: 'nature', e: '🌳', t: { uz: 'Tabiat', ru: 'Природа' }, items: [W('☀️', 'quyosh', 'солнце'), W('🌙', 'oy', 'луна'), W('⭐', 'yulduz', 'звезда'), W('☁️', 'bulut', 'облако'), W('🌳', 'daraxt', 'дерево'), W('🌸', 'gul', 'цветок')] },
  { id: 'food', e: '🫓', t: { uz: 'Taomlar', ru: 'Еда' }, items: [W('🫓', 'non', 'хлеб'), W('🥛', 'sut', 'молоко'), W('🧀', 'pishloq', 'сыр'), W('🥚', 'tuxum', 'яйцо'), W('🍯', 'asal', 'мёд'), W('🍚', 'guruch', 'рис')] }
];

/* Diagnostika shkalasi */
SN.DIAG_SCALE = [
  { v: 0, t: { uz: "Yo'q / tushirib qoldiradi", ru: 'Отсутствует / пропуск' } },
  { v: 1, t: { uz: 'Almashtiradi', ru: 'Замена' } },
  { v: 2, t: { uz: 'Buzib aytadi', ru: 'Искажение' } },
  { v: 3, t: { uz: "To'g'ri", ru: 'Норма' } }
];

SN.STICKERS = ['🍉', '🍇', '🫓', '🧿', '🏺', '🐫', '🕌', '🌷', '🍑', '🪁', '🎻', '🐎', '🥁', '🍎', '🌙', '⭐', '🦚', '🏆', '🦄', '🚀'];
