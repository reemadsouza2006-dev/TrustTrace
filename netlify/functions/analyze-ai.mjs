import { GoogleGenAI } from '@google/genai';
import { maskSensitive, parseGeminiResponse, validateRequest } from '../../server/index.mjs';

const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 20;
const rateMap = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    rateMap.set(ip, { start: now, count: 1 });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count += 1;
  return true;
}

export default async (req, context) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const ip = context?.ip || req.headers.get('x-nf-client-connection-ip') || 'unknown';
  if (!checkRateLimit(ip)) {
    return Response.json({ error: 'Too many requests. Please wait a minute and try again.' }, { status: 429 });
  }

  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
    return Response.json({ error: 'Request payload too large.' }, { status: 413 });
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: 'Malformed JSON.' }, { status: 400 });
  }

  const validationError = validateRequest(body);
  if (validationError) {
    return Response.json({ error: validationError }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: 'AI contextual analysis is not configured on the server.' }, { status: 503 });
  }

  const maskedMessage = maskSensitive(body.message);
  const langMap = { en: 'English', hi: 'Hindi', kn: 'Kannada' };
  const safeLang = langMap[body.language] ? body.language : 'en';
  const langName = langMap[safeLang];
  const ruleLevel = body.ruleResult?.level || 'Unknown';
  const ruleWarnings = Array.isArray(body.ruleResult?.warnings)
    ? body.ruleResult.warnings.map((w) => w.label).slice(0, 6)
    : [];

  const prompt = `You are a cybersecurity analyst for TrustTrace. Analyse the following message for scam/phishing indicators.
Support English, Hindi (Devanagari and Hinglish), Kannada (Kannada script and Kannada-English code-mixed text).
Focus on meaning and intent rather than literal keyword translation.
If the message cannot be reliably interpreted (too short, ambiguous, or unsupported language), return risk_level "Inconclusive".
Distinguish between:
- An OTP request (scammer asking the user to share/send an OTP)
- A genuine OTP notification (bank informing the user of an OTP)
- A security warning (advising the user NOT to share credentials)
Identify impersonation, urgency, suspicious payment requests, and social engineering.
Clearly distinguish observed evidence from assumptions. Never claim a message is definitely fraudulent based only on text, and never treat AI confidence as a verified probability.

Rule-engine preliminary level: ${ruleLevel}
Rule-engine findings: ${ruleWarnings.length ? ruleWarnings.join('; ') : 'None'}

Masked message:
"""
${maskedMessage}
"""

Return ONLY valid JSON with these exact keys:
{
  "risk_level": "Low" | "Medium" | "High" | "Critical" | "Inconclusive",
  "confidence": "Low" | "Moderate" | "High",
  "intent": "short summary of apparent message intent",
  "evidence": ["specific observed cues from the text"],
  "warning_signs": ["potential scam or social engineering indicators"],
  "recommended_actions": ["safe, practical next steps for the user"],
  "limitations": "clear note on what cannot be verified from text alone"
}

Write all human-readable string values (intent, evidence, warning_signs, recommended_actions, limitations) in ${langName}, while keeping JSON keys and risk_level/confidence enums in English.`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });
    const parsed = parseGeminiResponse(response.text);
    return Response.json({ ai: parsed }, { status: 200 });
  } catch {
    return Response.json({ error: 'AI contextual analysis is temporarily unavailable.' }, { status: 502 });
  }
};
