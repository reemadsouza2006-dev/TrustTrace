import { useState } from 'react';
import { Lock, ScanSearch, XCircle } from 'lucide-react';
import { analyzeUrl } from '../engine/urlAnalyzer.js';
import ResultCard from '../components/ResultCard.jsx';

const SAMPLES = [
  { label: 'Short link', url: 'http://bit.ly/3xYzAbC' },
  { label: 'Fake subdomain', url: 'https://hdfcbank.com.secure-login.xyz/verify' },
  { label: 'IP address', url: 'http://192.168.10.5/login' },
  { label: 'Normal site', url: 'https://www.google.com/search?q=weather' },
  { label: 'Invalid', url: 'not a url' },
];

export default function UrlScanner() {
  const [value, setValue] = useState('');
  const [out, setOut] = useState(null); // { error } | result
  const [scanning, setScanning] = useState(false);

  const run = (e) => {
    e?.preventDefault();
    if (!value.trim() || scanning) return;
    setScanning(true);
    setOut(null);
    setTimeout(() => {
      setOut(analyzeUrl(value));
      setScanning(false);
    }, 450);
  };
  const edit = (v) => { setValue(v); setOut(null); setScanning(false); };

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-white">URL Scanner</h1>
      <p className="mt-2 text-slate-300">Paste a link to check it. TrustTrace only reads the text of the address. It never opens or visits the link.</p>

      <form onSubmit={run} className="glass-card relative mt-6 overflow-hidden rounded-2xl p-4 sm:p-5">
        {scanning && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-cyan-400/20 via-cyan-400/5 to-transparent scan-beam" aria-hidden="true">
            <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#22d3ee]" />
          </div>
        )}
        <label htmlFor="url" className="sr-only">Web address</label>
        <input id="url" value={value} onChange={(e) => edit(e.target.value)} type="text" inputMode="url" autoComplete="off" spellCheck={false} maxLength={2048}
          placeholder="https://example.com/page"
          className="w-full rounded-xl border border-navy-700/80 bg-navy-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none" />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={!value.trim() || scanning} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
            <ScanSearch size={18} className={scanning ? 'animate-pulse' : ''} aria-hidden />
            {scanning ? 'Analysing URL…' : 'Scan URL'}
          </button>
          <span className="flex items-center gap-1.5 text-xs text-slate-400"><Lock size={13} className="text-cyan-400" aria-hidden /> Link is never opened</span>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-slate-400">Try an example:</span>
        {SAMPLES.map((s) => (
          <button key={s.label} onClick={() => { setValue(s.url); setOut(analyzeUrl(s.url)); }} className="rounded-full border border-navy-700 px-3 py-1 text-slate-300 hover:border-brand-500/60 hover:text-white">{s.label}</button>
        ))}
      </div>

      {out?.error && (
        <div role="alert" className="mt-8 flex gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-100">
          <XCircle size={18} className="mt-0.5 shrink-0 text-red-300" aria-hidden />
          <div><p className="font-medium">This is not a valid web address</p><p className="mt-1 text-red-200/90">{out.error}</p></div>
        </div>
      )}
      {out && !out.error && <ResultCard result={out} />}
    </div>
  );
}
