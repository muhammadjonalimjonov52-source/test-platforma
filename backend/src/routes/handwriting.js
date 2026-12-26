import express from 'express';
import multer from 'multer';
import { getDb } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';
import { getAiConfig, gatherOnlineSources } from '../services/aiService.js';
import { extractTextFromUploadedFile } from '../services/documentTextExtractor.js';

const router = express.Router();
router.use(authenticate);

const docUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }
});

const VALID_STYLES = new Set(['classic', 'student', 'neat', 'modern', 'free']);
const VALID_PAPERS = new Set(['grid', 'lined', 'plain', 'cream']);
const VALID_INKS = new Set(['blue', 'navy', 'black']);

// Realistic handwritten 2-grid-square notebook page holds ~115-135 words (~18 lines)
const WORDS_PER_PAGE = 130;

function cleanStyle(val) {
  return VALID_STYLES.has(val) ? val : 'classic';
}

function cleanPaper(val) {
  return VALID_PAPERS.has(val) ? val : 'grid';
}

function cleanInk(val) {
  return VALID_INKS.has(val) ? val : 'blue';
}

function clampPageCount(raw) {
  const n = Math.floor(Number(raw || 1));
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(30, n));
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

function formatHeaderLines({ subject, topic, studentName, groupName, language }) {
  const today = new Date().toLocaleDateString('uz-UZ');
  const lines = [];
  if (language === 'ru') {
    if (subject) lines.push(`Предмет: ${subject}`);
    if (studentName) lines.push(`Студент: ${studentName}`);
    if (groupName) lines.push(`Группа: ${groupName}`);
    lines.push(`Дата: ${today}`);
    lines.push('');
    lines.push(topic ? `Тема: ${topic}` : 'Конспект');
  } else if (language === 'uz_cyrillic') {
    if (subject) lines.push(`Фан: ${subject}`);
    if (studentName) lines.push(`Талаба: ${studentName}`);
    if (groupName) lines.push(`Гуруҳ: ${groupName}`);
    lines.push(`Сана: ${today}`);
    lines.push('');
    lines.push(topic ? `Мавзу: ${topic}` : 'Конспект');
  } else {
    if (subject) lines.push(`Fan: ${subject}`);
    if (studentName) lines.push(`Talaba: ${studentName}`);
    if (groupName) lines.push(`Guruh: ${groupName}`);
    lines.push(`Sana: ${today}`);
    lines.push('');
    lines.push(topic ? `Mavzu: ${topic}` : 'Konspekt');
  }
  return lines.join('\n');
}

function buildDefaultOutline(topic, numChapters, language) {
  const uz = [
    'Kirish va mavzuning dolzarbligi',
    'Tarixiy rivojlanish va shakllanish bosqichlari',
    'Asosiy tushunchalar, atamalar va ta’riflar',
    'Nazariy asoslar va asosiy qonuniyatlar',
    'Tasnif, tuzilish va asosiy turlar',
    'Asosiy yondashuvlar va olimlar qarashlari',
    'Formulalar, usullar va tahlil mexanizmlari',
    'Amaliy misollar va masalalar tahlili',
    'Zamonaviy hayot va texnologiyalarda qo‘llanilishi',
    'Dolzarb muammolar, bahslar va yechimlar'
  ];
  const cyr = [
    'Кириш ва мавзунинг долзарблиги',
    'Тарихий ривожланиш ва шаклланиш босқичлари',
    'Асосий тушунчалар, атамалар ва таърифлар',
    'Назарий асослар ва асосий қонуниятлар',
    'Тасниф, тузилиш ва асосий турлар',
    'Асосий ёндашувлар ва олимлар қарашлари',
    'Формулалар, усуллар ва таҳлил механизмлари',
    'Амалий мисоллар ва масалалар таҳлили',
    'Замонавий ҳаёт ва технологияларда қўлланилиши',
    'Долзарб муаммолар, баҳслар ва ечимлар'
  ];
  const ru = [
    'Введение и актуальность темы',
    'Историческое развитие и этапы становления',
    'Основные понятия, термины и определения',
    'Теоретические основы и закономерности',
    'Классификация, структура и виды',
    'Основные подходы и взгляды исследователей',
    'Методы, формулы и механизмы анализа',
    'Практические примеры и разбор задач',
    'Применение в современной науке и практике',
    'Актуальные проблемы и пути решения'
  ];
  const list = language === 'ru' ? ru : language === 'uz_cyrillic' ? cyr : uz;
  const out = [];
  for (let i = 0; i < numChapters; i++) {
    out.push(list[i % list.length]);
  }
  if (numChapters >= 2) {
    out[numChapters - 1] =
      language === 'ru'
        ? 'Заключение, выводы и контрольные вопросы'
        : language === 'uz_cyrillic'
          ? 'Хулоса ва назорат саволлари'
          : 'Xulosa va takrorlash uchun nazorat savollari';
  }
  return out;
}

