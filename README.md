# Sensor-Nutq

**O'zbek va rus tilida so'zlashuvchi 2–9 yoshli bolalar** uchun multisensor logopedik kompleks (veb-ilova va PWA). Internetsiz ishlaydi, telefon, planshet va kompyuterda ochiladi.
*Мультисенсорный логопедический комплекс для детей 2–9 лет, говорящих на узбекском и русском языках.*

## Asosiy imkoniyatlar
- **Ikki til.** Interfeys o'zbek yoki rus tilida. Mashqlar bolaning nutq tiliga qarab beriladi: o'zbek tilida 13 ta tovush, rus tilida 12 ta.
- **4 ta yosh guruhi** (2–3, 3–5, 5–7, 7–9). Guruhga qarab bosqichlar soni, topshiriqlar soni, vaqt, o'yin maqsadlari, tanlov variantlari va shrift o'lchami o'zgaradi.
- **Nuqsonlar bo'yicha shaxsiy dastur:**
  - dislaliya (sigmatizm, rotatsizm, lambdatsizm, kappatsizm, jarangsizlantirish);
  - dizartriya;
  - duduqlanish;
  - alaliya;
  - afaziya.
- **Biofeedback o'yinlari** (mikrofon orqali):
  - nafas;
  - ovoz kuchi;
  - jarangli va jarangsiz tovush;
  - S va Sh farqi;
  - ovoz balandligi (ohang);
  - yumshoq boshlash;
  - ritm bilan gapirish.
- **Til mashqlari:**
  - tovushga taqlid;
  - nomlash;
  - tushunish;
  - ortiqchasini topish;
  - gap tuzish;
  - avtomatlashgan qatorlar;
  - gapni tugatish;
  - fonematik eshitish.
- **Gimnastika:** artikulyatsion gimnastika, mimika mashqlari va logopedik massaj.
- **Tanaffus instrumentlari:**
  - vizual taymer;
  - nafas trenajori;
  - metronom;
  - tinchlantiruvchi ovozlar;
  - pufakchalar;
  - harakat kartalari;
  - kamerali harakat o'yini;
  - ko'zgu;
  - bo'shashish.
- **Diagnostika:** talaffuz (0–3), duduqlanish (%SS hisoblagich), lug'at testi. Boshlang'ich va yakuniy natijalar taqqoslanadi, CSV eksport qilinadi.
- **Sensor profil.** Javob kanallari (ko'rish, ovoz, tebranish) va tanaffus turlari natijaga qarab moslashadi.
- **ESP32 vibrotaktil bilakuzuk** (`firmware/`).

## Ishga tushirish
Boshqa bulutga (Netlify, Cloudflare, Vercel, Firebase, Docker, oddiy hosting) joylash tartibi: **[JOYLASH.md](JOYLASH.md)**.

O'zbekcha ovoz: `voice/uz/` papkasida oldindan yozilgan fayllar (MMS-TTS, notijorat litsenziya, qarang: `voice/LICENSE.md`).

`python3 -m http.server 8080`, so'ng brauzerda `http://localhost:8080`. Saytda ishlashi uchun HTTPS shart (mikrofon va kamera shuni talab qiladi).

Toza HTML, CSS va JS. Kutubxona ham, yig'ish (build) bosqichi ham yo'q. Ma'lumotlar faqat qurilmada saqlanadi.
Dastur logopedni almashtirmaydi.
