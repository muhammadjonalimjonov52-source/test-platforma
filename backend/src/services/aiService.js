import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config/env.js';

const AI_SETTING_KEYS = [
  'ai_enabled',
  'ai_provider',
  'ai_api_key',
  'ai_model',
  'ai_base_url',
  'ai_web_search'
];

const USER_AGENT = 'TestPlatformaAI/1.0 (+https://test-platforma.local)';

const MIME_BY_EXT = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif'
};

const FILLER_WORDS = new Set([
  'qaysi', 'qanday', 'qachon', 'qayerda', 'kim', 'nima', 'nega', 'necha', 'nechta',
  'aniqlang', 'toping', 'javobni', 'javob', 'togri', 'notogri', 'berilgan', 'quyidagi',
  'ushbu', 'bilan', 'uchun', 'yilda', 'yillarda', 'asrda', 'asrlarda', 'boylicha',
  'haqida', 'barcha', 'emas', 'bolgan', 'boladi', 'qilingan', 'etilgan', 'solgan',
  'mos', 'moslashtirilgan', 'korsating', 'keltirilgan', 'ortasida', 'keyin', 'oldin',
  'avval', 'savol', 'savoli', 'test', 'variant', 'variantni', 'batafsil', 'tushuntirib',
  'bering', 'menga', 'bahsli', 'tuyuldi', 'onlayn', 'manbalar', 'asosida', 'ekanini',
  'shundayligini', 'topshiriq', 'topshiriqlar', 'bloki', 'bandi', 'bandlari', 'nomini',
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'what', 'when', 'where', 'which'
]);

function readAiSettingsMap(db) {
  const placeholders = AI_SETTING_KEYS.map(() => '?').join(',');
  const rows = db
    .prepare(`SELECT key, value FROM settings WHERE key IN (${placeholders})`)
    .all(...AI_SETTING_KEYS);
  return new Map(rows.map((r) => [r.key, String(r.value ?? '')]));
}

export function maskApiKey(key) {
  const trimmed = String(key || '').trim();
  if (!trimmed) return '';
  if (trimmed.length <= 8) return `${trimmed.slice(0, 2)}****`;
  return `${trimmed.slice(0, 4)}...${trimmed.slice(-4)}`;
}

function isGeminiKey(key) {
  const k = String(key || '').trim();
  return k.startsWith('AIza') || k.startsWith('AQ.');
}

export function resolveEffectiveProvider(provider, apiKey, envKeyType = '') {
  const normalized = String(provider || 'auto').trim().toLowerCase();
  if (normalized === 'online_search') return 'online_search';
  if (normalized === 'gemini' && apiKey) return 'gemini';
  if (normalized === 'openai' && apiKey) return 'openai';
  if (normalized === 'auto') {
    if (apiKey) {
      if (isGeminiKey(apiKey) || envKeyType === 'gemini') return 'gemini';
      return 'openai';
    }
    return 'online_search';
  }
  return 'online_search';
}

