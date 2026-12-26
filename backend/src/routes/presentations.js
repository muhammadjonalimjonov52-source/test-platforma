import express from 'express';
import { getDb } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';
import { getAiConfig, gatherOnlineSources } from '../services/aiService.js';

const router = express.Router();

const THEME_IDS = [
  'royal_navy',
  'emerald_botanical',
  'terracotta_editorial',
  'midnight_cyber',
  'crimson_scholar',
  'nordic_slate',
  'amber_heritage',
  'ocean_data',
  'violet_future',
  'forest_classic'
];

const VALID_LAYOUTS = new Set([
  'title',
  'outline',
  'image_split',
  'kpi_stats',
  'bar_chart',
  'donut_chart',
  'line_chart',
  'comparison',
  'timeline',
  'cards_grid',
  'quote_highlight',
  'conclusion'
]);

const USER_AGENT = 'TestPlatformaSlides/1.0 (+https://muhammadjon1131.up.railway.app)';

// Strict SSRF-safe image proxy for Wikimedia images (allows <img> tags and canvas export without CORS taint)
router.get('/image-proxy', async (req, res) => {
  const rawUrl = String(req.query.url || '').trim();
  if (!rawUrl) {
    return res.status(400).json({ error: 'url parametri talab qilinadi' });
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return res.status(400).json({ error: 'Noto‘g‘ri URL manzil' });
  }

  if (parsed.protocol !== 'https:' || parsed.hostname !== 'upload.wikimedia.org') {
    return res.status(400).json({ error: 'Faqat upload.wikimedia.org HTTPS rasmlari ruxsat etilgan' });
  }

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'image/jpeg,image/png,image/webp,image/*'
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000)
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: 'Rasmni yuklab bo‘lmadi' });
    }

    const finalParsed = new URL(upstream.url || parsed.toString());
    if (finalParsed.protocol !== 'https:' || finalParsed.hostname !== 'upload.wikimedia.org') {
      return res.status(400).json({ error: 'Ruxsat etilmagan redirect manzili' });
    }

    const contentType = String(upstream.headers.get('content-type') || '').toLowerCase();
    if (!contentType.startsWith('image/')) {
      return res.status(400).json({ error: 'Javob rasm formatida emas' });
    }

    const contentLen = Number(upstream.headers.get('content-length') || 0);
    if (contentLen > 5 * 1024 * 1024) {
      return res.status(413).json({ error: 'Rasm hajmi 5 MB dan katta' });
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    if (buf.length > 5 * 1024 * 1024) {
      return res.status(413).json({ error: 'Rasm hajmi 5 MB dan katta' });
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.send(buf);
  } catch {
    return res.status(502).json({ error: 'Rasm serveriga ulanib bo‘lmadi' });
  }
});

// Authenticate all remaining presentation routes
router.use(authenticate);

function clampSlideCount(raw) {
  const n = Math.floor(Number(raw || 15));
  if (!Number.isFinite(n)) return 15;
  return Math.max(5, Math.min(20, n));
}

function cleanLanguage(val) {
  return ['uz_latin', 'uz_cyrillic', 'ru', 'en'].includes(val) ? val : 'uz_latin';
}

function getLangLabel(language) {
  if (language === 'uz_cyrillic') return "O'zbek tili (KIRILL alifbosida!)";
  if (language === 'ru') return 'Rus tili (Русский язык)';
  if (language === 'en') return 'Ingliz tili (English)';
  return "O'zbek tili (LOTIN alifbosida, to'g'ri o‘, g‘, ’ belgilari bilan)";
}

function chooseDiverseTheme(db, userId, requestedTheme) {
  const req = String(requestedTheme || 'auto').trim();
  if (req && req !== 'auto' && THEME_IDS.includes(req)) {
    return req;
  }
  const recent = db
    .prepare('SELECT theme_id FROM presentations WHERE user_id = ? ORDER BY id DESC LIMIT 4')
    .all(userId)
    .map((r) => r.theme_id);
  const recentSet = new Set(recent);
  const freshPool = THEME_IDS.filter((id) => !recentSet.has(id));
  const pool = freshPool.length > 0 ? freshPool : THEME_IDS;
  return pool[Math.floor(Math.random() * pool.length)];
}

function wrapProxyUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s) return '';
  if (s.startsWith('/api/presentations/image-proxy?')) return s;
  if (s.startsWith('data:image/')) return s;
  if (s.startsWith('https://upload.wikimedia.org/')) {
    return `/api/presentations/image-proxy?url=${encodeURIComponent(s)}`;
  }
  return '';
}

function isUsableWikiImage(url, title = '') {
  const u = String(url || '').toLowerCase();
  const t = String(title || '').toLowerCase();
  if (!u.startsWith('https://upload.wikimedia.org/')) return false;
  if (/\.(svg|gif|tif|tiff|djvu|pdf|ogg|ogv|webm)(\?|$)/.test(u)) return false;
  if (/(flag_of|coat_of_arms|logo|icon|symbol|commons-logo|wiki|ambox|disambig|map_icon|padlock|edit-)/i.test(u + ' ' + t)) {
    return false;
  }
  return /\.(jpg|jpeg|png|webp)(\?|$)/.test(u);
}

