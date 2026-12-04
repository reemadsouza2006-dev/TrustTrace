import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, ClipboardCheck, ExternalLink, PhoneCall, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';
import { assessExposure, getQuestionsForScanner } from '../utils/exposureAssessment.js';
import { LEVEL_STYLE } from '../utils/levels.js';
import { useT } from '../i18n/LanguageContext.jsx';

const OPTIONS = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'not_sure', label: 'Not sure' },
];

const R = 48;
const C = 2 * Math.PI * R;

function ExposureGauge({ score, color, animate }) {
  const [displayScore, setDisplayScore] = useState(animate && score != null ? 0 : score);

  useEffect(() => {
    if (!animate || score == null) {
      setDisplayScore(score);
      return;
    }
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplayScore(score);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 950;
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      setDisplayScore(Math.round(score * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [score, animate]);

  const pct = score == null ? 0 : score / 100;
  return (
    <div className="relative h-32 w-32 shrink-0" role="img" aria-label={score == null ? 'Risk score unavailable' : `Risk score ${score} out of 100`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={R} fill="none" stroke="#16264d" strokeWidth="10" />
        {score != null && (
          <circle
            className={animate ? 'gauge-arc' : ''}
            cx="60"
            cy="60"
            r={R}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - pct)}
            style={{ '--gauge-len': C }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold tabular-nums text-white">{displayScore ?? '?'}</span>
        <span className="text-[11px] text-[#62647A]">{score == null ? 'N/A' : '/ 100'}</span>
      </div>
    </div>
  );
}

export default function ExposureAssessment({ scanType, scannerType = 'message', result }) {
  const { t } = useT();
  const effectiveType = scanType || scannerType;
  const questions = getQuestionsForScanner(effectiveType);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const hasAnimatedRef = useRef(false);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const resultRef = useRef(null);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setSkipped(false);
    hasAnimatedRef.current = false;
    setShouldAnimate(false);
  }, [result, effectiveType]);

  const handleSubmit = () => {
    const firstReveal = !hasAnimatedRef.current;
    hasAnimatedRef.current = true;
    setShouldAnimate(firstReveal);
    setSubmitted(true);
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  if (skipped) {
    return (
      <div className="glass-card rounded-2xl p-4 text-xs text-[#62647A] flex items-center justify-between gap-3">
        <span>{t('exposure.skipped')}</span>
        <button type="button" onClick={() => setSkipped(false)} className="min-h-[44px] font-semibold text-[#7357C8] hover:text-[#7357C8]">
          {t('exposure.reopen')}
        </button>
      </div>
    );
  }

  const answeredCount = questions.filter((q) => answers[q.id]).length;
  const assessment = submitted ? assessExposure({ scannerType: effectiveType, result, answers }) : null;
  const st = LEVEL_STYLE[result?.level] || LEVEL_STYLE.Inconclusive;
  const RiskIcon = result?.level === 'Low' ? ShieldCheck : result?.level === 'Inconclusive' ? ShieldQuestion : ShieldAlert;

  return (
    <section aria-label="Interactive scam exposure assessment" className="glass-card rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-base font-semibold text-[#252442]">
          <ClipboardCheck size={18} className="text-[#7357C8]" aria-hidden />
          {t('exposure.title')}
        </h3>
        {!submitted && (
          <span className="text-xs tabular-nums text-[#62647A]">
            {t('exposure.progress', { count: answeredCount, total: questions.length })}
          </span>
        )}
      </div>

      {!submitted ? (
        <div className="mt-4 space-y-4">
          <p className="text-xs text-[#62647A]">{t('exposure.note')}</p>
          <div className="space-y-3">
            {questions.map((q, idx) => (
              <div key={q.id} className="rounded-xl border border-[#D0C9E8] bg-[#DDF3EB] p-3.5">
                <p className="text-sm font-medium text-[#252442]">{idx + 1}. {t(`exposure.q.${q.id}`)}</p>
                <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label={t(`exposure.q.${q.id}`)}>
                  {OPTIONS.map((opt) => {
                    const active = answers[q.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.value }))}
                        className={`min-h-[44px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${active ? 'bg-brand-600 text-white ring-1 ring-cyan-400/50' : 'border border-[#D0C9E8] bg-[#DDF3EB] text-[#62647A] hover:border-cyan-400/40 hover:text-[#252442]'}`}
                      >
                        {t(`exposure.opt.${opt.value}`)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={answeredCount === 0}
              onClick={handleSubmit}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-[#252442] shadow-md shadow-brand-500/20 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t('exposure.submit')}
            </button>
            <button
              type="button"
              onClick={() => setSkipped(true)}
              className="min-h-[44px] rounded-xl border border-[#D0C9E8] px-3.5 py-2 text-xs text-[#62647A] hover:border-slate-500 hover:text-[#252442]"
            >
              {t('exposure.skip')}
            </button>
          </div>
        </div>
      ) : (
        <div
          ref={resultRef}
          aria-live="polite"
          className={`relative mt-4 overflow-hidden rounded-2xl border ${st.border} ${st.bg} p-5 backdrop-blur-md lg:min-h-[55vh] lg:p-6 ${shouldAnimate ? 'exposure-reveal-enter' : ''}`}
        >
          {shouldAnimate && (
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-cyan-400/20 via-cyan-400/5 to-transparent scan-sweep-once" aria-hidden="true">
              <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#22d3ee]" />
            </div>
          )}

          {/* Header: Gauge + Risk Classification + Change Answers */}
          <div className="flex flex-col items-center justify-between gap-5 border-b border-white/10 pb-5 sm:flex-row">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <ExposureGauge score={result?.score ?? null} color={st.color} animate={shouldAnimate} />
              <div className="text-center sm:text-left">
                <p className={`inline-flex items-center gap-2 text-2xl font-bold ${st.text}`}>
                  <RiskIcon size={24} aria-hidden />
                  {t('result.riskSuffix', { level: t(`level.${result?.level || 'Inconclusive'}`) })}
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#7357C8]">
                  {t('exposure.reportedLabel', { level: t(`exposure.level.${assessment.exposureLevel}`) })}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="min-h-[44px] rounded-xl border border-[#D0C9E8] bg-[#DDF3EB] px-4 py-2 text-xs font-semibold text-[#252442] transition-colors hover:border-cyan-400/50 hover:text-[#252442]"
            >
              {t('exposure.change')}
            </button>
          </div>

          {/* Separate Exposure Summary & Warning Signs Panels */}
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="glass-card rounded-xl p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#7357C8]">
                {t('exposure.reportedLabel', { level: t(`exposure.level.${assessment.exposureLevel}`) })}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#252442]">
                {assessment.summaryKey ? t(assessment.summaryKey, assessment.summaryVars) : assessment.summary}
              </p>
            </div>
            <div className="glass-card rounded-xl p-4">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A96816]">
                <AlertTriangle size={14} aria-hidden />
                {t('result.warningsTitle')}
              </h4>
              {result?.warnings?.length ? (
                <ul className="mt-2 space-y-1.5 text-sm text-[#252442]">
                  {result.warnings.slice(0, 3).map((w) => {
                    const k = `signal.${w.id}.label`;
                    const tr = t(k);
                    return <li key={w.id} className="break-words">• {tr === k ? w.label : tr}</li>;
                  })}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-[#62647A]">{t('result.noWarnings')}</p>
              )}
            </div>
          </div>

          {/* Recommended Actions */}
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="glass-card rounded-xl p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#A96816]">{t('exposure.immediate')}</h4>
              <ul className="mt-2.5 space-y-2 text-sm text-[#252442]">
                {(assessment.immediateActionKeys?.length ? assessment.immediateActionKeys.map((k) => t(k)) : assessment.immediateActions).map((a) => (
                  <li key={a} className="flex gap-2">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#7357C8]" aria-hidden />
                    <span className="break-words">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass-card rounded-xl p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#62647A]">{t('exposure.next')}</h4>
              <ul className="mt-2.5 space-y-2 text-sm text-[#62647A]">
                {(assessment.nextStepKeys?.length ? assessment.nextStepKeys.map((k) => t(k)) : assessment.nextSteps).map((s) => (
                  <li key={s} className="flex gap-2">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#62647A]" aria-hidden />
                    <span className="break-words">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Highlighted Emergency Banner */}
          {assessment.showEmergencyLink && (
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4">
              <a
                href="tel:1930"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                <PhoneCall size={15} aria-hidden />
                {t('emergency.call')}
              </a>
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cyan-400/40 bg-[#DDF3EB] px-4 py-2 text-xs font-semibold text-[#7357C8] hover:border-cyan-400/70 hover:text-[#252442]"
              >
                <ExternalLink size={15} aria-hidden />
                cybercrime.gov.in
              </a>
              <a
                href="#emergency"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-900 hover:bg-red-500/20"
              >
                <ShieldAlert size={15} aria-hidden />
                {t('exposure.emergencyCta')}
              </a>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
