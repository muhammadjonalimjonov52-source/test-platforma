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

const VALID_STYLES = new Set([
  'copybook',
  'calligraphy',
  'classic',
  'student',
  'neat',
  'modern',
  'free'
]);
const VALID_PAPERS = new Set(['grid', 'lined', 'plain', 'cream']);
const VALID_INKS = new Set(['blue', 'navy', 'black']);
const VALID_WORK_TYPES = new Set(['atrabotka', 'mustaqil', 'amaliy', 'esse']);

const WORDS_PER_PAGE = 125;

function cleanStyle(val) {
  return VALID_STYLES.has(val) ? val : 'copybook';
}

function cleanPaper(val) {
  return VALID_PAPERS.has(val) ? val : 'grid';
}

function cleanInk(val) {
  return VALID_INKS.has(val) ? val : 'blue';
}

function cleanWorkType(val) {
  return VALID_WORK_TYPES.has(val) ? val : 'atrabotka';
}

function clampPageCount(raw) {
  const n = Math.floor(Number(raw || 1));
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(30, n));
}

// Strip Markdown formatting while strictly PRESERVING math tokens (\frac, \sqrt, ^, _, [CIRCLE:n]) and [CHIZMA]...[/CHIZMA]
function stripMarkdownArtifacts(text) {
  const chizmaStore = [];
  let safe = String(text || '').replace(/\r\n/g, '\n');

  // Protect [CHIZMA]{...}[/CHIZMA] blocks verbatim
  safe = safe.replace(/\[CHIZMA\][\s\S]*?\[\/CHIZMA\]/gi, (match) => {
    const idx = chizmaStore.length;
    chizmaStore.push(match);
    return `@@CHIZMA_${idx}@@`;
  });

  safe = safe
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-z]*\n?/gi, '').replace(/```/g, ''))
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '— ')
    .replace(/\*/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // Restore [CHIZMA] blocks
  safe = safe.replace(/@@CHIZMA_(\d+)@@/g, (_m, i) => chizmaStore[Number(i)] || '');
  return safe;
}

function formatHeaderLines({ subject, topic, studentName, groupName, language, workType }) {
  const today = new Date().toLocaleDateString('uz-UZ');
  const lines = [];
  const workLabelUz = {
    atrabotka: 'Atrabotka (Konspekt)',
    mustaqil: 'Mustaqil ish',
    amaliy: 'Amaliy ish',
    esse: 'Esse.'
  };
  const workLabelRu = {
    atrabotka: 'Конспект',
    mustaqil: 'Самостоятельная работа',
    amaliy: 'Практическая работа',
    esse: 'Эссе.'
  };
  const workLabelCyr = {
    atrabotka: 'Конспект',
    mustaqil: 'Мустақил иш',
    amaliy: 'Амалий иш',
    esse: 'Эссе.'
  };

  if (language === 'ru') {
    if (subject) lines.push(`Предмет: ${subject}`);
    if (studentName) lines.push(`Студент: ${studentName}`);
    if (groupName) lines.push(`Группа: ${groupName}`);
    lines.push(`Дата: ${today}`);
    lines.push('');
    lines.push(topic ? `${topic}` : workLabelRu[workType]);
    if (workType !== 'atrabotka') lines.push(workLabelRu[workType]);
  } else if (language === 'uz_cyrillic') {
    if (subject) lines.push(`Фан: ${subject}`);
    if (studentName) lines.push(`Талаба: ${studentName}`);
    if (groupName) lines.push(`Гуруҳ: ${groupName}`);
    lines.push(`Сана: ${today}`);
    lines.push('');
    lines.push(topic ? `${topic}` : workLabelCyr[workType]);
    if (workType !== 'atrabotka') lines.push(workLabelCyr[workType]);
  } else {
    if (subject) lines.push(`Fan: ${subject}`);
    if (studentName) lines.push(`Talaba: ${studentName}`);
    if (groupName) lines.push(`Guruh: ${groupName}`);
    lines.push(`Sana: ${today}`);
    lines.push('');
    lines.push(topic ? `${topic}` : workLabelUz[workType]);
    if (workType !== 'atrabotka') lines.push(workLabelUz[workType]);
  }
  return lines.join('\n');
}

function buildDefaultOutline(topic, numChapters, language, workType) {
  if (workType === 'amaliy') {
    const out = [];
    for (let i = 0; i < numChapters; i++) {
      out.push(
        language === 'ru'
          ? `Практические задачи — блок ${i + 1}`
          : language === 'uz_cyrillic'
            ? `Амалий масалалар — ${i + 1}-бўлим`
            : `Amaliy misol va masalalar — ${i + 1}-qism`
      );
    }
    return out;
  }

  const uz = [
    'Kirish',
    'Tarixiy sharoit va rivojlanish bosqichlari',
    'Asosiy tushunchalar va nazariy asoslar',
    'Asosiy yo‘nalishlar va tasnif',
    'Tadqiqotlar, olimlar va yondashuvlar',
    'Amaliy ahamiyat va hayotiy misollar',
    'Zamonaviy holat va qo‘llanilishi',
    'Muammolar va yechimlar'
  ];
  const cyr = [
    'Кириш',
    'Тарихий шароит ва ривожланиш босқичлари',
    'Асосий тушунчалар ва назарий асослар',
    'Асосий йўналишлар ва тасниф',
    'Тадқиқотлар, олимлар ва ёндашувлар',
    'Амалий аҳамият ва ҳаётий мисоллар',
    'Замонавий ҳолат ва қўлланилиши',
    'Муаммолар ва ечимлар'
  ];
  const ru = [
    'Введение',
    'Исторические предпосылки и этапы развития',
    'Основные понятия и теоретические основы',
    'Основные направления и классификация',
    'Исследования и подходы учёных',
    'Практическое значение и примеры',
    'Современное состояние и применение',
    'Проблемы и пути решения'
  ];
  const list = language === 'ru' ? ru : language === 'uz_cyrillic' ? cyr : uz;
  const out = [];
  for (let i = 0; i < numChapters; i++) {
    out.push(list[i % list.length]);
  }
  if (numChapters >= 2) {
    out[numChapters - 1] =
      language === 'ru' ? 'Заключение' : language === 'uz_cyrillic' ? 'Хулоса' : 'Xulosa';
  }
  return out;
}

function buildFallbackContent(opts, sources) {
  const header = formatHeaderLines(opts);
  if (opts.workType === 'amaliy') {
    const sampleDiagram = opts.includeDiagrams
      ? `\n\n[CHIZMA]{"type":"graph","title":"Misol grafigi","fn":"x^2 - 2*x - 3","xMin":-3,"xMax":5,"yMin":-5,"yMax":6,"points":[{"x":1,"y":-4,"label":"A(1;-4)"}]}[/CHIZMA]`
      : '';
    return [
      header,
      '',
      `Maqsad: «${opts.topic}» mavzusi bo‘yicha asosiy formulalarni qo‘llab misol va masalalarni yechish.`,
      '',
      `[CIRCLE:1] Masala: Kvadrat tenglamani yeching: x^2 - 5x + 6 = 0`,
      `Yechish: D = b^2 - 4ac = (-5)^2 - 4·1·6 = 25 - 24 = 1`,
      `x_1 = \\frac{5 - \\sqrt{1}}{2} = \\frac{4}{2} = 2`,
      `x_2 = \\frac{5 + \\sqrt{1}}{2} = \\frac{6}{2} = 3`,
      `Javob: x_1 = 2, x_2 = 3.`,
      '',
      `[CIRCLE:2] Masala: Kombinatorika ifodasini hisoblang.`,
      `\\frac{C_5^2}{C_5^3} = \\frac{10}{10} = 1`,
      `P(A) = \\frac{m}{n} = \\frac{28}{35} = \\frac{4}{5}`,
      `Javob: \\frac{4}{5}.`,
      sampleDiagram
    ].join('\n');
  }

  const numSections = Math.max(1, Math.min(opts.pageCount, Math.ceil(opts.pageCount)));
  const outline = buildDefaultOutline(opts.topic, numSections, opts.language, opts.workType);
  const rejaBlock =
    opts.workType === 'mustaqil'
      ? ['Reja:', ...outline.map((t, i) => `${i + 1}. ${t}`), ''].join('\n')
      : '';

  const sourceHint =
    Array.isArray(sources) && sources.length > 0
      ? sources.map((s) => `— ${s.title}: ${s.snippet.slice(0, 220)}`).join('\n')
      : '';

  const sections = outline.map((secTitle, idx) => {
    const num = idx + 1;
    return [
      `${num}. ${secTitle}`,
      `«${opts.topic}» mavzusi doirasida${opts.subject ? ` ${opts.subject} fanidan` : ''} «${secTitle}» bo‘limi nazariy tushunchalar, asosiy qonuniyatlar va amaliy ahamiyatni tizimli ravishda yoritadi.`,
      `— Asosiy atama va xususiyatlarning mazmuni tushuntiriladi.`,
      `— Nazariy bilimlar misollar bilan mustahkamlanadi.`,
      num === 1 && sourceHint ? sourceHint : ''
    ]
      .filter(Boolean)
      .join('\n');
  });

  const closing = `Xulosa: «${opts.topic}» mavzusini puxta o‘zlashtirish keyingi bo‘limlar uchun mustahkam poydevor yaratadi.`;
  return [header, '', rejaBlock, ...sections, '', closing].filter(Boolean).join('\n\n');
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
          if (res.status === 400 && payload.generationConfig?.thinkingConfig) continue;
          if (res.status === 404 || res.status === 429 || res.status === 503) break;
          return null;
        }
        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts || [];
        const text = parts
          .filter((p) => !p.thought && typeof p.text === 'string')
          .map((p) => p.text)
          .join('')
          .trim();
        if (text) return { text, model };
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
    'Internetdan olingan ishonchli manbalar:',
    ...sources.map((s, idx) => `${idx + 1}. ${s.title}: ${s.snippet.slice(0, 420)}`)
  ].join('\n');
}

function getMathAndDiagramInstructions(includeDiagrams, workType) {
  const lines = [
    '',
    `MATEMATIK FORMULALAR FORMATI (daftar chizuvchimiz buni HAQIQIY qo'lda yozilgan ko'rinishda chizadi):`,
    `- Kasrlar uchun: \\frac{surat}{maxraj}  (masalan: \\frac{28}{35} = \\frac{4}{5} yoki \\frac{C_5^2}{C_5^3})`,
    `- Ildiz uchun: \\sqrt{ifoda}  (masalan: \\sqrt{b^2 - 4ac})`,
    `- Daraja uchun: x^2, x^3, (a+b)^2, C_5^2  |  Indeks uchun: x_1, x_2, P_1, a_n`,
    `- Masalalar raqamini aylana ichida chizish uchun: [CIRCLE:1], [CIRCLE:2], [CIRCLE:3] ...`
  ];
  if (includeDiagrams || workType === 'amaliy') {
    lines.push(
      '',
      `QO'LDA CHIZILGAN CHIZMA BLOKLARI (1 qatorli valid JSON!):`,
      `Kerakli joyga quyidagi turlardan mosini qo'shing (har bir [CHIZMA]...[/CHIZMA] alohida qatorda bo'lsin):`,
      `- Grafik: [CHIZMA]{"type":"graph","title":"Parabola","fn":"x^2 - 2*x - 3","xMin":-3,"xMax":5,"yMin":-5,"yMax":6,"points":[{"x":1,"y":-4,"label":"A(1;-4)"}]}[/CHIZMA]`,
      `- Uchburchak: [CHIZMA]{"type":"triangle","title":"Uchburchak ABC","variant":"right","vertices":["A","B","C"],"sides":["a=6","c=10","b=8"],"rightAngle":true}[/CHIZMA]`,
      `- Aylana: [CHIZMA]{"type":"circle","title":"Aylana","center":"O","radiusLabel":"R=5","chordLabel":"AB"}[/CHIZMA]`,
      `- To'rtburchak: [CHIZMA]{"type":"quad","title":"Parallelogramm","shape":"parallelogram","vertices":["A","B","C","D"],"sides":["a=8","b=5"],"heightLabel":"h"}[/CHIZMA]`,
      `- Hajmli jism: [CHIZMA]{"type":"solid","title":"Silindr","shape":"cylinder","labels":{"r":"R","h":"h"}}[/CHIZMA]`,
      `- Venn diagrammasi: [CHIZMA]{"type":"venn","title":"To'plamlar","sets":["A","B"],"middleText":"A∩B"}[/CHIZMA]`,
      `- Son o'qi: [CHIZMA]{"type":"numberline","title":"Oraliq","points":[{"value":-2,"label":"-2","filled":true},{"value":3,"label":"3","filled":false}],"shade":[-2,3]}[/CHIZMA]`,
      `- Sxema (gumanitar/tabiiy fanlar): [CHIZMA]{"type":"scheme","title":"Jarayon sxemasi","nodes":["Sabab","Jarayon","Natija"]}[/CHIZMA]`
    );
  }
  return lines.join('\n');
}

