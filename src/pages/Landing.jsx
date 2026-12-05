import { useEffect, useState } from 'react';
import { Image, Link2, Lock, MessageSquare, Shield, ShieldCheck } from 'lucide-react';
import { useT } from '../i18n/LanguageContext.jsx';

function AiCoreVisual() {
  return (
    <div className="relative mx-auto flex h-64 w-64 shrink-0 items-center justify-center sm:h-80 sm:w-80 lg:h-96 lg:w-96" aria-hidden="true">
      <svg viewBox="0 0 360 360" className="h-full w-full">
        {/* Outer circuit & radar rings */}
        <circle cx="180" cy="180" r="164" fill="none" stroke="#203536" strokeWidth="1.5" strokeDasharray="8 6" />
        <circle cx="180" cy="180" r="132" fill="none" stroke="#267F76" strokeOpacity="0.45" strokeWidth="1.5" />
        <circle cx="180" cy="180" r="92" fill="none" stroke="#38A89B" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 6" className="radar-sweep" />

        {/* Circuit-board right-angle traces */}
        <g stroke="#267F76" strokeOpacity="0.45" strokeWidth="1.5" fill="none">
          <path d="M 18 180 H 56 L 78 158 H 104" />
          <path d="M 342 180 H 304 L 282 202 H 256" />
          <path d="M 180 18 V 56 L 202 78 V 104" />
          <path d="M 180 342 V 304 L 158 282 V 256" />
        </g>

        {/* Interconnected neural network edges */}
        <g stroke="#38A89B" strokeOpacity="0.35" strokeWidth="1.4" fill="none">
          <path d="M 75 95 L 180 60 L 285 95 L 300 180 L 285 265 L 180 300 L 75 265 L 60 180 Z" />
          <line x1="75" y1="95" x2="180" y2="180" />
          <line x1="285" y1="95" x2="180" y2="180" />
          <line x1="285" y1="265" x2="180" y2="180" />
          <line x1="75" y1="265" x2="180" y2="180" />
          <line x1="180" y1="60" x2="180" y2="300" />
          <line x1="60" y1="180" x2="300" y2="180" />
        </g>

        {/* Animated data streams */}
        <g fill="none" stroke="#38A89B" strokeOpacity="0.7" strokeWidth="1.8" strokeDasharray="6 10" className="bg-data-flow">
          <path d="M 75 95 L 180 180 L 285 265" />
          <path d="M 285 95 L 180 180 L 75 265" />
        </g>

        {/* Large neural nodes */}
        <g fill="#38A89B">
          <circle cx="180" cy="60" r="5" className="cyber-node" />
          <circle cx="285" cy="95" r="5" className="cyber-node" style={{ animationDelay: '0.5s' }} />
          <circle cx="300" cy="180" r="5" className="cyber-node" style={{ animationDelay: '1.0s' }} />
          <circle cx="285" cy="265" r="5" className="cyber-node" style={{ animationDelay: '1.5s' }} />
          <circle cx="180" cy="300" r="5" className="cyber-node" style={{ animationDelay: '2.0s' }} />
          <circle cx="75" cy="265" r="5" className="cyber-node" style={{ animationDelay: '2.5s' }} />
          <circle cx="60" cy="180" r="5" className="cyber-node" style={{ animationDelay: '0.8s' }} />
          <circle cx="75" cy="95" r="5" className="cyber-node" style={{ animationDelay: '1.3s' }} />
        </g>

        {/* Travelling data particles */}
        <circle r="3.5" fill="#E2E9E8">
          <animateMotion dur="5s" repeatCount="indefinite" path="M 75 95 L 180 180 L 285 265" />
        </circle>
        <circle r="3.5" fill="#38A89B">
          <animateMotion dur="6s" repeatCount="indefinite" path="M 285 95 L 180 180 L 75 265" />
        </circle>
      </svg>

      {/* Central Shield Core */}
      <div className="glass-card absolute grid h-20 w-20 place-items-center rounded-xl border-[#38A89B]/50 sm:h-24 sm:w-24">
        <Shield size={40} className="text-[#38A89B]" />
      </div>
    </div>
  );
}

