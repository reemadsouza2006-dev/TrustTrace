// Pure JS URL extractor for OCR/screenshot text. No DOM, no network.

const FILE_EXTS = new Set([
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'pdf', 'doc', 'docx', 'xls', 'xlsx',
  'ppt', 'pptx', 'txt', 'csv', 'json', 'xml', 'html', 'htm', 'css', 'js', 'mjs',
  'apk', 'zip', 'rar', '7z', 'mp3', 'mp4', 'wav', 'exe', 'msi',
]);

const URL_TOKEN_RE = /(?:https?:\/\/|www\.)[^\s<>"'()]+|(?<![@\w.-])(?:[a-z0-9-]+\.)+[a-z]{2,24}(?:\/[^\s<>"'()]*)?(?![\w@])/gi;

function cleanOcrText(raw) {
  let s = String(raw ?? '').replace(/[\u200b-\u200d\ufeff]/g, '');
  // Join OCR line breaks inside URL/domain tokens (e.g. "example.\ncom" or "https://\nexample.com")
  s = s.replace(/([./:])\s*\r?\n\s*([a-z0-9-])/gi, '$1$2');
  // Normalize obfuscated schemes and dot notations
  s = s.replace(/\bh\s*x\s*x\s*p\s*(s?)\s*:\/\//gi, 'http$1://');
  s = s.replace(/\bh\s*t\s*t\s*p\s*(s?)\s*:\/\//gi, 'http$1://');
  s = s.replace(/\[\.\]|\(\s*dot\s*\)/gi, '.');
  return s;
}

export function extractUrlsFromText(rawText, { ocrConfidence = null } = {}) {
  const cleaned = cleanOcrText(rawText);
  const matches = cleaned.match(URL_TOKEN_RE) || [];
  const seen = new Set();
  const out = [];
  const lowOcr = typeof ocrConfidence === 'number' && ocrConfidence < 65;

  for (const m of matches) {
    const raw = m.replace(/^[("'<\[]+/, '').replace(/[.,;:!?)"'\]>]+$/, '');
    if (raw.length < 4 || raw.includes('@')) continue;

    const hostPart = raw.replace(/^https?:\/\//i, '').split('/')[0].split('?')[0].toLowerCase();
    if (!hostPart.includes('.')) continue;

    const labels = hostPart.split('.');
    const tld = labels[labels.length - 1];
    if (!/^[a-z]{2,24}$/.test(tld)) continue;
    if (FILE_EXTS.has(tld) && !/^https?:\/\//i.test(raw) && !/^www\./i.test(raw)) continue;
    if (labels.some((l) => !l || l.length > 63)) continue;

    const key = raw.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    out.push({
      raw,
      normalized,
      confidence: lowOcr ? 'low' : 'high',
    });

    if (out.length >= 10) break;
  }

  return out;
}
