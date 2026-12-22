# Test Platforma — GitHub va Domen orqali ishga tushirish qo'llanmasi

> [!IMPORTANT]
> **GitHub Pages** faqat statik HTML/CSS/JS fayllarni joylashtira oladi. Bu loyihada esa **Node.js (Express) backend**, **SQLite ma'lumotlar bazasi**, **PDF import**, **rasm yuklash** va **sertifikatlar** mavjud. Shuning uchun to'g'ri yo'l:
> **GitHub repository → Bulutli hosting (Render / Railway / VPS) → Bepul HTTPS domen yoki shaxsiy `.uz` / `.com` domen.**

---

## 1-qadam: Loyihani GitHub-ga yuklash

1. [https://github.com/new](https://github.com/new) sahifasiga kiring.
2. Repository nomini yozing (masalan: `test-platforma`).
3. **Private** (tavsiya etiladi) yoki **Public** tanlang.
4. **"Initialize this repository with a README"** belgisini qo'ymang (loyihada Git allaqachon tayyor).
5. **"Create repository"** tugmasini bosing.
6. Loyiha papkasida terminal (PowerShell) ochib, GitHub bergan manzil bilan quyidagi buyruqlarni ishga tushiring:

```powershell
git remote add origin https://github.com/<SIZNING_USERNAME>/test-platforma.git
git push -u origin main
```

> Xavfsizlik uchun `backend/.env`, `backend/data/platform.db*`, `node_modules/` va foydalanuvchilar yuklagan rasmlar `.gitignore` orqali GitHub-ga **yuklanmaydi**. Faqat `tarix-q17-xarita.svg` va `tarix-q20-venn.svg` chizmalari repository ichida saqlanadi.

---

## 2-qadam: Render.com orqali bepul domen olish (Eng oson yo'l)

Loyiha ildizida tayyor `render.yaml` fayli yaratilgan.

1. [https://render.com](https://render.com) saytiga **GitHub bilan kiring**.
2. **New +** → **Blueprint** tugmasini bosing.
3. GitHub-dagi `test-platforma` repositoryingizni tanlang.
4. `render.yaml` avtomatik o'qiladi. **`SUPERADMIN_PASSWORD`** maydoniga o'zingiz uchun kuchli parol kiriting.
5. **Apply** tugmasini bosing.
6. 2–4 daqiqada frontend va backend yig'ilib, sizga bepul HTTPS domen beriladi:
   ```text
   https://test-platforma-xxxx.onrender.com
   ```
7. Kirish manzillari:
   - O'quvchilar uchun: `https://sizning-domeningiz/login`
   - Admin panel uchun: `https://sizning-domeningiz/admin/login`

> [!NOTE]
> Yangi serverda SQLite bazasi bo'sh bo'lganda tizim **avtomatik ravishda** Superadmin hisobini, namuna testni va **400 talik Tarix — Milliy Sertifikat** bazasini yaratadi. Mavjud bazada esa hech narsa o'chirilmaydi yoki ustiga yozilmaydi.

> [!WARNING]
> **Render bepul (Free) tarifi:** Server uxlab qolishi (sleep) va qayta ishga tushganda diskdagi SQLite/rasmlar tozalanishi mumkin. Doimiy foydalanuvchilar va natijalarni saqlash uchun **Persistent Disk** qo'shing (yoki **Railway** / **VPS** ishlating) va `DB_PATH` ni disk papkasiga (masalan `/data/platform.db`) yo'naltiring.

---

## 3-qadam: Muqobil variantlar (Railway yoki VPS)

### Railway (Docker bilan)
1. [https://railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**.
2. Loyihada tayyor `Dockerfile` bor — Railway avtomatik build qiladi.
3. **Variables** bo'limiga quyidagilarni qo'shing:
   - `JWT_SECRET` — uzun tasodifiy kalit
   - `SUPERADMIN_NAME`, `SUPERADMIN_USERNAME`, `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD`
   - `DB_PATH=/data/platform.db`
4. **Volumes** bo'limidan `/data` nomli persistent volume ulang — shunda baza o'chib ketmaydi.
5. **Settings → Networking → Generate Domain** tugmasini bosib bepul HTTPS domen oling.

### Shaxsiy VPS (Ubuntu + Docker / PM2)
```bash
git clone https://github.com/<SIZNING_USERNAME>/test-platforma.git
cd test-platforma
cp backend/.env.example backend/.env
nano backend/.env   # JWT_SECRET va SUPERADMIN_PASSWORD ni o'zgartiring!
docker build -t test-platforma .
docker run -d --name test-platforma -p 5000:5000 --env-file backend/.env \
  -v $(pwd)/backend/data:/app/backend/data \
  -v $(pwd)/backend/uploads:/app/backend/uploads \
  --restart unless-stopped test-platforma
```
Keyin Nginx + Certbot (`https`) orqali domeningizni `http://127.0.0.1:5000` ga yo'naltiring.

---

## 4-qadam: Shaxsiy domen ulash (`.uz` / `.com`)

1. Domen sotib olgan provayderingiz (masalan `cctld.uz` / `eskiz.uz` / `namecheap.com`) DNS sozlamalariga kiring.
2. Render/Railway **Settings → Custom Domains** bo'limiga domeningizni yozing (masalan `test.sizningdomen.uz` yoki `sizningdomen.uz`).
3. Hosting bergan `CNAME` yoki `A` yozuvini DNS panelingizga qo'shing.
4. SSL (`https://`) sertifikati avtomatik yoqiladi.

---

## Muhim muhit o'zgaruvchilari (`backend/.env.example`)

| O'zgaruvchi | Tavsif |
|---|---|
| `PORT` | Server porti (standart `5000`, bulut hostinglar o'zi beradi) |
| `JWT_SECRET` | Token imzolash kaliti (productionda albatta kuchli tasodifiy qiymat!) |
| `JWT_EXPIRES_IN` | Sessiya muddati (standart `7d`) |
| `DB_PATH` | SQLite baza manzili (ixtiyoriy) |
| `SUPERADMIN_NAME` | Boshlang'ich superadmin F.I.O |
| `SUPERADMIN_USERNAME` | Boshlang'ich superadmin login |
| `SUPERADMIN_EMAIL` | Boshlang'ich superadmin email |
| `SUPERADMIN_PASSWORD` | Boshlang'ich superadmin paroli (kuchli parol qo'ying!) |
