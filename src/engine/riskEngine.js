// Shared scoring + the ONE result format used by every scanner (message, URL, future OCR/Gemini).
//
// Signal in : { id, label, detail, weight (0-95), action? }
// Result out: { type, level, score|null, summary, explanation, warnings[], actions[],
//               sensitive[], facts[[k,v]], disclaimer, analyzedAt }

export const DISCLAIMER =
  'This is an indicative, rule-based assessment, not a verdict. It can miss scams and can flag genuine messages. ' +
  'No result guarantees something is safe. If in doubt, contact the organisation using the number or website on its official channels.';

const SUMMARY = {
  Critical: 'Strong signs of a scam. Do not reply, click or pay.',
  High: 'Several scam warning signs found. Treat this as a likely scam.',
  Medium: 'Some warning signs found. Verify through an official channel before acting.',
  Low: 'Few or no warning signs found. This does not prove it is safe.',
  Inconclusive: 'Not enough information for a reliable assessment.',
};

// Diminishing-returns combination: each signal removes a share of the remaining "safe" margin.
export const combineWeights = (weights) =>
  Math.round(100 * (1 - weights.reduce((p, w) => p * (1 - Math.min(w, 95) / 100), 1)));

export const levelFor = (score) =>
  score >= 70 ? 'Critical' : score >= 45 ? 'High' : score >= 20 ? 'Medium' : 'Low';

const LEVEL_ACTIONS = {
  Critical: 'Do not reply, click links or send money. Block the sender.',
  High: 'Do not reply, click links or send money. Block the sender.',
  Medium: 'Verify through the organisation\u2019s official website, app or helpline before doing anything.',
  Low: 'Stay alert. A low score is not a guarantee of safety.',
  Inconclusive: 'Check the sender and content manually, or paste more of the message.',
};
const REPORT_ACTION =
  'If you already shared details or paid, call your bank immediately and report at cybercrime.gov.in or call 1930 (India).';

export function buildResult({ type, signals = [], inconclusive = null, facts = [], sensitive = [] }) {
  const sorted = [...signals].filter((s) => s.weight > 0).sort((a, b) => b.weight - a.weight);
  let score = combineWeights(sorted.map((s) => s.weight));
  const primarySignals = sorted.filter((s) => !s.id.startsWith('combo-'));
  if (score >= 70 && primarySignals.length < 2) score = 69;
  let level = levelFor(score);
  let explanation = sorted.length
    ? `Mainly flagged for: ${sorted.slice(0, 3).map((s) => s.label.toLowerCase()).join('; ')}.`
    : 'No known scam patterns matched. Rules cannot verify who sent this or where a link really leads.';

  if (inconclusive) {
    level = 'Inconclusive';
    score = null;
    explanation = inconclusive;
  }

  const actions = [LEVEL_ACTIONS[level]];
  sorted.forEach((s) => s.action && !actions.includes(s.action) && actions.push(s.action));
  const trimmed = actions.slice(0, 5);
  if (level === 'High' || level === 'Critical') trimmed.push(REPORT_ACTION);

  return {
    type,
    level,
    score,
    summary: SUMMARY[level],
    explanation,
    warnings: sorted.map(({ id, label, detail, weight }) => ({ id, label, detail, weight })),
    actions: trimmed,
    sensitive,
    facts,
    disclaimer: DISCLAIMER,
    analyzedAt: new Date().toISOString(),
  };
}