async function fetchWikiPageImages(lang, query, limit = 4) {
  const q = String(query || '').trim();
  if (!q) return [];
  try {
    const url =
      `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search` +
      `&gsrsearch=${encodeURIComponent(q)}&gsrlimit=${limit + 2}` +
      `&prop=pageimages&piprop=thumbnail&pithumbsize=960&format=json&utf8=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: AbortSignal.timeout(7000)
    });
    if (!res.ok) return [];
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {});
    const out = [];
    for (const p of pages) {
      const thumb = p?.thumbnail?.source || '';
      const w = Number(p?.thumbnail?.width || 0);
      const h = Number(p?.thumbnail?.height || 0);
      if (w > 0 && w < 300) continue;
      if (h > 0 && h < 200) continue;
      if (!isUsableWikiImage(thumb, p?.title)) continue;
      out.push({
        url: wrapProxyUrl(thumb),
        raw_url: thumb,
        caption: String(p?.title || '').trim().slice(0, 90),
        source: `${lang}.wikipedia.org`
      });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchCommonsImages(query, limit = 4) {
  const q = String(query || '').trim();
  if (!q) return [];
  try {
    const url =
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
      `&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=${limit + 4}` +
      `&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=960&format=json&utf8=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: AbortSignal.timeout(7000)
    });
    if (!res.ok) return [];
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {});
    const out = [];
    for (const p of pages) {
      const info = p?.imageinfo?.[0];
      if (!info) continue;
      const mime = String(info.mime || '').toLowerCase();
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(mime)) continue;
      const thumb = info.thumburl || info.url || '';
      const w = Number(info.thumbwidth || info.width || 0);
      const h = Number(info.thumbheight || info.height || 0);
      if (w < 360 || h < 220) continue;
      const ratio = w / h;
      if (ratio < 0.7 || ratio > 2.4) continue;
      const cleanCaption = String(p?.title || '')
        .replace(/^File:/i, '')
        .replace(/\.[a-z0-9]+$/i, '')
        .replace(/_/g, ' ')
        .trim()
        .slice(0, 90);
      if (!isUsableWikiImage(thumb, cleanCaption)) continue;
      out.push({
        url: wrapProxyUrl(thumb),
        raw_url: thumb,
        caption: cleanCaption,
        source: 'commons.wikimedia.org'
      });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchTopicImages(subject, topic, limit = 6) {
  const combined = `${topic}`.trim();
  const withSubject = `${subject} ${topic}`.trim();
  const [uzImgs, enImgs, commonsImgs] = await Promise.all([
    fetchWikiPageImages('uz', combined, 3),
    fetchWikiPageImages('en', withSubject, 4),
    fetchCommonsImages(combined, 4)
  ]);

  const seen = new Set();
  const merged = [];
  for (const img of [...enImgs, ...uzImgs, ...commonsImgs]) {
    if (!img.url || seen.has(img.raw_url)) continue;
    seen.add(img.raw_url);
    merged.push({ url: img.url, caption: img.caption, source: img.source });
    if (merged.length >= limit) break;
  }
  return merged;
}

function parseJsonFromModelText(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Extract first balanced JSON object or array
    const firstBrace = cleaned.search(/[[{]/);
    if (firstBrace === -1) return null;
    const lastBracket = Math.max(cleaned.lastIndexOf(']'), cleaned.lastIndexOf('}'));
    if (lastBracket <= firstBrace) return null;
    const slice = cleaned.slice(firstBrace, lastBracket + 1);
    try {
      return JSON.parse(slice);
    } catch {
      return null;
    }
  }
}

async function callGeminiJson(cfg, prompt, maxOutputTokens = 7000, temperature = 0.5) {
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
        maxOutputTokens,
        responseMimeType: 'application/json'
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
          signal: AbortSignal.timeout(45000)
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
        if (!text) continue;
        const parsed = parseJsonFromModelText(text);
        if (parsed) return { data: parsed, model };
      } catch {
        continue;
      }
    }
  }
  return null;
}

function formatSourcesBlock(sources) {
  if (!Array.isArray(sources) || sources.length === 0) return '';
  return [
    '',
    'Internetdan olingan ishonchli manbalar (fakt, yil, foiz va ta’riflarni shularga tayanib aniq yozing):',
    ...sources.slice(0, 6).map((s, i) => `${i + 1}. ${s.title}: ${String(s.snippet || '').slice(0, 420)}`)
  ].join('\n');
}