export function getAiConfig(db) {
  const map = readAiSettingsMap(db);

  const dbApiKey = (map.get('ai_api_key') || '').trim();
  const envGeminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const envOpenAiKey = (process.env.OPENAI_API_KEY || '').trim();
  const envGenericKey = (process.env.AI_API_KEY || '').trim();

  let apiKey = dbApiKey;
  let envKeyType = '';
  let apiKeySource = dbApiKey ? 'db' : 'none';

  if (!apiKey) {
    if (envGeminiKey) {
      apiKey = envGeminiKey;
      envKeyType = 'gemini';
      apiKeySource = 'env';
    } else if (envOpenAiKey) {
      apiKey = envOpenAiKey;
      envKeyType = 'openai';
      apiKeySource = 'env';
    } else if (envGenericKey) {
      apiKey = envGenericKey;
      envKeyType = isGeminiKey(envGenericKey) ? 'gemini' : 'openai';
      apiKeySource = 'env';
    }
  }

  const enabled = map.has('ai_enabled') ? map.get('ai_enabled') !== '0' : true;
  const webSearch = map.has('ai_web_search') ? map.get('ai_web_search') !== '0' : true;
  const rawProvider = (map.get('ai_provider') || process.env.AI_PROVIDER || 'auto').trim().toLowerCase();
  const provider = ['auto', 'gemini', 'openai', 'online_search'].includes(rawProvider)
    ? rawProvider
    : 'auto';
  const model = (map.get('ai_model') || process.env.AI_MODEL || '').trim();
  const baseUrl = (map.get('ai_base_url') || process.env.AI_BASE_URL || '').trim();
  const effectiveProvider = resolveEffectiveProvider(provider, apiKey, envKeyType);

  return {
    enabled,
    provider,
    effectiveProvider,
    apiKey,
    apiKeySource,
    hasApiKey: Boolean(apiKey),
    apiKeyMasked: maskApiKey(apiKey),
    envKeyDetected: Boolean(envGeminiKey || envOpenAiKey || envGenericKey),
    model,
    baseUrl,
    webSearch
  };
}

function getProviderLabel(effectiveProvider, webSearch) {
  if (effectiveProvider === 'gemini') {
    return webSearch ? 'Google Gemini + Google Qidiruv' : 'Google Gemini';
  }
  if (effectiveProvider === 'openai') {
    return webSearch ? 'OpenAI-mos AI + Onlayn manba' : 'OpenAI-mos AI';
  }
  return 'Onlayn Qidiruv (Wikipedia / Web)';
}

export function getPublicAiStatus(db) {
  const cfg = getAiConfig(db);
  return {
    enabled: cfg.enabled,
    provider: cfg.provider,
    effective_provider: cfg.effectiveProvider,
    provider_label: getProviderLabel(cfg.effectiveProvider, cfg.webSearch),
    web_search: cfg.webSearch,
    has_api_key: cfg.hasApiKey,
    model:
      cfg.model ||
      (cfg.effectiveProvider === 'gemini'
        ? 'gemini-3-flash-preview'
        : cfg.effectiveProvider === 'openai'
          ? 'gpt-4o-mini'
          : '')
  };
}

export function getAdminAiSettings(db) {
  const cfg = getAiConfig(db);
  return {
    enabled: cfg.enabled,
    provider: cfg.provider,
    effective_provider: cfg.effectiveProvider,
    provider_label: getProviderLabel(cfg.effectiveProvider, cfg.webSearch),
    has_api_key: cfg.hasApiKey,
    api_key_masked: cfg.apiKeyMasked,
    api_key_source: cfg.apiKeySource,
    env_key_detected: cfg.envKeyDetected,
    model: cfg.model,
    base_url: cfg.baseUrl,
    web_search: cfg.webSearch
  };
}

