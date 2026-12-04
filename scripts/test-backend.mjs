import assert from 'node:assert/strict';
import { createServer, maskSensitive, parseGeminiResponse, validateRequest } from '../server/index.mjs';

// 1. Sensitive-data masking
const masked = maskSensitive('OTP is 482913, card 4111 1111 1111 1111, PAN ABCDE1234F, password is mysecret');
assert.ok(!masked.includes('482913'), 'OTP should be masked');
assert.ok(!masked.includes('4111 1111 1111 1111'), 'Card should be masked');
assert.ok(!masked.includes('ABCDE1234F'), 'PAN should be masked');
assert.ok(!masked.includes('mysecret'), 'Password should be masked');
console.log('PASS  Sensitive-data masking');

// 2. Request validation
assert.ok(validateRequest({ message: 'hi', consent: false }), 'Rejects missing consent');
assert.ok(validateRequest({ message: '   ', consent: true }), 'Rejects empty message');
assert.equal(validateRequest({ message: 'Test message', consent: true }), null, 'Accepts valid request');
console.log('PASS  Backend request validation');

// 3. Response parsing
const parsed = parseGeminiResponse('```json\n{"risk_level":"High","confidence":"Moderate","intent":"Phishing","evidence":["Urgent tone"],"warning_signs":["Fake link"],"recommended_actions":["Do not click"],"limitations":"Text only"}\n```');
assert.equal(parsed.risk_level, 'High');
assert.equal(parsed.intent, 'Phishing');
assert.equal(parsed.evidence[0], 'Urgent tone');
console.log('PASS  Gemini response parsing');

// 4. Gemini failure fallback (missing API key -> 503)
delete process.env.GEMINI_API_KEY;
const server = createServer();
await new Promise((resolve) => server.listen(0, resolve));
const { port } = server.address();
const res = await fetch(`http://localhost:${port}/api/analyze-ai`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: 'Share your OTP now', consent: true }),
});
assert.equal(res.status, 503);
const errBody = await res.json();
assert.ok(errBody.error);
server.close();
console.log('PASS  Gemini unavailable fallback (503)');
