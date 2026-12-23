const AI_SETTING_KEYS = [
  'ai_enabled',
  'ai_provider',
  'ai_api_key',
  'ai_model',
  'ai_base_url',
  'ai_web_search'
];

const USER_AGENT = 'TestPlatformaAI/1.0 (+https://test-platforma.local)';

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

export function resolveEffectiveProvider(provider, apiKey, envKeyType = '') {
  const normalized = String(provider || 'auto').trim().toLowerCase();
  if (normalized === 'online_search') return 'online_search';
  if (normalized === 'gemini' && apiKey) return 'gemini';
  if (normalized === 'openai' && apiKey) return 'openai';
  if (normalized === 'auto') {
    if (apiKey) {
      if (apiKey.startsWith('AIza') || envKeyType === 'gemini') return 'gemini';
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
      envKeyType = envGenericKey.startsWith('AIza') ? 'gemini' : 'openai';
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
        ? 'gemini-2.5-flash'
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
  let text = String(rawText || '')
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
  let extractsById = new Map();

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

function formatQuestionContextBlock(ctx) {
  if (!ctx) return '';
  const lines = [
    `Test nomi: ${ctx.test_title || 'Test'}`,
    `Savol: ${ctx.question_text}`
  ];
  if (ctx.code_snippet) {
    lines.push(`Kod / matn:\n${ctx.code_snippet}`);
  }
  lines.push('Variantlar:');
  for (const opt of ctx.options || []) {
    const tags = [];
    if (opt.is_correct) tags.push('platforma belgilagan to\'g\'ri javob');
    if (ctx.selected_option_id && Number(opt.id) === Number(ctx.selected_option_id)) {
      tags.push('o\'quvchi tanlagan javob');
    }
    const suffix = tags.length ? ` [${tags.join(', ')}]` : '';
    lines.push(`${opt.label}) ${opt.option_text}${suffix}`);
  }
  if (ctx.explanation) {
    lines.push(`Platformadagi izoh: ${ctx.explanation}`);
  }
  return lines.join('\n');
}

function buildSystemPrompt(questionContext) {
  const base = [
    "Siz O'zbekiston ta'lim va test platformasining aqlli AI Yordamchisisiz.",
    "Foydalanuvchilarga doimo aniq, xolis, tushunarli va faktlarga asoslangan javobni o'zbek tilida bering."
  ];
  if (questionContext) {
    base.push(
      "Quyidagi test savoli bahsli deb yuborildi. Vazifangiz:",
      "1) Savolni onlayn bilim va manbalar asosida xolis tekshiring.",
      "2) Qaysi variant HAQIQATAN to'g'ri ekanini va nima uchun shundayligini aniq tushuntiring.",
      "3) Qolgan variantlar nima uchun noto'g'ri ekanini qisqa ko'rsating.",
      "4) Agar platforma belgilagan javob kaliti bahsli yoki xato ko'rinsa, buni ochiq va halol ta'kidlang.",
      "",
      "--- SAVOL KONTEKSTI ---",
      formatQuestionContextBlock(questionContext)
    );
  }
  return base.join('\n');
}

async function callGemini({ apiKey, model, webSearch, systemPrompt, history, userMessage }) {
  const targetModel = model || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent`;

  const contents = [];
  for (const msg of history || []) {
    contents.push({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(msg.content || '') }]
    });
  }
  contents.push({
    role: 'user',
    parts: [{ text: String(userMessage || '') }]
  });

  const payload = {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 1500
    }
  };
  if (webSearch) {
    payload.tools = [{ google_search: {} }];
  }

  let res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(25000)
  });

  let usedFallbackSearch = false;
  if (!res.ok && res.status === 400 && webSearch) {
    // Retry without google_search tool if model doesn't support it
    delete payload.tools;
    const wikiSources = await searchOnlineSources(userMessage);
    if (wikiSources.length > 0) {
      const refText = wikiSources
        .map((s, i) => `${i + 1}. ${s.title}: ${s.snippet} (${s.url})`)
        .join('\n');
      payload.systemInstruction.parts[0].text += `\n\n--- ONLAYN MANBALAR ---\n${refText}`;
    }
    res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(25000)
    });
    usedFallbackSearch = wikiSources;
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini API xatosi (${res.status}): ${errText.slice(0, 260)}`);
  }

  const data = await res.json();
  const candidate = data?.candidates?.[0];
  const parts = candidate?.content?.parts || [];
  const content = parts.map((p) => p.text || '').join('').trim();
  if (!content) {
    throw new Error('Gemini API bo\'sh javob qaytardi');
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

  if (sources.length === 0 && Array.isArray(usedFallbackSearch)) {
    sources.push(...usedFallbackSearch);
  }

  return {
    content,
    sources: sources.slice(0, 6),
    provider_used: sources.length > 0 && webSearch ? 'gemini+search' : 'gemini'
  };
}

async function callOpenAiCompatible({ apiKey, model, baseUrl, webSearch, systemPrompt, history, userMessage, searchSeed }) {
  const cleanBase = (baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const endpoint = `${cleanBase}/chat/completions`;
  const targetModel = model || 'gpt-4o-mini';

  let sources = [];
  let effectiveSystem = systemPrompt;
  if (webSearch) {
    sources = await searchOnlineSources(searchSeed || userMessage);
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
  messages.push({ role: 'user', content: String(userMessage || '') });

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: targetModel,
      messages,
      temperature: 0.3,
      max_tokens: 1400
    }),
    signal: AbortSignal.timeout(25000)
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`AI API xatosi (${res.status}): ${errText.slice(0, 260)}`);
  }

  const data = await res.json();
  const content = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!content) {
    throw new Error('AI API bo\'sh javob qaytardi');
  }

  return {
    content,
    sources,
    provider_used: sources.length > 0 ? 'openai+search' : 'openai'
  };
}

