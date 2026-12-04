import { AlertTriangle, CheckCircle2, Info, ListChecks, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';
import { LEVEL_STYLE } from '../utils/levels.js';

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
        <span className="text-xs text-slate-400">{score == null ? 'no score' : 'out of 100'}</span>
      </div>
    </div>
  );
}

export default function ResultCard({ result }) {
  const st = LEVEL_STYLE[result.level];
  const Icon = result.level === 'Low' ? ShieldCheck : result.level === 'Inconclusive' ? ShieldQuestion : ShieldAlert;

  return (
    <section aria-live="polite" className="mt-8 space-y-4">
      {result.sensitive?.length > 0 && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-100">
          <p className="flex items-center gap-2 font-medium"><AlertTriangle size={16} aria-hidden /> Sensitive details found in your text</p>
          <ul className="mt-1 list-inside list-disc text-amber-200/90">{result.sensitive.map((s) => <li key={s.id}>{s.label}</li>)}</ul>
          <p className="mt-2 text-amber-200/80">Remove these before sharing the text with anyone. TrustTrace never needs them and does not store anything you paste.</p>
        </div>
      )}

      <div className={`rounded-2xl border ${st.border} ${st.bg} p-5 backdrop-blur-md sm:p-6`}>
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <Gauge score={result.score} color={st.color} />
          <div className="text-center sm:text-left">
            <p className={`inline-flex items-center gap-2 text-2xl font-semibold ${st.text}`}><Icon size={24} aria-hidden /> {result.level} risk</p>
            <p className="mt-1 text-slate-100">{result.summary}</p>
            <p className="mt-2 text-sm text-slate-300">{result.explanation}</p>
            <p className="mt-2 text-xs text-slate-400">Indicative score only. It is a guide, not a probability.</p>
          </div>
        </div>
      </div>

      {result.facts?.length > 0 && (
        <dl className="glass-card grid gap-x-6 gap-y-2 rounded-2xl p-4 text-sm sm:grid-cols-[auto_1fr]">
          {result.facts.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-slate-400">{k}</dt>
              <dd className="break-all text-slate-100">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="flex items-center gap-2 font-medium text-white"><AlertTriangle size={16} className="text-amber-300" aria-hidden /> Warning signs</h3>
          {result.warnings.length === 0 ? (
            <p className="mt-2 flex gap-2 text-sm text-slate-300"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden /> No known scam patterns matched.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {result.warnings.map((w) => (
                <li key={w.id} className="text-sm">
                  <p className="font-medium text-slate-100">{w.label}</p>
                  <p className="text-slate-400">{w.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="glass-card rounded-2xl p-5">
          <h3 className="flex items-center gap-2 font-medium text-white"><ListChecks size={16} className="text-brand-400" aria-hidden /> What to do</h3>
          <ul className="mt-3 space-y-3">
            {result.actions.map((a) => (
              <li key={a} className="flex gap-2 text-sm text-slate-200"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-brand-400" aria-hidden /> <span>{a}</span></li>
            ))}
          </ul>
        </div>
      </div>

      <p className="flex gap-2 rounded-xl border border-navy-700 bg-navy-950/60 p-4 text-xs leading-relaxed text-slate-400">
        <Info size={14} className="mt-0.5 shrink-0" aria-hidden /> {result.disclaimer}
      </p>
    </section>
  );
}
