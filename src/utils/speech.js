export const LANG_TAG = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
};

export function filterForSpeech(text, t = (k) => k) {
  const linkWord = t('speech.linkFallback');
  const portalSpoken = t('speech.portalSpoken');
  return String(text ?? '')
    .replace(/https?:\/\/cybercrime\.gov\.in\/?/gi, portalSpoken)
    .replace(/\bcybercrime\.gov\.in\b/gi, portalSpoken)
    .replace(/https?:\/\/[^\s]+/gi, linkWord)
    .replace(/\bwww\.[^\s]+/gi, linkWord)
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[redacted]')
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, '[redacted]')
    .replace(/\b(?!1930\b)\d{4,19}\b/g, '[redacted]');
}

export function chunkText(text, maxLen = 180) {
  const clean = String(text ?? '').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];
  const chunks = [];
  let rest = clean;
  while (rest.length > maxLen) {
    let cut = rest.lastIndexOf('. ', maxLen);
    if (cut < maxLen * 0.4) cut = rest.lastIndexOf(' ', maxLen);
    if (cut <= 0) cut = maxLen;
    chunks.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

export function normalizeLang(tag) {
  return String(tag ?? '').trim().toLowerCase().replace(/_/g, '-');
}

export function pickVoice(voices = [], lang = 'en') {
  const target = normalizeLang(LANG_TAG[lang] || 'en-IN');
  const base = normalizeLang(lang);
  const candidates = (voices || [])
    .map((v) => ({ v, norm: normalizeLang(v?.lang) }))
    .filter(({ norm }) => norm === base || norm.startsWith(`${base}-`));

  if (!candidates.length) return null;

  const rank = ({ v, norm }) => {
    let score = 0;
    if (norm === target) score += 100;
    else if (norm === base) score += 60;
    else score += 30;
    if (v?.localService) score += 4;
    if (v?.default) score += 2;
    return score;
  };

  candidates.sort((a, b) => rank(b) - rank(a));
  return candidates[0].v;
}

export const selectVoice = pickVoice;

let inFlightVoices = null;

export function loadVoices(
  synth = typeof window !== 'undefined' ? window.speechSynthesis : null,
  { timeoutMs = 3000, pollMs = 250 } = {}
) {
  if (!synth || typeof synth.getVoices !== 'function') return Promise.resolve([]);
  const immediate = synth.getVoices();
  if (immediate?.length) return Promise.resolve(immediate);
  if (inFlightVoices) return inFlightVoices;

  inFlightVoices = new Promise((resolve) => {
    let settled = false;
    let timerId = null;
    let pollId = null;

    const cleanup = () => {
      if (timerId != null) clearTimeout(timerId);
      if (pollId != null) clearInterval(pollId);
      synth.removeEventListener?.('voiceschanged', onVoices);
      inFlightVoices = null;
    };

    const finish = (list) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(list || []);
    };

    const check = () => {
      const list = synth.getVoices();
      if (list?.length) finish(list);
    };

    const onVoices = () => check();

    synth.addEventListener?.('voiceschanged', onVoices);
    pollId = setInterval(check, pollMs);
    timerId = setTimeout(() => finish(synth.getVoices()), timeoutMs);
  });

  return inFlightVoices;
}

export function buildSpeechScript(result, { lang = 'en', exposure = null, emergency = null } = {}, t = (k) => k) {
  if (!result) return [];
  const segments = [];

  const levelLabel = t(`level.${result.level}`);
  const riskLine = t('result.riskSuffix', { level: levelLabel });
  const scoreLine = result.score != null ? t('speech.score', { score: result.score }) : '';
  const summaryLine = t(`summary.${result.level}`);
  segments.push({
    id: 'summary',
    text: filterForSpeech([riskLine, scoreLine, summaryLine].filter(Boolean).join('. '), t),
  });

  if (result.warnings?.length) {
    const wText = result.warnings
      .slice(0, 4)
      .map((w) => {
        const k = `signal.${w.id}.label`;
        const tr = t(k);
        return tr === k ? w.label : tr;
      })
      .join('. ');
    segments.push({
      id: 'warnings',
      text: filterForSpeech(`${t('result.warningsTitle')}: ${wText}.`, t),
    });
  }

  if (result.actions?.length) {
    const aText = result.actions.slice(0, 4).join('. ');
    segments.push({
      id: 'actions',
      text: filterForSpeech(`${t('result.actionsTitle')}: ${aText}.`, t),
    });
  }

  if (exposure?.summary) {
    const eParts = [exposure.summary, ...(exposure.immediateActions || []).slice(0, 2)];
    segments.push({
      id: 'exposure',
      text: filterForSpeech(eParts.join('. '), t),
    });
  }

  if (emergency) {
    segments.push({
      id: 'emergency',
      text: filterForSpeech(typeof emergency === 'string' ? emergency : t('speech.emergency'), t),
    });
  }

  return segments;
}
