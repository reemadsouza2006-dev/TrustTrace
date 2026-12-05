import { useState } from 'react';
import { useT } from '../i18n/LanguageContext.jsx';

export default function Landing({ onExplore }) {
  const { t } = useT();
  const [exiting, setExiting] = useState(false);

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
      className={`relative flex min-h-screen min-h-[100dvh] flex-col items-center justify-between overflow-x-hidden bg-[#050909] px-5 py-8 text-[#E2E9E8] ${exiting ? 'landing-exit' : ''}`}
    >
      {/* Radial blue/cyan background glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(34, 211, 238, 0.16), rgba(37, 99, 235, 0.08) 45%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* Single decorative SVG: grid, network nodes/lines, and shield line-art */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern id="landing-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(56, 189, 248, 0.12)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1200" height="800" fill="url(#landing-grid)" />
        <g stroke="rgba(34, 211, 238, 0.25)" strokeWidth="1" fill="none">
          <path d="M 120 180 L 320 120 L 460 240" />
          <path d="M 1080 200 L 880 140 L 740 260" />
          <path d="M 180 620 L 380 560 L 480 680" />
          <path d="M 1020 620 L 820 560 L 720 680" />
        </g>
        <g fill="#38A89B">
          <circle cx="120" cy="180" r="3" className="cyber-node" />
          <circle cx="320" cy="120" r="2.5" className="cyber-node" style={{ animationDelay: '0.8s' }} />
          <circle cx="1080" cy="200" r="3" className="cyber-node" style={{ animationDelay: '1.4s' }} />
          <circle cx="880" cy="140" r="2.5" className="cyber-node" style={{ animationDelay: '0.4s' }} />
          <circle cx="180" cy="620" r="2.5" className="cyber-node" style={{ animationDelay: '1.9s' }} />
          <circle cx="1020" cy="620" r="3" className="cyber-node" style={{ animationDelay: '1.1s' }} />
        </g>
        {/* Shield line-art with slow pulse */}
        <path
          d="M 600 130 L 720 185 V 325 C 720 420 668 492 600 525 C 532 492 480 420 480 325 V 185 Z"
          fill="none"
          stroke="rgba(34, 211, 238, 0.22)"
          strokeWidth="2"
          className="cyber-node"
        />
      </svg>

      <div aria-hidden="true" />

      {/* Central Hero */}
      <main className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
        <p
          className="landing-stagger text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300 sm:text-sm"
          style={{ animationDelay: '0.05s' }}
        >
          {t('landing.label')}
        </p>

        <h1
          aria-label="Trust Trace"
          className="landing-stagger mt-4 font-extrabold tracking-tight text-white sm:whitespace-nowrap"
          style={{
            fontSize: 'clamp(2.2rem, 7.5vw, 5.5rem)',
            lineHeight: 1.05,
            wordSpacing: '0.25em',
            textShadow: '0 0 36px rgba(34, 211, 238, 0.45)',
            animationDelay: '0.2s',
          }}
        >
          TRUST TRACE
        </h1>

        <p
          className="landing-stagger mt-4 text-lg font-medium text-cyan-200 sm:text-2xl"
          style={{ animationDelay: '0.35s' }}
        >
          {t('landing.tagline')}
        </p>

        <p
          className="landing-stagger mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base"
          style={{ animationDelay: '0.5s' }}
        >
          {t('landing.desc')}
        </p>

        <button
          type="button"
          onClick={handleExplore}
          className="landing-stagger mt-8 inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#38A89B] px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-[#050909] transition-colors hover:bg-[#1ab3a0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38A89B]"
          style={{ animationDelay: '0.65s' }}
        >
          {t('landing.cta')}
        </button>
      </main>

      <footer
        className="landing-stagger relative z-10 text-center text-xs text-slate-400"
        style={{ animationDelay: '0.8s' }}
      >
        {t('landing.footer')}
      </footer>
    </div>
  );
}
