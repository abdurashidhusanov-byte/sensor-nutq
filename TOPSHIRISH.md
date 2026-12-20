# SENSOR-NUTQ: loyihani topshirish paketi

Bu papkada loyihaning hozirgi bosqichdagi hamma ishlari bor. Uni olgan odam dasturni o'z kompyuterida ochishi, o'z saytiga joylashi va davom ettirishi uchun shu fayl yetarli.

> **Loyiha nima?** 2–9 yoshli o'zbek va rus tilida so'zlashuvchi bolalar uchun multisensor logopedik kompleks. Sensor integratsiya, biofeedback, gimnastika, til mashqlari va diagnostika bir joyda. Brauzerda ishlaydigan veb-ilova (PWA). Internetsiz ishlaydi, telefon, planshet va kompyuterda ochiladi.
> Dissertatsiya mavzusi: *sensor integratsion texnologiyalar orqali bolalar nutqini rivojlantirish*.

---

## 1. Papka tarkibi

| Papka / fayl | Nima bor |
|---|---|
| `ilova/` | **Dasturning o'zi.** To'liq ishlaydigan kod: HTML, CSS va JS. |
| `ilova/firmware/` | ESP32 vibrotaktil bilakuzuk proshivkasi (Arduino). |
| `dissertatsiya/` | Ilmiy tahlil: kim nima yaratgan (Ayres, Snoezelen, Tomatis, PROMPT, biofeedback, O'zbekistondagi ishlar), bo'shliqlar va yangi ixtiro takliflari. |
| `ishga_tushirish.bat` | Windows'da dasturni bir bosishda ochish. |
| `ishga_tushirish.sh` | Mac va Linux'da ochish. |
| `sinov/tekshiruv.js` | Avtomatik sinov: hamma sahifa, o'yin va instrumentni ochib, xatolarni tekshiradi. |
| `00_BOSHLASH_UCHUN.md` | Shu yo'riqnoma. |

---

## 2. Dasturni ochish (3 usul)

### A) Tayyor sayt, eng oson yo'l
**https://abdurashidhusanov-byte.github.io/sensor-nutq/**

Bu saytni asl muallif boshqaradi.

### B) O'z kompyuterida
1. **Python** o'rnatilgan bo'lishi kerak (https://www.python.org/downloads/). Windows'da o'rnatayotganda "Add Python to PATH" belgisini qo'ying.
2. Faylni ishga tushiring:
   - **Windows:** `ishga_tushirish.bat` ni ikki marta bosing.
   - **Mac va Linux:** terminalda `./ishga_tushirish.sh`.
3. Brauzerda **http://localhost:8080** manzilini oching. Chrome yoki Edge tavsiya etiladi.

> `index.html` ni to'g'ridan-to'g'ri (ikki marta bosib) ochmang. Mikrofon, kamera va oflayn rejim faqat server orqali (`localhost` yoki `https://`) ishlaydi.

### C) O'zining GitHub sahifasiga joylash (davom ettiruvchi uchun)
1. GitHub'da yangi **Public** repozitoriya yarating, masalan `sensor-nutq`.
2. `ilova/` papkasining **ichidagi** hamma fayllarni repozitoriyaning ildiziga yuklang. "Add file → Upload files" orqali sudrab tashlash mumkin. `index.html` ildizda turishi kerak.
3. **Settings → Pages → Source:** "Deploy from a branch", branch `main`, papka `/ (root)` → **Save**.
4. 1–2 daqiqadan keyin sayt `https://<login>.github.io/sensor-nutq/` manzilida ochiladi.

Boshqa bepul joylar ham bo'ladi: Netlify (papkani sudrab tashlash kifoya), Cloudflare Pages, Vercel. Asosiy shart: **HTTPS** bo'lishi kerak.

---

## 3. Hozirgi bosqichda nima tayyor

- **Ikki til.**
  - Interfeys o'zbek yoki rus tilida, yuqoridagi UZ/RU tugmasi bilan almashadi.
  - Mashqlar bolaning nutq tiliga qarab beriladi: o'zbek tilida 13 ta tovush (q, g', x, h, s, z, sh, ch, j, r, l, ng, o'), rus tilida 12 ta (с, з, ц, ш, ж, ч, щ, л, р, к, г, х).
- **Yosh guruhlari: 2–3, 3–5, 5–7, 7–9.** Guruhga qarab quyidagilar o'zgaradi:
  - bosqichlar soni;
  - topshiriqlar soni;
  - nafas va ovoz maqsadlari;
  - nutq tanish chegarasi;
  - shrift o'lchami;
  - tanaffus chastotasi.
- **Nuqsonlar.** Har biri uchun "Mening dasturim" avtomatik tuziladi:
  - dislaliyaning 6 turi (sigmatizm ikki turi, rotatsizm, lambdatsizm, kappatsizm, jarangsizlantirish);
  - dizartriya;
  - duduqlanish;
  - alaliya;
  - afaziya.
- **Tovush bo'yicha bosqichma-bosqich ish:** gimnastika → alohida tovush → bo'g'in → so'z → gap → tez aytish.
- **7 ta mikrofonli biofeedback o'yini:**
  - nafas (qayiqcha);
  - ovoz raketasi;
  - jarangli chiroq;
  - S/Sh farqi;
  - ohang (qushcha);
  - yumshoq boshlash (duduqlanish uchun);
  - ritm bilan gapirish.
- **8 ta til mashqi:**
  - taqlid;
  - nomlash;
  - tushunish;
  - ortiqchasini topish;
  - gap tuzish;
  - qatorlar;
  - gapni tugatish;
  - fonematik eshitish.
- **Gimnastika:** artikulyatsion gimnastika, mimika mashqlari va logopedik massaj (xavfsizlik ogohlantirishlari bilan).
- **9 ta tanaffus instrumenti:**
  - taymer;
  - nafas;
  - metronom;
  - tinchlantiruvchi tovushlar;
  - pufakchalar;
  - harakat kartalari;
  - kamerali harakat o'yini;
  - ko'zgu;
  - bo'shashish.
- **Kattalar bo'limi.** Matematik savol bilan himoyalangan. Ichida:
  - bolalar ro'yxati;
  - sensor profil anketasi (16 savol, tavsiyalar bilan);
  - diagnostika: talaffuz 0–3 ball, duduqlanish %SS hisoblagichi, lug'at testi;
  - boshlang'ich va yakuniy natijalar taqqoslanadi;
  - natijalar;
  - logoped ovozida namunalar yozish;
  - JSON va CSV eksport/import;
  - sozlamalar;
  - bilakuzuk ulash.
- **Sensor javob kanallari:** ekrandagi effekt, ovoz, telefon tebranishi va ESP32 bilakuzuk (Bluetooth).
- **Oflayn ishlash** va telefonga ilova kabi o'rnatish (PWA).

### Sinab ko'rilgani va ko'rilmagani
- ✅ Avtomatik sinovdan o'tgan (Chrome, soxta mikrofon va kamera bilan): hamma sahifa, o'yin, instrument va kattalar bo'limi konsolda xato bermadi.
- ⚠️ Hali sinab ko'rilmagan:
  - haqiqiy bola ovozi;
  - haqiqiy telefonlar (ayniqsa iPhone Safari);
  - ESP32 bilakuzuk;
  - logopedlar bilan klinik sinov.

---

## 4. Kod qanday tuzilgan (tahrirlovchi uchun)

Toza HTML, CSS va JavaScript. **Hech qanday kutubxona, `npm` yoki yig'ish (build) bosqichi yo'q.** Faylni o'zgartirib, brauzerni yangilash kifoya. Hamma narsa bitta global `SN` obyektida turadi.

| Fayl | Vazifasi |
|---|---|
| `index.html` | Sahifa skeleti. Skriptlar tartibi muhim: i18n → data → data_ru → common → store → audio → feedback → games → tools → lexicon → app. |
| `css/style.css` | Barcha ko'rinish va ranglar. |
| `js/i18n.js` | Til: `SN.T('o'zbekcha', 'ruscha')` va `SN.L({uz, ru})`. |
| `js/data.js` | **O'zbek nutq materiali:** tovushlar, bo'g'inlar, so'zlar, gaplar, tez aytishlar, qatorlar, gapni tugatish. |
| `js/data_ru.js` | **Rus nutq materiali**, xuddi shu tuzilishda. |
| `js/common.js` | Ikki tilli umumiy ma'lumotlar: `SN.GYM` (gimnastika, mimika, massaj), `SN.BREAKS` (tanaffuslar), `SN.QUESTIONS` (sensor anketa), `SN.AGES` (yosh sozlamalari), `SN.MODULES` (bosh sahifa kartochkalari), `SN.DISORDERS` (nuqsonlar va dasturlari), `SN.LEXICON` (lug'at), `SN.STICKERS`. |
| `js/store.js` | Ma'lumotlarni saqlash. Asosiy ma'lumot `localStorage` da (`sensor-nutq-db-v1` kaliti), ovoz yozuvlari IndexedDB'da. |
| `js/audio.js` | Mikrofon tahlili (ovoz kuchi, ohang, spektr), bolaning ovozini eshitish va yozib olish (`listen`, `capture`), nutqni tanish (Web Speech), gapirish (TTS). O'zbek ovozi bo'lmasa, turk ovozi (matn turk imlosiga o'giriladi) yoki rus ovozi (matn kirillga o'giriladi) ishlatiladi. |
| `js/sfx.js` | Hayvon va narsalar ovozlari (mushuk, kuchuk, sigir, poyezd va boshqalar). Internetsiz, Web Audio bilan sintez qilinadi. |
| `js/face.js` | Kamera bilan mashqni tekshirish (MediaPipe Face Landmarker). Tabassum, lab cho'zish, og'iz ochish, lunj, qosh va ko'zni taniydi. Qaysi mashq qaysi ifoda bilan tekshirilishi `CHECK` jadvalida. |
| `vendor/mediapipe/` | Yuz tanish modeli va kutubxonasi (Apache 2.0 litsenziyasi, ~18 MB). Faqat kamera tekshiruvi yoqilganda yuklanadi. |
| `js/feedback.js` | Sensor profil tahlili va tavsiyalar, tebranish, Bluetooth bilakuzuk. |
| `js/games.js` | 7 ta biofeedback o'yini. |
| `js/tools.js` | 9 ta tanaffus instrumenti (kamera ham shu yerda). |
| `js/lexicon.js` | 8 ta til mashqi. |
| `js/app.js` | Sahifalar (marshrutlar `#/...`), bosh sahifa, tovush bosqichlari, kattalar bo'limi va diagnostika. |
| `sw.js` | Oflayn kesh. |
| `manifest.json`, `icons/` | Ilova nomi va belgilari. |

### Tez-tez kerak bo'ladigan o'zgarishlar
- **So'z, gap yoki tez aytish qo'shish:** `js/data.js` (o'zbekcha) yoki `js/data_ru.js` (ruscha). Kerakli tovush bo'limidagi `words: [{ w: 'so'z', e: '🐦', pos: 'boshi' }]`, `phrases` yoki `tw` ga qo'shing.
- **Yangi tovush qo'shish:** `SN.CONTENT.uz.sounds` ro'yxatiga mavjud tovushdan nusxa olib, uni o'zgartiring. Maydonlar: `id`, `img`, `letter`, `group`, `pair`, `articulation`, `gym`, `syllables`, `words`, `phrases`, `tw`. `gym` ichidagi nomlar `SN.GYM` dagi kalitlar bo'lishi kerak.
- **Yangi gimnastika mashqi:** `js/common.js` → `SN.GYM`, format: `kalit: G('emoji', soniya, 'gym'|'mimic'|'massage', 'Nomi', 'Tavsif', 'Название', 'Описание')`.
- **Yosh sozlamalari** (topshiriqlar soni, nafas vaqti va hokazo): `js/common.js` → `SN.AGES`.
- **Nuqson uchun dastur tarkibi:** `js/common.js` → `SN.DISORDERS[...].program`.
- **Matn yoki tarjimani tuzatish:** kodda `SN.T('...', '...')` ni qidiring. Birinchisi o'zbekcha, ikkinchisi ruscha.
- **Muhim:** fayl o'zgartirilgandan keyin `sw.js` dagi `CACHE = 'sensor-nutq-v2'` raqamini oshiring (`v3`, `v4` ...). Aks holda telefonlar eski versiyani ko'rsataveradi. Yangi JS fayl qo'shilsa, uni `sw.js` dagi `FILES` ro'yxatiga va `index.html` ga ham qo'shing.

### Avtomatik sinovni ishga tushirish
Node.js va Playwright kerak:
```
npm i -D playwright && npx playwright install chromium
```
So'ng:
```
cd ilova && python3 -m http.server 8765        # 1-oyna
node sinov/tekshiruv.js                          # 2-oyna (papka ildizidan)
```
Oxirida `ERR []` chiqsa, xato yo'q. Skrinshotlar `sinov/rasmlar/` ga saqlanadi.

---

## 5. Ma'lum cheklovlar

- **O'zbekcha nutqni tanish** brauzerga bog'liq. Android Chrome'da ishlaydi, iPhone'da ishlamaydi. Unda dastur bolaning ovozini eshitib yozib oladi, bola o'z ovozini qayta eshitadi, bahoni kattalar beradi.
- **Kamera tekshiruvi** labi, og'zi, lunji, qoshi va ko'zini aniq ko'radi. Tilning og'iz ichidagi holatini (masalan "kosacha") ko'ra olmaydi: u mashqlarda faqat og'iz ochiqligini tekshiradi, tilni kattalar tasdiqlaydi.
- **Hayvon ovozlari** sintez qilingan, haqiqiy yozuv emas. Haqiqiy yozuvlar qo'shilsa yaxshi bo'ladi.
- **O'zbekcha ovoz chiqarish (TTS)** telefonlarning ko'pida yo'q. Yechimi: kattalar bo'limi → *Namunalar* sahifasida logoped so'zlarni o'z ovozida yozib qo'yadi. Dastur shu yozuvni ishlatadi.
- Ma'lumotlar **faqat shu qurilmada** saqlanadi, server yo'q. Boshqa qurilmaga o'tkazish uchun: kattalar bo'limi → *Ma'lumotlar* → JSON eksport/import.
- Brauzer tarixi tozalansa, ma'lumotlar o'chadi. Muntazam eksport qilib turish kerak.
- Ovoz tahlili (ohang, S/Sh) taxminiy, akustik ko'rsatkichlarga asoslangan. Bu tibbiy tashxis emas.
- **Dastur logopedni almashtirmaydi.** Massaj va mashqlar mutaxassis nazoratida bajarilishi kerak.

---

## 6. Keyingi bosqichlar (tavsiya)

1. **Material tekshiruvi:** logoped va tilshunos o'zbek va rus so'zlari, gaplar, tez aytishlarni ko'rib chiqsin. Rasmlar emoji o'rniga haqiqiy illyustratsiyalar bo'lsin.
2. **Ovoz bazasi:** barcha so'zlarni professional logoped ovozida yozib, `ilova/audio/` ga joylash. Hozir yozuvlar faqat qurilmada saqlanadi.
3. **Haqiqiy qurilmalarda sinov:** Android, iPhone, planshet. Bolalar bilan pilot sinov.
4. **Klinik tadqiqot (dissertatsiya uchun):** nazorat va tajriba guruhlari, boshlang'ich va yakuniy diagnostika (dasturdagi CSV eksportdan foydalanish mumkin), statistik tahlil. Etika komissiyasi va ota-ona roziligi kerak.
5. **Bilakuzuk:** ESP32 va ikkita tebranish motori bilan prototip yig'ish. Sxema `ilova/firmware/esp32_bilakuzuk.ino` izohlarida (GPIO 25 va 26).
6. **Kengaytirish:** logoped uchun bulutli kabinet (ixtiyoriy server), ota-ona hisoboti, qoraqalpoq tili, yangi o'yinlar.
7. **Patent va ixtiro:** `dissertatsiya/` faylining "yangi ixtirolar" qismida batafsil takliflar bor.

---

## 7. Ish tarixi (qisqa)

1. Sensor-integratsion logopedik instrumentariy bo'yicha jahon va O'zbekiston tajribasi tahlil qilindi. Natija: `dissertatsiya/`.
2. SENSOR-NUTQ'ning 1-versiyasi qilindi: o'zbek tili, tovushlar, biofeedback o'yinlari, sensor profil, diagnostika, bilakuzuk.
3. 2-versiya: rus tili, 4 ta yosh guruhi, dislaliya turlari, dizartriya, duduqlanish, alaliya, afaziya, kamerali o'yinlar va tanaffus instrumentlari.
4. Sayt GitHub Pages'ga joylandi: https://abdurashidhusanov-byte.github.io/sensor-nutq/ (kod: https://github.com/abdurashidhusanov-byte/sensor-nutq).

**Litsenziya va mualliflik:** loyiha muallifi (dissertant) bilan kelishilgan holda foydalaniladi.
