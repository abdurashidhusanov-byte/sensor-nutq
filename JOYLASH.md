# SENSOR-NUTQ — istalgan bulutga joylash

Dastur **to'liq statik**: HTML, CSS va JS, hamda `vendor/` (kamera modeli), `voice/` (o'zbekcha ovoz) va `icons/` papkalari.
Server, ma'lumotlar bazasi yoki yig'ish (build) bosqichi kerak emas. Papkani butunligicha yuklasangiz, ishlaydi.

> ⚠️ Kamera va mikrofon **faqat HTTPS orqali** (yoki `localhost`da) ishlaydi. Quyidagi xizmatlarning hammasi HTTPS'ni o'zi beradi.

| Xizmat | Tayyor fayl | Nima qilish kerak |
|---|---|---|
| **GitHub Pages** | — | Repo → Settings → Pages → Branch: `main` / root. Yoki `gh-pages` tarmog'iga push qiling. |
| **Netlify** | `netlify.toml` | app.netlify.com → "Add new site" → "Deploy manually" → papkani sudrab tashlang. Yoki repo'ni ulang (Publish directory: `.`). |
| **Cloudflare Pages** | `_headers` | dash.cloudflare.com → Workers & Pages → Create → Pages → "Upload assets" → papka yoki zip'ni yuklang. Build command bo'sh qoladi. |
| **Vercel** | `vercel.json` | `npx vercel --prod`, yoki vercel.com → Import repo → Framework: "Other", build yo'q. |
| **Firebase Hosting** | `firebase.json` | `npm i -g firebase-tools` → `firebase login` → `firebase init hosting` (public: `.`) → `firebase deploy`. |
| **Docker** (Google Cloud Run, Render, Railway, Fly.io, Yandex Cloud, VPS) | `Dockerfile`, `nginx.conf` | `docker build -t sensor-nutq .` → `docker run -p 8080:8080 sensor-nutq`. Cloud Run uchun: `gcloud run deploy sensor-nutq --source . --port 8080 --allow-unauthenticated`. |
| **Oddiy hosting** (Apache, cPanel, ahost, uz-hosting) | `.htaccess` | Fayl menejeri orqali zip'ni `public_html/` ichiga oching. SSL'ni (Let's Encrypt) yoqing. |
| **Windows IIS / Azure App Service** | `web.config` | Papkani sayt ildiz papkasiga nusxalang. Azure Static Web Apps ham build'siz ishlaydi. |
| **Yandex Object Storage / AWS S3 / Google Cloud Storage** | — | Bucket'ga yuklang va "static website hosting"ni yoqing. HTTPS uchun oldiga CDN (CloudFront / Cloud CDN) qo'ying. `.wasm` fayllar `application/wasm` turida berilishini tekshiring. |

## Muhim sozlamalar (fayllarda allaqachon bor)
- `sw.js` uchun `Cache-Control: no-cache`, shunda yangi versiya darhol ochiladi.
- Fayl turlari: `.wasm` → `application/wasm`, `.mjs` → `text/javascript`, `.task` → `application/octet-stream`.
- `Permissions-Policy: camera=(self), microphone=(self)`.
- `vendor/` uzoq muddatga keshlanadi (bu fayllar o'zgarmaydi).

## Ishlashini tekshirish
1. Saytni Chrome'da oching → Kattalar paneli → **⚙️ Sozlamalar** → "▶ Sinash UZ". Haqiqiy o'zbekcha ovoz eshitilishi kerak.
2. Gimnastika → "📷 Kamera tekshirsin". Kamera yonadi, jilmayganda shkala to'ladi.
3. Sozlamalar → "⬇️ O'zbekcha ovozni oflayn saqlash". Shundan keyin ovoz internetsiz ham ishlaydi.

## Yangi versiya chiqarish
Fayllarni o'zgartirgandan keyin `sw.js` ichidagi `const CACHE = 'sensor-nutq-vN'` raqamini bittaga oshiring va qayta yuklang.
Yangi o'zbekcha so'z qo'shsangiz, ovozini yaratish tartibi `tools/voice/README.md` faylida.

## Hajmi
Taxminan 30 MB: kamera modeli ~17,5 MB, o'zbekcha ovoz ~6 MB, qolgani kichik. Bepul tariflarning hammasi buni qabul qiladi.