function buildFallbackKonspekt({ subject, topic, pageCount, studentName, groupName, language, sources }) {
  const header = formatHeaderLines({ subject, topic, studentName, groupName, language });
  const numSections = Math.max(1, Math.min(pageCount, Math.ceil(pageCount * 1.0)));
  const outline = buildDefaultOutline(topic, numSections, language);

  const sourceHint =
    Array.isArray(sources) && sources.length > 0
      ? sources.map((s) => `— ${s.title}: ${s.snippet.slice(0, 220)}`).join('\n')
      : '';

  const sections = outline.map((secTitle, idx) => {
    const num = idx + 1;
    if (language === 'ru') {
      return [
        `${num}. ${secTitle}`,
        `В рамках темы «${topic}»${subject ? ` по предмету «${subject}»` : ''} раздел «${secTitle}» раскрывает ключевые теоретические положения и взаимосвязи изучаемого материала.`,
        `— Определение главных признаков и свойств объекта исследования.`,
        `— Последовательный анализ причин, следствий и практических примеров.`,
        `— Сопоставление понятий и закрепление выводов для успешного выполнения отработки.`,
        num === 1 && sourceHint ? sourceHint : ''
      ]
        .filter(Boolean)
        .join('\n');
    }
    if (language === 'uz_cyrillic') {
      return [
        `${num}. ${secTitle}`,
        `«${topic}» мавзуси доирасида${subject ? ` ${subject} фанидан` : ''} «${secTitle}» бўлими назарий асослар, муҳим қонуниятлар ва амалий хулосаларни ёритади.`,
        `— Ўрганилаётган тушунчанинг моҳияти ва асосий хусусиятлари.`,
        `— Қоидаларни мисоллар ва машқлар орқали мустаҳкамлаш.`,
        `— Дарс мавзуси бўйича қисқа таҳлил ва хулосалар.`,
        num === 1 && sourceHint ? sourceHint : ''
      ]
        .filter(Boolean)
        .join('\n');
    }
    return [
      `${num}. ${secTitle}`,
      `«${topic}» mavzusi doirasida${subject ? ` ${subject} fanidan` : ''} «${secTitle}» bo‘limi asosiy nazariy tushunchalar, ularning o‘zaro bog‘liqligi hamda amaliy ahamiyatini tizimli ravishda yoritib beradi.`,
      `— O‘rganilayotgan masala va jarayonlarning mohiyati, muhim belgilari hamda asosiy qonuniyatlari aniqlanadi.`,
      `— Nazariy qoidalar hayotiy va o‘quv misollar yordamida bosqichma-bosqich tahlil qilinib, daftarga qisqa va tushunarli tarzda qayd etiladi.`,
      `— Ushbu bo‘lim bo‘yicha asosiy atama va xulosalarni eslab qolish atrabotkani muvaffaqiyatli topshirishga xizmat qiladi.`,
      num === 1 && sourceHint ? sourceHint : ''
    ]
      .filter(Boolean)
      .join('\n');
  });

  const closing =
    language === 'ru'
      ? `Вывод: изучение темы «${topic}» формирует целостное представление о разделе и служит прочной базой для дальнейшего освоения курса.`
      : language === 'uz_cyrillic'
        ? `Хулоса: «${topic}» мавзусини пухта ўзлаштириш кейинги мавзуларни тушуниш учун мустаҳкам асос бўлиб хизмат қилади.`
        : `Xulosa: «${topic}» mavzusini to‘liq o‘zlashtirish va konspektda keltirilgan qoidalarni amaliyotda qo‘llash keyingi mavzular uchun mustahkam asos yaratadi.`;

  return [header, '', ...sections, '', closing].join('\n\n');
}