function normalizeSingleSlide(raw, fallbackIndex = 1) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const layout = VALID_LAYOUTS.has(s.layout) ? s.layout : 'image_split';
  const title = String(s.title || `Bo‘lim ${fallbackIndex}`).trim().slice(0, 140);
  const subtitle = String(s.subtitle || '').trim().slice(0, 220);

  const bullets = Array.isArray(s.bullets)
    ? s.bullets
        .map((b) => String(b || '').trim().slice(0, 200))
        .filter(Boolean)
        .slice(0, 7)
    : [];

  const kpis = Array.isArray(s.kpis)
    ? s.kpis
        .map((k) => ({
          value: String(k?.value ?? '').trim().slice(0, 24),
          label: String(k?.label ?? '').trim().slice(0, 70),
          note: String(k?.note ?? '').trim().slice(0, 110)
        }))
        .filter((k) => k.value && k.label)
        .slice(0, 4)
    : [];

  let chart = null;
  if (s.chart && typeof s.chart === 'object' && Array.isArray(s.chart.items)) {
    const items = s.chart.items
      .map((it) => ({
        label: String(it?.label ?? '').trim().slice(0, 26),
        value: Number(String(it?.value ?? 0).replace(/[^0-9.-]/g, ''))
      }))
      .filter((it) => it.label && Number.isFinite(it.value) && it.value >= 0)
      .slice(0, 7);
    if (items.length >= 2) {
      chart = {
        title: String(s.chart.title || '').trim().slice(0, 100),
        unit: String(s.chart.unit || '%').trim().slice(0, 14),
        items
      };
    }
  }

  let comparison = null;
  if (s.comparison && typeof s.comparison === 'object') {
    const leftItems = Array.isArray(s.comparison.leftItems)
      ? s.comparison.leftItems.map((x) => String(x || '').trim().slice(0, 160)).filter(Boolean).slice(0, 5)
      : [];
    const rightItems = Array.isArray(s.comparison.rightItems)
      ? s.comparison.rightItems.map((x) => String(x || '').trim().slice(0, 160)).filter(Boolean).slice(0, 5)
      : [];
    if (leftItems.length > 0 || rightItems.length > 0) {
      comparison = {
        leftTitle: String(s.comparison.leftTitle || 'Afzalliklar').trim().slice(0, 60),
        leftItems,
        rightTitle: String(s.comparison.rightTitle || 'Kamchiliklar / Chaqiriqlar').trim().slice(0, 60),
        rightItems
      };
    }
  }

  const timeline = Array.isArray(s.timeline)
    ? s.timeline
        .map((t, idx) => ({
          step: String(t?.step || idx + 1).trim().slice(0, 18),
          title: String(t?.title || '').trim().slice(0, 60),
          detail: String(t?.detail || '').trim().slice(0, 150)
        }))
        .filter((t) => t.title)
        .slice(0, 5)
    : [];

  const cards = Array.isArray(s.cards)
    ? s.cards
        .map((c, idx) => ({
          badge: String(c?.badge || `0${idx + 1}`).trim().slice(0, 12),
          title: String(c?.title || '').trim().slice(0, 60),
          body: String(c?.body || '').trim().slice(0, 170)
        }))
        .filter((c) => c.title)
        .slice(0, 4)
    : [];

  const quote =
    s.quote && typeof s.quote === 'object' && String(s.quote.text || '').trim()
      ? {
          text: String(s.quote.text || '').trim().slice(0, 320),
          author: String(s.quote.author || '').trim().slice(0, 90)
        }
      : null;

  const imageUrl = wrapProxyUrl(s.image_url || '');
  const imageCaption = String(s.image_caption || '').trim().slice(0, 110);
  const takeaway = String(s.takeaway || '').trim().slice(0, 210);
  const sources = Array.isArray(s.sources)
    ? s.sources.map((x) => String(x || '').trim().slice(0, 140)).filter(Boolean).slice(0, 5)
    : [];

  return {
    layout,
    title,
    subtitle,
    bullets,
    kpis,
    chart,
    comparison,
    timeline,
    cards,
    quote,
    image_url: imageUrl,
    image_caption: imageCaption,
    takeaway,
    sources
  };
}

