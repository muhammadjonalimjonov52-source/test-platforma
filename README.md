# Test Platforma (Frontend + Backend)

To'liq funksional onlayn test platformasi: **React (Vite)** frontend va **Node.js (Express + SQLite)** backend.

## Asosiy imkoniyatlar

- **Kirish (Login) va Ro'yxatdan o'tish (Registratsiya):** o'quvchilar uchun alohida toza kirish sahifasi (`http://localhost:5000/login`).
- **Alohida Admin / Superadmin paneli:** yopiq kirish oynasi (`http://localhost:5000/admin/login`) va alohida boshqaruv paneli (`http://localhost:5000/admin`). Standart kirish oynasida superadmin ma'lumotlari ko'rsatilmaydi.
- **Superadmin boshqaruv paneli**: barcha foydalanuvchilar ro'yxati, qidirish, filtrlash, yangi `superadmin` / `admin` / `student` yaratish, rollarni o'zgartirish, bloklash/faollashtirish, parolni yangilash va o'chirish (o'zini yoki oxirgi faol superadminni o'chirish/bloklashdan himoyalangan).
- **Test savollari va variantlarini 3 xil usulda joylashtirish**:
  1. **PDF fayl orqali** (drag-and-drop yuklash, avtomatik ajratish, ogohlantirishlar va tahrirlash oynasi).
  2. **Dastur kodi bilan** (`JSON`, `JavaScript` massiv/ob'ekt yoki `Matn shabloni`).
  3. **Qo'lda kiritish va tahrirlash** (har bir savolda ixtiyoriy **rasm yuklash / URL**, kod parchasi, ball va izoh).
- **Test topshirish oynasi**: taymer, progress bar, savollar xaritasi, vaqt tugaganda avtomatik yuborish. To'g'ri javoblar frontendga yuborilmaydi — baholash faqat serverda bajariladi.
- **Natijalar va tahlil**: foizli diagramma, o'tdi/o'tmadi holati, har bir savol bo'yicha izohli tahlil va CSV eksport (admin/superadmin uchun).
- **Avtomatik sertifikat tizimi**: testdan muvaffaqiyatli o'tgan har bir foydalanuvchiga noyob kodli (`CERT-YYYY-XXXXXXXX`) sertifikat avtomatik beriladi. **PNG rasm** va **PDF / Chop etish** ko'rinishida yuklab olish, shuningdek `http://localhost:5000/verify` sahifasida kod orqali haqiqiyligini ommaviy tekshirish mumkin.
- **Test xavfsizligi (Anti-Cheat) sozlamalari**: har bir test uchun admin tomonidan alohida sozlanadi — nusxa olishni taqiqlash (Copy/Paste/o'ng tugma/matn belgilash bloklanadi), skrinshot himoyasi (`PrintScreen` yoki fokus yo'qolganda qora ekran va suv belgisi, chop etishda qora sahifa), hamda **3 marta oyna/tab almashtirish nazorati** (1-marta ogohlantirish, 2-marta past ko'rsatkichli jarima, 3-marta avtomatik yakunlash va past ko'rsatkich, sertifikat berilmaydi).

## Papka tuzilishi

```text
test platforma/
├── backend/
│   ├── .env                 # Server va standart superadmin sozlamalari
│   ├── package.json
│   └── src/
│       ├── config/env.js
│       ├── db/              # schema.sql va database.js (node:sqlite)
│       ├── middleware/      # JWT va rollar tekshiruvi
│       ├── routes/          # auth, users, tests, attempts, stats
│       ├── services/        # questionTextParser, pdfParser, codeParser
│       └── server.js
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── api/client.js
│       ├── context/AuthContext.jsx
│       ├── components/
│       ├── pages/
│       └── styles/index.css
└── package.json
```

## O'rnatish va ishga tushirish

> **Talab:** Node.js 22.5+ LTS (o'rnatilgan `node:sqlite` modulini ishlatadi).
> **Muhim:** `frontend/index.html` faylini **VS Code Live Server (`127.0.0.1:5500`)** orqali ochmang — u React JSX va backend API'ni ishga tushira olmaydi, natijada bo'sh oq ekran chiqadi.

### Tezkor ishga tushirish (Tavsiya etiladi)
Loyiha papkasidagi **`start.bat`** faylini ikki marta bosing — u avtomatik serverni ishga tushirib, brauzerda `http://localhost:5000` manzilini ochadi.

### 1. Bog'liqliklarni o'rnatish
```powershell
npm.cmd --prefix backend install
npm.cmd --prefix frontend install
```

### 2. Development rejimida ishga tushirish (2 ta terminalda)
```powershell
# 1-terminal: Backend (http://localhost:5000)
npm.cmd run dev:backend

# 2-terminal: Frontend (http://localhost:5173)
npm.cmd run dev:frontend
```

### 3. Production (bitta portda: http://localhost:5000)
```powershell
npm.cmd run build
npm.cmd start
```

## Standart Superadmin ma'lumotlari

Tizim ilk bor ishga tushganda avtomatik ravishda quyidagi **Superadmin** hisobi va 1 ta namuna test yaratiladi (`backend/.env` orqali o'zgartirish mumkin):

- **Username:** `superadmin`
- **Email:** `superadmin@testplatform.uz`
- **Parol:** `SuperAdmin123!`

## Test yuklash formatlari

### 1. JSON formati
```json
{
  "title": "JavaScript Asoslari",
  "category": "Dasturlash",
  "time_limit_minutes": 20,
  "pass_percentage": 60,
  "questions": [
    {
      "question": "Massiv oxiriga element qo'shish metodi qaysi?",
      "code": "const arr = [1, 2];",
      "options": ["push()", "pop()", "shift()", "slice()"],
      "answer": "A",
      "explanation": "push() metodi massiv oxiriga element qo'shadi.",
      "points": 1
    }
  ]
}
```

### 2. JavaScript / Kod formati
```js
const questions = [
  {
    question: "React-da state yaratish hooki?",
    options: ["useEffect", "useState", "useMemo", "useRef"],
    correct: 1
  }
];
```

### 3. Matn shabloni va PDF formati
```text
1. O'zbekistonning poytaxti qaysi shahar?
A) Samarqand
B) Buxoro
C) Toshkent
D) Xiva
Javob: C
Izoh: Toshkent 1930-yildan beri poytaxt.

2. HTML nima uchun ishlatiladi?
A) Ma'lumotlar bazasi
*B) Veb-sahifa tuzilmasini yaratish
C) Rasm chizish
D) Tarmoq boshqaruvi
```

Yoki hujjat oxirida umumiy kalit ko'rinishida:
```text
Javoblar:
1-C, 2-B
```
