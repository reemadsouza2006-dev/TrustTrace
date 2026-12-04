import { Activity, ArrowRight, Globe, Link2, Lock, MessageSquare, Shield, ShieldCheck } from 'lucide-react';
import { LEVEL_ORDER, LEVEL_STYLE } from '../utils/levels.js';

const TOOLS = [
  {
    id: 'message',
    icon: MessageSquare,
    badge: 'NLP + Pattern Engine',
    title: 'Message Scanner',
    text: 'Paste an SMS, WhatsApp or email text. Detects OTP traps, urgency pressure and impersonation across English, Hindi, Kannada and mixed scripts.',
  },
  {
    id: 'url',
    icon: Link2,
    badge: 'Static Link Analysis',
    title: 'URL Scanner',
    text: 'Inspect links for shorteners, deceptive subdomains, IP hosts and unsafe protocols without ever opening or visiting the destination.',
  },
];

const DEMO_STATS = [
  { label: 'Active Scanners', value: String(TOOLS.length), sub: 'Message & URL routes', icon: Activity },
  { label: 'Supported Scripts', value: '3', sub: 'English, Hindi, Kannada', icon: Globe },
  { label: 'Client-Side Privacy', value: '100%', sub: 'Zero server uploads', icon: ShieldCheck },
];

function ThreatRadar() {
  return (
    <div className="relative mx-auto flex h-52 w-52 shrink-0 items-center justify-center sm:h-60 sm:w-60" aria-hidden="true">
      <svg viewBox="0 0 220 220" className="h-full w-full">
        <defs>
          <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#3b82f6" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#040914" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sweep-grad" x1="50%" y1="50%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx="110" cy="110" r="102" fill="url(#radar-glow)" />
        <circle cx="110" cy="110" r="92" fill="none" stroke="rgba(56, 189, 248, 0.2)" strokeWidth="1" strokeDasharray="4 4" />
        <circle cx="110" cy="110" r="64" fill="none" stroke="rgba(56, 189, 248, 0.22)" strokeWidth="1" />
        <circle cx="110" cy="110" r="36" fill="none" stroke="rgba(167, 139, 250, 0.28)" strokeWidth="1" />
        <line x1="110" y1="14" x2="110" y2="206" stroke="rgba(56, 189, 248, 0.14)" strokeWidth="1" />
        <line x1="14" y1="110" x2="206" y2="110" stroke="rgba(56, 189, 248, 0.14)" strokeWidth="1" />
        <g className="radar-sweep">
          <path d="M 110 110 L 110 18 A 92 92 0 0 1 190 64 Z" fill="url(#sweep-grad)" />
          <line x1="110" y1="110" x2="110" y2="18" stroke="#22d3ee" strokeWidth="1.5" strokeOpacity="0.7" />
        </g>
        <circle cx="152" cy="68" r="3" fill="#22d3ee" className="cyber-node" />
        <circle cx="72" cy="146" r="2.5" fill="#a78bfa" className="cyber-node" style={{ animationDelay: '1.2s' }} />
      </svg>
      <div className="glass-card absolute grid h-16 w-16 place-items-center rounded-2xl border-cyan-400/40 shadow-lg shadow-cyan-400/20">
        <Shield size={30} className="text-cyan-400" />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <div className="flex flex-col items-center gap-8 lg:flex-row lg:justify-between">
          <div className="max-w-xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-cyan-300">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              TRUSTTRACE · LOCAL ENGINE READY
            </div>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Your Digital Safety.{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-brand-400 to-violet-400 bg-clip-text text-transparent">
                Our Priority.
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              An intelligent cybersecurity platform that identifies suspicious messages, potentially malicious URLs and digital scam indicators.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
              <a href="#message"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:brightness-110">
                <MessageSquare size={18} aria-hidden />
                Scan a Message
                <ArrowRight size={16} aria-hidden />
              </a>
              <a href="#url"
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-navy-900/70 px-5 py-3 text-sm font-semibold text-cyan-200 transition-all hover:border-cyan-400/70 hover:bg-navy-800/80 hover:text-white">
                <Link2 size={18} aria-hidden />
                Analyse a URL
              </a>
            </div>
          </div>
          <ThreatRadar />
        </div>
      </section>

      {/* Scanner Entry Points */}
      <section aria-label="Scanners" className="grid gap-5 sm:grid-cols-2">
        {TOOLS.map(({ id, icon: Icon, badge, title, text }) => (
          <a key={id} href={`#${id}`} className="glass-card glass-card-hover group rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-500/25 to-cyan-400/15 text-cyan-400 ring-1 ring-cyan-400/30">
                <Icon size={21} aria-hidden />
              </span>
              <span className="rounded-full border border-navy-600 bg-navy-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                {badge}
              </span>
            </div>
            <h2 className="mt-4 flex items-center gap-2 text-lg font-semibold text-white group-hover:text-cyan-300">
              {title}
              <ArrowRight size={16} className="opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" aria-hidden />
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{text}</p>
          </a>
        ))}
      </section>

      {/* Demo / Illustrative Telemetry */}
      <section aria-label="Platform capabilities">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-white">Platform Capabilities</h2>
          <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-2.5 py-0.5 text-[11px] font-medium text-violet-300">
            Demo Metrics · Local Engine
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {DEMO_STATS.map(({ label, value, sub, icon: Icon }) => (
            <div key={label} className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</span>
                <Icon size={16} className="text-cyan-400" aria-hidden />
              </div>
              <p className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</p>
              <p className="mt-1 text-xs text-slate-400">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Risk Level Guide */}
      <section>
        <h2 className="text-lg font-semibold text-white">Risk Classification Guide</h2>
        <p className="mt-1 text-sm text-slate-400">The score out of 100 is an indicative guide built from detected warning signs, not a probability.</p>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-5">
          {LEVEL_ORDER.map((l) => {
            const s = LEVEL_STYLE[l];
            return (
              <li key={l} className={`rounded-xl border ${s.border} ${s.bg} px-3.5 py-2.5 backdrop-blur-sm`}>
                <p className={`text-sm font-semibold ${s.text}`}>{l}</p>
                <p className="mt-0.5 text-xs text-slate-400">{s.desc}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="flex gap-2 text-sm text-slate-400">
        <Lock size={16} className="mt-0.5 shrink-0 text-cyan-400" aria-hidden />
        Everything runs in your browser. We do not store or upload what you scan, and a clean result never guarantees safety.
      </p>
    </div>
  );
}
