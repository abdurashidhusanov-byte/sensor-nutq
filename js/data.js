/* SENSOR-NUTQ — O'ZBEK TILI uchun nutq materiali */
window.SN = window.SN || {};
SN.CONTENT = SN.CONTENT || {};
SN.CONTENT.uz = { code: 'uz-UZ' };
SN.CONTENT.uz.sounds = [
  {
    id: 'q', img: { e: '🐦', t: "Qarg'a: qaq-qaq" }, tok: ["q"], tw: ["Oq choynakka oq qopqoq, ko'k choynakka ko'k qopqoq.", "Qaldirg'och qanot qoqdi."],
    letter: 'Q q', group: 'Til orqa (chuqur) tovushlar',
    pair: 'k', pairNote: "Q – tomoqning chuqurida, K – undan oldinroqda hosil bo'ladi.",
    articulation: "Tilning orqa qismi yumshoq tanglay va tilchaga tegadi. Havo shu to'siqni portlab o'tadi. Tovush tomoqning chuqurida, K'dan orqaroqda hosil bo'ladi.",
    gym: ['tomoq', 'til_orqa', 'esnash'],
    syllables: ['qa', 'qo', 'qu', 'qi', 'aq', 'oq', 'uq', 'iq'],
    words: [
      { w: 'qush', e: '🐦', pos: 'boshi' }, { w: 'qalam', e: '✏️', pos: 'boshi' },
      { w: 'quyon', e: '🐰', pos: 'boshi' }, { w: 'qovun', e: '🍈', pos: 'boshi' },
      { w: 'baqa', e: '🐸', pos: "o'rtasi" }, { w: 'qoshiq', e: '🥄', pos: 'oxiri' },
      { w: 'baliq', e: '🐟', pos: 'oxiri' }, { w: 'yaproq', e: '🍃', pos: 'oxiri' }
    ],
    phrases: ['Qushcha qafasda.', 'Quyon qovun yeydi.', 'Baqa qirg\'oqda.']
  },
  {
    id: 'gh', img: { e: '🪿', t: "G'oz: g'aq-g'aq" }, tok: ["g'"], tw: ["G'ozlar g'ag'illab bog'ga kirdi.", "Tog'da g'or bor."],
    letter: "G' g'", group: 'Til orqa (chuqur) tovushlar',
    pair: 'g', pairNote: "G' – sirg'aluvchi, tomoq chuqurida; G – portlovchi, oldinroqda.",
    articulation: "Tilning orqa qismi tilchaga yaqinlashadi, lekin tegmaydi. Havo tor yo'ldan sirg'alib, ovoz bilan chiqadi. Tomoqqa qo'l qo'yilsa tebranish seziladi.",
    gym: ['tomoq', 'til_orqa', 'chayqash'],
    syllables: ["g'a", "g'o", "g'u", "g'i", "ag'", "og'", "ug'"],
    words: [
      { w: "g'oz", e: '🪿', pos: 'boshi' }, { w: "g'isht", e: '🧱', pos: 'boshi' },
      { w: "g'ildirak", e: '🛞', pos: 'boshi' }, { w: "qog'oz", e: '📄', pos: "o'rtasi" },
      { w: "yog'och", e: '🪵', pos: "o'rtasi" }, { w: "bog'", e: '🌳', pos: 'oxiri' },
      { w: "tog'", e: '⛰️', pos: 'oxiri' }
    ],
    phrases: ["G'oz bog'da yuribdi.", "Tog' baland.", "Qog'ozga rasm chizdim."]
  },
  {
    id: 'x', img: { e: '🐓', t: "Xo'roz: xo-xo" }, tok: ["x"], tw: ["Xo'roz xonada xursand.", 'Xola xat yozdi.'],
    letter: 'X x', group: 'Til orqa (chuqur) tovushlar',
    pair: 'h', pairNote: "X – til orqasi bilan, xirillab; H – faqat bo'g'izdan, yengil nafas.",
    articulation: "Tilning orqa qismi yumshoq tanglayga yaqinlashadi. Havo ovozsiz, xirillagan holda sirg'alib chiqadi.",
    gym: ['til_orqa', 'esnash', 'puflash'],
    syllables: ['xa', 'xo', 'xu', 'xi', 'ax', 'ox', 'ux'],
    words: [
      { w: "xo'roz", e: '🐓', pos: 'boshi' }, { w: 'xat', e: '✉️', pos: 'boshi' },
      { w: 'xalta', e: '👜', pos: 'boshi' }, { w: 'xona', e: '🏠', pos: 'boshi' },
      { w: 'oshxona', e: '🍳', pos: "o'rtasi" }, { w: 'daraxt', e: '🌳', pos: "o'rtasi" }
    ],
    phrases: ["Xo'roz qichqirdi.", 'Xatni oldim.', 'Daraxt yashil.']
  },
  {
    id: 'h', img: { e: '🌬️', t: "Isitamiz: hhh" }, tok: ["h"], tw: ['Hovlida hamma hayvonlar bor.', 'Har kuni hovlini supuramiz.'],
    letter: 'H h', group: "Bo'g'iz tovushi",
    pair: 'x', pairNote: "H – bo'g'izdan yengil nafas; X – til orqasi bilan xirillab.",
    articulation: "Og'iz ochiq, til tinch yotadi. Havo bo'g'izdan yengil nafas kabi chiqadi, xuddi oynaga \"ha\" deb puflagandek.",
    gym: ['puflash', 'esnash'],
    syllables: ['ha', 'ho', 'hu', 'hi', 'ah', 'oh'],
    words: [
      { w: 'hovli', e: '🏡', pos: 'boshi' }, { w: 'hilol', e: '🌙', pos: 'boshi' },
      { w: 'hayvon', e: '🐾', pos: 'boshi' }, { w: 'hasharot', e: '🐞', pos: 'boshi' },
      { w: 'shahar', e: '🏙️', pos: "o'rtasi" }
    ],
    phrases: ['Hovlida gul bor.', 'Osmonda hilol.']
  },
  {
    id: 's', img: { e: '🐍', t: "Ilon: sss" }, tok: ["s"], tw: ['Sakkizta sariq sabzi savatda.', 'Sardor sut sotib oldi.'],
    letter: 'S s', group: 'Hushtakli tovushlar',
    pair: 'sh', pairNote: "S – til pastki tishlar orqasida, tor yo'l; Sh – til yuqoriga, lablar oldinga.",
    articulation: "Lablar jilmaygan holda, tishlar biroz ochiq. Til uchi pastki tishlar orqasida turadi. Til o'rtasidan sovuq havo oqimi chiqadi: \"sss\" – ilonning vishillashi.",
    gym: ['jilmayish', 'til_pastga', 'sovuq_shamol'],
    syllables: ['sa', 'so', 'su', 'si', 'as', 'os', 'us', 'is'],
    words: [
      { w: 'sabzi', e: '🥕', pos: 'boshi' }, { w: 'soat', e: '⏰', pos: 'boshi' },
      { w: 'suv', e: '💧', pos: 'boshi' }, { w: 'sut', e: '🥛', pos: 'boshi' },
      { w: 'osmon', e: '🌌', pos: "o'rtasi" }, { w: 'avtobus', e: '🚌', pos: 'oxiri' },
      { w: 'ananas', e: '🍍', pos: 'oxiri' }
    ],
    phrases: ['Suv sovuq.', 'Sabzi shirin.', 'Avtobus keldi.']
  },
  {
    id: 'z', img: { e: '🦟', t: "Chivin: zzz" }, tok: ["z"], tw: ["Zebra zinadan zo'rg'a tushdi.", 'Zuhra uzum uzdi.'],
    letter: 'Z z', group: 'Hushtakli tovushlar',
    pair: 's', pairNote: "Z – jarangli (ovoz bilan), S – jarangsiz. Tomoqqa qo'l qo'yib farqini seziladi.",
    articulation: "S kabi aytiladi, lekin ovoz bilan: \"zzz\" – chivinning g'ingillashi. Tomoqqa qo'l qo'yilsa tebranish seziladi.",
    gym: ['jilmayish', 'til_pastga', 'chivin'],
    syllables: ['za', 'zo', 'zu', 'zi', 'az', 'oz', 'uz'],
    words: [
      { w: 'zebra', e: '🦓', pos: 'boshi' }, { w: 'zina', e: '🪜', pos: 'boshi' },
      { w: 'uzum', e: '🍇', pos: "o'rtasi" }, { w: 'tarvuz', e: '🍉', pos: 'oxiri' },
      { w: 'muz', e: '🧊', pos: 'oxiri' }, { w: 'yulduz', e: '⭐', pos: 'oxiri' },
      { w: "ko'z", e: '👁️', pos: 'oxiri' }
    ],
    phrases: ['Zebra yuguradi.', 'Uzum shirin.', 'Osmonda yulduz.']
  },
  {
    id: 'sh', img: { e: '🌬️', t: "Shamol: shhh" }, tok: ["sh"], tw: ['Shoshqaloq shamol shoxni silkitdi.', 'Mushuk shiftga shoshdi.'],
    letter: 'Sh sh', group: 'Shovqinli (shivirlovchi) tovushlar',
    pair: 's', pairNote: "Sh – til uchi yuqoriga ko'tarilgan, lablar dumaloq; S – til pastda, lablar jilmaygan.",
    articulation: "Lablar biroz oldinga chiqib dumaloqlanadi (\"karnay\"). Til \"kosacha\" bo'lib yuqori tishlar orqasiga ko'tariladi. Iliq havo chiqadi: \"shhh\" – shamol yoki poyezdning shovqini.",
    gym: ['karnay', 'kosacha', 'iliq_shamol'],
    syllables: ['sha', 'sho', 'shu', 'shi', 'ash', 'osh', 'ush'],
    words: [
      { w: 'shar', e: '🎈', pos: 'boshi' }, { w: 'sher', e: '🦁', pos: 'boshi' },
      { w: 'shapka', e: '🧢', pos: 'boshi' }, { w: 'mushuk', e: '🐱', pos: "o'rtasi" },
      { w: 'quyosh', e: '☀️', pos: 'oxiri' }, { w: 'tosh', e: '🪨', pos: 'oxiri' }
    ],
    phrases: ['Mushuk shar o\'ynaydi.', 'Quyosh charaqlaydi.', 'Sher kuchli.']
  },
  {
    id: 'ch', img: { e: '🚂', t: "Poyezd: chuh-chuh" }, tok: ["ch"], tw: ['Chumchuq chiq-chiq chiyilladi.', 'Choyxonada choy ichdik.'],
    letter: 'Ch ch', group: 'Shovqinli (shivirlovchi) tovushlar',
    pair: 'sh', pairNote: "Ch – avval til tegadi, keyin \"portlaydi\" (t+sh); Sh – to'xtovsiz oqim.",
    articulation: "Lablar biroz oldinga chiqadi. Til uchi yuqori tishlar orqasiga tegadi, so'ng tez ajraladi: \"ch!\" – qisqa, xuddi \"t-sh\" birga aytilgandek.",
    gym: ['karnay', 'kosacha', 'otcha'],
    syllables: ['cha', 'cho', 'chu', 'chi', 'ach', 'och', 'uch'],
    words: [
      { w: 'choy', e: '🍵', pos: 'boshi' }, { w: 'chelak', e: '🪣', pos: 'boshi' },
      { w: 'chumoli', e: '🐜', pos: 'boshi' }, { w: 'qaychi', e: '✂️', pos: "o'rtasi" },
      { w: 'kuchuk', e: '🐶', pos: "o'rtasi" }, { w: 'pichoq', e: '🔪', pos: "o'rtasi" }
    ],
    phrases: ['Choy issiq.', 'Kuchuk chopadi.', 'Chumoli mehnatkash.']
  },
  {
    id: 'j', img: { e: '🐝', t: "Ari: jjj" }, tok: ["j"], tw: ["Jo'ja jo'xori yedi.", "Jasur jirafani ko'rdi."],
    letter: 'J j', group: 'Shovqinli (shivirlovchi) tovushlar',
    pair: 'ch', pairNote: "J – jarangli (ovoz bilan), Ch – jarangsiz.",
    articulation: "Ch kabi aytiladi, lekin ovoz bilan. O'zbek tilida ko'pincha \"dj\" (jo'ja) kabi eshitiladi. Tomoqda tebranish seziladi.",
    gym: ['karnay', 'kosacha', 'chivin'],
    syllables: ['ja', 'jo', 'ju', 'ji'],
    words: [
      { w: "jo'ja", e: '🐥', pos: 'boshi' }, { w: 'jirafa', e: '🦒', pos: 'boshi' },
      { w: "jo'xori", e: '🌽', pos: 'boshi' }, { w: 'ajdar', e: '🐉', pos: "o'rtasi" },
      { w: 'pijama', e: '👕', pos: "o'rtasi" }
    ],
    phrases: ["Jo'ja chiyillaydi.", 'Jirafa baland.']
  },
  {
    id: 'r', img: { e: '🏍️', t: "Motor: rrr" }, tok: ["r"], tw: ['Rustam rangli raketa yasadi.', 'Baraban tarillab chalindi.'],
    letter: 'R r', group: 'Sonor tovushlar',
    pair: 'l', pairNote: "R – til uchi tebranadi; L – til uchi tishlarga tegib turadi.",
    articulation: "Til uchi yuqori tishlar orqasidagi do'mboqchaga ko'tariladi. Kuchli havo oqimi uni tebratadi: \"r-r-r\" – motor yoki yo'lbarsning ovozi.",
    gym: ['otcha', 'rassom', 'barabanchi', 'motor'],
    syllables: ['ra', 'ro', 'ru', 'ri', 'ar', 'or', 'ur', 'tra', 'dra'],
    words: [
      { w: 'raketa', e: '🚀', pos: 'boshi' }, { w: 'rang', e: '🎨', pos: 'boshi' },
      { w: 'ruchka', e: '🖊️', pos: 'boshi' }, { w: 'arra', e: '🪚', pos: "o'rtasi" },
      { w: 'baraban', e: '🥁', pos: "o'rtasi" }, { w: 'sigir', e: '🐄', pos: 'oxiri' },
      { w: 'anor', e: '🍎', pos: 'oxiri' }
    ],
    phrases: ['Raketa uchdi.', 'Baraban chalaman.', "Xo'roz qichqirdi."]
  },
  {
    id: 'l', img: { e: '✈️', t: "Samolyot: lll" }, tok: ["l"], tw: ['Laylo lola terdi.', 'Lola va limon stolda.'],
    letter: 'L l', group: 'Sonor tovushlar',
    pair: 'r', pairNote: "L – til uchi tishlarga tegib turadi, havo yon tomondan o'tadi.",
    articulation: "Til uchi yuqori tishlarga tegib turadi, havo tilning ikki yonidan oqib chiqadi. Ovoz bilan aytiladi: \"lll\".",
    gym: ['otcha', 'rassom', 'belkurak'],
    syllables: ['la', 'lo', 'lu', 'li', 'al', 'ol', 'ul'],
    words: [
      { w: 'lola', e: '🌷', pos: 'boshi' }, { w: 'limon', e: '🍋', pos: 'boshi' },
      { w: 'olma', e: '🍏', pos: "o'rtasi" }, { w: 'qalam', e: '✏️', pos: "o'rtasi" },
      { w: 'bulut', e: '☁️', pos: "o'rtasi" }, { w: 'gul', e: '🌸', pos: 'oxiri' },
      { w: 'fil', e: '🐘', pos: 'oxiri' }
    ],
    phrases: ['Lola chiroyli.', 'Fil katta.', 'Olma shirin.']
  },
  {
    id: 'ng', img: { e: '🔔', t: "Qo'ng'iroq: ding-dong" }, tok: ["ng"], tw: ['Tongda dengiz keng.', 'Singlim bodring yedi.'],
    letter: 'Ng ng', group: 'Til orqa (chuqur) tovushlar',
    pair: 'n', pairNote: "Ng – til orqasi tanglayga tegadi, havo burundan; N – til uchi tishlarga tegadi.",
    articulation: "Og'iz ochiq, til uchi pastda. Til orqasi yumshoq tanglayga tegadi, ovoz burundan chiqadi: \"ng-ng\" – qo'ng'iroq ovozi.",
    gym: ['til_orqa', 'esnash', 'burun'],
    syllables: ['ang', 'ong', 'ung', 'ing', 'anga', 'ongo'],
    words: [
      { w: 'tong', e: '🌅', pos: 'oxiri' }, { w: 'dengiz', e: '🌊', pos: "o'rtasi" },
      { w: 'singil', e: '👧', pos: "o'rtasi" }, { w: "o'ng", e: '➡️', pos: 'oxiri' },
      { w: 'bodring', e: '🥒', pos: 'oxiri' }
    ],
    phrases: ['Singlim tongda turdi.', 'Dengiz keng.']
  },
  {
    id: 'oo', img: { e: '🦉', t: "Boyqush: o'-o'" }, tok: ["o'"], tw: ["O'rdak o'rmonda o'ynadi.", "To'p qo'limda."],
    letter: "O' o'", group: 'Unli tovushlar',
    pair: 'u', pairNote: "O' – lablar dumaloq, og'iz kengroq ochiladi; U – lablar tor naycha.",
    articulation: "Lablar dumaloq bo'lib oldinga chiqadi, og'iz o'rtacha ochiladi. Til orqaga tortiladi.",
    gym: ['karnay', 'jilmayish_karnay'],
    syllables: ["o'", "bo'", "to'", "qo'", "ko'"],
    words: [
      { w: "o'rdak", e: '🦆', pos: 'boshi' }, { w: "o'rik", e: '🍑', pos: 'boshi' },
      { w: "to'p", e: '⚽', pos: "o'rtasi" }, { w: "qo'y", e: '🐑', pos: "o'rtasi" },
      { w: "qo'l", e: '✋', pos: "o'rtasi" }
    ],
    phrases: ["O'rdak suzadi.", "To'p o'ynaymiz."]
  }
];


