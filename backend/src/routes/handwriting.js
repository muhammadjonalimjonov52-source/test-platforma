import express from 'express';
import { getDb } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';
import { getAiConfig } from '../services/aiService.js';

const router = express.Router();
router.use(authenticate);

const VALID_STYLES = new Set(['classic', 'student', 'neat', 'compact', 'free']);
const VALID_PAPERS = new Set(['grid', 'lined', 'plain', 'cream']);
const VALID_INKS = new Set(['blue', 'navy', 'black']);

function cleanStyle(val) {
  return VALID_STYLES.has(val) ? val : 'classic';
}

function cleanPaper(val) {
  return VALID_PAPERS.has(val) ? val : 'grid';
}

function cleanInk(val) {
  return VALID_INKS.has(val) ? val : 'blue';
}

function stripMarkdownArtifacts(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-z]*\n?/gi, '').replace(/```/g, ''))
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '— ')
    .replace(/\*/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function buildFallbackKonspekt({ subject, topic, pageCount, studentName, groupName, language }) {
  const today = new Date().toLocaleDateString('uz-UZ');
  const headerLines = [];
  if (subject) headerLines.push(`Fan: ${subject}`);
  if (studentName) headerLines.push(`Talaba: ${studentName}`);
  if (groupName) headerLines.push(`Guruh: ${groupName}`);
  headerLines.push(`Sana: ${today}`);

  if (language === 'ru') {
    return [
      ...headerLines,
      '',
      `Тема: ${topic}`,
      '',
      `1. Введение и основное понятие.`,
      `Тема «${topic}» относится к числу ключевых разделов курса${subject ? ` «${subject}»` : ''}. Изучение данной темы позволяет систематизировать теоретические знания и применять их на практике при решении учебных задач.`,
      '',
      `2. Основные положения.`,
      `— Определение объекта изучения и его главных свойств.`,
      `— Связь основных понятий между собой и закономерности их проявления.`,
      `— Классификация основных видов и форм по существенным признакам.`,
      '',
      pageCount >= 2
        ? [
            `3. Практическое значение.`,
            `При выполнении самостоятельных и лабораторных работ необходимо опираться на базовые формулы и правила, правильно выделять условия задачи и последовательно записывать решение.`,
            '',
            `Вывод: усвоение темы «${topic}» формирует прочную основу для изучения последующих разделов предмета.`
          ].join('\n')
        : `Вывод: тема «${topic}» является важной частью учебной программы и требует внимательного изучения.`
    ].join('\n');
  }

  const isCyr = language === 'uz_cyrillic';
  if (isCyr) {
    return [
      ...headerLines,
      '',
      `Мавзу: ${topic}`,
      '',
      `1. Кириш ва асосий тушунча.`,
      `«${topic}» мавзуси${subject ? ` ${subject} фанининг` : ''} муҳим бўлимларидан бири ҳисобланади. Ушбу мавзу орқали назарий билимларни мустаҳкамлаш ва уларни амалиётда қўллаш кўникмаси шаклланади.`,
      '',
      `2. Асосий қоидалар ва турлари.`,
      `— Ўрганилаётган объектнинг моҳияти ва асосий хусусиятлари.`,
      `— Тушунчалар ўртасидаги ўзаро боғлиқлик ва қонуниятлар.`,
      `— Муҳим белгиларига кўра турларга ажратиш ва таҳлил қилиш.`,
      '',
      `Хулоса: «${topic}» мавзусини пухта ўзлаштириш кейинги дарслар учун мустаҳкам асос бўлиб хизмат қилади.`
    ].join('\n');
  }

  const extra =
    pageCount >= 2
      ? [
          '',
          `3. Amaliy ahamiyati va qo‘llanilishi.`,
          `Ushbu mavzu bo‘yicha topshiriqlarni bajarishda asosiy ta’riflar, qoidalar va formulalarga tayangan holda ketma-ket tahlil olib borish muhimdir. Nazariy bilimlarni misollar bilan mustahkamlash natijasida mavzu yaxshiroq esda qoladi.`,
          '',
          `4. Muhim eslatmalar.`,
          `— Asosiy atama va tushunchalarni aniq yodda tutish lozim.`,
          `— Misol va masalalarni bosqichma-bosqich yechish xatoliklarni kamaytiradi.`,
          `— Dars yakunida o‘zlashtirilgan bilimlarni qisqa xulosa bilan tekshirib borish foydali.`
        ]
      : [];

  return [
    ...headerLines,
    '',
    `Mavzu: ${topic}`,
    '',
    `1. Kirish va asosiy tushuncha.`,
    `«${topic}» mavzusi${subject ? ` ${subject} fanining` : ''} muhim bo‘limlaridan biri hisoblanadi. Ushbu mavzuni o‘rganish orqali talaba nazariy bilimlarni tizimlashtiradi va ularni amaliyotda to‘g‘ri qo‘llashni o‘rganadi.`,
    '',
    `2. Asosiy qoidalar va jihatlar.`,
    `— O‘rganilayotgan jarayon yoki obyektning mohiyati va asosiy xususiyatlari.`,
    `— Muhim tushunchalar o‘rtasidagi o‘zaro bog‘liqlik va qonuniyatlar.`,
    `— Mavzuga oid asosiy tur va ko‘rinishlarni taqqoslash hamda tahlil qilish.`,
    ...extra,
    '',
    `Xulosa: «${topic}» mavzusini puxta o‘zlashtirish keyingi bo‘limlarni tushunish va amaliy vazifalarni muvaffaqiyatli bajarish uchun mustahkam asos bo‘ladi.`
  ].join('\n');
}

async function generateWithGemini(db, opts) {
  const cfg = getAiConfig(db);
  if (cfg.effectiveProvider !== 'gemini' || !cfg.apiKey) {
    return null;
  }

  const wordTargets = {
    1: '130–160 so‘z (taxminan 1 ta A4/daftar beti)',
    2: '260–320 so‘z (taxminan 2 ta daftar beti)',
    3: '410–480 so‘z (taxminan 3 ta daftar beti)'
  };
  const langLabel =
    opts.language === 'uz_cyrillic'
      ? "O'zbek tili (KIRILL alifbosida!)"
      : opts.language === 'ru'
        ? 'Rus tili (Русский язык)'
        : "O'zbek tili (LOTIN alifbosida, to'g'ri o‘, g‘, ’ belgilari bilan)";

  const headerHints = [];
  if (opts.subject) headerHints.push(`Fan: ${opts.subject}`);
  if (opts.studentName) headerHints.push(`Talaba: ${opts.studentName}`);
  if (opts.groupName) headerHints.push(`Guruh: ${opts.groupName}`);
  const today = new Date().toLocaleDateString('uz-UZ');
  headerHints.push(`Sana: ${today}`);

  const prompt = [
    `Siz oliy ta'lim (OTM) talabasiga darsdan qolgan mavzusi bo'yicha daftarga qo'l yozmada ko'chirish / atrabotka yopish uchun tayyor KONSPEKT yozib beruvchi yordamchisiz.`,
    `Til: ${langLabel}.`,
    `Hajm: ${wordTargets[opts.pageCount] || wordTargets[1]}.`,
    '',
    `QAT'IY FORMAT TALABLARI:`,
    `- Hech qanday Markdown belgilarini ISHLATMANG (**, ##, *, __, backtick, jadval chiziqlari |---| bo'lmasin!).`,
    `- Faqat haqiqiy talaba daftaridagi oddiy toza matn ko'rinishida yozing.`,
    `- Boshida qisqa sarlavha qatori va mavzu nomi bo'lsin.`,
    headerHints.length > 0 ? `- Eng tepasiga quyidagi ma'lumotlarni alohida qatorlarda yozing:\n${headerHints.join('\n')}` : '',
    `- Matnni raqamlangan bo'limlar (1., 2., 3.), qisqa xatboshilar, aniq ta'riflar, oddiy Unicode formulalar (masalan: ≤, ≥, ², ³, √, →, ≠) va 1–2 ta hayotiy/o'quv misol bilan tuzing.`,
    `- Oxirida qisqa «Xulosa:» (yoki mos tilda) bilan yakunlang.`,
    opts.extraInstructions ? `\nTalabaning qo'shimcha ko'rsatmasi: ${opts.extraInstructions}` : '',
    '',
    `Fan: ${opts.subject || 'Umumiy fan'}`,
    `Qoldirilgan dars mavzusi: ${opts.topic}`,
    '',
    `Faqat daftarga yoziladigan konspekt matnini qaytaring (boshida va oxirida ortiqcha tushuntirishsiz).`
  ]
    .filter(Boolean)
    .join('\n');

  const maxTokens = opts.pageCount === 3 ? 1800 : opts.pageCount === 2 ? 1200 : 750;
  const candidates = [
    ...new Set(
      [
        cfg.model,
        'gemini-3-flash-preview',
        'gemini-3.5-flash-lite',
        'gemini-3.1-flash-lite',
        'gemini-flash-latest'
      ].filter(Boolean)
    )
  ];

  for (const model of candidates) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': cfg.apiKey
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: maxTokens
          }
        }),
        signal: AbortSignal.timeout(25000)
      });
      if (!res.ok) {
        if (res.status === 404 || res.status === 429 || res.status === 503) continue;
        break;
      }
      const data = await res.json();
      const raw = (data?.candidates?.[0]?.content?.parts || [])
        .map((p) => p.text || '')
        .join('')
        .trim();
      const cleaned = stripMarkdownArtifacts(raw);
      if (cleaned.length >= 60) {
        return { text: cleaned, model };
      }
    } catch {
      continue;
    }
  }
  return null;
}

