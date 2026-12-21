# Topshirdi: loyihaning hozirgi holati (yangi AI uchun)

Yozilgan sana: 2026-12-19. Ma'lumot git tarixi va koddan olingan.

## 0. AVVAL TEKSHIR: eski versiyani ishga tushirib qo'yma

`/Users/user/Desktop/project/Topshirdi` papkasi 2026-12-19 da `origin/main` ga yangilandi
(commit `921049f`). Ishni boshlashdan oldin tekshir:

```bash
cd /Users/user/Desktop/project/Topshirdi
git fetch origin && git status -sb && git log -1 --oneline
```

`behind` yozuvi chiqsa, avval `git pull --ff-only origin main` qil.

Yangilashdan oldingi commit qilinmagan tahrirlar o'chirilmagan, stash da turibdi
(`eski-holat-ozgarishlari`). Ular eski kod ustida qilingan: ko'r-ko'rona qaytarma.

## 1. Loyiha nima

Haydovchilik guvohnomasi (YHQ) imtihoniga tayyorlanish platformasi: **topshirdi.uz**.
Tillar: o'zbek lotin, o'zbek kirill, rus.

| Qism | Joyi | Texnologiya |
|---|---|---|
| Sayt | `frontend/` | Next.js 16 (App Router), React 19, TanStack Query |
| API | `backend/` (`server.js`, `db.js`) | Node, PostgreSQL 16 |
| Mobil ilova | `avto-test-mobil/` (alohida git repo) | Flutter, versiya 1.0.4+5 |
| Rasmlar | Cloudflare R2 | har rasmning 3 o'lchami (480 / 800 / 1280 px) |
| Videolar | Bunny Stream | |
| Deploy | `deploy.sh`, `docker-compose.yml` | frontend 3010→3000, backend 4001→4000 |

Manzillar: sayt `https://topshirdi.uz`, API `https://api.topshirdi.uz`.

## 2. Saytdagi bo'limlar

**Test bo'limlari** (`/app`):

| Bo'lim | Manzil |
|---|---|
| Mavzular | `/app/page/topics` |
| Biletlar | `/app/tickets`, `/app/ticket/[id]` |
| Random (sozlamali testlar) | `/app/page/custom` |
| Xatolarim | `/app/page/mistakes` |
| Javoblar | `/app/page/answers` |
| Imtihon | `/app/page/exam` |
| Marafon | `/app/page/marathon` |
| Video darslar | `/app/page/videos` |

**Nazariya** (yangi):

| Bo'lim | Manzil | Ichida | Ma'lumot fayli |
|---|---|---|---|
| Qoidalar | `/app/page/rules` | 43 ta bo'lim, 3 til | `frontend/public/data/rules/*.json` |
| Yo'l belgilari | `/app/page/road-signs` | 297 belgi, 7 guruh, qidiruv, Yodlash va Mini-test | `data/road-signs.json` + `road_signs` jadvali |
| Jarimalar | `/app/page/fines` | 50 ta modda, 11 toifa | `frontend/data/fines.json` |
| Shpargalka | `/app/page/cheatsheets` | 12 ta varaq | `frontend/data/cheatsheets.json` |
| Imtihon markazlari | `/app/page/centers` | 14 ta markaz | `frontend/data/centers.json` |

Nazariya ma'lumotlari fayllaridagi manba: `ptest.uz`.

**Admin panel** (`/admin`): mavzular, biletlar, bilet yig'uvchi, savollar, sozlamali testlar,
foydalanuvchilar, videolar, yo'l belgilari.

**Ochiq sahifalar:** `/biletlar`, `/mavzular`, `/privacy`, `/open`, `/webapp`.

## 3. So'nggi o'zgarishlar

### 18–19-dekabr (eng yangilari)
- Admin mavzuni saqlashda qotib qolishi tuzatildi: faqat tahrirlangan mavzu savollar bazasiga
  ikkita umumiy so'rov bilan yoziladi; tugmada "Saqlanmoqda..." ko'rinadi.
- Yo'l belgilari bo'limi (297 ta), admin tahriri, Yodlash va Mini-test rejimlari.
- Jarimalar, Shpargalka, Qoidalar, Imtihon markazlari bo'limlari.
- Bosh sahifada "Nazariya" kartochkalari.
- Rasmlar optimizatsiyasi (belgilarning kichik nusxalari, uzoq kesh).
- Natija oynasida shar va konfetti raqamlarni to'smaydigan qilindi.

