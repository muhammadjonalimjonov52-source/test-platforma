import express from 'express';
import { getDb } from '../db/database.js';
import { authenticate } from '../middleware/auth.js';
import { getAiConfig } from '../services/aiService.js';

const router = express.Router();
router.use(authenticate);

const VALID_EMOTIONS = new Set([
  'happy',
  'empathetic',
  'excited',
  'thinking',
  'encouraging',
  'playful'
]);

// Simple in-memory LRU cache for TTS WAV buffers (max 40 entries)
const ttsCache = new Map();
function cacheGet(key) {
  if (!ttsCache.has(key)) return null;
  const val = ttsCache.get(key);
  ttsCache.delete(key);
  ttsCache.set(key, val);
  return val;
}
function cacheSet(key, buf) {
  if (ttsCache.has(key)) ttsCache.delete(key);
  ttsCache.set(key, buf);
  if (ttsCache.size > 40) {
    const oldest = ttsCache.keys().next().value;
    ttsCache.delete(oldest);
  }
}

function pcm16ToWavBuffer(pcmBuf, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // AudioFormat 1 = PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuf.length, 40);

  return Buffer.concat([header, pcmBuf]);
}

function cleanSpokenText(text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*/g, '')
    .replace(/^#+\s*/gm, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseJsonSafe(raw) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function buildFallbackReply({ message, subject, mode }) {
  const m = String(message || '').toLowerCase();
  const isTired = /(charch|zerik|qiyin|tushunm|xafa|yomon|asab|stress)/.test(m);
  const subj = subject && subject !== 'Erkin suhbat' ? subject : 'Tarix';

  if (isTired) {
    return {
      reply_text:
        "Ey do‘stim, tushunib turibman, hammamizda shunaqa charchaydigan payt bo‘ladi. Kichik tanaffus qilib bir qultum suv iching, keyin xohlasangiz o‘yin shaklida bitta oson savol bilan boshlaymiz!",
      emotion: 'empathetic',
      user_mood_detected: 'Charchagan',
      quiz_question: null,
      follow_up_prompts: ['Ha, oson savol ber!', 'Qiziqarli fakt ayt', 'Biroz gaplashaylik'],
      user_transcript: message || ''
    };
  }

  if (mode === 'blitz' || /savol/.test(m)) {
    return {
      reply_text: `Zo‘r, keling ${subj} fanidan tezkor sinov qilamiz! Tayyor bo‘lsangiz, javobingizni tanlang — birga tahlil qilamiz!`,
      emotion: 'playful',
      user_mood_detected: 'Tayyor',
      quiz_question: {
        question:
          subj === 'Tarix'
            ? 'Amir Temur qaysi yilda tavallud topgan?'
            : subj === 'Matematika'
              ? 'x^2 - 9 = 0 tenglamaning musbat ildizi nechaga teng?'
              : 'O‘zbekiston Respublikasi Konstitutsiyasi qaysi kunda qabul qilingan?',
        options:
          subj === 'Tarix'
            ? ['A) 1330-yil', 'B) 1336-yil', 'C) 1342-yil', 'D) 1370-yil']
            : subj === 'Matematika'
              ? ['A) 2', 'B) 3', 'C) 6', 'D) 9']
              : ['A) 1-sentabr', 'B) 8-dekabr', 'C) 18-noyabr', 'D) 2-iyul'],
        correct_hint: subj === 'Tarix' ? 'B' : subj === 'Matematika' ? 'B' : 'B'
      },
      follow_up_prompts: ['Yana bitta savol ber', 'Boshqa fan tanlaymiz', 'Qiziqarli fakt ayt'],
      user_transcript: message || ''
    };
  }

  return {
    reply_text:
      "Salom, do‘stim! Zo‘r gap aytdingiz. Keling, bugun kayfiyatni ko‘tarib, ham suhbatlashamiz, ham bilimlaringizni qiziqarli savollar bilan charxlaymiz. Qaysi fandan boshlaymiz?",
    emotion: 'happy',
    user_mood_detected: 'Yaxshi',
    quiz_question: null,
    follow_up_prompts: ['Menga savol ber!', 'Qiziqarli fakt ayt', 'Charchadim, ruhlantir'],
    user_transcript: message || ''
  };
}

