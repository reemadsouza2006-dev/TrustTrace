import assert from 'node:assert/strict';
import { buildSpeechScript, chunkText, filterForSpeech, LANG_TAG, loadVoices, normalizeLang, pickVoice } from '../src/utils/speech.js';
import { TRANSLATIONS } from '../src/i18n/translations.js';

const t = (lang) => (k, vars = {}) => {
  let s = TRANSLATIONS[lang]?.[k] ?? TRANSLATIONS.en[k] ?? k;
  for (const [vk, vv] of Object.entries(vars)) s = s.replaceAll(`{${vk}}`, String(vv));
  return s;
};

// 1. Script order and omission of unavailable sections
const script = buildSpeechScript(
  {
    level: 'Critical',
    score: 88,
    warnings: [{ id: 'otp-request', label: 'Asks you to share an OTP' }],
    actions: ['Do not reply, click links or send money. Block the sender.'],
  },
  { lang: 'en', exposure: null, emergency: 'Call 1930 or visit https://cybercrime.gov.in' },
  t('en')
);
assert.deepEqual(script.map((s) => s.id), ['summary', 'warnings', 'actions', 'emergency']);

// 2. Correct language tags
assert.equal(LANG_TAG.en, 'en-IN');
assert.equal(LANG_TAG.hi, 'hi-IN');
assert.equal(LANG_TAG.kn, 'kn-IN');

// 3. Sensitive information and URLs never appear in speech output
const filtered = filterForSpeech(
  'OTP 482913, card 4111111111111111, PAN ABCDE1234F, email a@b.com, link http://evil.xyz/login, helpline 1930, portal https://cybercrime.gov.in/',
  t('en')
);
assert.ok(!filtered.includes('482913'));
assert.ok(!filtered.includes('4111111111111111'));
assert.ok(!filtered.includes('ABCDE1234F'));
assert.ok(!filtered.includes('a@b.com'));
assert.ok(!filtered.includes('evil.xyz'));
assert.ok(filtered.includes('1930'));
assert.ok(filtered.includes('cybercrime dot gov dot in'));

// 4. No-voice handling, locale normalization, and no wrong-language fallback
const enOnlyVoices = [{ lang: 'en-IN', name: 'English India' }, { lang: 'hi-IN', name: 'Hindi India' }];
assert.equal(pickVoice(enOnlyVoices, 'kn'), null);
assert.equal(pickVoice(enOnlyVoices, 'en')?.lang, 'en-IN');
assert.equal(normalizeLang('kn_IN'), 'kn-in');
assert.equal(pickVoice([{ lang: 'kn_IN', name: 'Kn' }], 'kn')?.lang, 'kn_IN');
assert.equal(pickVoice([{ lang: 'kn', name: 'Kn' }], 'kn')?.lang, 'kn');
assert.equal(pickVoice([{ lang: 'kn-US', name: 'Kn' }], 'kn')?.lang, 'kn-US');
assert.equal(
  pickVoice([{ lang: 'kn-IN', localService: false }, { lang: 'kn-IN', localService: true }], 'kn')?.localService,
  true
);

// 5. Delayed voiceschanged + shared in-flight Promise + listener cleanup
{
  let listeners = [];
  let voices = [];
  const synth = {
    getVoices: () => voices,
    addEventListener: (ev, fn) => { if (ev === 'voiceschanged') listeners.push(fn); },
    removeEventListener: (ev, fn) => { listeners = listeners.filter((f) => f !== fn); },
  };
  const p1 = loadVoices(synth, { timeoutMs: 200, pollMs: 50 });
  const p2 = loadVoices(synth, { timeoutMs: 200, pollMs: 50 });
  assert.equal(p1, p2, 'Should share in-flight Promise');
  setTimeout(() => {
    voices = [{ lang: 'kn-IN', name: 'Kannada' }];
    listeners.forEach((fn) => fn());
  }, 20);
  const loaded = await p1;
  assert.equal(loaded.length, 1);
  assert.equal(listeners.length, 0, 'Should clean up voiceschanged listener');
}

// 6. Polling-based loading
{
  let voices = [];
  const synth = {
    getVoices: () => voices,
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  setTimeout(() => { voices = [{ lang: 'kn-IN', name: 'Kannada' }]; }, 30);
  const loaded = await loadVoices(synth, { timeoutMs: 300, pollMs: 15 });
  assert.equal(loaded.length, 1);
}

// 7. Empty-list timeout
{
  const synth = {
    getVoices: () => [],
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  const loaded = await loadVoices(synth, { timeoutMs: 40, pollMs: 15 });
  assert.deepEqual(loaded, []);
}

// 5. Chunking (~180 chars)
const long = 'Sentence one is here. '.repeat(20);
const chunks = chunkText(long, 180);
assert.ok(chunks.length > 1 && chunks.every((c) => c.length <= 185));

// 6. Translation keys exist in en, hi, kn
const speechKeys = Object.keys(TRANSLATIONS.en).filter((k) => k.startsWith('speech.'));
for (const k of speechKeys) {
  assert.ok(TRANSLATIONS.hi[k], `Missing hi.${k}`);
  assert.ok(TRANSLATIONS.kn[k], `Missing kn.${k}`);
}

console.log(`PASS  Speech script, privacy filter, voice selection, chunking, and ${speechKeys.length} speech.* keys`);