function getWorkTypeRolePrompt(workType) {
  if (workType === 'mustaqil') {
    return [
      `ISH TURI: MUSTAQIL ISH (talaba daftariga yozib topshiradigan to'liq mustaqil ish).`,
      `- Boshida albatta «Reja:» deb yozing va raqamlangan reja bandlarini keltiring (1. Kirish, 2..., oxirgisi Xulosa).`,
      `- So'ngra rejadagi HAR BIR bandni ketma-ket to'liq ochib bering.`,
      `- Oxirida «Xulosa» va 3–4 ta «Foydalanilgan adabiyotlar:» qatorini yozing.`
    ].join('\n');
  }
  if (workType === 'amaliy') {
    return [
      `ISH TURI: AMALIY ISH (misol va masalalarni qadamma-qadam yechish).`,
      `- Boshida «Maqsad:» va qisqa «Asosiy formulalar:» qismini bering.`,
      `- Keyin [CIRCLE:1], [CIRCLE:2], [CIRCLE:3] ... tarzida haqiqiy ishlangan misol/masalalarni yozing.`,
      `- Har bir masalada: sharti, formulasi, bosqichma-bosqich yechimi (\\frac, ^, _, \\sqrt ishlatib) va «Javob:» bo'lsin.`,
      `- Matematika/fizika/geometriya/biologiya/kimyo fanlarida albatta 1–3 ta aniq [CHIZMA]{...}[/CHIZMA] qo'shing!`
    ].join('\n');
  }
  if (workType === 'esse') {
    return [
      `ISH TURI: ESSE (ravon, mantiqli akademik insho).`,
      `- Ro'yxatlar va bo'sh punktlarsiz, chiroyli bog'langan xatboshilar (kirish, asosiy fikrlar va dalillar, xulosa) shaklida yozing.`
    ].join('\n');
  }
  return [
    `ISH TURI: ATRABOTKA (dars konspekti).`,
    `- Sarlavha, asosiy ta'riflar, raqamlangan qoidalar, zarur formulalar, misollar va oxirida qisqa «Xulosa:» bo'lsin.`
  ].join('\n');
}

