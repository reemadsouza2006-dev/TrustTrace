import assert from 'node:assert/strict';
import { extractUrlsFromText } from '../src/engine/urlExtract.js';
import { analyzeUrl } from '../src/engine/urlAnalyzer.js';
import { TRANSLATIONS } from '../src/i18n/translations.js';

// 1. Legitimate URL: www.sbi.co.in
const sbi = extractUrlsFromText('Visit www.sbi.co.in for official info');
assert.equal(sbi.length, 1);
assert.equal(analyzeUrl(sbi[0].normalized).level, 'Low');

// 2. Suspicious URL: sbi-kyc-update.top/login
const kyc = extractUrlsFromText('Update KYC at sbi-kyc-update.top/login');
assert.equal(kyc.length, 1);
assert.ok(['High', 'Critical'].includes(analyzeUrl(kyc[0].normalized).level));

// 3. Misspelled brand: paypa1-secure.com
const pp = extractUrlsFromText('Login at paypa1-secure.com');
assert.equal(pp.length, 1);
assert.ok(['High', 'Critical'].includes(analyzeUrl(pp[0].normalized).level));

// 4. Multiple URLs and deduplication
const multi = extractUrlsFromText('Go to https://google.com and HTTPS://GOOGLE.COM or http://bit.ly/abc');
assert.equal(multi.length, 2);

// 5. Punctuation cleanup: (https://x.com/a).
const punct = extractUrlsFromText('See (https://x.com/a).');
assert.equal(punct[0].raw, 'https://x.com/a');

// 6. No URLs
assert.equal(extractUrlsFromText('Hello, how are you today?').length, 0);

// 7. Email and fragment rejection
assert.equal(extractUrlsFromText('Email me at user@example.com or check image.png and a.b').length, 0);

// 8. htt ps:// and hxxp:// normalization
const obf = extractUrlsFromText('Visit hxxp://evil.xyz and htt ps://test.com');
assert.equal(obf[0].normalized, 'http://evil.xyz');
assert.equal(obf[1].normalized, 'https://test.com');

// 9. Invalid URLs never classified Low
const invalid = analyzeUrl('not a valid url');
assert.ok(invalid.error);
assert.notEqual(invalid.level, 'Low');

// 10. i18n key parity for ocr.urls.*
for (const k of Object.keys(TRANSLATIONS.en).filter((x) => x.startsWith('ocr.urls.'))) {
  assert.ok(TRANSLATIONS.hi[k], `Missing hi.${k}`);
  assert.ok(TRANSLATIONS.kn[k], `Missing kn.${k}`);
}

console.log('PASS  Screenshot URL extraction, engine integration, and i18n parity (10/10)');