function makeDefaultSlideForLayout(layout, index, opts, sources) {
  const snippet = sources[index % Math.max(1, sources.length)]?.snippet || '';
  const base = {
    layout,
    title: `${opts.topic} — ${index}-bo‘lim`,
    subtitle: `${opts.subject || 'Fan'} doirasida muhim tushunchalar`,
    bullets: [
      `Asosiy mohiyat va nazariy asoslar qisqa va tushunarli bayon qilinadi.`,
      `Amaliy qo‘llanilish mexanizmlari va real hayotiy misollar ko‘rib chiqiladi.`,
      snippet ? snippet.slice(0, 140) : `Mavzuga oid asosiy omillar va ularning o‘zaro bog‘liqligi.`
    ],
    kpis: [],
    chart: null,
    comparison: null,
    timeline: [],
    cards: [],
    quote: null,
    image_url: '',
    image_caption: '',
    takeaway: `Ushbu bo‘lim «${opts.topic}» mavzusini tizimli tushunishga yordam beradi.`,
    sources: []
  };

  if (layout === 'kpi_stats') {
    base.title = `Asosiy ko‘rsatkichlar va raqamli tahlil`;
    base.kpis = [
      { value: '85%', label: 'Samaradorlik ulushi', note: 'Amaliy jarayonlarda yuqori natija' },
      { value: '3.2x', label: 'O‘sish sur’ati', note: 'So‘nggi yillarda sezilarli rivojlanish' },
      { value: '64%', label: 'Qamrov darajasi', note: 'Zamonaviy tizimlarga joriy etish' },
      { value: '24/7', label: 'Uzluksiz faoliyat', note: 'Tezkor tahlil va monitoring imkoniyati' }
    ];
  } else if (layout === 'bar_chart') {
    base.title = `Tarkibiy tahlil (ustunli diagramma)`;
    base.chart = {
      title: 'Yo‘nalishlar bo‘yicha ulush (%)',
      unit: '%',
      items: [
        { label: 'Nazariy asos', value: 78 },
        { label: 'Amaliy tatbiq', value: 86 },
        { label: 'Texnologiya', value: 92 },
        { label: 'Innovatsiya', value: 68 },
        { label: 'Monitoring', value: 74 }
      ]
    };
  } else if (layout === 'donut_chart') {
    base.title = `Taqsimot va ulush ko‘rsatkichi`;
    base.chart = {
      title: 'Asosiy komponentlar nisbati',
      unit: '%',
      items: [
        { label: 'Asosiy omil', value: 38 },
        { label: 'Texnik baza', value: 27 },
        { label: 'Inson kapitali', value: 21 },
        { label: 'Qo‘shimcha resurs', value: 14 }
      ]
    };
  } else if (layout === 'line_chart') {
    base.title = `Rivojlanish dinamikasi`;
    base.chart = {
      title: 'Yillar kesimida o‘sish trendi',
      unit: '%',
      items: [
        { label: '2020', value: 42 },
        { label: '2021', value: 51 },
        { label: '2022', value: 63 },
        { label: '2023', value: 74 },
        { label: '2024', value: 85 },
        { label: '2025', value: 93 }
      ]
    };
  } else if (layout === 'comparison') {
    base.title = `Qiyosiy tahlil: afzallik va muammolar`;
    base.comparison = {
      leftTitle: 'Afzalliklari va imkoniyatlar',
      leftItems: [
        'Jarayonlarni tezlashtirish va aniqlikni oshirish',
        'Resurslardan oqilona foydalanish imkoniyati',
        'Tahliliy qarorlar qabul qilishni yengillashtirish'
      ],
      rightTitle: 'Chaqiriqlar va cheklovlar',
      rightItems: [
        'Malakali kadrlar va tayyorgarlik zarurati',
        'Dastlabki infratuzilma xarajatlari',
        'Standartlashtirish va sifat nazorati talabi'
      ]
    };
  } else if (layout === 'timeline') {
    base.title = `Rivojlanish bosqichlari`;
    base.timeline = [
      { step: '1-bosqich', title: 'Shakllanish', detail: 'Dastlabki tushuncha va tamoyillarning vujudga kelishi.' },
      { step: '2-bosqich', title: 'Tizimlashtirish', detail: 'Nazariy qoidalar va yondashuvlarning ishlab chiqilishi.' },
      { step: '3-bosqich', title: 'Amaliy joriy etish', detail: 'Tajriba-sinov va dastlabki natijalarni baholash.' },
      { step: '4-bosqich', title: 'Kengaytirish', detail: 'Zamonaviy texnologiyalar bilan integratsiya va rivojlanish.' }
    ];
  } else if (layout === 'cards_grid') {
    base.title = `Asosiy tamoyillar va yo‘nalishlar`;
    base.cards = [
      { badge: '01', title: 'Tizimlilik', body: 'Barcha tarkibiy qismlarni o‘zaro bog‘liqlikda o‘rganish.' },
      { badge: '02', title: 'Aniqlik', body: 'Ishonchli faktlar, statistik ma’lumotlar va tahlilga tayanish.' },
      { badge: '03', title: 'Amaliylik', body: 'Nazariyani real muammolar yechimiga yo‘naltirish.' },
      { badge: '04', title: 'Rivojlanish', body: 'Doimiy takomillashtirish va innovatsion yondashuv.' }
    ];
  } else if (layout === 'quote_highlight') {
    base.title = `Muhim nazariy xulosa`;
    base.quote = {
      text: `«${opts.topic}» mavzusini chuqur anglash nazariya va amaliyot uyg‘unligiga asoslanadi.`,
      author: `${opts.subject || 'Oliy ta’lim'} kursi materiallari asosida`
    };
  } else if (layout === 'conclusion') {
    base.title = `Xulosa va asosiy tavsiyalar`;
    base.subtitle = `E’tiboringiz uchun rahmat!`;
    base.bullets = [
      `«${opts.topic}» mavzusining nazariy va amaliy mohiyati tizimli yoritildi.`,
      `Statistik ko‘rsatkichlar va grafik tahlil asosiy tendensiyalarni ko‘rsatib berdi.`,
      `Olingan bilimlarni amaliy vazifalarda qo‘llash samaradorlikni oshiradi.`
    ];
    base.sources = sources.slice(0, 4).map((s) => `${s.title} (${s.url || 'manba'})`);
  }
  return base;
}

function buildFallbackDeck(opts, sources, images) {
  const layoutSequence = [
    'title',
    'outline',
    'image_split',
    'kpi_stats',
    'cards_grid',
    'bar_chart',
    'comparison',
    'timeline',
    'donut_chart',
    'image_split',
    'quote_highlight',
    'line_chart',
    'cards_grid',
    'comparison',
    'image_split',
    'bar_chart',
    'kpi_stats',
    'timeline',
    'quote_highlight',
    'conclusion'
  ];

  const slides = [];
  for (let i = 0; i < opts.slideCount; i++) {
    let layout = i === 0 ? 'title' : i === opts.slideCount - 1 ? 'conclusion' : layoutSequence[i % layoutSequence.length];
    if (layout === 'conclusion' && i !== opts.slideCount - 1) layout = 'cards_grid';
    if (layout === 'title' && i !== 0) layout = 'image_split';
    slides.push(makeDefaultSlideForLayout(layout, i + 1, opts, sources));
  }

  // Personalize title & outline
  slides[0].title = opts.topic;
  slides[0].subtitle = `${opts.subject || 'Oliy ta’lim fani'} · Talabalar uchun tayyorlangan taqdimot`;
  if (slides[1] && slides[1].layout === 'outline') {
    slides[1].title = 'Taqdimot rejasi';
    slides[1].bullets = slides
      .slice(2, Math.min(opts.slideCount - 1, 8))
      .map((s) => s.title);
  }

  return sanitizeSlides(slides, opts, images, sources);
}

