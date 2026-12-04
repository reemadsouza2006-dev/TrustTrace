import assert from 'node:assert/strict';
import { TRANSLATIONS } from '../src/i18n/translations.js';

const translate = (lang, key) => (TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key);
const getSafeLang = (val) => (['en', 'hi', 'kn'].includes(val) ? val : 'en');

const enKeys = Object.keys(TRANSLATIONS.en).sort();
const hiKeys = Object.keys(TRANSLATIONS.hi).sort();
const knKeys = Object.keys(TRANSLATIONS.kn).sort();

// 1. Identical keys across en, hi, kn
assert.deepEqual(hiKeys, enKeys, 'Hindi keys must match English keys');
assert.deepEqual(knKeys, enKeys, 'Kannada keys must match English keys');

// 2. No empty translation values
for (const lang of ['en', 'hi', 'kn']) {
  for (const k of enKeys) {
    assert.ok(typeof TRANSLATIONS[lang][k] === 'string' && TRANSLATIONS[lang][k].trim().length > 0, `Empty value for ${lang}.${k}`);
  }
}

// 3. Placeholders match across languages
const getVars = (s) => (s.match(/\{[a-zA-Z0-9_]+\}/g) || []).sort();
for (const k of enKeys) {
  const enVars = getVars(TRANSLATIONS.en[k]);
  assert.deepEqual(getVars(TRANSLATIONS.hi[k]), enVars, `Placeholder mismatch in hi.${k}`);
  assert.deepEqual(getVars(TRANSLATIONS.kn[k]), enVars, `Placeholder mismatch in kn.${k}`);
}

// 4. Every level and exposure question/option has translations
for (const lvl of ['Critical', 'High', 'Medium', 'Low', 'Inconclusive']) {
  assert.ok(TRANSLATIONS.en[`level.${lvl}`]);
  assert.ok(TRANSLATIONS.hi[`level.${lvl}`]);
  assert.ok(TRANSLATIONS.kn[`level.${lvl}`]);
}
for (const opt of ['yes', 'no', 'not_sure']) {
  assert.ok(TRANSLATIONS.en[`exposure.opt.${opt}`]);
  assert.ok(TRANSLATIONS.hi[`exposure.opt.${opt}`]);
  assert.ok(TRANSLATIONS.kn[`exposure.opt.${opt}`]);
}

// 5. Missing keys fall back to English, then to key
assert.equal(translate('hi', 'non.existent.key'), 'non.existent.key');
assert.equal(translate('xx', 'nav.home'), 'Home');

// 6. Invalid stored languages fall back to English
assert.equal(getSafeLang('fr'), 'en');
assert.equal(getSafeLang(null), 'en');

console.log(`PASS  i18n verification (${enKeys.length} keys across en, hi, kn)`);