/* Tovushga taqlid (2–3 yosh, alaliya) */
SN.CONTENT.uz.imitation = [
  { e: '🐱', w: 'miyov', s: 'Mushuk' }, { e: '🐶', w: 'vov-vov', s: 'Kuchuk' }, { e: '🐄', w: 'mu-u', s: 'Sigir' },
  { e: '🐑', w: 'ma-a', s: "Qo'y" }, { e: '🐓', w: 'qu-qu-qu', s: "Xo'roz" }, { e: '🐸', w: 'vaq-vaq', s: 'Baqa' },
  { e: '🚗', w: 'bip-bip', s: 'Mashina' }, { e: '🚂', w: 'chuh-chuh', s: 'Poyezd' }, { e: '⏰', w: 'tik-tak', s: 'Soat' },
  { e: '🐍', w: 'sss', s: 'Ilon' }, { e: '🐝', w: 'jjj', s: 'Ari' }, { e: '👶', w: 'uva-uva', s: "Chaqaloq" },
  { e: '🥁', w: 'bum-bum', s: 'Baraban' }, { e: '💧', w: 'tomp-tomp', s: 'Tomchi' }, { e: '🐴', w: 'i-go-go', s: 'Ot' }
];
/* Ritm uchun bo'g'inlarga bo'lingan so'z va gaplar */
SN.CONTENT.uz.rhythm = [
  ['o', 'na'], ['o', 'ta'], ['qu', 'yon'], ['sab', 'zi'], ['ki', 'tob'], ['ma', 'shi', 'na'], ['pi', 'yo', 'la'],
  ['te', 'le', 'fon'], ['bu', 'gun', 'ha', 'vo', 'yax', 'shi'], ['men', 'bog', 'cha', 'ga', 'bo', 'ra', 'man']
];
/* Avtomatlashgan qatorlar (afaziya, duduqlanish) */
SN.CONTENT.uz.sequences = [
  { t: 'Sanash', items: ['bir', 'ikki', 'uch', "to'rt", 'besh', 'olti', 'yetti', 'sakkiz', "to'qqiz", "o'n"] },
  { t: 'Hafta kunlari', items: ['dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba', 'yakshanba'] },
  { t: 'Fasllar', items: ['qish', 'bahor', 'yoz', 'kuz'] },
  { t: 'Kun qismlari', items: ['tong', 'kunduz', 'kech', 'tun'] }
];
/* Gapni tugat */
SN.CONTENT.uz.complete = [
  { q: 'Qish keldi, yog\'di ...', a: 'qor', e: '❄️' }, { q: 'Mushuk ... ichadi.', a: 'sut', e: '🥛' },
  { q: 'Osmonda ... charaqlaydi.', a: 'quyosh', e: '☀️' }, { q: 'Ko\'z bilan ...', a: "ko'ramiz", e: '👁️' },
  { q: 'Quloq bilan ...', a: 'eshitamiz', e: '👂' }, { q: 'Tunda osmonda ... chiqadi.', a: 'oy', e: '🌙' },
  { q: 'Ari ... yig\'adi.', a: 'asal', e: '🍯' }, { q: 'Baliq ... suzadi.', a: 'suvda', e: '🐟' },
  { q: 'Qo\'l bilan ... yozamiz.', a: 'qalam', e: '✏️' }, { q: 'Yomg\'ir yog\'sa, ... ochamiz.', a: 'soyabon', e: '☂️' }
];
SN.CONTENT.uz.subjects = [{ e: '👦', w: 'Bola' }, { e: '👧', w: 'Qiz' }, { e: '🐱', w: 'Mushuk' }, { e: '👵', w: 'Buvi' }, { e: '🐶', w: 'Kuchuk' }];
SN.CONTENT.uz.actions = [
  { e: '🏃', w: 'yuguryapti' }, { e: '😴', w: 'uxlayapti' }, { e: '🍽️', w: 'ovqat yeyapti' }, { e: '🥤', w: 'ichyapti' },
  { e: '🎨', w: 'rasm chizyapti' }, { e: '📖', w: "kitob o'qiyapti" }, { e: '💃', w: "o'ynayapti" }, { e: '🚿', w: 'yuvinyapti' }
];
SN.CONTENT.uz.generalTw = ["Oq choynakka oq qopqoq, ko'k choynakka ko'k qopqoq.", 'Sakkizta sariq sabzi savatda.', 'Chumchuq chiq-chiq chiyilladi.'];
