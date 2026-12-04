import { useState } from 'react';
import { Lock, Menu, Shield, X } from 'lucide-react';
import NetworkBackground from './NetworkBackground.jsx';
import { useT } from '../i18n/LanguageContext.jsx';

const LANG_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
];

function LanguageSelector() {
  const { lang, setLang, t } = useT();
  return (
    <div role="group" aria-label={t('lang.label')} className="grid grid-cols-3 gap-1 rounded-xl border border-cyan-400/20 bg-navy-900/80 p-1">
      {LANG_OPTIONS.map((o) => {
        const active = lang === o.code;
        return (
          <button
            key={o.code}
            type="button"
            onClick={() => setLang(o.code)}
            aria-pressed={active}
            className={`min-h-[44px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${active ? 'bg-[#7357C8] text-white shadow-sm' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Brand({ tagline }) {
  return (
    <a href="#home" className="group flex items-center gap-3 text-white">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#7357C8] to-[#279B91] shadow-md transition-transform group-hover:scale-105">
        <Shield size={19} className="text-white" aria-hidden />
      </span>
      <div className="leading-none">
        <span className="text-lg font-bold tracking-tight">Trust<span className="text-[#279B91]">Trace</span></span>
        <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-widest text-slate-400">{tagline}</span>
      </div>
    </a>
  );
}

export default function Layout({ nav, current, children }) {
  const [open, setOpen] = useState(false);
  const { t } = useT();

  const links = (
    <nav aria-label="Main" className="flex flex-col gap-1.5">
      {nav.map(({ id, icon: Icon, soon }) => {
        const active = current === id;
        return (
          <a key={id} href={`#${id}`} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined}
            className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${active ? 'bg-[#7357C8]/30 text-white ring-1 ring-[#7357C8]/60' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
            {active && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#279B91]" aria-hidden />}
            <Icon size={18} className={active ? 'text-[#279B91]' : 'text-slate-400 group-hover:text-[#279B91]'} aria-hidden />
            <span className="flex-1 break-words">{t(`nav.${id}`)}</span>
            {soon && <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-2 py-0.5 text-[10px] font-medium text-violet-300">Soon</span>}
          </a>
        );
      })}
    </nav>
  );

  return (
    <div className="relative flex min-h-screen flex-col lg:flex-row">
      <NetworkBackground />
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#2E3B48] bg-[#202B35] p-5 text-white lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="space-y-6">
          <Brand tagline={t('app.tagline')} />
          <LanguageSelector />
          {links}
        </div>
        <div className="rounded-xl border border-cyan-400/15 bg-navy-900/60 p-3.5">
          <p className="flex gap-2 text-xs leading-relaxed text-slate-400">
            <Lock size={14} className="mt-0.5 shrink-0 text-cyan-400" aria-hidden />
            <span>{t('layout.privacy')}</span>
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-[#2E3B48] bg-[#202B35] px-4 py-3 text-white lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <Brand tagline={t('app.tagline')} />
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? t('layout.menuClose') : t('layout.menuOpen')} className="min-h-[44px] min-w-[44px] grid place-items-center rounded-lg border border-navy-700 bg-navy-900/80 p-2 text-slate-200 hover:border-cyan-400/40 hover:text-white">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        <div className="mt-2.5"><LanguageSelector /></div>
        {open && <div className="pt-3">{links}</div>}
      </header>

      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
          {children}
          <p className="mt-12 border-t border-[#E4DFD3] pt-4 text-xs text-[#777C83]">
            {t('app.footer')}
          </p>
        </div>
      </main>
    </div>
  );
}