async function callGeminiPlain(cfg, prompt, maxOutputTokens, temperature = 0.45) {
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
    const isFlash3 = model.includes('gemini-3');
    const bodyBase = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        maxOutputTokens
      }
    };

    const attempts = isFlash3
      ? [
          {
            ...bodyBase,
            generationConfig: {
              ...bodyBase.generationConfig,
              thinkingConfig: { thinkingBudget: 0 }
            }
          },
          bodyBase
        ]
      : [bodyBase];

    for (const payload of attempts) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': cfg.apiKey
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(35000)
        });
        if (!res.ok) {
          if (res.status === 400 && payload.generationConfig?.thinkingConfig) {
            continue;
          }
          if (res.status === 404 || res.status === 429 || res.status === 503) {
            break;
          }
          return null;
        }
        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts || [];
        // Strictly ignore internal thinking parts
        const text = parts
          .filter((p) => !p.thought && typeof p.text === 'string')
          .map((p) => p.text)
          .join('')
          .trim();
        if (text) {
          return { text, model };
        }
      } catch {
        continue;
      }
    }
  }
  return null;
}

function getLangLabel(language) {
  if (language === 'uz_cyrillic') return "O'zbek tili (KIRILL alifbosida!)";
  if (language === 'ru') return 'Rus tili (Русский язык)';
  return "O'zbek tili (LOTIN alifbosida, to'g'ri o‘, g‘, ’ belgilari bilan)";
}

function formatSourcesForPrompt(sources) {
  if (!Array.isArray(sources) || sources.length === 0) return '';
  return [
    '',
    'Internetdan olingan ishonchli manbalar (mazmunini konspektga tabiiy singdiring):',
    ...sources.map((s, idx) => `${idx + 1}. ${s.title}: ${s.snippet.slice(0, 420)}`)
  ].join('\n');
}

async function generateOutlineWithGemini(cfg, { subject, topic, numChapters, language, sources }) {
  const prompt = [
    `Oliy ta'lim (OTM) talabasi uchun "${topic}" (Fan: ${subject || 'Umumiy'}) mavzusida konspekt rejasini tuzing.`,
    `Til: ${getLangLabel(language)}.`,
    `Aniq ${numChapters} ta bir-birini takrorlamaydigan bo'lim sarlavhasini yozing.`,
    `Har bir qatorga bitta sarlavha, raqamsiz va Markdown belgilarisiz. Faqat ${numChapters} ta qator qaytaring.`,
    formatSourcesForPrompt(sources)
  ]
    .filter(Boolean)
    .join('\n');

  const res = await callGeminiPlain(cfg, prompt, 600, 0.3);
  if (!res) return null;
  const lines = stripMarkdownArtifacts(res.text)
    .split('\n')
    .map((l) => l.replace(/^\d+[.)]\s*/, '').replace(/^—\s*/, '').trim())
    .filter((l) => l.length >= 4 && l.length <= 120);
  if (lines.length < Math.min(2, numChapters)) return null;
  return lines.slice(0, numChapters);
}

