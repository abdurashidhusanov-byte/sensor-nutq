# O'zbekcha ovoz fayllari (voice/uz)

`voice/uz/*.mp3` fayllari matnni ovozga aylantiruvchi (TTS) model yordamida oflayn yaratilgan:

- Asosiy model: Meta **MMS-TTS** `facebook/mms-tts-uzb-script_cyrillic`. Litsenziyasi **CC-BY-NC 4.0** (notijorat).
- Ovoz: o'qitilgan "uzbek girl" ONNX versiyasi, `davron112/mms-tts-uzbek-girl-cyrl-onnx`. Uning sahifasida CC-BY 4.0 deb yozilgan, lekin u NC modeldan olingan.

**Demak, bu ovoz fayllarini faqat notijorat maqsadda ishlatish mumkin:** ilmiy ish, dissertatsiya, bog'cha va klinikalarda bepul foydalanish.
Dasturni sotish uchun boshqa ovoz kerak bo'ladi: masalan, logopedning o'z ovozida yozib olingan namunalar yoki litsenziyali TTS.

## Qayta yaratish
Skriptlar `tools/voice/` papkasida, to'liq tartibi `tools/voice/README.md` faylida.
Agar biror matn `index.json`da bo'lmasa, dastur telefonning o'z ovozidan foydalanadi (avval o'zbek, keyin turk, keyin rus ovozi).
