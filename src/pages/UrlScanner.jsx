import { useEffect, useState } from 'react';
import { Lock, ScanSearch, XCircle } from 'lucide-react';
import { analyzeUrl } from '../engine/urlAnalyzer.js';
import ResultCard from '../components/ResultCard.jsx';
import ExposureAssessment from '../components/ExposureAssessment.jsx';
import { useT } from '../i18n/LanguageContext.jsx';

const SAMPLES = [
  { label: 'Short link', url: 'http://bit.ly/3xYzAbC' },
  { label: 'Fake subdomain', url: 'https://hdfcbank.com.secure-login.xyz/verify' },
  { label: 'IP address', url: 'http://192.168.10.5/login' },
  { label: 'Normal site', url: 'https://www.google.com/search?q=weather' },
  { label: 'Invalid', url: 'not a url' },
];

export default function UrlScanner({ onRecordScan }) {
  const { t } = useT();
  const [value, setValue] = useState('');
  const [out, setOut] = useState(null); // { error } | result
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    const checkPrefill = () => {
      try {
        const prefill = window.sessionStorage?.getItem('trusttrace.prefillUrl');
        if (prefill) {
          window.sessionStorage.removeItem('trusttrace.prefillUrl');
          setValue(prefill);
          setOut(null);
        }
      } catch {
        // Ignore storage errors
      }
    };
    checkPrefill();
    window.addEventListener('hashchange', checkPrefill);
    return () => window.removeEventListener('hashchange', checkPrefill);
  }, []);

  const run = (e) => {
    e?.preventDefault();
    if (!value.trim() || scanning) return;
    setScanning(true);
    setOut(null);
    setTimeout(() => {
      const res = analyzeUrl(value);
      setOut(res);
      if (res && !res.error) onRecordScan?.({ type: 'url', level: res.level, score: res.score, warnings: res.warnings });
      setScanning(false);
    }, 450);
  };
  const edit = (v) => { setValue(v); setOut(null); setScanning(false); };

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-white">{t('url.title')}</h1>
      <p className="mt-2 text-[#EAE8F5]">{t('url.subtitle')}</p>

      <form onSubmit={run} className="glass-card relative mt-6 overflow-hidden rounded-2xl p-4 sm:p-5">
        {scanning && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-cyan-400/20 via-cyan-400/5 to-transparent scan-beam" aria-hidden="true">
            <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#38A89B]" />
          </div>
        )}
        <label htmlFor="url" className="sr-only">Web address</label>
        <input id="url" value={value} onChange={(e) => edit(e.target.value)} type="text" inputMode="url" autoComplete="off" spellCheck={false} maxLength={2048}
          placeholder={t('url.placeholder')}
          className="w-full rounded-xl border border-[#267F76]/40 bg-[#FFFFFF] px-4 py-3 text-white placeholder:text-[#91A3A0] focus:border-cyan-400/70 focus:outline-none" />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={!value.trim() || scanning} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#38A89B] text-[#050909] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
            <ScanSearch size={18} className={scanning ? 'animate-pulse' : ''} aria-hidden />
            {scanning ? t('url.scanning') : t('url.scan')}
          </button>
          <span className="flex items-center gap-1.5 text-xs text-[#91A3A0]"><Lock size={13} className="text-[#38A89B]" aria-hidden /> {t('url.neverOpened')}</span>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-[#D0CBE0]">{t('url.tryExample')}</span>
        {SAMPLES.map((s) => (
          <button key={s.label} onClick={() => { setValue(s.url); setOut(analyzeUrl(s.url)); }} className="rounded-full border border-[#267F76]/40 px-3 py-1 text-[#91A3A0] hover:border-brand-500/60 hover:text-white">{s.label}</button>
        ))}
      </div>

      {out?.error && (
        <div role="alert" className="mt-8 flex gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
          <XCircle size={18} className="mt-0.5 shrink-0 text-red-300" aria-hidden />
          <div><p className="font-medium">{t('url.invalidTitle')}</p><p className="mt-1 text-red-200">{out.error}</p></div>
        </div>
      )}
      {out && !out.error && (
        <>
          <ResultCard result={out} />
          <div className="mt-4">
            <ExposureAssessment scanType="url" result={out} />
          </div>
        </>
      )}
    </div>
  );
}
