import { useEffect, useRef, useState } from 'react';
import { Lock, Menu, Shield, X } from 'lucide-react';
import { useT } from '../i18n/LanguageContext.jsx';

const LANG_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
];

function LanguageSelector() {
  const { lang, setLang, t } = useT();
  return (
    <div role="group" aria-label={t('lang.label')} className="inline-flex shrink-0 gap-1 rounded-xl border border-white/15 bg-white/5 p-1">
      {LANG_OPTIONS.map((o) => {
        const active = lang === o.code;
        return (
          <button
            key={o.code}
            type="button"
            onClick={() => setLang(o.code)}
            aria-pressed={active}
            className={`min-h-[44px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${active ? 'bg-[#267F76] text-[#E2E9E8]' : 'text-[#91A3A0] hover:bg-white/5 hover:text-[#E2E9E8]'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Brand({ tagline }) {
  const goHome = (e) => {
    e.preventDefault();
    if (window.location.hash) {
      window.location.hash = '';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <a
      href="#"
      onClick={goHome}
      aria-label="Trust Trace — Return to Landing page"
      className="group flex shrink-0 items-center gap-3 text-white"
    >
      <span className="grid h-9 w-9 place-items-center rounded-lg border border-[#38A89B]/40 bg-[#0D1B1C]">
        <Shield size={18} className="text-[#38A89B]" aria-hidden />
      </span>
      <div className="leading-none">
        <span className="text-[1.75rem] font-bold tracking-wide text-[#E2E9E8] sm:text-[2.125rem]" style={{ wordSpacing: '0.15em' }}>TRUST <span className="text-[#38A89B]">TRACE</span></span>
        <span className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-widest text-[#91A3A0] sm:block">{tagline}</span>
      </div>
    </a>
  );
}

export default function Layout({ nav, current, children }) {
  const [open, setOpen] = useState(false);
  const { t } = useT();
  const headerRef = useRef(null);
  const menuBtnRef = useRef(null);
  const firstLinkRef = useRef(null);

  useEffect(() => {
    setOpen(false);
  }, [current]);

  useEffect(() => {
    if (!open) return;
    firstLinkRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const onClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  const toggleMenu = () => {
    setOpen((prev) => {
      const next = !prev;
      if (!next) menuBtnRef.current?.focus();
      return next;
    });
  };

  return (
    <div className="relative flex min-h-screen flex-col">

      <header ref={headerRef} className="sticky top-0 z-50 border-b border-[#267F76]/30 bg-[#091516]/95 text-[#E2E9E8] backdrop-blur-md">
        <div className="mx-auto flex min-h-[var(--nav-h)] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Brand tagline={t('app.tagline')} />

          <nav aria-label="Main" className="hidden items-center gap-2 lg:flex">
            {nav.map(({ id, icon: Icon, soon }) => {
              const active = current === id;
              return (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active ? 'text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon size={16} className={active ? 'text-[#38A89B]' : 'text-[#91A3A0]'} aria-hidden />
                  <span>{t(`nav.${id}`)}</span>
                  {soon && (
                    <span className="rounded border border-[#267F76]/40 bg-[#0D1B1C] px-1.5 py-0.5 text-[10px] font-medium text-[#91A3A0]">
                      Soon
                    </span>
                  )}
                  {active && <span className="absolute right-2 bottom-0 left-2 h-[2px] bg-[#38A89B]" aria-hidden />}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <LanguageSelector />
            </div>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={toggleMenu}
              aria-expanded={open}
              aria-label={open ? t('layout.menuClose') : t('layout.menuOpen')}
              className="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg border border-white/15 bg-white/5 p-2 text-slate-200 hover:bg-white/10 hover:text-white lg:hidden"
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-[#2E3B48] bg-[#202B35] px-4 py-3 lg:hidden">
            <div className="mb-3 sm:hidden">
              <LanguageSelector />
            </div>
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {nav.map(({ id, icon: Icon, soon }, idx) => {
                const active = current === id;
                return (
                  <a
                    key={id}
                    ref={idx === 0 ? firstLinkRef : undefined}
                    href={`#${id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active ? 'bg-[#7357C8]/30 text-white ring-1 ring-[#7357C8]/60' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon size={18} className={active ? 'text-[#279B91]' : 'text-slate-400'} aria-hidden />
                    <span className="flex-1">{t(`nav.${id}`)}</span>
                    {soon && (
                      <span className="rounded-full border border-[#203536] bg-[#122223] px-2 py-0.5 text-[10px] font-medium text-[#91A3A0]">
                        Soon
                      </span>
                    )}
                  </a>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
          {children}
          <footer className="mt-12 flex flex-col gap-2 border-t border-[#514A70]/60 pt-4 text-xs text-[#D0CBE0] sm:flex-row sm:items-center sm:justify-between">
            <p>{t('app.footer')}</p>
            <p className="flex items-center gap-1.5 text-[#B8B2CC]">
              <Lock size={13} className="shrink-0 text-[#48C6B0]" aria-hidden />
              <span>{t('layout.privacy')}</span>
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
