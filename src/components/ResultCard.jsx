import { useEffect, useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Download, Info, ListChecks, Pause, Play, ShieldAlert, ShieldCheck, ShieldQuestion, Square, Volume2 } from 'lucide-react';
import { LEVEL_STYLE } from '../utils/levels.js';
import { downloadWarningCard } from '../utils/warningCard.js';
import { useT } from '../i18n/LanguageContext.jsx';
import { buildSpeechScript } from '../utils/speech.js';
import { useReadAloud } from '../hooks/useReadAloud.js';

const R = 52;
const C = 2 * Math.PI * R;

function Gauge({ score, color }) {
  const pct = score == null ? 0 : score / 100;
  return (
    <div className="relative h-36 w-36 shrink-0" role="img" aria-label={score == null ? 'Risk score unavailable' : `Risk score ${score} out of 100`}>
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={R} fill="none" stroke="#1a2a4d" strokeWidth="10" />
        {score != null && (
          <circle key={score} className="gauge-arc" cx="64" cy="64" r={R} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ '--gauge-len': C }} />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-semibold tabular-nums text-white">{score ?? '?'}</span>
        <span className="text-xs text-[#91A3A0]">{score == null ? 'no score' : 'out of 100'}</span>
      </div>
    </div>
  );
}

function pickLangCode(facts = []) {
  const langFact = facts.find(([k]) => k === 'Languages')?.[1] || '';
  if (langFact.includes('Kannada')) return 'kn-IN';
  if (langFact.includes('Hindi')) return 'hi-IN';
  return 'en-IN';
}

function redactForSpeech(text) {
  return String(text ?? '')
    .replace(/\b\d{4,19}\b/g, 'redacted number')
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, 'redacted identifier');
}

function buildSpeechText(result) {
  const parts = [
    `${result.level} risk.`,
    result.explanation,
  ];
  if (result.warnings?.length) {
    parts.push(`Warning signs: ${result.warnings.slice(0, 4).map((w) => w.label).join('. ')}.`);
  }
  if (result.actions?.length) {
    parts.push(`Recommended actions: ${result.actions.slice(0, 3).join(' ')}`);
  }
  return redactForSpeech(parts.join(' '));
}

