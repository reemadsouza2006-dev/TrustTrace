import { useMemo, useState } from 'react';
import { AlertTriangle, ScanSearch, Trash2 } from 'lucide-react';
import { analyzeMessage, detectSensitive } from '../engine/detector.js';
import ResultCard from '../components/ResultCard.jsx';

const CHANNELS = ['SMS', 'WhatsApp', 'Email'];
const SAMPLES = [
  { label: 'Bank OTP', text: 'Dear customer, your SBI account will be blocked today. Update KYC immediately and share the OTP sent to your mobile: http://sbi-kyc-update.top/login' },
  { label: 'Prize', text: 'Congratulations! You have been selected for PM Kisan reward of ₹5000. Claim now at http://pm-kisan-rewards.xyz and pay ₹99 processing fee.' },
  { label: 'Hindi', text: 'आपका बैंक खाता बंद हो जाएगा। तुरंत केवाईसी अपडेट करें और ओटीपी बताएं।' },
  { label: 'Kannada', text: 'ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಬ್ಲಾಕ್ ಆಗುತ್ತದೆ. ತಕ್ಷಣ ಒಟಿಪಿ ಹೇಳಿ.' },
  { label: 'Harmless', text: 'Hi Priya, are we still meeting for lunch tomorrow at 1? Let me know if the place works for you.' },
];

export default function MessageScanner() {
  const [text, setText] = useState('');
  const [channel, setChannel] = useState('SMS');
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const liveSensitive = useMemo(() => detectSensitive(text), [text]);

  const edit = (v) => { setText(v); setResult(null); setScanning(false); };
  const run = () => {
    if (!text.trim() || scanning) return;
    setScanning(true);
    setResult(null);
    setTimeout(() => {
      setResult(analyzeMessage(text, { channel }));
      setScanning(false);
    }, 450);
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-white">Message Scanner</h1>
      <p className="mt-2 text-slate-300">Paste the full text you received, including any link. Never paste OTPs, passwords or PINs.</p>

      <div className="mt-6" role="radiogroup" aria-label="Where did you receive it?">
        <div className="inline-flex rounded-lg border border-navy-700 bg-navy-800 p-1">
          {CHANNELS.map((c) => (
            <button key={c} role="radio" aria-checked={channel === c} onClick={() => { setChannel(c); setResult(null); }}
              className={`rounded-md px-4 py-1.5 text-sm transition-colors ${channel === c ? 'bg-brand-600 text-white' : 'text-slate-300 hover:text-white'}`}>{c}</button>
          ))}
        </div>
      </div>

      <div className="glass-card relative mt-4 overflow-hidden rounded-2xl p-4 sm:p-5">
        {scanning && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-cyan-400/20 via-cyan-400/5 to-transparent scan-beam" aria-hidden="true">
            <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#22d3ee]" />
          </div>
        )}
        <label htmlFor="msg" className="sr-only">Message text</label>
        <textarea id="msg" value={text} onChange={(e) => edit(e.target.value)} maxLength={5000} rows={7} spellCheck={false}
          placeholder="Paste the suspicious message here (English, Hindi, Kannada or mixed)…"
          className="w-full resize-y rounded-xl border border-navy-700/80 bg-navy-950/70 p-4 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none" />

        {liveSensitive.length > 0 && (
          <p className="mt-3 flex gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200"><AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden /> This text looks like it contains {liveSensitive.map((s) => s.label.replace('Looks like ', '').replace(/^an? /, '')).join(', ')}. Consider removing it first.</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button onClick={run} disabled={!text.trim() || scanning} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
            <ScanSearch size={18} className={scanning ? 'animate-pulse' : ''} aria-hidden />
            {scanning ? 'Scanning message…' : 'Scan message'}
          </button>
          <button onClick={() => edit('')} disabled={!text || scanning} className="inline-flex items-center gap-2 rounded-xl border border-navy-700 px-3.5 py-2.5 text-sm text-slate-300 transition-colors hover:border-slate-500 hover:bg-navy-800/70 disabled:opacity-40">
            <Trash2 size={16} aria-hidden /> Clear
          </button>
          <span className="ml-auto text-xs tabular-nums text-slate-400">{text.length}/5000</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-slate-400">Try an example:</span>
        {SAMPLES.map((s) => (
          <button key={s.label} onClick={() => edit(s.text)} className="rounded-full border border-navy-700 px-3 py-1 text-slate-300 hover:border-brand-500/60 hover:text-white">{s.label}</button>
        ))}
      </div>

      {result && <ResultCard result={result} />}
    </div>
  );
}