function normalizeSearchQuery(rawText) {
  const text = String(rawText || '')
    .replace(/\u2018|\u2019|\u02bc|\u02bb|`|\u0027/g, "'")
    .replace(/^\s*\d{1,3}(?:-[ab])?[.)]\s*/i, '')
    .replace(/\(\s*\d+\s*[–-]\s*\d+[^)]*\)/gi, ' ')
    .replace(/["“”«»()[\]{}:;!?.,/\\|_*<>]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = text.split(' ').filter(Boolean);
  const filtered = [];
  for (const w of words) {
    const clean = w.toLowerCase().replace(/[^a-z0-9а-яёўқғҳ'-]/gi, '');
    if (!clean || clean.length < 2) continue;
    if (FILLER_WORDS.has(clean.replace(/'/g, ''))) continue;
    filtered.push(w);
    if (filtered.length >= 9) break;
  }

  const candidate = (filtered.length >= 2 ? filtered : words.slice(0, 7)).join(' ').trim();
  return candidate.slice(0, 120);
}

function loadQuestionImageAttachment(imageUrl) {
  const raw = String(imageUrl || '').trim();
  if (!raw.startsWith('/uploads/')) return null;

  try {
    const uploadsRoot = path.resolve(config.uploadsDir);
    const relativePath = raw.replace(/^\/uploads\/+/, '');
    const resolved = path.resolve(uploadsRoot, relativePath);
    if (!resolved.startsWith(uploadsRoot + path.sep) && resolved !== uploadsRoot) {
      return null;
    }
    if (!fs.existsSync(resolved)) return null;

    const ext = path.extname(resolved).toLowerCase();
    const stat = fs.statSync(resolved);
    if (ext === '.svg') {
      if (stat.size > 512 * 1024) return null;
      const svgContent = fs.readFileSync(resolved, 'utf8');
      const texts = [];
      const textRegex = /<text\b[^>]*>([\s\S]*?)<\/text>/gi;
      let m;
      while ((m = textRegex.exec(svgContent)) !== null) {
        const cleaned = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (cleaned) texts.push(cleaned);
      }
      if (texts.length === 0) return null;
      return {
        kind: 'svg_text',
        text: texts.join(' | ').slice(0, 1200)
      };
    }

    const mimeType = MIME_BY_EXT[ext];
    if (!mimeType || stat.size > 4 * 1024 * 1024) return null;
    const base64 = fs.readFileSync(resolved).toString('base64');
    return {
      kind: 'inline_data',
      mime_type: mimeType,
      data: base64
    };
  } catch {
    return null;
  }
}

async function fetchWikipediaResults(lang, query, limit = 3) {
  const q = String(query || '').trim();
  if (!q) return [];
  const searchUrl =
    `https://${lang}.wikipedia.org/w/api.php?action=query&list=search` +
    `&srsearch=${encodeURIComponent(q)}&srlimit=${limit}&format=json&utf8=1`;

  const res = await fetch(searchUrl, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) return [];
  const data = await res.json();
  const hits = data?.query?.search || [];
  if (hits.length === 0) return [];

  const pageIds = hits.map((h) => h.pageid).filter(Boolean).join('|');
  const extractsById = new Map();

  if (pageIds) {
    try {
      const extUrl =
        `https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts` +
        `&exintro=1&explaintext=1&exchars=520&pageids=${pageIds}&format=json&utf8=1`;
      const extRes = await fetch(extUrl, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        signal: AbortSignal.timeout(8000)
      });
      if (extRes.ok) {
        const extData = await extRes.json();
        const pages = extData?.query?.pages || {};
        for (const p of Object.values(pages)) {
          if (p?.pageid && p?.extract) {
            extractsById.set(Number(p.pageid), String(p.extract).trim());
          }
        }
      }
    } catch {
      // Fallback to search snippet below
    }
  }

  return hits.map((h) => {
    const cleanSnippet = String(h.snippet || '')
      .replace(/<[^>]+>/g, '')
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&')
      .replace(/&#039;/g, "'")
      .trim();
    const extract = extractsById.get(Number(h.pageid)) || cleanSnippet;
    return {
      title: `${h.title} (${lang.toUpperCase()} Wikipedia)`,
      url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(String(h.title).replace(/ /g, '_'))}`,
      snippet: extract.slice(0, 480)
    };
  });
}

async function fetchDuckDuckGoResult(query) {
  const q = String(query || '').trim();
  if (!q) return [];
  const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`;
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) return [];
  const data = await res.json();
  const out = [];
  if (data?.AbstractText && data?.AbstractURL) {
    out.push({
      title: data.Heading || 'DuckDuckGo Natija',
      url: data.AbstractURL,
      snippet: String(data.AbstractText).slice(0, 480)
    });
  }
  if (Array.isArray(data?.RelatedTopics)) {
    for (const item of data.RelatedTopics) {
      if (item?.Text && item?.FirstURL) {
        out.push({
          title: String(item.Text).split(' - ')[0].slice(0, 80),
          url: item.FirstURL,
          snippet: String(item.Text).slice(0, 320)
        });
        if (out.length >= 2) break;
      }
    }
  }
  return out;
}

export async function searchOnlineSources(rawQuery) {
  const query = normalizeSearchQuery(rawQuery);
  if (!query) return [];

  const results = [];
  const seenUrls = new Set();
  const pushUnique = (items) => {
    for (const item of items) {
      if (!item?.url || seenUrls.has(item.url)) continue;
      if (!/^https?:\/\//i.test(item.url)) continue;
      seenUrls.add(item.url);
      results.push({
        title: String(item.title || 'Manba').slice(0, 140),
        url: item.url,
        snippet: String(item.snippet || '').trim()
      });
      if (results.length >= 4) return;
    }
  };

  try {
    const uzHits = await fetchWikipediaResults('uz', query, 3);
    pushUnique(uzHits);
  } catch {
    // ignore network errors
  }

  if (results.length < 2) {
    try {
      const ddgHits = await fetchDuckDuckGoResult(query);
      pushUnique(ddgHits);
    } catch {
      // ignore network errors
    }
  }

  if (results.length < 2) {
    try {
      const ruHits = await fetchWikipediaResults('ru', query, 2);
      pushUnique(ruHits);
    } catch {
      // ignore network errors
    }
  }

  if (results.length < 2) {
    try {
      const enHits = await fetchWikipediaResults('en', query, 2);
      pushUnique(enHits);
    } catch {
      // ignore network errors
    }
  }

  return results;
}

export async function gatherOnlineSources(rawQuery, maxItems = 6) {
  const query = normalizeSearchQuery(rawQuery);
  if (!query) return [];

  const settled = await Promise.allSettled([
    fetchWikipediaResults('uz', query, 2),
    fetchWikipediaResults('ru', query, 2),
    fetchWikipediaResults('en', query, 2),
    fetchDuckDuckGoResult(query)
  ]);

  const seenUrls = new Set();
  const out = [];
  for (const s of settled) {
    if (s.status !== 'fulfilled' || !Array.isArray(s.value)) continue;
    for (const item of s.value) {
      if (!item?.url || seenUrls.has(item.url) || !/^https?:\/\//i.test(item.url)) continue;
      seenUrls.add(item.url);
      out.push({
        title: String(item.title || 'Manba').slice(0, 140),
        url: item.url,
        snippet: String(item.snippet || '').trim()
      });
      if (out.length >= maxItems) return out;
    }
  }
  return out;
}

async function searchForQuestionContext(questionContext, fallbackQuery = '') {
  if (!questionContext) {
    return searchOnlineSources(fallbackQuery);
  }

  const correctOptionText =
    questionContext.options?.find((o) => o.is_correct)?.option_text || '';

  const [qSources, optSources] = await Promise.all([
    searchOnlineSources(questionContext.question_text),
    correctOptionText.trim().length >= 3
      ? searchOnlineSources(correctOptionText)
      : Promise.resolve([])
  ]);

  const merged = [];
  const seen = new Set();
  for (const s of [...optSources, ...qSources]) {
    if (!s?.url || seen.has(s.url)) continue;
    seen.add(s.url);
    merged.push(s);
    if (merged.length >= 4) break;
  }
  return merged;
}

function formatQuestionContextBlock(ctx, imageAttachment = null) {
  if (!ctx) return '';
  const lines = [
    `Test nomi: ${ctx.test_title || 'Test'}`,
    `Savol: ${ctx.question_text}`
  ];
  if (ctx.code_snippet) {
    lines.push(`Kod / matn:\n${ctx.code_snippet}`);
  }
  if (imageAttachment?.kind === 'svg_text') {
    lines.push(`Savol chizmasi / xarita yozuvlari (SVG):\n${imageAttachment.text}`);
  }
  lines.push('Variantlar:');
  for (const opt of ctx.options || []) {
    const tags = [];
    if (opt.is_correct) tags.push("platforma belgilagan to'g'ri javob");
    if (ctx.selected_option_id && Number(opt.id) === Number(ctx.selected_option_id)) {
      tags.push("o'quvchi tanlagan javob");
    }
    const suffix = tags.length ? ` [${tags.join(', ')}]` : '';
    lines.push(`${opt.label}) ${opt.option_text}${suffix}`);
  }
  if (ctx.explanation) {
    lines.push(`Platformadagi izoh: ${ctx.explanation}`);
  }
  return lines.join('\n');
}

function buildSystemPrompt(questionContext, imageAttachment = null) {
  const base = [
    "Siz O'zbekiston ta'lim va test platformasining yuqori malakali AI Yordamchisisiz.",
    "Foydalanuvchilarga doimo aniq, xolis, tushunarli va faktlarga asoslangan javobni o'zbek tilida bering.",
    "Hech qachon tasdiqlanmagan taxminni fakt deb yozmang; agar ma'lumot bahsli bo'lsa, buni ochiq ayting."
  ];
  if (questionContext) {
    base.push(
      '',
      "Quyidagi test savoli foydalanuvchi tomonidan bahsli deb yuborildi. Javobingizni aynan shu tuzilmada bering:",
      "**Xulosa (To'g'ri javob):** <haqiqatan to'g'ri variant harfi va matni>",
      "**Platforma kaliti tekshiruvi:** <Tasdiqlandi | Bahsli | Xatolik ehtimoli bor — qisqa asos>",
      "**Batafsil ilmiy/tarixiy tahlil:** <sanalar, faktlar va onlayn manbalar asosida aniq izoh>",
      "**Boshqa variantlar nima uchun noto'g'ri:** <qisqa tahlil>",
      '',
      '--- SAVOL KONTEKSTI ---',
      formatQuestionContextBlock(questionContext, imageAttachment)
    );
  }
  return base.join('\n');
}

function translateApiError(status, errText = '', provider = 'gemini') {
  const lower = String(errText || '').toLowerCase();
  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key') ||
    lower.includes('incorrect api key')
  ) {
    return provider === 'gemini'
      ? "API kalit noto'g'ri yoki ruxsat etilmagan. Google AI Studio'dan olingan faol kalitni tekshiring."
      : "API kalit noto'g'ri yoki ruxsat etilmagan. Provayder panelingizdagi kalitni tekshiring.";
  }
  if (status === 429 || lower.includes('quota') || lower.includes('rate limit')) {
    return "AI so'rovlar limiti (kvota) vaqtincha to'ldi. Birozdan so'ng qayta urinib ko'ring.";
  }
  if (status === 404) {
    return 'Tanlangan AI modeli topilmadi yoki hozircha mavjud emas.';
  }
  return `AI API xatosi (${status}): ${String(errText || '').slice(0, 200)}`;
}

async function callGemini({
  apiKey,
  model,
  webSearch,
  systemPrompt,
  history,
  userMessage,
  imageAttachment,
  questionContext
}) {
  const candidateModels = [...new Set([
    String(model || '').trim(),
    'gemini-3-flash-preview',
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-flash-latest'
  ].filter(Boolean))];

  const contents = [];
  for (const msg of history || []) {
    contents.push({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(msg.content || '') }]
    });
  }

  const userParts = [{ text: String(userMessage || '') }];
  if (imageAttachment?.kind === 'inline_data') {
    userParts.push({
      inline_data: {
        mime_type: imageAttachment.mime_type,
        data: imageAttachment.data
      }
    });
  }
  contents.push({ role: 'user', parts: userParts });

  let lastStatus = 0;
  let lastErrText = '';

  for (const targetModel of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent`;

    const buildPayload = (useTools, extraSystem = '') => {
      const payload = {
        systemInstruction: { parts: [{ text: systemPrompt + extraSystem }] },
        contents,
        generationConfig: {
          temperature: 0.25,
          maxOutputTokens: 1600
        }
      };
      if (useTools) {
        payload.tools = [{ google_search: {} }];
      }
      return payload;
    };

    let res;
    try {
      res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(buildPayload(webSearch)),
        signal: AbortSignal.timeout(25000)
      });
    } catch (netErr) {
      if (netErr?.name === 'TimeoutError' || netErr?.name === 'AbortError') {
        throw new Error("AI serveri bilan bog'lanish vaqti tugadi. Qayta urinib ko'ring.");
      }
      throw new Error(`AI serveriga ulanib bo'lmadi: ${netErr.message}`);
    }

    let fallbackSources = null;
    if (!res.ok && (res.status === 400 || res.status === 403 || res.status === 429) && webSearch) {
      const errBody = await res.text().catch(() => '');
      const lowerBody = errBody.toLowerCase();
      // If key itself is invalid, fail immediately
      if (lowerBody.includes('api_key_invalid') || lowerBody.includes('api key not valid')) {
        throw new Error(translateApiError(res.status, errBody, 'gemini'));
      }
      // Retry the same model without google_search tool using live Wikipedia / DuckDuckGo grounding
      fallbackSources = await searchForQuestionContext(questionContext, userMessage);
      const refText = fallbackSources.length > 0
        ? `\n\n--- ONLAYN MANBALAR (Tekshirish uchun) ---\n${fallbackSources
            .map((s, i) => `${i + 1}. ${s.title}: ${s.snippet} (${s.url})`)
            .join('\n')}`
        : '';

      try {
        res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify(buildPayload(false, refText)),
          signal: AbortSignal.timeout(25000)
        });
      } catch (netErr) {
        if (netErr?.name === 'TimeoutError' || netErr?.name === 'AbortError') {
          throw new Error("AI serveri bilan bog'lanish vaqti tugadi. Qayta urinib ko'ring.");
        }
        throw new Error(`AI serveriga ulanib bo'lmadi: ${netErr.message}`);
      }
    }

    if (!res.ok) {
      lastStatus = res.status;
      lastErrText = await res.text().catch(() => '');
      // Fall back to next Gemini model for model-not-found, rate-limit, or temporary overload
      if (res.status === 404 || res.status === 429 || res.status === 503) {
        continue;
      }
      throw new Error(translateApiError(res.status, lastErrText, 'gemini'));
    }

    const data = await res.json();
    const candidate = data?.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const content = parts.map((p) => p.text || '').join('').trim();
    if (!content) {
      continue;
    }

    const sources = [];
    const seen = new Set();
    const chunks = candidate?.groundingMetadata?.groundingChunks || [];
    for (const ch of chunks) {
      const web = ch?.web;
      if (web?.uri && /^https?:\/\//i.test(web.uri) && !seen.has(web.uri)) {
        seen.add(web.uri);
        sources.push({
          title: String(web.title || web.uri).slice(0, 140),
          url: web.uri,
          snippet: ''
        });
      }
    }

    if (sources.length === 0 && Array.isArray(fallbackSources)) {
      sources.push(...fallbackSources);
    }

    const searchQueries = Array.isArray(candidate?.groundingMetadata?.webSearchQueries)
      ? candidate.groundingMetadata.webSearchQueries.slice(0, 4)
      : [];

    return {
      content,
      sources: sources.slice(0, 6),
      search_queries: searchQueries,
      provider_used: sources.length > 0 && webSearch ? 'gemini+search' : 'gemini',
      model_used: targetModel
    };
  }

  throw new Error(translateApiError(lastStatus || 502, lastErrText, 'gemini'));
}