function sanitizeSlides(rawSlides, opts, images, sources) {
  const arr = Array.isArray(rawSlides) ? rawSlides : [];
  const normalized = arr.map((s, idx) => normalizeSingleSlide(s, idx + 1));

  // Ensure exact slideCount
  while (normalized.length < opts.slideCount) {
    const idx = normalized.length;
    const fillerLayouts = ['cards_grid', 'image_split', 'kpi_stats', 'comparison', 'bar_chart', 'timeline'];
    const layout = idx === opts.slideCount - 1 ? 'conclusion' : fillerLayouts[idx % fillerLayouts.length];
    normalized.push(makeDefaultSlideForLayout(layout, idx + 1, opts, sources));
  }
  const finalSlides = normalized.slice(0, opts.slideCount);

  // Ensure slide 0 is title and last slide is conclusion
  finalSlides[0].layout = 'title';
  if (!finalSlides[0].title) finalSlides[0].title = opts.topic;
  if (!finalSlides[0].subtitle) finalSlides[0].subtitle = opts.subject || 'Akademik taqdimot';

  if (finalSlides.length >= 3) {
    finalSlides[finalSlides.length - 1].layout = 'conclusion';
    if (finalSlides[finalSlides.length - 1].sources.length === 0 && sources.length > 0) {
      finalSlides[finalSlides.length - 1].sources = sources.slice(0, 4).map((s) => s.title);
    }
  }

  // Ensure each layout has valid payload so nothing renders empty
  for (let i = 0; i < finalSlides.length; i++) {
    const s = finalSlides[i];
    if (s.layout === 'kpi_stats' && s.kpis.length === 0) {
      s.kpis = makeDefaultSlideForLayout('kpi_stats', i + 1, opts, sources).kpis;
    }
    if (['bar_chart', 'donut_chart', 'line_chart'].includes(s.layout) && !s.chart) {
      s.chart = makeDefaultSlideForLayout(s.layout, i + 1, opts, sources).chart;
    }
    if (s.layout === 'comparison' && !s.comparison) {
      s.comparison = makeDefaultSlideForLayout('comparison', i + 1, opts, sources).comparison;
    }
    if (s.layout === 'timeline' && s.timeline.length === 0) {
      s.timeline = makeDefaultSlideForLayout('timeline', i + 1, opts, sources).timeline;
    }
    if (s.layout === 'cards_grid' && s.cards.length === 0) {
      s.cards = makeDefaultSlideForLayout('cards_grid', i + 1, opts, sources).cards;
    }
    if (s.layout === 'quote_highlight' && !s.quote) {
      s.quote = makeDefaultSlideForLayout('quote_highlight', i + 1, opts, sources).quote;
    }
    if (s.layout === 'outline' && s.bullets.length === 0) {
      s.bullets = finalSlides.slice(2, Math.min(finalSlides.length - 1, 8)).map((x) => x.title);
    }
    if (s.layout === 'image_split' && s.bullets.length === 0) {
      s.bullets = makeDefaultSlideForLayout('image_split', i + 1, opts, sources).bullets;
    }
  }

  // Distribute fetched Wikimedia images to title + image_split slides that lack one
  if (Array.isArray(images) && images.length > 0) {
    let imgIdx = 0;
    if (!finalSlides[0].image_url) {
      finalSlides[0].image_url = images[imgIdx].url;
      finalSlides[0].image_caption = images[imgIdx].caption;
      imgIdx = (imgIdx + 1) % images.length;
    }
    for (let i = 1; i < finalSlides.length; i++) {
      if (finalSlides[i].layout === 'image_split' && !finalSlides[i].image_url) {
        finalSlides[i].image_url = images[imgIdx].url;
        finalSlides[i].image_caption = images[imgIdx].caption;
        imgIdx = (imgIdx + 1) % images.length;
      }
    }
  }

  return finalSlides;
}