async function generateKonspektWithGemini(db, opts, sources) {
  const cfg = getAiConfig(db);
  if (cfg.effectiveProvider !== 'gemini' || !cfg.apiKey) {
    return null;
  }

  const header = formatHeaderLines(opts);
  const targetTotalWords = Math.round(opts.pageCount * WORDS_PER_PAGE);
  const langLabel = getLangLabel(opts.language);
  const sourcesBlock = formatSourcesForPrompt(sources);

  // Short konspekt (1-3 pages): single high-quality call
  if (opts.pageCount <= 3) {
    const prompt = [
      `Siz OTM talabasiga darsdan qolgan mavzusi bo'yicha daftarga qo'l yozmada ko'chirish / atrabotka yopish uchun tayyor KONSPEKT yozib beruvchi professional o'qituvchisiz.`,
      `Til: ${langLabel}.`,
      `Maqsadli hajm: taxminan ${targetTotalWords} so'z (kamida ${Math.round(targetTotalWords * 0.85)} so'z, ${opts.pageCount} ta katakli daftar betiga to'la tushadigan qilib).`,
      '',
      `QAT'IY FORMAT:`,
      `- Hech qanday Markdown belgisi bo'lmasin (**, ##, *, __, backtick, |---| ishlatmang!).`,
      `- Faqat oddiy toza matn, raqamlangan bo'limlar (1., 2., 3.), — belgilari, Unicode formulalar (≤, ≥, ², ³, √, →, ≠).`,
      `- Sarlavha/Talaba/Guruh/Sana qatorlarini qayta yozmang (ular avtomatik tepaga qo'yiladi).`,
      `- Mavzuni chuqur, aniq faktlar, olimlar/sanalar/ta'riflar va 1–2 amaliy misol bilan yozing.`,
      `- Oxirida «Xulosa:» bilan yakunlang.`,
      opts.extraInstructions ? `Qo'shimcha ko'rsatma: ${opts.extraInstructions}` : '',
      sourcesBlock,
      '',
      `Fan: ${opts.subject || 'Umumiy fan'}`,
      `Mavzu: ${opts.topic}`
    ]
      .filter(Boolean)
      .join('\n');

    const res = await callGeminiPlain(cfg, prompt, Math.min(2800, opts.pageCount * 850 + 400), 0.45);
    if (!res) return null;
    const cleaned = stripMarkdownArtifacts(res.text);
    if (cleaned.length < 80) return null;
    return { text: `${header}\n\n${cleaned}`, model: res.model };
  }

  // Long konspekt (4-30 pages): structured multi-chapter generation in batches of 2
  const numChapters = Math.min(10, Math.max(2, Math.ceil(opts.pageCount / 3)));
  const wordsPerChapter = Math.round(targetTotalWords / numChapters);
  const aiOutline = await generateOutlineWithGemini(cfg, { ...opts, numChapters, sources });
  const outline =
    aiOutline && aiOutline.length === numChapters
      ? aiOutline
      : buildDefaultOutline(opts.topic, numChapters, opts.language);

  const chapterTexts = new Array(numChapters).fill('');
  let usedModel = '';

  const runChapter = async (idx) => {
    const chTitle = outline[idx];
    const isLast = idx === numChapters - 1;
    const prompt = [
      `Siz OTM talabasi uchun katta (${opts.pageCount} betlik) atrabotka konspektining ${idx + 1}-bo'limini yozmoqdasiz.`,
      `Fan: ${opts.subject || 'Umumiy fan'}. Umumiy mavzu: ${opts.topic}.`,
      `USHBU BO'LIM SARLAVHASI: ${idx + 1}. ${chTitle}`,
      `Til: ${langLabel}.`,
      `Hajm: taxminan ${wordsPerChapter} so'z (kamida ${Math.round(wordsPerChapter * 0.85)} so'z — batafsil, ilmiy, lekin tushunarli tilda yozing).`,
      `Reja konteksti: ${outline.map((t, i) => `${i + 1}) ${t}`).join('; ')}.`,
      `Boshqa bo'limlardagi fikrlarni takrorlamang! Faqat shu ${idx + 1}-bo'limga oid faktlar, tushunchalar, misollar va tahlilni yozing.`,
      isLast ? `Bo'lim oxirida umumiy «Xulosa:» va 3–5 ta nazorat savolini yozing.` : '',
      opts.extraInstructions ? `Qo'shimcha talab: ${opts.extraInstructions}` : '',
      sourcesBlock,
      '',
      `QAT'IY FORMAT: Hech qanday Markdown belgisi (**, ##, *, __, backtick) ishlatmang! Bo'limni «${idx + 1}. ${chTitle}» qatori bilan boshlang.`
    ]
      .filter(Boolean)
      .join('\n');

    const maxTok = Math.min(2600, Math.round(wordsPerChapter * 3.2) + 300);
    const res = await callGeminiPlain(cfg, prompt, maxTok, 0.45);
    if (res) {
      usedModel = res.model;
      chapterTexts[idx] = stripMarkdownArtifacts(res.text);
    } else {
      chapterTexts[idx] = `${idx + 1}. ${chTitle}\nUshbu bo‘limda «${opts.topic}» mavzusining muhim nazariy va amaliy jihatlari yoritiladi.`;
    }
  };

  for (let i = 0; i < numChapters; i += 2) {
    const batch = [runChapter(i)];
    if (i + 1 < numChapters) batch.push(runChapter(i + 1));
    await Promise.all(batch);
  }

  if (!usedModel) return null;
  const fullBody = chapterTexts.filter(Boolean).join('\n\n');
  return { text: `${header}\n\n${fullBody}`, model: usedModel };
}

