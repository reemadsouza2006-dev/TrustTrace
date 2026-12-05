// IDNA/Punycode, NFKC normalisation, script/RTL detection, and confusable skeleton generation.

const CONFUSABLES = {
  '\u0430': 'a', '\u0435': 'e', '\u043e': 'o', '\u0440': 'p', '\u0441': 'c',
  '\u0443': 'y', '\u0445': 'x', '\u0456': 'i', '\u0458': 'j', '\u04cf': 'l',
  '\u04bb': 'h', '\u0501': 'd', '\u03b1': 'a', '\u03bf': 'o', '\u03c1': 'p',
  '\u03b5': 'e', '\u03b9': 'i', '\u03ba': 'k', '\u03bd': 'v',
};

const RTL_RE = /[\u0590-\u05ff\u0600-\u06ff\u200f\u202a-\u202e]/;

export function toSkeleton(str) {
  return [...String(str ?? '').normalize('NFKC')]
    .map((ch) => CONFUSABLES[ch] ?? ch)
    .join('')
    .toLowerCase();
}

export function detectScripts(str) {
  const s = String(str ?? '');
  const scripts = new Set();
  if (/[a-zA-Z]/.test(s)) scripts.add('Latin');
  if (/[\u0400-\u04ff]/.test(s)) scripts.add('Cyrillic');
  if (/[\u0370-\u03ff]/.test(s)) scripts.add('Greek');
  if (/[\u0900-\u097f]/.test(s)) scripts.add('Devanagari');
  if (/[\u0c80-\u0cff]/.test(s)) scripts.add('Kannada');
  if (/[\u0600-\u06ff]/.test(s)) scripts.add('Arabic');
  return [...scripts];
}

export function checkUnicode(raw, hostname) {
  const rawHost = String(raw ?? '').replace(/^https?:\/\//i, '').split('/')[0].split('?')[0];
  const hasPunycode = String(hostname ?? '').split('.').some((l) => l.startsWith('xn--'));
  const nonAsciiChars = [...rawHost].filter((ch) => ch.charCodeAt(0) > 127);
  const scripts = detectScripts(rawHost);
  const mixedScript = scripts.length > 1;
  const hasRtl = RTL_RE.test(rawHost);
  const skeleton = toSkeleton(rawHost);

  const suspiciousChars = nonAsciiChars.slice(0, 5).map((ch) => ({
    char: ch,
    codePoint: `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`,
  }));

  return {
    suspicious: hasPunycode || nonAsciiChars.length > 0 || hasRtl,
    hasPunycode,
    mixedScript,
    hasRtl,
    scripts,
    skeleton,
    suspiciousChars,
  };
}