function buildSchemaInstruction() {
  return `Har bir slayd JSON obyektida quyidagi maydonlar bo'lsin (keraksizlarini bo'sh qoldirish mumkin):
{
  "layout": "title" | "outline" | "image_split" | "kpi_stats" | "bar_chart" | "donut_chart" | "line_chart" | "comparison" | "timeline" | "cards_grid" | "quote_highlight" | "conclusion",
  "title": "Qisqa, lo'nda, aniq sarlavha (4-8 so'z)",
  "subtitle": "1 qatorli izoh yoki kontekst",
  "bullets": ["Qisqa, mazmunli punkt (12-18 so'zdan oshmasin)", "..."],
  "kpis": [{"value": "82%", "label": "Ko'rsatkich nomi", "note": "Qisqa izoh"}],
  "chart": {"title": "Diagramma nomi", "unit": "%", "items": [{"label": "Kategoriya", "value": 45}]},
  "comparison": {"leftTitle": "1-tomon", "leftItems": ["..."], "rightTitle": "2-tomon", "rightItems": ["..."]},
  "timeline": [{"step": "1991", "title": "Bosqich", "detail": "Qisqa izoh"}],
  "cards": [{"badge": "01", "title": "Nomi", "body": "Qisqa tushuntirish"}],
  "quote": {"text": "Muhim ta'rif yoki iqtibos", "author": "Manba / Olim"},
  "takeaway": "1 jumlada asosiy xulosa — o'quvchi bir qarashda tushunishi uchun",
  "sources": ["Manba nomi"]
}
QAT'IY QOIDALAR:
- Ketma-ket 2 ta bir xil "layout" ISHLATMANG!
- Taqdimotda ALBATTA kamida: 1 ta kpi_stats, 1 ta bar_chart, 1 ta donut_chart, 1 ta line_chart, 1 ta comparison, 1 ta timeline, 1 ta cards_grid va 2-3 ta image_split bo'lsin.
- Matnlar juda aniq, ilmiy to'g'ri, xatosiz, o'quvchi BIR DEGANDA tushunadigan sodda akademik uslubda bo'lsin.
- Diagramma qiymatlari (chart.items[].value) faqat sof sonlar bo'lsin (masalan 45, 72.5 — % belgisisiz!). donut_chart qiymatlari yig'indisi 100 ga yaqin bo'lsin.
- To'qib chiqarilgan bema'ni fakt yozmang — real statistik ma'lumotlar, aniq yillar va ishonchli manbalarga tayaning.
- Faqat sof JSON massiv ([...]) qaytaring, boshqa hech qanday izoh yozmang.`;
}

async function generateDeckWithGemini(cfg, opts, sources) {
  const langLabel = getLangLabel(opts.language);
  const sourcesBlock = formatSourcesBlock(sources);
  const extraBlock = opts.extraNotes ? `\nTalaba qo'shimcha talabi: ${opts.extraNotes}` : '';

  if (opts.slideCount <= 12) {
    const prompt = [
      `Siz oliy ta'lim professorlari darajasida taqdimot tuzuvchi ekspert-dizaynersiz.`,
      `Fan: ${opts.subject || 'Umumiy fan'}`,
      `Mavzu: ${opts.topic}`,
      `Talaba: ${opts.authorName || 'Talaba'} | Guruh: ${opts.groupName || '—'}`,
      `Til: ${langLabel}`,
      `Aniq slaydlar soni: ${opts.slideCount} ta (1-slayd "title", 2-slayd "outline", oxirgi slayd "conclusion" bo'lsin).`,
      extraBlock,
      sourcesBlock,
      '',
      buildSchemaInstruction()
    ].join('\n');

    const res = await callGeminiJson(cfg, prompt, 7500, 0.52);
    if (!res) return null;
    const rawArr = Array.isArray(res.data) ? res.data : res.data?.slides;
    if (!Array.isArray(rawArr) || rawArr.length === 0) return null;
    return { slides: rawArr, model: res.model };
  }

  // Two-batch generation for 13..20 slides so every single slide stays rich, accurate and never truncates
  const firstHalf = Math.ceil(opts.slideCount / 2);
  const secondHalf = opts.slideCount - firstHalf;

  const prompt1 = [
    `Siz oliy ta'lim professorlari darajasida taqdimot tuzuvchi ekspert-dizaynersiz.`,
    `Fan: ${opts.subject || 'Umumiy fan'}`,
    `Mavzu: ${opts.topic}`,
    `Talaba: ${opts.authorName || 'Talaba'} | Guruh: ${opts.groupName || '—'}`,
    `Til: ${langLabel}`,
    `Bu ${opts.slideCount} slaydli mukammal taqdimotning 1-QISMI: faqat 1-dan ${firstHalf}-gacha (${firstHalf} ta slayd) tayyorlang.`,
    `1-slayd "title", 2-slayd "outline" (butun ${opts.slideCount} ta slayd rejasini qamrab olsin!), keyingi slaydlar esa turli layoutlardan iborat bo'lsin (image_split, kpi_stats, bar_chart, comparison, timeline, cards_grid). "conclusion" ni HALI yozmang.`,
    extraBlock,
    sourcesBlock,
    '',
    buildSchemaInstruction()
  ].join('\n');

  const res1 = await callGeminiJson(cfg, prompt1, 7500, 0.52);
  if (!res1) return null;
  const arr1 = Array.isArray(res1.data) ? res1.data : res1.data?.slides;
  if (!Array.isArray(arr1) || arr1.length === 0) return null;

  const usedTitles = arr1.map((s, i) => `${i + 1}. [${s?.layout}] ${s?.title}`).join('\n');
  const lastLayout = arr1[arr1.length - 1]?.layout || 'image_split';

  const prompt2 = [
    `Davom etamiz! Siz «${opts.topic}» (${opts.subject || 'Fan'}) bo'yicha ${opts.slideCount} slaydli taqdimotning 2-QISMINI (${firstHalf + 1}-dan ${opts.slideCount}-gacha, aniq ${secondHalf} ta slayd) yozasiz.`,
    `Til: ${langLabel}`,
    `1-qismda yozilgan slaydlar (ularni TAKRORLAMANG, mantiqan davom ettiring!):`,
    usedTitles,
    `Oldingi oxirgi slayd layouti: "${lastLayout}" — keyingi slayd boshqa layout bo'lsin!`,
    `2-qismda donut_chart, line_chart, image_split, quote_highlight, cards_grid, comparison va OXIRGI slayd sifatida ALBATTA "conclusion" (asosiy xulosalar + manbalar) bo'lsin.`,
    extraBlock,
    sourcesBlock,
    '',
    buildSchemaInstruction()
  ].join('\n');

  const res2 = await callGeminiJson(cfg, prompt2, 7500, 0.5);
  const arr2 = Array.isArray(res2?.data) ? res2.data : res2?.data?.slides || [];
  return {
    slides: [...arr1, ...arr2],
    model: res2?.model || res1.model
  };
}