async function callOpenAiCompatible({
  apiKey,
  model,
  baseUrl,
  webSearch,
  systemPrompt,
  history,
  userMessage,
  imageAttachment,
  questionContext
}) {
  const cleanBase = (baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const endpoint = `${cleanBase}/chat/completions`;
  const targetModel = model || 'gpt-4o-mini';

  let sources = [];
  let effectiveSystem = systemPrompt;
  if (webSearch) {
    sources = await searchForQuestionContext(questionContext, userMessage);
    if (sources.length > 0) {
      const refText = sources
        .map((s, i) => `${i + 1}. ${s.title}\n   Mazmuni: ${s.snippet}\n   Havola: ${s.url}`)
        .join('\n');
      effectiveSystem += `\n\n--- ONLAYN MANBALAR (Tekshirish uchun) ---\n${refText}`;
    }
  }

  const messages = [{ role: 'system', content: effectiveSystem }];
  for (const msg of history || []) {
    messages.push({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: String(msg.content || '')
    });
  }
  if (imageAttachment?.kind === 'inline_data') {
    messages.push({
      role: 'user',
      content: [
        { type: 'text', text: String(userMessage || '') },
        {
          type: 'image_url',
          image_url: {
            url: `data:${imageAttachment.mime_type};base64,${imageAttachment.data}`
          }
        }
      ]
    });
  } else {
    messages.push({ role: 'user', content: String(userMessage || '') });
  }

  let res;
  try {
    res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: targetModel,
        messages,
        temperature: 0.25,
        max_tokens: 1500
      }),
      signal: AbortSignal.timeout(25000)
    });
  } catch (netErr) {
    if (netErr?.name === 'TimeoutError' || netErr?.name === 'AbortError') {
      throw new Error("AI serveri bilan bog'lanish vaqti tugadi. Qayta urinib ko'ring.");
    }
    throw new Error(`AI serveriga ulanib bo'lmadi: ${netErr.message}`);
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(translateApiError(res.status, errText, 'openai'));
  }

  const data = await res.json();
  const content = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!content) {
    throw new Error("AI API bo'sh javob qaytardi");
  }

  return {
    content,
    sources,
    search_queries: [],
    provider_used: sources.length > 0 ? 'openai+search' : 'openai',
    model_used: targetModel
  };
}