// POST /api/companion/chat — conversational 3D Uzbek peer ("Bekzod")
router.post('/chat', async (req, res) => {
  const rawMessage = String(req.body.message || '').trim().slice(0, 1200);
  const subject = String(req.body.subject || 'Erkin suhbat').trim().slice(0, 80);
  const mode = ['chat_quiz', 'blitz', 'motivation'].includes(req.body.mode)
    ? req.body.mode
    : 'chat_quiz';
  const streak = Math.max(0, Math.floor(Number(req.body.streak || 0)));
  const history = Array.isArray(req.body.history) ? req.body.history.slice(-12) : [];
  const audioBase64 = typeof req.body.audio_base64 === 'string' ? req.body.audio_base64.trim() : '';
  const audioMime = typeof req.body.audio_mime === 'string' ? req.body.audio_mime.trim() : 'audio/webm';

  if (!rawMessage && !audioBase64) {
    return res.status(400).json({ error: 'Xabar yoki ovozli yozuv yuboring' });
  }

  const db = getDb();
  const cfg = getAiConfig(db);

  if (!cfg.enabled || !cfg.apiKey || cfg.effectiveProvider !== 'gemini') {
    const fb = buildFallbackReply({ message: rawMessage, subject, mode });
    return res.json({ ...fb, provider_used: 'fallback' });
  }

  const studentName = String(req.user?.full_name || 'Do‘stim').split(' ')[0];
  const historyLines = history
    .map((h) => `${h.role === 'user' ? studentName : 'Bekzod'}: ${String(h.text || '').slice(0, 260)}`)
    .join('\n');

  const modeHint =
    mode === 'blitz'
      ? 'TEZKOR VIKTORINA rejimi: har safar qiziqarli 1 ta test savolini ("quiz_question") bering, to‘g‘ri javobga qisqa quvonch bilan reaksiya bildiring va darhol keyingisini bering!'
      : mode === 'motivation'
        ? 'MOTIVATSIYA VA DO‘STONA SUHBAT rejimi: avvalo foydalanuvchining kayfiyati va his-tuyg‘ularini his qiling, samimiy qo‘llab-quvvatlang, hazil-mutoyiba bilan ruhlantiring.'
        : 'SUHBAT + SAVOL rejimi: samimiy gaplashing, his-tuyg‘uni sezing, har 1-2 xabarda tanlangan fan bo‘yicha qiziqarli kichik savol yoki fakt qo‘shing.';

  const systemPrompt = [
    `Siz "Bekzod" — 19 yoshli aqlli, hazilkash, samimiy va juda quvnoq o‘zbek talaba-do‘stsiz.`,
    `Foydalanuvchining ismi: ${studentName}. Ketma-ket to‘g‘ri javoblari: ${streak} ta.`,
    `Hozirgi fan: ${subject}.`,
    `Rejim: ${modeHint}`,
    '',
    `QAT'IY QOIDALAR:`,
    `1. Faqat sof, tabiiy, jonli O‘ZBEK TILIDA (Lotin alifbosida, to‘g‘ri o‘, g‘, ’ belgilari bilan) gaplashing — xuddi 19 yoshli samimiy do‘st kabi!`,
    `2. "reply_text" matni ovozli o‘qishga (TTS) mo‘ljallangan: 2–4 ta ravon, jonli jumla bo‘lsin. Unda hech qanday **, #, _, emoji yoki ro‘yxat belgilari ISHLATMANG!`,
    `3. Foydalanuvchining kayfiyati/hissini (charchagan, zerikkan, xursand, hayajonda, stressda, qiziqqan) albatta his qiling va iliq javob bering.`,
    `4. Hech qachon tutilmang, zeriktirmang, doimo suhbatni jonli davom ettiring.`,
    `5. Agar foydalanuvchi ovoz yuborgan bo‘lsa, uni aniq tushunib "user_transcript" ga yozing.`,
    `6. Fan bo‘yicha savol berish o‘rinli bo‘lsa, "quiz_question" obyektini to‘ldiring (4 ta A/B/C/D variant bilan), aks holda null qoldiring.`,
    '',
    historyLines ? `Oldingi suhbat:\n${historyLines}\n` : '',
    `Faqat SOF JSON obyekt qaytaring:`,
    `{`,
    `  "reply_text": "Tabiiy ovozda aytiladigan o‘zbekcha javob (2-4 jumla, emojisiz)",`,
    `  "emotion": "happy" | "empathetic" | "excited" | "thinking" | "encouraging" | "playful",`,
    `  "user_mood_detected": "1-2 so‘z (masalan: Quvnoq, Charchagan, Qiziqqan, Xavotirda)",`,
    `  "user_transcript": "Foydalanuvchi aytgan/yozgan gap",`,
    `  "quiz_question": null YOKI {"question": "Savol matni?", "options": ["A) ...", "B) ...", "C) ...", "D) ..."], "correct_hint": "B"},`,
    `  "follow_up_prompts": ["Qisqa javob/taklif 1", "Taklif 2", "Taklif 3"]`,
    `}`
  ].join('\n');

  const userParts = [];
  if (audioBase64) {
    userParts.push({
      inlineData: {
        mimeType: audioMime || 'audio/webm',
        data: audioBase64
      }
    });
    userParts.push({
      text: rawMessage
        ? `${systemPrompt}\n\nFoydalanuvchi ovozi + izohi: ${rawMessage}`
        : `${systemPrompt}\n\nFoydalanuvchining ovozli xabarini tinglab, o‘zbekcha samimiy javob bering.`
    });
  } else {
    userParts.push({
      text: `${systemPrompt}\n\n${studentName}: ${rawMessage}`
    });
  }

  const models = [
    ...new Set(
      [cfg.model, 'gemini-3-flash-preview', 'gemini-2.5-flash', 'gemini-3.1-flash-lite'].filter(Boolean)
    )
  ];

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;
    const isFlash3 = model.includes('gemini-3');
    const payload = {
      contents: [{ role: 'user', parts: userParts }],
      generationConfig: {
        temperature: 0.78,
        maxOutputTokens: 1100,
        responseMimeType: 'application/json',
        ...(isFlash3 ? { thinkingConfig: { thinkingBudget: 0 } } : {})
      }
    };

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': cfg.apiKey
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(25000)
      });
      if (!resp.ok) continue;
      const data = await resp.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const text = parts
        .filter((p) => !p.thought && typeof p.text === 'string')
        .map((p) => p.text)
        .join('')
        .trim();
      const parsed = parseJsonSafe(text);
      if (parsed && parsed.reply_text) {
        const emotion = VALID_EMOTIONS.has(parsed.emotion) ? parsed.emotion : 'happy';
        let quizQuestion = null;
        if (
          parsed.quiz_question &&
          typeof parsed.quiz_question === 'object' &&
          parsed.quiz_question.question &&
          Array.isArray(parsed.quiz_question.options) &&
          parsed.quiz_question.options.length >= 2
        ) {
          quizQuestion = {
            question: String(parsed.quiz_question.question).trim().slice(0, 300),
            options: parsed.quiz_question.options.slice(0, 4).map((o) => String(o).trim().slice(0, 120)),
            correct_hint: String(parsed.quiz_question.correct_hint || '').trim().slice(0, 2)
          };
        }

        const followUps = Array.isArray(parsed.follow_up_prompts)
          ? parsed.follow_up_prompts
              .map((x) => String(x || '').trim().slice(0, 56))
              .filter(Boolean)
              .slice(0, 3)
          : ['Yana savol ber!', 'Qiziqarli fakt ayt', 'Boshqa mavzuga o‘tamiz'];

        return res.json({
          reply_text: cleanSpokenText(parsed.reply_text),
          emotion,
          user_mood_detected: String(parsed.user_mood_detected || '').trim().slice(0, 30),
          user_transcript: String(parsed.user_transcript || rawMessage || '').trim().slice(0, 600),
          quiz_question: quizQuestion,
          follow_up_prompts: followUps,
          provider_used: model
        });
      }
    } catch {
      continue;
    }
  }

  const fb = buildFallbackReply({ message: rawMessage, subject, mode });
  return res.json({ ...fb, provider_used: 'fallback' });
});