function mapPresentationRow(row) {
  if (!row) return null;
  let slides = [];
  let sources = [];
  try {
    slides = JSON.parse(row.slides_json || '[]');
  } catch {
    slides = [];
  }
  try {
    sources = JSON.parse(row.sources_json || '[]');
  } catch {
    sources = [];
  }
  return {
    id: row.id,
    user_id: row.user_id,
    subject: row.subject,
    topic: row.topic,
    group_name: row.group_name,
    author_name: row.author_name,
    language: row.language,
    theme_id: row.theme_id,
    slides,
    sources,
    slide_count: Array.isArray(slides) ? slides.length : 0,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

// List saved presentations
router.get('/', (req, res) => {
  const db = getDb();
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  const rows = isManager && req.query.all === '1'
    ? db.prepare('SELECT * FROM presentations ORDER BY updated_at DESC, id DESC LIMIT 60').all()
    : db
        .prepare('SELECT * FROM presentations WHERE user_id = ? ORDER BY updated_at DESC, id DESC LIMIT 40')
        .all(req.user.id);
  return res.json({ presentations: rows.map(mapPresentationRow) });
});

// Get single presentation
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const row = db.prepare('SELECT * FROM presentations WHERE id = ?').get(id);
  if (!row) {
    return res.status(404).json({ error: 'Taqdimot topilmadi' });
  }
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(row.user_id) !== Number(req.user.id) && !isManager) {
    return res.status(403).json({ error: 'Bu taqdimotni ko‘rish huquqingiz yo‘q' });
  }
  return res.json({ presentation: mapPresentationRow(row) });
});

// Generate a new full presentation (5..20 slides)
router.post('/generate', async (req, res) => {
  const subject = String(req.body.subject || '').trim().slice(0, 120);
  const topic = String(req.body.topic || '').trim().slice(0, 220);
  const groupName = String(req.body.group_name || '').trim().slice(0, 80);
  const authorName = String(req.body.author_name || req.user.full_name || '').trim().slice(0, 120);
  const slideCount = clampSlideCount(req.body.slide_count);
  const language = cleanLanguage(req.body.language);
  const extraNotes = String(req.body.extra_notes || '').trim().slice(0, 400);

  if (!topic || topic.length < 3) {
    return res.status(400).json({ error: 'Taqdimot mavzusini kiriting' });
  }

  const db = getDb();
  const themeId = chooseDiverseTheme(db, req.user.id, req.body.theme_id);
  const opts = { subject, topic, groupName, authorName, slideCount, language, extraNotes };

  // Gather accurate online sources and real topic images in parallel
  const [rawSources, images] = await Promise.all([
    gatherOnlineSources(`${subject} ${topic}`.trim(), 5).catch(() => []),
    fetchTopicImages(subject, topic, 6).catch(() => [])
  ]);

  const sources = (Array.isArray(rawSources) ? rawSources : []).map((s) => ({
    title: String(s.title || '').trim(),
    url: String(s.url || '').trim(),
    snippet: String(s.snippet || '').trim().slice(0, 420),
    source: String(s.source || '').trim()
  }));

  const cfg = getAiConfig(db);
  let rawSlides = null;
  let providerUsed = 'template';

  if (cfg.enabled && cfg.effectiveProvider === 'gemini' && cfg.apiKey) {
    const aiResult = await generateDeckWithGemini(cfg, opts, sources);
    if (aiResult?.slides?.length) {
      rawSlides = aiResult.slides;
      providerUsed = aiResult.model;
    }
  }

  const slides = rawSlides
    ? sanitizeSlides(rawSlides, opts, images, sources)
    : buildFallbackDeck(opts, sources, images);

  const info = db
    .prepare(
      `INSERT INTO presentations
         (user_id, subject, topic, group_name, author_name, language, theme_id, slides_json, sources_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
    )
    .run(
      req.user.id,
      subject,
      topic,
      groupName,
      authorName,
      language,
      themeId,
      JSON.stringify(slides),
      JSON.stringify(sources)
    );

  const created = db
    .prepare('SELECT * FROM presentations WHERE id = ?')
    .get(Number(info.lastInsertRowid));

  return res.status(201).json({
    presentation: mapPresentationRow(created),
    provider_used: providerUsed,
    sources,
    images
  });
});

// Regenerate a single slide with AI using user feedback/instruction
router.post('/:id/regenerate-slide', async (req, res) => {
  const id = Number(req.params.id);
  const slideIndex = Number(req.body.slide_index);
  const instruction = String(req.body.instruction || '').trim().slice(0, 360);

  const db = getDb();
  const row = db.prepare('SELECT * FROM presentations WHERE id = ?').get(id);
  if (!row) {
    return res.status(404).json({ error: 'Taqdimot topilmadi' });
  }
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(row.user_id) !== Number(req.user.id) && !isManager) {
    return res.status(403).json({ error: 'Bu taqdimotni tahrirlash huquqingiz yo‘q' });
  }

  const presentation = mapPresentationRow(row);
  if (!Number.isInteger(slideIndex) || slideIndex < 0 || slideIndex >= presentation.slides.length) {
    return res.status(400).json({ error: 'Noto‘g‘ri slayd indeksi' });
  }

  const currentSlide = req.body.current_slide || presentation.slides[slideIndex];
  const cfg = getAiConfig(db);
  let updatedSlide = null;
  let providerUsed = 'template';

  if (cfg.enabled && cfg.effectiveProvider === 'gemini' && cfg.apiKey) {
    const prompt = [
      `Siz oliy ta'lim taqdimoti muharririsiz. Quyidagi BITTA slaydni foydalanuvchi ko'rsatmasiga binoan yaxshilang.`,
      `Fan: ${presentation.subject} | Mavzu: ${presentation.topic}`,
      `Til: ${getLangLabel(presentation.language)}`,
      `Joriy slayd (JSON): ${JSON.stringify(currentSlide)}`,
      `Foydalanuvchi ko'rsatmasi: ${instruction || 'Mazmunni yanada aniqroq, tushunarli va boyroq qilib qayta yozing.'}`,
      '',
      `Faqat BITTA JSON obyekt ({...}) qaytaring. Kerakli maydonlarni (layout, title, subtitle, bullets, kpis, chart, comparison, timeline, cards, quote, takeaway, sources) saqlang va rivojlantiring.`
    ].join('\n');

    const aiRes = await callGeminiJson(cfg, prompt, 2400, 0.5);
    if (aiRes?.data && typeof aiRes.data === 'object' && !Array.isArray(aiRes.data)) {
      updatedSlide = normalizeSingleSlide(aiRes.data, slideIndex + 1);
      if (!updatedSlide.image_url && currentSlide.image_url) {
        updatedSlide.image_url = currentSlide.image_url;
        updatedSlide.image_caption = currentSlide.image_caption || '';
      }
      providerUsed = aiRes.model;
    }
  }

  if (!updatedSlide) {
    updatedSlide = normalizeSingleSlide(
      {
        ...currentSlide,
        takeaway: instruction
          ? `${currentSlide.takeaway || ''} (${instruction})`.trim()
          : currentSlide.takeaway
      },
      slideIndex + 1
    );
  }

  presentation.slides[slideIndex] = updatedSlide;
  db.prepare("UPDATE presentations SET slides_json = ?, updated_at = datetime('now') WHERE id = ?").run(
    JSON.stringify(presentation.slides),
    id
  );

  const savedRow = db.prepare('SELECT * FROM presentations WHERE id = ?').get(id);
  return res.json({
    slide: updatedSlide,
    presentation: mapPresentationRow(savedRow),
    provider_used: providerUsed
  });
});

