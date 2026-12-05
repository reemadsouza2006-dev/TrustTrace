import { translate } from '../i18n/LanguageContext.jsx';

const LEVEL_COLORS = {
  Critical: { accent: '#f87171', bg: 'rgba(239, 68, 68, 0.14)' },
  High: { accent: '#fb923c', bg: 'rgba(249, 115, 22, 0.14)' },
  Medium: { accent: '#facc15', bg: 'rgba(234, 179, 8, 0.14)' },
  Low: { accent: '#34d399', bg: 'rgba(16, 185, 129, 0.14)' },
  Inconclusive: { accent: '#94a3b8', bg: 'rgba(148, 163, 184, 0.14)' },
};

const FONT_STACK = '"Noto Sans Devanagari", "Noto Sans Kannada", Inter, system-ui, sans-serif';

function redact(text) {
  return String(text ?? '')
    .replace(/\b\d{4,19}\b/g, '[REDACTED]')
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, '[REDACTED]');
}

export function buildWarningCardData(result, lang = 'en') {
  const level = result?.level || 'Inconclusive';
  const score = result?.score ?? null;
  const levelLabel = translate(lang, `level.${level}`);
  const warnings = (result?.warnings || []).slice(0, 4).map((w) => {
    const k = `signal.${w.id}.label`;
    const tr = translate(lang, k);
    return redact(tr === k ? w.label : tr);
  });
  const actions = (result?.actions || []).slice(0, 3).map((a) => redact(a));
  return {
    brand: 'TRUSTTRACE',
    header: translate(lang, 'card.header'),
    level,
    riskTitle: translate(lang, 'card.riskSuffix', { level: levelLabel }).toUpperCase(),
    scoreText: score == null ? translate(lang, 'card.noScore') : translate(lang, 'card.score', { score }),
    warningsTitle: translate(lang, 'card.warningsTitle'),
    actionsTitle: translate(lang, 'card.actionsTitle'),
    warnings: warnings.length ? warnings : [translate(lang, 'result.noWarnings')],
    actions: actions.length ? actions : [translate(lang, 'summary.Low')],
    helpline: translate(lang, 'card.helpline'),
    disclaimer: translate(lang, 'card.disclaimer'),
  };
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(' ');
  let line = '';
  let curY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = word;
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

export async function downloadWarningCard(result, lang = 'en') {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors
    }
  }

  const data = buildWarningCardData(result, lang);
  const colors = LEVEL_COLORS[data.level] || LEVEL_COLORS.Inconclusive;
  const W = 1080;
  const H = 1400;
  const pad = 72;
  const maxW = W - pad * 2;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#070f23';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.fillStyle = '#38A89B';
  ctx.font = `bold 28px ${FONT_STACK}`;
  ctx.fillText(data.header, pad, 100);

  ctx.fillStyle = colors.bg;
  ctx.fillRect(pad, 136, maxW, 130);
  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, 136, maxW, 130);

  ctx.fillStyle = colors.accent;
  ctx.font = `bold 44px ${FONT_STACK}`;
  ctx.fillText(data.riskTitle, pad + 28, 198);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = `600 26px ${FONT_STACK}`;
  ctx.fillText(data.scoreText, pad + 28, 244);

  let y = 330;
  ctx.fillStyle = '#f8fafc';
  ctx.font = `bold 28px ${FONT_STACK}`;
  ctx.fillText(data.warningsTitle, pad, y);
  y += 42;

  ctx.fillStyle = '#e2e8f0';
  ctx.font = `24px ${FONT_STACK}`;
  for (const w of data.warnings) {
    y = wrapText(ctx, `• ${w}`, pad, y, maxW, 36) + 10;
  }

  y += 24;
  ctx.fillStyle = '#f8fafc';
  ctx.font = `bold 28px ${FONT_STACK}`;
  ctx.fillText(data.actionsTitle, pad, y);
  y += 42;

  ctx.fillStyle = '#cbd5e1';
  ctx.font = `24px ${FONT_STACK}`;
  for (const a of data.actions) {
    y = wrapText(ctx, `✓ ${a}`, pad, y, maxW, 36) + 10;
  }

  ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
  ctx.fillRect(pad, H - 220, maxW, 64);
  ctx.fillStyle = '#fca5a5';
  ctx.font = `bold 24px ${FONT_STACK}`;
  ctx.fillText(data.helpline, pad + 20, H - 180);

  ctx.fillStyle = '#94a3b8';
  ctx.font = `20px ${FONT_STACK}`;
  wrapText(ctx, data.disclaimer, pad, H - 115, maxW, 28);

  const link = document.createElement('a');
  link.download = `trusttrace-${data.level.toLowerCase()}-warning.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