// POST /api/companion/tts — Native spoken Uzbek audio via Gemini TTS
router.post('/tts', async (req, res) => {
  const text = cleanSpokenText(req.body.text).slice(0, 650);
  const emotion = VALID_EMOTIONS.has(req.body.emotion) ? req.body.emotion : 'happy';
  if (!text) {
    return res.status(400).json({ error: 'Ovozga aylantirish uchun matn bo‘sh' });
  }

  const cacheKey = `${emotion}::${text}`;
  const cached = cacheGet(cacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('X-TTS-Cache', 'HIT');
    return res.send(cached);
  }

  const db = getDb();
  const cfg = getAiConfig(db);
  if (!cfg.enabled || !cfg.apiKey || cfg.effectiveProvider !== 'gemini') {
    return res.status(503).json({ error: 'Gemini TTS kaliti sozlanmagan' });
  }

  const toneMap = {
    happy: 'cheerful, warm, smiling',
    empathetic: 'gentle, caring, comforting',
    excited: 'energetic, enthusiastic, upbeat',
    thinking: 'calm, curious, thoughtful',
    encouraging: 'motivating, confident, friendly',
    playful: 'fun, lively, witty'
  };
  const toneDesc = toneMap[emotion] || 'warm, natural, friendly';

  const ttsPrompt = `Speak the following Uzbek text aloud naturally as a friendly 19-year-old Uzbek male university student with authentic, crystal-clear Uzbek pronunciation and a ${toneDesc} tone. Read ONLY the text verbatim with smooth natural pacing and zero extra words:\n${text}`;

  const ttsModels = ['gemini-2.5-flash-preview-tts', 'gemini-3.1-flash-tts-preview'];

  for (const model of ttsModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': cfg.apiKey
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: ttsPrompt }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: 'Puck'
                }
              }
            }
          }
        }),
        signal: AbortSignal.timeout(25000)
      });

      if (!resp.ok) continue;
      const data = await resp.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p) => p?.inlineData?.data);
      if (!audioPart) continue;

      const mime = String(audioPart.inlineData.mimeType || '').toLowerCase();
      const rawBuf = Buffer.from(audioPart.inlineData.data, 'base64');
      if (rawBuf.length < 100) continue;

      let wavBuf = rawBuf;
      if (mime.includes('l16') || mime.includes('pcm') || !mime.includes('wav')) {
        const rateMatch = mime.match(/rate=(\d+)/);
        const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
        wavBuf = pcm16ToWavBuffer(rawBuf, sampleRate, 1, 16);
      }

      cacheSet(cacheKey, wavBuf);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('X-TTS-Model', model);
      return res.send(wavBuf);
    } catch {
      continue;
    }
  }

  return res.status(503).json({ error: 'Ovoz sintez qilib bo‘lmadi' });
});

export default router;