function buildOnlineSearchReply({
  userMessage,
  questionContext,
  sources,
  imageAttachment = null,
  isManager = false
}) {
  const lines = [];

  if (questionContext) {
    const correctOpt = (questionContext.options || []).find((o) => o.is_correct);
    const selectedOpt = (questionContext.options || []).find(
      (o) => Number(o.id) === Number(questionContext.selected_option_id)
    );
    const userWasCorrect = Boolean(
      selectedOpt && correctOpt && Number(selectedOpt.id) === Number(correctOpt.id)
    );

    lines.push("**Bahsli savol bo'yicha onlayn tekshiruv**");
    lines.push('');
    lines.push(
      correctOpt
        ? `**Xulosa (Platforma kaliti):** ${correctOpt.label}) ${correctOpt.option_text}`
        : "**Xulosa (Platforma kaliti):** ko'rsatilmagan"
    );
    if (selectedOpt) {
      lines.push(
        `**Sizning tanlovingiz:** ${selectedOpt.label}) ${selectedOpt.option_text} (${userWasCorrect ? "to'g'ri" : "noto'g'ri"})`
      );
    }
    if (questionContext.explanation) {
      lines.push('');
      lines.push(`**Rasmiy izoh:** ${questionContext.explanation}`);
    }

    lines.push('');
    if (sources.length > 0) {
      lines.push("**Onlayn manbalardan topilgan ma'lumotlar:**");
      const correctTokens = normalizeSearchQuery(correctOpt?.option_text || '')
        .toLowerCase()
        .split(' ')
        .filter((w) => w.length >= 4);
      let matchedText = false;

      for (const s of sources) {
        const snippetLower = `${s.title} ${s.snippet}`.toLowerCase();
        if (correctTokens.some((tok) => snippetLower.includes(tok))) {
          matchedText = true;
        }
        lines.push(`- **${s.title}:** ${s.snippet || "Havolani ochib batafsil o'qishingiz mumkin."}`);
      }

      lines.push('');
      lines.push(
        matchedText
          ? "**Platforma kaliti tekshiruvi:** Onlayn manbalardagi matnlarda belgilangan javobga oid kalit tushunchalar uchraydi — yuqoridagi havolalar orqali asl manbani ham solishtirib ko'ring."
          : "**Platforma kaliti tekshiruvi:** Yuqoridagi manbalar mavzu bo'yicha umumiy ma'lumot beradi. Bahsli holatda havolalarni ochib tekshiring yoki administratorga murojaat qiling."
      );
    } else {
      lines.push("Hozircha bu savol bo'yicha onlayn ensiklopediyalardan bevosita maqola topilmadi.");
    }
  } else {
    lines.push(`**So'rov:** ${userMessage}`);
    lines.push('');
    if (imageAttachment?.kind === 'inline_data') {
      lines.push(
        "**Rasm qabul qilindi:** Rasmni vizual o'qish va ichidagi matn/formulalarni to'liq tahlil qilish uchun **Google Gemini** (`AIza...`) rejimi yoqilishi kerak."
      );
      lines.push('');
    }
    if (sources.length > 0) {
      lines.push("**Onlayn manbalardan topilgan ma'lumotlar:**");
      for (const s of sources) {
        lines.push(`- **${s.title}:** ${s.snippet || "Havolani ochib batafsil o'qishingiz mumkin."}`);
      }
      lines.push('');
      lines.push("To'liq maqolalarni pastdagi **\"Onlayn manbalar\"** tugmalari orqali ochishingiz mumkin.");
    } else if (!imageAttachment) {
      lines.push(
        "Afsuski, bu so'rov bo'yicha Wikipedia / ochiq manbalardan aniq maqola topilmadi. Savolni qisqaroq va asosiy atama bilan yozib ko'ring (masalan: *\"Gandimiyon shartnomasi\"*, *\"Amir Temur\"*, *\"Puni urushlari\"*)."
      );
    }
  }

  if (isManager) {
    lines.push('');
    lines.push(
      "> **Admin eslatmasi:** Yuqoridagi **AI Sozlamalari** bo'limida bepul Google Gemini API kalitini (`AIza...`) ulasangiz, to'liq suhbatdosh AI + Google Search tekshiruvi va rasmli savollar tahlili ishga tushadi."
    );
  }

  return lines.join('\n');
}

