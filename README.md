# 3D shaxmat (three.js + chess.js)

## Onlayn server (istalgan odam bilan o'ynash)
    npm install
    npm start            # http://localhost:8080
Bitta Wi-Fi ichida: ikkinchi qurilmada http://<kompyuteringiz-IP>:8080 ni oching.
Internet orqali: loyihani Node.js qo'llaydigan hostingga joylang (PORT o'zgaruvchisi o'qiladi).
Onlayn o'yin: ism kiriting, vaqt nazoratini tanlang, qidirayotganlar ro'yxatidan raqibni tanlab taklif yuboring.
Raqib qabul qilsa o'yin boshlanadi (soat va chat bilan). Vaqt nazorati: raqibning tanlovi qo'llanadi.

## Artefaktlar (faqat onlayn o'yinda)
Qidiruvdan oldin 3 slotgacha artefakt tanlanadi; kuchliroq artefakt ko'proq slot oladi.
Qo'shish (+piyoda, +ot, +fil, +rux, 3-qatorga tasodifiy katakka), raqibdan olib tashlash, va almashtirish (fillar otga, otlar filga va h.k.).
Katalog va narxlar: `js/perks.js` (`PERKS`). Tasodifiy tanlov o'yin identifikatoriga bog'liq, shuning uchun ikki tomonda pozitsiya bir xil.

## Faqat AI bilan
`dist/shaxmat3d.html` faylini brauzerda oching (internet kerak: kutubxonalar CDN dan).

## Fayllar
- `index.html`, `style.css`: sahifa, menyu va dizayn
- `js/main.js`: 3D sahna va o'yin; `js/pieces.js`: donalar va materiallar
- `js/engine.js`: AI; `js/net.js`: raqib qidirish va onlayn o'yin
- `server.js`: onlayn server
O'zgartirgandan so'ng: `python3 build.py`

Eslatma: server yurishlarni tekshirmaydi (har bir brauzer raqib yurishini qoidaga tekshiradi).
Reytingli musobaqa uchun tekshiruvni serverga ko'chirish kerak.