### Undan oldingi ish (git sanasi 13-noyabr)
- Test sahifalari kengroq, savol matni o'qishga qulayroq.
- 18 va undan ko'p to'g'ri javobda bayram animatsiyasi (sharlar, pastki burchaklardan konfetti).
- "Ikki bosishda tasdiqlash" sozlamasi: birinchi bosish sariq, ikkinchisi belgilaydi.
- Imtihonda variantlar F1, F2, ... (klaviaturada ham ishlaydi).
- 20 tadan kam savolli biletda natija haqiqiy songa nisbatan (3/6).
- Biletlar ro'yxatida oxirgi natija, "Tozalash" va "Hammasini tozalash"
  (`ticket_results` jadvali).

### Oktyabr
- Telegram bot orqali kirish, saytdan Google kirish olib tashlandi.
- Sayt tezlashtirildi (kesh, yengil ro'yxatlar, moslashuvchan rasmlar).
- Profil ismini tahrirlash, admin panelda timeout va qayta urinish, botda reklama yuborish.

## 4. Serverdagi holat

2026-12-19 da tekshirildi: `https://api.topshirdi.uz/health` javob beryapti, yo'l belgilari API si
mavjud, `/app` bosh sahifasida Nazariya va Imtihon markazlari kartochkalari bor. Ya'ni serverda
yangi versiya turibdi. Har bir funksiyani serverda alohida sinab chiqilmagan.

## 5. Lokal ishga tushirish

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

Muhim ogohlantirishlar:
- `frontend/.env.local` **production API** ga (`https://api.topshirdi.uz`) qaragan. Shunday ishga
  tushirilsa, lokal sayt haqiqiy ma'lumotlar bilan ishlaydi (admin amallari ham).
- Backend ishga tushganda bazada jadvallarni o'zgartiradi. Sinov uchun alohida baza ishlat.

To'liq lokal sinov (ikki alohida terminalda; `<user>` o'rniga Postgres foydalanuvchisi):

```bash
createdb avtotest_test
cd backend && PORT=4100 AUTH_JWT_SECRET=localtest-secret ALLOWED_ORIGINS=http://localhost:3200 DATABASE_URL="postgresql://<user>@localhost/avtotest_test" node server.js
```

```bash
cd frontend && AUTH_JWT_SECRET=localtest-secret BACKEND_URL=http://localhost:4100 NEXT_PUBLIC_BACKEND_URL=http://localhost:4100 npx next dev -p 3200
```

Admin paroli `ADMIN_PASSWORD` env o'zgaruvchisidan olinadi (kamida 10 belgi); lokal sinovda backend
buyrug'iga shuni qo'shing. Admin telefoni `backend/db.js` da. Yo'l belgilari va R2 rasmlari
uchun R2 kalitlari kerak bo'ladi. TypeScript tekshiruvi (`frontend/` ichida):
`npx tsc --noEmit -p . --ignoreDeprecations 6.0`

## 6. Ishlash qoidalari

1. **Eski mobil ilova versiyalari buzilmasin.** Backend o'zgarishlari faqat qo'shimcha bo'lsin.
2. Avval qil, lokalda tekshir, commit qil. **Push faqat egasi "Push qil" desa.**
3. Sayt/backend: `main` ga push, keyin serverda `./deploy.sh`.
4. Mobil: ish `feat/telegram-login` shoxida (`main` undan 19 commit orqada).
   Push: `git push origin feat/telegram-login`.
5. `.env` fayllarini commit qilma, kalit va tokenlarni chatga yozma.
6. Egasi bilan o'zbek tilida gaplash.

## 7. Ochiq qolgan ishlar

- Mobil ilovada Nazariya bo'limlari (Qoidalar, Yo'l belgilari, Jarimalar, Shpargalka,
  Markazlar) uchun ekran yo'q.
- "Xatolarim" sahifasida variantlar hali A/B/C.
- To'liq bo'lmagan biletda 7–20 bo'sh savol tugmalari ko'rinib turadi.
- 67-biletda 20 tadan 6 ta savol kiritilgan; rasmlarini egasi qo'shishi kerak edi (tekshirilmagan).