async function generateOutlineWithGemini(cfg, { subject, topic, numChapters, language, sources, workType }) {
  const prompt = [
    `OTM talabasi uchun "${topic}" (Fan: ${subject || 'Umumiy'}) mavzusida ${
      workType === 'mustaqil' ? 'Mustaqil ish rejasi' : 'konspekt rejasi'
    }ni tuzing.`,
    `Til: ${getLangLabel(language)}.`,
    `Aniq ${numChapters} ta bir-birini takrorlamaydigan band sarlavhasini yozing.`,
    `Har qatorga bitta sarlavha, raqamsiz va Markdown belgilarisiz.`,
    formatSourcesForPrompt(sources)
  ]
    .filter(Boolean)
    .join('\n');

  const res = await callGeminiPlain(cfg, prompt, 600, 0.3);
  if (!res) return null;
  const lines = stripMarkdownArtifacts(res.text)
    .split('\n')
    .map((l) => l.replace(/^\d+[.)]\s*/, '').replace(/^—\s*/, '').trim())
    .filter((l) => l.length >= 3 && l.length <= 120);
  if (lines.length < Math.min(2, numChapters)) return null;
  return lines.slice(0, numChapters);
}

async function generateWithGemini(db, opts, sources) {
  const cfg = getAiConfig(db);
  if (cfg.effectiveProvider !== 'gemini' || !cfg.apiKey) {
    return null;
  }

  const header = formatHeaderLines(opts);
  const targetTotalWords = Math.round(opts.pageCount * WORDS_PER_PAGE);
  const langLabel = getLangLabel(opts.language);
  const sourcesBlock = formatSourcesForPrompt(sources);
  const roleBlock = getWorkTypeRolePrompt(opts.workType);
  const mathDiagramBlock = getMathAndDiagramInstructions(opts.includeDiagrams, opts.workType);

  if (opts.pageCount <= 3) {
    const prompt = [
      `Siz OTM talabasi uchun qo'l yozmada daftarga ko'chirishga tayyor o'quv ishini yozuvchi o'qituvchisiz.`,
      roleBlock,
      `Til: ${langLabel}.`,
      `Hajm: taxminan ${targetTotalWords} so'z (${opts.pageCount} ta katakli daftar betiga to'la tushadigan).`,
      `Hech qanday Markdown belgisi ishlatmang (**, ##, *, __, backtick bo'lmasin).`,
      `Eng tepasidagi Fan/Talaba/Guruh/Sana qatorlarini qayta yozmang (avtomatik qo'yiladi).`,
      mathDiagramBlock,
      opts.extraInstructions ? `\nQo'shimcha ko'rsatma: ${opts.extraInstructions}` : '',
      sourcesBlock,
      '',
      `Fan: ${opts.subject || 'Umumiy fan'}`,
      `Mavzu: ${opts.topic}`
    ]
      .filter(Boolean)
      .join('\n');

    const res = await callGeminiPlain(cfg, prompt, Math.min(3200, opts.pageCount * 950 + 450), 0.45);
    if (!res) return null;
    const cleaned = stripMarkdownArtifacts(res.text);
    if (cleaned.length < 80) return null;
    return { text: `${header}\n\n${cleaned}`, model: res.model };
  }

  // Multi-chapter generation for 4-30 pages
  const numChapters = Math.min(10, Math.max(2, Math.ceil(opts.pageCount / 3)));
  const wordsPerChapter = Math.round(targetTotalWords / numChapters);
  const aiOutline =
    opts.workType === 'amaliy'
      ? null
      : await generateOutlineWithGemini(cfg, { ...opts, numChapters, sources });
  const outline =
    aiOutline && aiOutline.length === numChapters
      ? aiOutline
      : buildDefaultOutline(opts.topic, numChapters, opts.language, opts.workType);

  const chapterTexts = new Array(numChapters).fill('');
  let usedModel = '';

  const runChapter = async (idx) => {
    const chTitle = outline[idx];
    const isLast = idx === numChapters - 1;
    const isFirst = idx === 0;
    const startProb = idx * 3 + 1;

    const taskInstruction =
      opts.workType === 'amaliy'
        ? `Ushbu qismda [CIRCLE:${startProb}], [CIRCLE:${startProb + 1}], [CIRCLE:${startProb + 2}] raqamli 3 ta yangi, qadamma-qadam yechilgan misol/masala yozing (\\frac, ^, _, \\sqrt ishlating)${
            isFirst && opts.includeDiagrams ? ' va 1–2 ta [CHIZMA]{...}[/CHIZMA] qo‘shing' : ''
          }.`
        : `Bo'limni «${idx + 1}. ${chTitle}» sarlavhasi bilan boshlang va boshqa bo'limlardagi fikrlarni takrorlamang.${
            isFirst && opts.includeDiagrams ? ' Zarur bo‘lsa 1 ta [CHIZMA]{...}[/CHIZMA] qo‘shing.' : ''
          }${
            isLast && opts.workType === 'mustaqil'
              ? ' Oxirida «Foydalanilgan adabiyotlar:» bo‘limida 3–4 ta manba yozing.'
              : ''
          }`;

    const prompt = [
      roleBlock,
      `Katta (${opts.pageCount} betlik) ishning ${idx + 1}-qismi. Fan: ${opts.subject || 'Umumiy'}. Mavzu: ${opts.topic}.`,
      `Til: ${langLabel}.`,
      `Hajm: taxminan ${wordsPerChapter} so'z.`,
      taskInstruction,
      mathDiagramBlock,
      opts.extraInstructions ? `Qo'shimcha talab: ${opts.extraInstructions}` : '',
      sourcesBlock,
      `Hech qanday Markdown belgisi (**, ##, *, __, backtick) ishlatmang!`
    ]
      .filter(Boolean)
      .join('\n');

    const maxTok = Math.min(2800, Math.round(wordsPerChapter * 3.4) + 350);
    const res = await callGeminiPlain(cfg, prompt, maxTok, 0.45);
    if (res) {
      usedModel = res.model;
      chapterTexts[idx] = stripMarkdownArtifacts(res.text);
    } else {
      chapterTexts[idx] = `${idx + 1}. ${chTitle}\nUshbu bo‘lim «${opts.topic}» mavzusining muhim jihatlarini yoritadi.`;
    }
  };

  for (let i = 0; i < numChapters; i += 2) {
    const batch = [runChapter(i)];
    if (i + 1 < numChapters) batch.push(runChapter(i + 1));
    await Promise.all(batch);
  }

  if (!usedModel) return null;

  const rejaHeader =
    opts.workType === 'mustaqil'
      ? `Reja:\n${outline.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\n`
      : '';
  const fullBody = chapterTexts.filter(Boolean).join('\n\n');
  return { text: `${header}\n\n${rejaHeader}${fullBody}`, model: usedModel };
}