function VoiceControls({ result }) {
  const { t, lang } = useT();
  const translatedActions = useMemo(
    () => (result.actions || []).map((a) => (ACTION_KEY_MAP[a] ? t(ACTION_KEY_MAP[a]) : a)),
    [result.actions, t]
  );
  const emergencyText = result.level === 'High' || result.level === 'Critical' ? t('speech.emergency') : null;
  const segments = useMemo(
    () => buildSpeechScript({ ...result, actions: translatedActions }, { lang, emergency: emergencyText }, t),
    [result, translatedActions, lang, emergencyText, t]
  );
  const { play, pause, resume, stop, status, activeId, supported, loadingVoices, noVoice, error } = useReadAloud(segments, lang);

  useEffect(() => {
    if (!activeId || typeof document === 'undefined') return;
    const el = document.querySelector(`[data-speech-id="${activeId}"]`);
    el?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [activeId]);

  if (!supported) {
    return <p className="mt-3 text-xs text-[#91A3A0]">{t('speech.unavailable')}</p>;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === 'idle' && (
        <button
          type="button"
          onClick={play}
          aria-label={t('speech.readResults')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#267F76]/50 bg-[#0D1B1C] px-3.5 py-2 text-xs font-semibold text-[#38A89B] transition-colors hover:border-cyan-400/70 hover:text-white"
        >
          <Volume2 size={15} aria-hidden /> {t('speech.readResults')}
        </button>
      )}
      {status === 'playing' && (
        <button
          type="button"
          onClick={pause}
          aria-label={t('speech.pause')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#267F76]/50 bg-[#0D1B1C] px-3.5 py-2 text-xs font-semibold text-[#38A89B] hover:border-cyan-400/70"
        >
          <Pause size={15} aria-hidden /> {t('speech.pause')}
        </button>
      )}
      {status === 'paused' && (
        <button
          type="button"
          onClick={resume}
          aria-label={t('speech.resume')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#267F76]/50 bg-[#0D1B1C] px-3.5 py-2 text-xs font-semibold text-[#38A89B] hover:border-cyan-400/70"
        >
          <Play size={15} aria-hidden /> {t('speech.resume')}
        </button>
      )}
      {status !== 'idle' && (
        <button
          type="button"
          onClick={stop}
          aria-label={t('speech.stop')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#267F76]/40 bg-[#0D1B1C] px-3.5 py-2 text-xs font-semibold text-[#91A3A0] hover:border-slate-500 hover:text-white"
        >
          <Square size={14} aria-hidden /> {t('speech.stop')}
        </button>
      )}
      <span className="sr-only" aria-live="polite">
        {status === 'playing' ? t('speech.playing') : status === 'paused' ? t('speech.paused') : ''}
      </span>
      {loadingVoices && <span className="text-xs text-[#38A89B]">{t('speech.checkingVoices')}</span>}
      {noVoice && <span className="text-xs text-amber-300">{t('speech.noVoice')} {t('speech.noVoiceHint')}</span>}
      {error && <span className="text-xs text-amber-300">{t('speech.error')}</span>}
    </div>
  );
}

const ACTION_KEY_MAP = {
  'Do not reply, click links or send money. Block the sender.': 'action.level.high',
  'Verify through the organisation’s official website, app or helpline before doing anything.': 'action.level.medium',
  'Stay alert. A low score is not a guarantee of safety.': 'action.level.low',
  'Check the sender and content manually, or paste more of the message.': 'action.level.inconclusive',
  'If you already shared details or paid, call your bank immediately and report at cybercrime.gov.in or call 1930 (India).': 'action.report',
  'Never share an OTP with anyone, even someone claiming to be from your bank or the government.': 'action.otp',
  'Never share passwords, PINs, CVV or card details by message, call or on a link.': 'action.cred',
  'Contact your bank using the number on your card or the official app, not details from this message.': 'action.bank',
  'Verify any government notice on its official website or helpline.': 'action.gov',
  'Genuine agencies do not demand money or threaten arrest by message or video call. Hang up and verify independently.': 'action.threat',
  'Pause. Real organisations do not need you to act within minutes.': 'action.urgency',
  'Ignore prize or reward claims. Genuine rewards never require a fee or your bank details.': 'action.reward',
  'Do not send money or approve UPI collect requests until you confirm the request in person or on a known number.': 'action.payment',
  'Never install apps from links or screen-sharing tools at a stranger’s request.': 'action.apk',
  'Do not tap the link. Open the official app or type the website address yourself.': 'action.link',
};

export default function ResultCard({ result, aiAnalysis = null, aiLoading = false, aiError = '' }) {
  const { t, lang } = useT();
  const st = LEVEL_STYLE[result.level];
  const Icon = result.level === 'Low' ? ShieldCheck : result.level === 'Inconclusive' ? ShieldQuestion : ShieldAlert;
  const levelLabel = t(`level.${result.level}`);
  const summaryText = t(`summary.${result.level}`);
  const sigLabel = (w) => {
    const k = `signal.${w.id}.label`;
    const tr = t(k);
    return tr === k ? w.label : tr;
  };
  const sigDetail = (w) => {
    const k = `signal.${w.id}.detail`;
    const tr = t(k);
    return tr === k ? w.detail : tr;
  };

  return (
    <section aria-live="polite" className="mt-8 space-y-4">
      {result.sensitive?.length > 0 && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/150/10 p-4 text-sm text-amber-200">
          <p className="flex items-center gap-2 font-medium"><AlertTriangle size={16} aria-hidden /> {t('result.sensitiveTitle')}</p>
          <ul className="mt-1 list-inside list-disc text-amber-200">{result.sensitive.map((s) => <li key={s.id}>{s.label}</li>)}</ul>
          <p className="mt-2 text-amber-200">{t('result.sensitiveNote')}</p>
        </div>
      )}

      <div data-speech-id="summary" className={`rounded-2xl border ${st.border} ${st.bg} p-5 backdrop-blur-md sm:p-6`}>
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <Gauge score={result.score} color={st.color} />
          <div className="text-center sm:text-left">
            <p className={`inline-flex items-center gap-2 text-2xl font-semibold ${st.text}`}><Icon size={24} aria-hidden /> {t('result.riskSuffix', { level: levelLabel })}</p>
            <p className="mt-1 text-white">{summaryText}</p>
            <p className="mt-2 text-sm text-[#91A3A0]">{result.explanation}</p>
            <p className="mt-2 text-xs text-[#91A3A0]">{t('result.indicativeNote')}</p>
            {result.officialDomain && (
              <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                <span className="rounded-full border border-[#267F76]/40 bg-[#091516] px-2.5 py-0.5 text-xs font-medium text-white">
                  {t('url.officialDomain')}: <strong>{t(`url.official.${result.officialDomain}`)}</strong>
                </span>
                <span className="rounded-full border border-[#267F76]/40 bg-[#091516] px-2.5 py-0.5 text-xs font-medium text-white">
                  {t('url.brandImp')}: <strong>{t(`url.brandImp.${result.brandImpersonation}`)}</strong>
                </span>
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <VoiceControls result={result} />
              <button
                type="button"
                onClick={() => downloadWarningCard(result, lang)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#267F76]/50 bg-[#0D1B1C] px-3.5 py-2 text-xs font-semibold text-[#38A89B] transition-colors hover:border-cyan-400/70 hover:text-white"
              >
                <Download size={15} aria-hidden /> {t('result.downloadCard')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {result.facts?.length > 0 && (
        <dl className="glass-card grid gap-x-6 gap-y-2 rounded-2xl p-4 text-sm sm:grid-cols-[auto_1fr]">
          {result.facts.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-[#91A3A0]">{k}</dt>
              <dd className="break-all text-white">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div data-speech-id="warnings" className="glass-card rounded-2xl p-5">
          <h3 className="flex items-center gap-2 font-medium text-white"><AlertTriangle size={16} className="text-amber-300" aria-hidden /> {t('result.warningsTitle')}</h3>
          {result.warnings.length === 0 ? (
            <p className="mt-2 flex gap-2 text-sm text-[#91A3A0]"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#38A89B]" aria-hidden /> {t('result.noWarnings')}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {result.warnings.map((w) => (
                <li key={w.id} className="text-sm">
                  <p className="font-medium text-white">{sigLabel(w)}</p>
                  <p className="text-[#91A3A0]">{sigDetail(w)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div data-speech-id="actions" className="glass-card rounded-2xl p-5">
          <h3 className="flex items-center gap-2 font-medium text-white"><ListChecks size={16} className="text-brand-400" aria-hidden /> {t('result.actionsTitle')}</h3>
          <ul className="mt-3 space-y-3">
            {result.actions.map((a) => {
              const key = ACTION_KEY_MAP[a];
              return (
                <li key={a} className="flex gap-2 text-sm text-white">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-brand-400" aria-hidden />
                  <span>{key ? t(key) : a}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {aiLoading && (
        <div className="glass-card rounded-2xl p-4 text-sm text-[#38A89B]" role="status">
          {t('result.aiLoading')}
        </div>
      )}

      {aiError && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/150/10 p-4 text-sm text-amber-200" role="status">
          <p className="font-medium">{t('result.aiUnavailableTitle')}</p>
          <p className="mt-1 text-amber-200">{aiError} {t('result.aiUnavailableSuffix')}</p>
        </div>
      )}

      {aiAnalysis && (
        <div className="glass-card rounded-2xl border-[#267F76]/45 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-white">{t('result.aiTitle')}</h3>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full border border-[#267F76]/45 bg-[#267F76]/20 px-2.5 py-0.5 font-medium text-[#38A89B]">
                {t('result.aiRisk', { level: aiAnalysis.risk_level })}
              </span>
              <span className="rounded-full border border-[#203536] bg-[#122223] px-2.5 py-0.5 font-medium text-[#91A3A0]">
                {t('result.aiConfidence', { conf: aiAnalysis.confidence })}
              </span>
            </div>
          </div>
          <p className="mt-2 text-sm text-white"><strong className="text-white">{t('result.aiIntent')}</strong> {aiAnalysis.intent}</p>
          {aiAnalysis.evidence?.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#91A3A0]">{t('result.aiEvidence')}</p>
              <ul className="mt-1 list-inside list-disc space-y-1 text-sm text-[#91A3A0]">
                {aiAnalysis.evidence.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
          )}
          {aiAnalysis.recommended_actions?.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#91A3A0]">{t('result.aiActions')}</p>
              <ul className="mt-1 list-inside list-disc space-y-1 text-sm text-white">
                {aiAnalysis.recommended_actions.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </div>
          )}
          <p className="mt-3 text-xs text-[#91A3A0]">{aiAnalysis.limitations}</p>
        </div>
      )}

      <p className="flex gap-2 rounded-xl border border-[#267F76]/40 bg-[#0D1B1C] p-4 text-xs leading-relaxed text-[#91A3A0]">
        <Info size={14} className="mt-0.5 shrink-0" aria-hidden /> {result.disclaimer}
      </p>
    </section>
  );
}