export async function generateAiReply({
  db,
  userMessage,
  history = [],
  questionContext = null,
  imageUrl = '',
  isManager = false
}) {
  const cfg = getAiConfig(db);
  const effectiveImageUrl = imageUrl || questionContext?.image_url || '';
  const imageAttachment = effectiveImageUrl
    ? loadQuestionImageAttachment(effectiveImageUrl)
    : null;
  const systemPrompt = buildSystemPrompt(questionContext, imageAttachment);

  if (cfg.effectiveProvider === 'gemini' && cfg.apiKey) {
    return callGemini({
      apiKey: cfg.apiKey,
      model: cfg.model,
      webSearch: cfg.webSearch,
      systemPrompt,
      history,
      userMessage,
      imageAttachment,
      questionContext
    });
  }

  if (cfg.effectiveProvider === 'openai' && cfg.apiKey) {
    return callOpenAiCompatible({
      apiKey: cfg.apiKey,
      model: cfg.model,
      baseUrl: cfg.baseUrl,
      webSearch: cfg.webSearch,
      systemPrompt,
      history,
      userMessage,
      imageAttachment,
      questionContext
    });
  }

  // Zero-key built-in online verification mode
  const sources = cfg.webSearch
    ? await searchForQuestionContext(questionContext, userMessage)
    : [];
  const content = buildOnlineSearchReply({
    userMessage,
    questionContext,
    sources,
    imageAttachment,
    isManager
  });

  return {
    content,
    sources,
    search_queries: [],
    provider_used: 'online_search',
    model_used: ''
  };
}