async function adaptDocumentWithGemini(db, opts) {
  const cfg = getAiConfig(db);
  if (cfg.effectiveProvider !== 'gemini' || !cfg.apiKey) return null;
  const header = formatHeaderLines(opts);
  const targetWords = Math.round(opts.pageCount * WORDS_PER_PAGE);
  const clippedSource = String(opts.sourceText || '').slice(0, 26000);

  const prompt = [
    `Quyida yuklangan hujjat (PDF/Word) matni berilgan. Shu hujjat asosida qo'l yozma daftarga tayyor ish tuzing.`,
    getWorkTypeRolePrompt(opts.workType),
    `Til: ${getLangLabel(opts.language)}.`,
    `Hajm: taxminan ${targetWords} so'z (${opts.pageCount} bet).`,
    getMathAndDiagramInstructions(opts.includeDiagrams, opts.workType),
    `Hech qanday Markdown belgisisiz (**, ##, *, __, backtick) yozing.`,
    `--- HUJJAT MATNI ---`,
    clippedSource
  ].join('\n');

  const res = await callGeminiPlain(cfg, prompt, Math.min(4096, Math.round(targetWords * 3.0) + 450), 0.3);
  if (!res) return null;
  return { text: `${header}\n\n${stripMarkdownArtifacts(res.text)}`, model: res.model };
}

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

