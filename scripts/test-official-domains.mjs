import assert from 'node:assert/strict';
import { analyzeUrl } from '../src/engine/urlAnalyzer.js';
import { TRANSLATIONS } from '../src/i18n/translations.js';

const abcd = analyzeUrl('https://abcd.com');
assert.equal(abcd.level, 'Medium');
assert.equal(abcd.officialDomain, 'unverified');

const sbi = analyzeUrl('https://sbi.co.in');
assert.equal(sbi.level, 'Low');
assert.equal(sbi.officialDomain, 'verified');

assert.equal(analyzeUrl('https://sbi-kyc-update.top').level, 'High');
assert.equal(analyzeUrl('https://paypa1-secure.com').level, 'High');
assert.equal(analyzeUrl('https://microsoft.fake-login.com').level, 'High');
assert.equal(analyzeUrl('https://microsoft.com').level, 'Low');
assert.equal(analyzeUrl('https://accounts.google.com').level, 'Low');

const g00 = analyzeUrl('https://g00gle.com');
assert.equal(g00.level, 'High');
assert.equal(g00.brandImpersonation, 'detected');

// Unknown domains never LOW
assert.notEqual(analyzeUrl('https://unknown-example-site.org').level, 'Low');

// Unlisted *.gov.in never brand-verified
const unlistedGov = analyzeUrl('https://random-dept.gov.in');
assert.equal(unlistedGov.officialDomain, 'unverified');

// Private IP alone never HIGH
const privIp = analyzeUrl('https://192.168.1.1');
assert.notEqual(privIp.level, 'High');

// i18n key parity for url.*
for (const k of Object.keys(TRANSLATIONS.en).filter((x) => x.startsWith('url.official') || x.startsWith('url.brandImp') || x === 'url.unverifiedNote')) {
  assert.ok(TRANSLATIONS.hi[k], `Missing hi.${k}`);
  assert.ok(TRANSLATIONS.kn[k], `Missing kn.${k}`);
}

console.log('PASS  Official domain verification & brand impersonation (all 12 checks)');
