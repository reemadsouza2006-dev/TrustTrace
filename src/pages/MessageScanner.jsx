import { useMemo, useState } from 'react';
import { AlertTriangle, ScanSearch, Trash2 } from 'lucide-react';
import { analyzeMessage, detectSensitive } from '../engine/detector.js';
import ResultCard from '../components/ResultCard.jsx';
import ExposureAssessment from '../components/ExposureAssessment.jsx';
import { useT } from '../i18n/LanguageContext.jsx';

const CHANNELS = ['SMS', 'WhatsApp', 'Email'];
const SAMPLES = [
  { label: 'Bank OTP', text: 'Dear customer, your SBI account will be blocked today. Update KYC immediately and share the OTP sent to your mobile: http://sbi-kyc-update.top/login' },
  { label: 'Prize', text: 'Congratulations! You have been selected for PM Kisan reward of ₹5000. Claim now at http://pm-kisan-rewards.xyz and pay ₹99 processing fee.' },
  { label: 'Hindi', text: 'आपका बैंक खाता बंद हो जाएगा। तुरंत केवाईसी अपडेट करें और ओटीपी बताएं।' },
  { label: 'Kannada', text: 'ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಬ್ಲಾಕ್ ಆಗುತ್ತದೆ. ತಕ್ಷಣ ಒಟಿಪಿ ಹೇಳಿ.' },
  { label: 'Harmless', text: 'Hi Priya, are we still meeting for lunch tomorrow at 1? Let me know if the place works for you.' },
];

export default function MessageScanner({ onRecordScan }) {
  const { t, lang } = useT();
  const [text, setText] = useState('');
  const [channel, setChannel] = useState('SMS');
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [aiConsent, setAiConsent] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiError, setAiError] = useState('');
  const liveSensitive = useMemo(() => detectSensitive(text), [text]);

  const edit = (v) => { setText(v); setResult(null); setScanning(false); setAiAnalysis(null); setAiError(''); };
  const runAi = async (baseResult) => {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/analyze-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          ruleResult: { level: baseResult.level, warnings: baseResult.warnings },
          consent: true,
          language: lang,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ai) {
        setAiError(data.error || 'AI contextual analysis is currently unavailable. Showing rule-based assessment.');
      } else {
        setAiAnalysis(data.ai);
      }
    } catch {
      setAiError('AI contextual analysis is currently unavailable. Showing rule-based assessment.');
    } finally {
      setAiLoading(false);
    }
  };
  const run = () => {
    if (!text.trim() || scanning) return;
    setScanning(true);
    setResult(null);
    setAiAnalysis(null);
    setAiError('');
    setTimeout(() => {
      const base = analyzeMessage(text, { channel });
      setResult(base);
      onRecordScan?.({ type: 'message', level: base.level, score: base.score, warnings: base.warnings });
      setScanning(false);
      if (aiConsent) runAi(base);
    }, 450);
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-white">{t('msg.title')}</h1>
      <p className="mt-2 text-[#EAE8F5]">{t('msg.subtitle')}</p>

      <div className="mt-6" role="radiogroup" aria-label="Where did you receive it?">
        <div className="inline-flex rounded-lg border border-[#267F76]/40 bg-[#0D1B1C] p-1">
          {CHANNELS.map((c) => (
            <button key={c} role="radio" aria-checked={channel === c} onClick={() => { setChannel(c); setResult(null); }}
              className={`rounded-md px-4 py-1.5 text-sm transition-colors ${channel === c ? 'bg-brand-600 text-white' : 'text-[#91A3A0] hover:text-white'}`}>{c}</button>
          ))}
        </div>
      </div>

      <div className="glass-card relative mt-4 overflow-hidden rounded-2xl p-4 sm:p-5">
        {scanning && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#38A89B]/20 via-[#38A89B]/5 to-transparent scan-beam" aria-hidden="true">
            <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-[#38A89B] to-transparent" />
          </div>
        )}
        <label htmlFor="msg" className="sr-only">Message text</label>
        <textarea id="msg" value={text} onChange={(e) => edit(e.target.value)} maxLength={5000} rows={7} spellCheck={false}
          placeholder={t('msg.placeholder')}
          className="w-full resize-y rounded-xl border border-[#267F76]/40 bg-[#FFFFFF] p-4 text-white placeholder:text-[#91A3A0] focus:border-[#38A89B] focus:outline-none" />

        {liveSensitive.length > 0 && (
          <p className="mt-3 flex gap-2 rounded-lg border border-amber-400 bg-amber-500/15 px-3 py-2 text-sm text-amber-200"><AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden /> {t('msg.sensitiveWarn', { items: liveSensitive.map((s) => s.label.replace('Looks like ', '').replace(/^an? /, '')).join(', ') })}</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button onClick={run} disabled={!text.trim() || scanning} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
            <ScanSearch size={18} className={scanning ? 'animate-pulse' : ''} aria-hidden />
            {scanning ? t('msg.scanning') : t('msg.scan')}
          </button>
          <button onClick={() => edit('')} disabled={!text || scanning} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#267F76]/40 bg-[#0D1B1C] px-3.5 py-2.5 text-sm text-white transition-colors hover:border-[#267F76] disabled:opacity-40">
            <Trash2 size={16} aria-hidden /> {t('msg.clear')}
          </button>
          <span className="ml-auto text-xs tabular-nums text-[#91A3A0]">{text.length}/5000</span>
        </div>

        <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#267F76]/40 bg-[#0D1B1C] p-3 text-xs text-[#91A3A0]">
          <input
            type="checkbox"
            checked={aiConsent}
            onChange={(e) => setAiConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#267F76]/40 bg-[#091516] text-[#38A89B] focus:ring-[#38A89B]"
          />
          <span>
            <strong className="text-white">{t('msg.aiConsentTitle')}</strong> — {t('msg.aiConsentDesc')}
          </span>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-[#D0CBE0]">{t('msg.tryExample')}</span>
        {SAMPLES.map((s) => (
          <button key={s.label} onClick={() => edit(s.text)} className="rounded-full border border-[#267F76]/40 bg-[#091516] px-3 py-1 text-[#91A3A0] hover:border-[#38A89B] hover:text-white">{s.label}</button>
        ))}
      </div>

      {result && (
        <>
          <ResultCard result={result} aiAnalysis={aiAnalysis} aiLoading={aiLoading} aiError={aiError} />
          <div className="mt-4">
            <ExposureAssessment scanType="message" result={result} />
          </div>
        </>
      )}
    </div>
  );
}