// List current user's saved handwriting notes
router.get('/notes', (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, user_id, subject, topic, content, style_id, paper_type, ink_color, created_at
       FROM handwriting_notes
       WHERE user_id = ?
       ORDER BY id DESC
       LIMIT 30`
    )
    .all(req.user.id);
  return res.json({ notes: rows });
});

// Generate a new university atrabotka konspekt with Gemini AI and save to DB
router.post('/generate', async (req, res) => {
  const subject = String(req.body.subject || '').trim().slice(0, 120);
  const topic = String(req.body.topic || '').trim().slice(0, 260);
  const rawPages = Number(req.body.page_count || 1);
  const pageCount = [1, 2, 3].includes(rawPages) ? rawPages : 1;
  const studentName = String(req.body.student_name || '').trim().slice(0, 120);
  const groupName = String(req.body.group_name || '').trim().slice(0, 80);
  const extraInstructions = String(req.body.extra_instructions || '').trim().slice(0, 400);
  const rawLang = String(req.body.language || 'uz_latin').trim();
  const language = ['uz_latin', 'uz_cyrillic', 'ru'].includes(rawLang) ? rawLang : 'uz_latin';
  const styleId = cleanStyle(req.body.style_id);
  const paperType = cleanPaper(req.body.paper_type);
  const inkColor = cleanInk(req.body.ink_color);

  if (!topic || topic.length < 3) {
    return res
      .status(400)
      .json({ error: "Qoldirilgan dars mavzusini kiriting (kamida 3 ta belgi)" });
  }

  const db = getDb();
  const aiResult = await generateWithGemini(db, {
    subject,
    topic,
    pageCount,
    studentName,
    groupName,
    extraInstructions,
    language
  });

  const content = aiResult
    ? aiResult.text
    : buildFallbackKonspekt({
        subject,
        topic,
        pageCount,
        studentName,
        groupName,
        language
      });

  const info = db
    .prepare(
      `INSERT INTO handwriting_notes (user_id, subject, topic, content, style_id, paper_type, ink_color)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(req.user.id, subject, topic, content, styleId, paperType, inkColor);

  const note = db
    .prepare('SELECT * FROM handwriting_notes WHERE id = ?')
    .get(Number(info.lastInsertRowid));

  return res.status(201).json({
    note,
    provider_used: aiResult ? aiResult.model : 'template'
  });
});