function buildOnlineSearchReply({ userMessage, questionContext, sources }) {
  const lines = [];

  if (questionContext) {
    const correctOpt = (questionContext.options || []).find((o) => o.is_correct);
    const selectedOpt = (questionContext.options || []).find(
      (o) => Number(o.id) === Number(questionContext.selected_option_id)
    );
    const userWasCorrect = Boolean(selectedOpt && correctOpt && Number(selectedOpt.id) === Number(correctOpt.id));

    lines.push('**Bahsli savol bo\'yicha onlayn tekshiruv**');
    lines.push('');
    lines.push(
      correctOpt
        ? `**Platforma belgilagan to'g'ri javob:** ${correctOpt.label}) ${correctOpt.option_text}`
        : '**Platforma belgilagan to\'g\'ri javob:** ko\'rsatilmagan'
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
      lines.push('**Onlayn manbalardan topilgan ma\'lumotlar:**');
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
        lines.push(`- **${s.title}:** ${s.snippet || 'Havolani ochib batafsil o\'qishingiz mumkin.'}`);
      }

      lines.push('');
      lines.push(
        matchedText
          ? '**Dastlabki solishtirish:** Onlayn manbalardagi matnlarda belgilangan javobga oid kalit tushunchalar uchraydi — yuqoridagi havolalar orqali asl manbani ham tekshirib ko\'ring.'
          : '**Eslatma:** Yuqoridagi manbalar mavzu bo\'yicha umumiy ma\'lumot beradi. Agar fakt hali ham bahsli bo\'lsa, Admin panelga murojaat qiling yoki havolalarni ochib solishtiring.'
      );
    } else {
      lines.push('Hozircha bu savol bo\'yicha onlayn ensiklopediyalardan bevosita maqola topilmadi.');
    }
  } else {
    lines.push(`**So'rov:** ${userMessage}`);
    lines.push('');
    if (sources.length > 0) {
      lines.push('**Onlayn manbalardan topilgan ma\'lumotlar:**');
      for (const s of sources) {
        lines.push(`- **${s.title}:** ${s.snippet || 'Havolani ochib batafsil o\'qishingiz mumkin.'}`);
      }
      lines.push('');
      lines.push('To\'liq maqolalarni pastdagi **"Onlayn manbalar"** tugmalari orqali ochishingiz mumkin.');
    } else {
      lines.push(
        'Afsuski, bu so\'rov bo\'yicha Wikipedia / ochiq manbalardan aniq maqola topilmadi. Savolni qisqaroq va asosiy atama bilan yozib ko\'ring (masalan: *"Gandimiyon shartnomasi"*, *"Amir Temur"*, *"Puni urushlari"*).'
      );
    }
  }

  lines.push('');
  lines.push(
    '> **Maslahat:** Admin panel → **AI Yordamchi → AI Sozlamalari** bo\'limida bepul Google Gemini API kalitini ulasangiz, to\'liq suhbatdosh AI + Google Search tekshiruvi ishga tushadi.'
  );

  return lines.join('\n');
}

export async function generateAiReply({ db, userMessage, history = [], questionContext = null }) {
  const cfg = getAiConfig(db);
  const systemPrompt = buildSystemPrompt(questionContext);

  const correctOptionText = questionContext?.options?.find((o) => o.is_correct)?.option_text || '';
  const searchSeed = questionContext
    ? `${questionContext.question_text} ${correctOptionText}`.trim()
    : userMessage;

  if (cfg.effectiveProvider === 'gemini' && cfg.apiKey) {
    return callGemini({
      apiKey: cfg.apiKey,
      model: cfg.model,
      webSearch: cfg.webSearch,
      systemPrompt,
      history,
      userMessage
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
      searchSeed
    });
  }

  // Zero-key built-in online verification mode
  const sources = cfg.webSearch ? await searchOnlineSources(searchSeed) : [];
  const content = buildOnlineSearchReply({
    userMessage,
    questionContext,
    sources
  });

  return {
    content,
    sources,
    provider_used: 'online_search'
  };
}