// Save user's edits to slides / theme / metadata
router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const row = db.prepare('SELECT * FROM presentations WHERE id = ?').get(id);
  if (!row) {
    return res.status(404).json({ error: 'Taqdimot topilmadi' });
  }
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(row.user_id) !== Number(req.user.id) && !isManager) {
    return res.status(403).json({ error: 'Bu taqdimotni tahrirlash huquqingiz yo‘q' });
  }

  const subject = req.body.subject !== undefined ? String(req.body.subject).trim().slice(0, 120) : row.subject;
  const topic = req.body.topic !== undefined ? String(req.body.topic).trim().slice(0, 220) : row.topic;
  const groupName = req.body.group_name !== undefined ? String(req.body.group_name).trim().slice(0, 80) : row.group_name;
  const authorName = req.body.author_name !== undefined ? String(req.body.author_name).trim().slice(0, 120) : row.author_name;
  const themeId = THEME_IDS.includes(req.body.theme_id) ? req.body.theme_id : row.theme_id;

  let slidesJson = row.slides_json;
  if (Array.isArray(req.body.slides) && req.body.slides.length > 0) {
    const cleanSlides = req.body.slides
      .slice(0, 25)
      .map((s, idx) => normalizeSingleSlide(s, idx + 1));
    slidesJson = JSON.stringify(cleanSlides);
  }

  db.prepare(
    `UPDATE presentations
     SET subject = ?, topic = ?, group_name = ?, author_name = ?, theme_id = ?, slides_json = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(subject, topic, groupName, authorName, themeId, slidesJson, id);

  const updated = db.prepare('SELECT * FROM presentations WHERE id = ?').get(id);
  return res.json({ presentation: mapPresentationRow(updated) });
});

// Delete presentation
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const row = db.prepare('SELECT id, user_id FROM presentations WHERE id = ?').get(id);
  if (!row) {
    return res.status(404).json({ error: 'Taqdimot topilmadi' });
  }
  const isManager = req.user.role === 'superadmin' || req.user.role === 'admin';
  if (Number(row.user_id) !== Number(req.user.id) && !isManager) {
    return res.status(403).json({ error: 'Bu taqdimotni o‘chirish huquqingiz yo‘q' });
  }
  db.prepare('DELETE FROM presentations WHERE id = ?').run(id);
  return res.json({ success: true });
});

export default router;
