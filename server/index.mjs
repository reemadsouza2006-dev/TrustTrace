import http from 'node:http';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT || 3001);
const MAX_BODY_BYTES = 16 * 1024; // 16 KB
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 20;
const rateMap = new Map();

export function maskSensitive(raw) {
  let text = String(raw ?? '');
  // Mask card-like 13-19 digit sequences
  text = text.replace(/(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g, '[REDACTED_CARD]');
  // Mask Aadhaar-like 12 digit sequences
  text = text.replace(/(?<![\d+])(?<!\d[ -])[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}(?![ -]?\d)/g, '[REDACTED_AADHAAR]');
  // Mask PAN
  text = text.replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, '[REDACTED_PAN]');
  // Mask live OTPs near OTP keywords
  text = text.replace(/((?:otp|one[- ]time|verification code|security code|ओटीपी|ಒಟಿಪಿ)\D{0,20})(?<!\d)\d{4,8}(?!\d)/gi, '$1[REDACTED_OTP]');
  // Mask passwords / PINs / CVV
  text = text.replace(/((?:password|passcode|pwd|cvv|mpin|pin)\s*(?:is|:|=)\s*)\S{3,}/gi, '$1[REDACTED_SECRET]');
  return text;
}

export function validateRequest(body) {
  if (!body || typeof body !== 'object') return 'Invalid JSON payload.';
  if (body.consent !== true) return 'Explicit user consent is required before AI analysis.';
  if (typeof body.message !== 'string' || !body.message.trim()) return 'Message text is required.';
  if (body.message.length > 5000) return 'Message exceeds 5000 character limit.';
  return null;
}

export function parseGeminiResponse(rawText) {
  const cleaned = String(rawText ?? '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const data = JSON.parse(cleaned);
  const validLevels = new Set(['Low', 'Medium', 'High', 'Critical', 'Inconclusive']);
  return {
    risk_level: validLevels.has(data.risk_level) ? data.risk_level : 'Inconclusive',
    confidence: typeof data.confidence === 'string' ? data.confidence : 'Moderate',
    intent: typeof data.intent === 'string' ? data.intent : 'Unable to determine intent.',
    evidence: Array.isArray(data.evidence) ? data.evidence.slice(0, 6).map(String) : [],
    warning_signs: Array.isArray(data.warning_signs) ? data.warning_signs.slice(0, 6).map(String) : [],
    recommended_actions: Array.isArray(data.recommended_actions) ? data.recommended_actions.slice(0, 5).map(String) : [],
    limitations: typeof data.limitations === 'string'
      ? data.limitations
      : 'AI analysis is contextual and indicative only; it cannot verify sender identity or guarantee safety.',
  };
}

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

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

async function handleAnalyzeAi(req, res) {
  const ip = req.socket?.remoteAddress || 'unknown';
  if (!checkRateLimit(ip)) {
    return sendJson(res, 429, { error: 'Too many requests. Please wait a minute and try again.' });
  }

  let rawBody = '';
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > MAX_BODY_BYTES) {
      return sendJson(res, 413, { error: 'Request payload too large.' });
    }
    rawBody += chunk;
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return sendJson(res, 400, { error: 'Malformed JSON.' });
  }

  const validationError = validateRequest(body);
  if (validationError) return sendJson(res, 400, { error: validationError });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return sendJson(res, 503, { error: 'AI contextual analysis is not configured on the server.' });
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
    return sendJson(res, 200, { ai: parsed });
  } catch {
    return sendJson(res, 502, { error: 'AI contextual analysis is temporarily unavailable.' });
  }
}

export function createServer() {
  return http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api/analyze-ai') {
      return handleAnalyzeAi(req, res);
    }
    if (req.method === 'GET' && req.url === '/api/health') {
      return sendJson(res, 200, { ok: true });
    }
    sendJson(res, 404, { error: 'Not found' });
  });
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('server\\index.mjs') || process.argv[1]?.endsWith('server/index.mjs')) {
  createServer().listen(PORT, () => {
    console.log(`TrustTrace AI backend listening on http://localhost:${PORT}`);
  });
}
