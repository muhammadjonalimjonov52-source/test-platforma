import { getAiConfig } from './aiService.js';

const PROCTOR_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite'
];

const PROCTOR_PROMPT = [
  'You are a strict, accurate online exam proctor inspecting a single front-facing webcam/selfie camera frame.',
  'Analyze ONLY what is clearly visible and return strict JSON with these exact keys:',
  '{',
  '  "people_count": <integer 0 to 5: number of distinct visible human faces or persons>,',
  '  "second_phone_detected": <boolean: true ONLY if another phone, smartphone, tablet, or camera is visibly held up or aimed in the frame; DO NOT trigger on hands, glasses, wall, clothing, or normal room objects>,',
  '  "camera_covered": <boolean: true if the lens is intentionally covered, blocked, or completely pitch-black>,',
  '  "confidence": <"low" | "medium" | "high">,',
  '  "reason_uz": <string: short Uzbek explanation if violation, else "">',
  '}',
  'Be conservative to avoid false positives when only one student is taking the exam normally.'
].join('\n');

const EMPTY_RESULT = {
  checked: false,
  violation: false,
  violation_type: 'none',
  people_count: 1,
  second_phone_detected: false,
  camera_covered: false,
  reason_uz: ''
};

function parseProctorJson(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned);
  return {
    people_count: Math.max(0, Math.min(10, Math.floor(Number(parsed.people_count ?? 1)))),
    second_phone_detected: Boolean(parsed.second_phone_detected),
    camera_covered: Boolean(parsed.camera_covered),
    confidence: ['low', 'medium', 'high'].includes(String(parsed.confidence || '').toLowerCase())
      ? String(parsed.confidence).toLowerCase()
      : 'medium',
    reason_uz: String(parsed.reason_uz || '').trim().slice(0, 180)
  };
}

export async function analyzeProctorFrame({ db, imageBase64 }) {
  const cfg = getAiConfig(db);
  if (cfg.effectiveProvider !== 'gemini' || !cfg.apiKey) {
    return { ...EMPTY_RESULT };
  }

  let raw = String(imageBase64 || '').trim();
  let mimeType = 'image/jpeg';
  const dataUrlMatch = raw.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([\s\S]+)$/i);
  if (dataUrlMatch) {
    mimeType = dataUrlMatch[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : dataUrlMatch[1].toLowerCase();
    raw = dataUrlMatch[2].trim();
  }

  if (!raw || raw.length > 350 * 1024 * 1.4) {
    return { ...EMPTY_RESULT };
  }

  const candidates = [...new Set([cfg.model, ...PROCTOR_MODELS].filter(Boolean))];

  for (const model of candidates) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': cfg.apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                { text: PROCTOR_PROMPT },
                { inline_data: { mime_type: mimeType, data: raw } }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
            maxOutputTokens: 220
          }
        }),
        signal: AbortSignal.timeout(12000)
      });

      if (!res.ok) {
        if (res.status === 404 || res.status === 429 || res.status === 503) {
          continue;
        }
        return { ...EMPTY_RESULT };
      }

      const data = await res.json();
      const text = (data?.candidates?.[0]?.content?.parts || [])
        .map((p) => p.text || '')
        .join('')
        .trim();
      if (!text) continue;

      const parsed = parseProctorJson(text);
      let violation = false;
      let violationType = 'none';
      let reasonUz = '';

      if (parsed.camera_covered) {
        violation = true;
        violationType = 'camera_covered';
        reasonUz = parsed.reason_uz || "Kamera obyektivi berkitib qo'yilgani aniqlandi!";
      } else if (parsed.second_phone_detected && parsed.confidence !== 'low') {
        violation = true;
        violationType = 'phone';
        reasonUz =
          parsed.reason_uz || "Kadrda boshqa telefon yoki rasmga olish qurilmasi aniqlandi!";
      } else if (parsed.people_count >= 2 && parsed.confidence !== 'low') {
        violation = true;
        violationType = 'multiple_people';
        reasonUz =
          parsed.reason_uz || `Kamera kadrida ${parsed.people_count} kishi aniqlandi!`;
      }

      return {
        checked: true,
        violation,
        violation_type: violationType,
        people_count: parsed.people_count,
        second_phone_detected: parsed.second_phone_detected,
        camera_covered: parsed.camera_covered,
        reason_uz: reasonUz,
        model_used: model
      };
    } catch {
      continue;
    }
  }

  return { ...EMPTY_RESULT };
}