export default function Landing({ onExplore }) {
  const { t } = useT();
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add('tt-landing-snap');
    return () => {
      document.documentElement.classList.remove('tt-landing-snap');
    };
  }, []);

  const handleExplore = () => {
    if (exiting) return;
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onExplore();
      return;
    }
    setExiting(true);
    setTimeout(onExplore, 400);
  };

  return (
    <div
      className={`relative overflow-visible bg-[#050909] text-[#E2E9E8] ${exiting ? 'landing-exit' : ''}`}
    >
      {/* Section 1: Hero */}
      <section id="hero" className="tt-landing-section relative flex flex-col items-center justify-center px-5 py-12">
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-10 lg:flex-row">
          <div className="flex max-w-2xl flex-col items-center text-center lg:items-start lg:text-left">
            <p
              className="landing-stagger text-xs font-semibold uppercase tracking-[0.22em] text-[#38A89B] sm:text-sm"
              style={{ animationDelay: '0.05s' }}
            >
              {t('landing.label')}
            </p>

            <h1
              aria-label="Trust Trace"
              className="landing-stagger mt-4 font-extrabold tracking-tight text-[#E2E9E8] sm:whitespace-nowrap"
              style={{
                fontSize: 'clamp(2.2rem, 7.5vw, 5.2rem)',
                lineHeight: 1.05,
                wordSpacing: '0.25em',
                animationDelay: '0.2s',
              }}
            >
              TRUST TRACE
            </h1>

            <p
              className="landing-stagger mt-4 text-lg font-medium text-[#38A89B] sm:text-2xl"
              style={{ animationDelay: '0.35s' }}
            >
              {t('landing.tagline')}
            </p>

            <p
              className="landing-stagger mt-4 max-w-xl text-sm leading-relaxed text-[#91A3A0] sm:text-base"
              style={{ animationDelay: '0.5s' }}
            >
              {t('landing.desc')}
            </p>

            <button
              type="button"
              onClick={handleExplore}
              className="landing-stagger mt-8 inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#38A89B] px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-[#050909] transition-colors hover:bg-[#2f9488] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38A89B]"
              style={{ animationDelay: '0.65s' }}
            >
              {t('landing.cta')}
            </button>
          </div>

          <AiCoreVisual />
        </div>
      </section>

      {/* Section 2: How it works */}
      <section id="how" className="tt-landing-section relative flex flex-col items-center justify-center px-5 py-12">
        <div className="mx-auto grid w-full max-w-4xl gap-4 sm:grid-cols-3">
          <div className="glass-card rounded-xl p-5">
            <MessageSquare size={20} className="text-[#38A89B]" aria-hidden />
            <h2 className="mt-3 text-base font-semibold text-[#E2E9E8]">{t('nav.message')}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#91A3A0]">{t('home.msgDesc')}</p>
          </div>
          <div className="glass-card rounded-xl p-5">
            <Link2 size={20} className="text-[#38A89B]" aria-hidden />
            <h2 className="mt-3 text-base font-semibold text-[#E2E9E8]">{t('nav.url')}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#91A3A0]">{t('home.urlDesc')}</p>
          </div>
          <div className="glass-card rounded-xl p-5">
            <Image size={20} className="text-[#38A89B]" aria-hidden />
            <h2 className="mt-3 text-base font-semibold text-[#E2E9E8]">{t('nav.screenshot')}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#91A3A0]">{t('ocr.subtitle')}</p>
          </div>
        </div>
      </section>

      {/* Section 3: Capabilities */}
      <section id="capabilities" className="tt-landing-section relative flex flex-col items-center justify-center px-5 py-12">
        <div className="mx-auto grid w-full max-w-3xl gap-4 sm:grid-cols-3">
          <div className="glass-card rounded-xl p-5 text-center">
            <ShieldCheck size={20} className="mx-auto text-[#38A89B]" aria-hidden />
            <p className="mt-2 text-2xl font-bold text-[#E2E9E8]">3</p>
            <p className="mt-1 text-xs text-[#91A3A0]">{t('home.statScriptsSub')}</p>
          </div>
          <div className="glass-card rounded-xl p-5 text-center">
            <ShieldCheck size={20} className="mx-auto text-[#38A89B]" aria-hidden />
            <p className="mt-2 text-2xl font-bold text-[#E2E9E8]">100%</p>
            <p className="mt-1 text-xs text-[#91A3A0]">{t('home.statPrivacySub')}</p>
          </div>
          <div className="glass-card rounded-xl p-5 text-center">
            <ShieldCheck size={20} className="mx-auto text-[#38A89B]" aria-hidden />
            <p className="mt-2 text-2xl font-bold text-[#E2E9E8]">1930</p>
            <p className="mt-1 text-xs text-[#91A3A0]">{t('nav.emergency')}</p>
          </div>
        </div>
      </section>

      {/* Section 4: Privacy & Footer */}
      <section id="privacy" className="tt-landing-section relative flex flex-col items-center justify-center px-5 py-12 text-center">
        <div className="mx-auto flex max-w-xl flex-col items-center">
          <Lock size={28} className="text-[#38A89B]" aria-hidden />
          <p className="mt-4 text-base text-[#E2E9E8]">{t('layout.privacy')}</p>
          <button
            type="button"
            onClick={handleExplore}
            className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#38A89B] px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-[#050909] transition-colors hover:bg-[#2f9488]"
          >
            {t('landing.cta')}
          </button>
          <footer className="mt-10 text-xs text-[#91A3A0]">{t('landing.footer')}</footer>
        </div>
      </section>
    </div>
  );
}
