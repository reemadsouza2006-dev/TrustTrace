import { useState } from 'react';
import { Lock, Menu, Shield, X } from 'lucide-react';
import NetworkBackground from './NetworkBackground.jsx';

function Brand() {
  return (
    <a href="#home" className="group flex items-center gap-3 text-white">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-cyan-400/90 shadow-lg shadow-brand-500/25 ring-1 ring-cyan-400/40 transition-transform group-hover:scale-105">
        <Shield size={19} className="text-navy-950" aria-hidden />
      </span>
      <div className="leading-none">
        <span className="text-lg font-bold tracking-tight">Trust<span className="text-cyan-400">Trace</span></span>
        <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-widest text-slate-400">Threat Intel</span>
      </div>
    </a>
  );
}

export default function Layout({ nav, current, children }) {
  const [open, setOpen] = useState(false);

  const links = (
    <nav aria-label="Main" className="flex flex-col gap-1.5">
      {nav.map(({ id, label, icon: Icon, soon }) => {
        const active = current === id;
        return (
          <a key={id} href={`#${id}`} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined}
            className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${active ? 'bg-gradient-to-r from-brand-600/35 to-cyan-400/15 text-white ring-1 ring-cyan-400/50 shadow-md shadow-cyan-400/15' : 'text-slate-300 hover:bg-navy-800/70 hover:text-white'}`}>
            {active && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-cyan-400" aria-hidden />}
            <Icon size={18} className={active ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-400/80'} aria-hidden />
            <span className="flex-1">{label}</span>
            {soon && <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-2 py-0.5 text-[10px] font-medium text-violet-300">Soon</span>}
          </a>
        );
      })}
    </nav>
  );

  return (
    <div className="relative flex min-h-screen flex-col lg:flex-row">
      <NetworkBackground />
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-cyan-400/15 bg-navy-950/80 p-5 backdrop-blur-xl lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="space-y-8"><Brand />{links}</div>
        <div className="rounded-xl border border-cyan-400/15 bg-navy-900/60 p-3.5">
          <p className="flex gap-2 text-xs leading-relaxed text-slate-400">
            <Lock size={14} className="mt-0.5 shrink-0 text-cyan-400" aria-hidden />
            <span>Zero-upload privacy. Analysis runs locally in your browser.</span>
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-cyan-400/15 bg-navy-950/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between">
          <Brand />
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} className="rounded-lg border border-navy-700 bg-navy-900/80 p-2 text-slate-200 hover:border-cyan-400/40 hover:text-white">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && <div className="pt-3">{links}</div>}
      </header>

      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
          {children}
          <p className="mt-12 border-t border-cyan-400/10 pt-4 text-xs text-slate-500">
            TrustTrace will never ask for your OTP, password, PIN or banking details. Never share them with anyone.
          </p>
        </div>
      </main>
    </div>
  );
}
