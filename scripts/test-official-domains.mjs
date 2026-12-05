import assert from 'node:assert/strict';
import { analyzeUrl } from '../src/engine/urlAnalyzer.js';
import { verifiedInstitutions } from '../src/engine/brands.config.js';
import { TRANSLATIONS } from '../src/i18n/translations.js';

// LOW: official brands & institutions
for (const u of [
  'https://aiet.org.in',
  'https://www.aiet.org.in',
  'https://aiet.edu.in',
  'https://ajiet.edu.in',
  'https://www.ajiet.edu.in',
  'https://microsoft.com',
  'https://sbi.co.in',
  'https://accounts.google.com',
]) {
  const r = analyzeUrl(u);
  assert.equal(r.level, 'Low', `Expected Low for ${u}, got ${r.level}`);
  assert.equal(r.officialDomain, 'verified', `Expected verified for ${u}`);
}

// MEDIUM: unlisted valid domain (honest score 0, classified Medium)
const abcd = analyzeUrl('https://abcd.com');
assert.equal(abcd.level, 'Medium');
assert.equal(abcd.score, 0);
assert.equal(abcd.officialDomain, 'unverified');

// HIGH: brand & institution impersonation
for (const u of [
  'https://fake-ajiet-login.com',
  'https://ajiet.fake-login.com',
  'https://microsoft.fake-login.com',
  'https://sbi-kyc-update.top',
  'https://paypa1-secure.com',
  'https://g00gle.com',
]) {
  const r = analyzeUrl(u);
  assert.equal(r.level, 'High', `Expected High for ${u}, got ${r.level}`);
  assert.equal(r.brandImpersonation, 'detected', `Expected impersonation detected for ${u}`);
}

// Unknown domains never LOW
assert.notEqual(analyzeUrl('https://unknown-example-site.org').level, 'Low');

// Unlisted *.gov.in never brand-verified
assert.equal(analyzeUrl('https://random-dept.gov.in').officialDomain, 'unverified');

// Private IP alone never HIGH
assert.notEqual(analyzeUrl('https://192.168.1.1').level, 'High');

// Data-only institution addition works without code changes
verifiedInstitutions.push({
  id: 'testinst',
  name: 'Test Institute',
  type: 'education',
  officialDomains: ['testinst.edu.in'],
  aliases: ['testinst'],
});
assert.equal(analyzeUrl('https://testinst.edu.in').level, 'Low');
assert.equal(analyzeUrl('https://testinst-login.com').level, 'High');
verifiedInstitutions.pop();

// i18n key parity for url.*
for (const k of Object.keys(TRANSLATIONS.en).filter((x) => x.startsWith('url.official') || x.startsWith('url.brandImp') || x === 'url.unverifiedNote')) {
  assert.ok(TRANSLATIONS.hi[k], `Missing hi.${k}`);
  assert.ok(TRANSLATIONS.kn[k], `Missing kn.${k}`);
}

console.log('PASS  Official domain & education institution verification (all checks)');