router.post('/generate', async (req, res) => {
  const subject = String(req.body.subject || '').trim().slice(0, 120);
  const topic = String(req.body.topic || '').trim().slice(0, 260);
  const pageCount = clampPageCount(req.body.page_count);
  const workType = cleanWorkType(req.body.work_type);
  const includeDiagrams =
    req.body.include_diagrams !== undefined ? Boolean(req.body.include_diagrams) : workType === 'amaliy';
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
      .json({ error: "Mavzuni kiriting (kamida 3 ta belgi)" });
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

  const opts = {
    subject,
    topic,
    pageCount,
    workType,
    includeDiagrams,
    studentName,
    groupName,
    extraInstructions,
    language
  };

  const db = getDb();
  const aiResult = await generateWithGemini(db, opts, sources);
  const content = aiResult ? aiResult.text : buildFallbackContent(opts, sources);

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
    target_pages: pageCount,
    work_type: workType
  });
});

router.post('/import-file', docUpload.single('file'), async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'PDF, DOCX, DOC yoki TXT fayl tanlanmagan' });
    }
    const mode = req.body.mode === 'ai_adapt' ? 'ai_adapt' : 'exact';
    const workType = cleanWorkType(req.body.work_type);
    const includeDiagrams = req.body.include_diagrams === '1' || req.body.include_diagrams === true || workType === 'amaliy';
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
        language,
        workType,
        includeDiagrams
      });
      if (adapted) {
        finalContent = adapted.text;
        providerUsed = adapted.model;
      } else {
        const header = formatHeaderLines({ subject, topic, studentName, groupName, language, workType });
        finalContent = `${header}\n\n${stripMarkdownArtifacts(extracted.text).slice(0, 18000)}`;
        providerUsed = 'file_exact';
      }
    } else {
      const cleaned = stripMarkdownArtifacts(extracted.text).slice(0, 35000);
      if (subject || studentName || groupName) {
        const header = formatHeaderLines({ subject, topic, studentName, groupName, language, workType });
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