async function adaptDocumentWithGemini(db, { sourceText, subject, topic, pageCount, studentName, groupName, language }) {
  const cfg = getAiConfig(db);
  if (cfg.effectiveProvider !== 'gemini' || !cfg.apiKey) {
    return null;
  }
  const header = formatHeaderLines({ subject, topic, studentName, groupName, language });
  const targetWords = Math.round(pageCount * WORDS_PER_PAGE);
  const clippedSource = String(sourceText || '').slice(0, 26000);

  const prompt = [
    `Quyida talaba yuklagan hujjat (PDF/Word) matni berilgan. Shu hujjat asosida daftarga qo'l yozmada ko'chirish uchun toza, tartibli KONSPEKT tayyorlang.`,
    `Til: ${getLangLabel(language)}.`,
    `Hajm: taxminan ${targetWords} so'z (${pageCount} ta daftar betiga mos).`,
    `QAT'IY TALAB: Faqat yuklangan hujjatdagi ma'lumotlarga tayaning. Hech qanday Markdown belgilarisiz (**, ##, *, __, backtick) yozing. Raqamlangan bo'limlar, — belgili ro'yxatlar va qisqa xulosa qo'shing.`,
    '',
    `--- HUJJAT MATNI ---`,
    clippedSource
  ].join('\n');

  const maxTok = Math.min(4096, Math.round(targetWords * 3.0) + 400);
  const res = await callGeminiPlain(cfg, prompt, maxTok, 0.3);
  if (!res) return null;
  return { text: `${header}\n\n${stripMarkdownArtifacts(res.text)}`, model: res.model };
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
       LIMIT 40`
    )
    .all(req.user.id);
  return res.json({ notes: rows });
});

// Generate a new university atrabotka konspekt (1-30 pages + online web research + Gemini AI)
router.post('/generate', async (req, res) => {
  const subject = String(req.body.subject || '').trim().slice(0, 120);
  const topic = String(req.body.topic || '').trim().slice(0, 260);
  const pageCount = clampPageCount(req.body.page_count);
  const studentName = String(req.body.student_name || '').trim().slice(0, 120);
  const groupName = String(req.body.group_name || '').trim().slice(0, 80);
  const extraInstructions = String(req.body.extra_instructions || '').trim().slice(0, 400);
  const rawLang = String(req.body.language || 'uz_latin').trim();
  const language = ['uz_latin', 'uz_cyrillic', 'ru'].includes(rawLang) ? rawLang : 'uz_latin';
  const styleId = cleanStyle(req.body.style_id);
  const paperType = cleanPaper(req.body.paper_type);
  const inkColor = cleanInk(req.body.ink_color);
  const useWebSearch = req.body.use_web_search !== false;

  if (!topic || topic.length < 3) {
    return res
      .status(400)
      .json({ error: "Qoldirilgan dars mavzusini kiriting (kamida 3 ta belgi)" });
  }

  let sources = [];
  if (useWebSearch) {
    try {
      const query = subject ? `${subject} ${topic}` : topic;
      sources = await gatherOnlineSources(query, 6);
    } catch {
      sources = [];
    }
  }

  const db = getDb();
  const aiResult = await generateKonspektWithGemini(
    db,
    {
      subject,
      topic,
      pageCount,
      studentName,
      groupName,
      extraInstructions,
      language
    },
    sources
  );

  const content = aiResult
    ? aiResult.text
    : buildFallbackKonspekt({
        subject,
        topic,
        pageCount,
        studentName,
        groupName,
        language,
        sources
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
    provider_used: aiResult ? aiResult.model : 'template',
    sources,
    target_pages: pageCount
  });
});

// Import PDF / DOCX / DOC / TXT and convert into handwritten notebook note
router.post('/import-file', docUpload.single('file'), async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'PDF, DOCX, DOC yoki TXT fayl tanlanmagan' });
    }

    const mode = req.body.mode === 'ai_adapt' ? 'ai_adapt' : 'exact';
    const pageCount = clampPageCount(req.body.page_count || 5);
    const subject = String(req.body.subject || '').trim().slice(0, 120);
    const studentName = String(req.body.student_name || '').trim().slice(0, 120);
    const groupName = String(req.body.group_name || '').trim().slice(0, 80);
    const rawLang = String(req.body.language || 'uz_latin').trim();
    const language = ['uz_latin', 'uz_cyrillic', 'ru'].includes(rawLang) ? rawLang : 'uz_latin';
    const styleId = cleanStyle(req.body.style_id);
    const paperType = cleanPaper(req.body.paper_type);
    const inkColor = cleanInk(req.body.ink_color);

    const extracted = await extractTextFromUploadedFile(req.file.buffer, req.file.originalname);
    const filename = req.file.originalname || 'fayl';
    const topic =
      String(req.body.topic || '').trim().slice(0, 260) ||
      filename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() ||
      'Yuklangan hujjat';

    const db = getDb();
    let finalContent = '';
    let providerUsed = 'file_exact';

    if (mode === 'ai_adapt') {
      const adapted = await adaptDocumentWithGemini(db, {
        sourceText: extracted.text,
        subject,
        topic,
        pageCount,
        studentName,
        groupName,
        language
      });
      if (adapted) {
        finalContent = adapted.text;
        providerUsed = adapted.model;
      } else {
        const header = formatHeaderLines({ subject, topic, studentName, groupName, language });
        finalContent = `${header}\n\n${stripMarkdownArtifacts(extracted.text).slice(0, 18000)}`;
        providerUsed = 'file_exact';
      }
    } else {
      const cleaned = stripMarkdownArtifacts(extracted.text).slice(0, 35000);
      if (subject || studentName || groupName) {
        const header = formatHeaderLines({ subject, topic, studentName, groupName, language });
        finalContent = `${header}\n\n${cleaned}`;
      } else {
        finalContent = cleaned;
      }
    }

    const info = db
      .prepare(
        `INSERT INTO handwriting_notes (user_id, subject, topic, content, style_id, paper_type, ink_color)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(req.user.id, subject, topic, finalContent, styleId, paperType, inkColor);

    const note = db
      .prepare('SELECT * FROM handwriting_notes WHERE id = ?')
      .get(Number(info.lastInsertRowid));

    return res.status(201).json({
      note,
      filename,
      format: extracted.format,
      extracted_chars: extracted.text.length,
      source_pages: extracted.pageCount,
      mode,
      provider_used: providerUsed
    });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Faylni o'qishda xatolik yuz berdi" });
  }
});

// Save a manually edited note
router.post('/notes', (req, res) => {
  const subject = String(req.body.subject || '').trim().slice(0, 120);
  const topic = String(req.body.topic || "Qo'l yozma konspekt").trim().slice(0, 260);
  const content = stripMarkdownArtifacts(req.body.content || '').slice(0, 38000);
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