// Save a manually edited note
router.post('/notes', (req, res) => {
  const subject = String(req.body.subject || '').trim().slice(0, 120);
  const topic = String(req.body.topic || "Qo'l yozma konspekt").trim().slice(0, 260);
  const content = stripMarkdownArtifacts(req.body.content || '').slice(0, 12000);
  const styleId = cleanStyle(req.body.style_id);
  const paperType = cleanPaper(req.body.paper_type);
  const inkColor = cleanInk(req.body.ink_color);

  if (!content || content.length < 5) {
    return res.status(400).json({ error: "Saqlash uchun matn bo'sh bo'lmasligi kerak" });
  }

  const db = getDb();
  const info = db
    .prepare(
      `INSERT INTO handwriting_notes (user_id, subject, topic, content, style_id, paper_type, ink_color)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(req.user.id, subject, topic, content, styleId, paperType, inkColor);

  const note = db
    .prepare('SELECT * FROM handwriting_notes WHERE id = ?')
    .get(Number(info.lastInsertRowid));

  return res.status(201).json({ note });
});

// Delete a saved note
router.delete('/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const note = db.prepare('SELECT id, user_id FROM handwriting_notes WHERE id = ?').get(id);
  if (!note) {
    return res.status(404).json({ error: 'Konspekt topilmadi' });
  }
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(note.user_id) !== Number(req.user.id) && !isManager) {
    return res.status(403).json({ error: "Bu konspektni o'chirish huquqingiz yo'q" });
  }
  db.prepare('DELETE FROM handwriting_notes WHERE id = ?').run(id);
  return res.json({ success: true });
});

export default router;
