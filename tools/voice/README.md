# O'zbekcha ovoz fayllarini yaratish

```bash
# 1) Model (~115 MB): huggingface.co/davron112/mms-tts-uzbek-girl-cyrl-onnx
#    (fayl nomi boshqacha bo'lsa, model sahifasidagi "Files" bo'limini qarang)
mkdir -p tools/voice/model && cd tools/voice/model
for f in model.onnx vocab.json config.json tokenizer_config.json; do
  curl -LO https://huggingface.co/davron112/mms-tts-uzbek-girl-cyrl-onnx/resolve/main/$f; done
cd -
# 2) Dastur aytadigan matnlarni yig'ish → items.json
node tools/voice/extract.js . /tmp/items.json
# 3) Ovozga aylantirish (faqat yo'q fayllar yaratiladi; ffmpeg kerak)
pip install onnxruntime numpy
python tools/voice/synth.py /tmp/items.json voice/uz
# 4) Indeks faylini yangilash
python -c "import json;d=json.load(open('/tmp/items.json'));json.dump({k:v['file'] for k,v in d.items()},open('voice/uz/index.json','w'),ensure_ascii=False,separators=(',',':'))"
```

Yangi so'z qo'shsangiz, 2–4-qadamlarni takrorlang, so'ng `sw.js` ichidagi `CACHE` versiyasini oshiring.
Model hajmi katta bo'lgani uchun repoga qo'shilmaydi (`.gitignore`ga qarang).
`synth.py` lotin yozuvini o'zbek kirill yozuviga o'zi o'giradi (o' → ў, g' → ғ, sh → ш, q → қ ...).
