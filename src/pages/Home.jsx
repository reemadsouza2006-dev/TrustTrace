import { Activity, ArrowRight, Globe, Link2, Lock, MessageSquare, Shield, ShieldCheck } from 'lucide-react';
import { LEVEL_ORDER, LEVEL_STYLE } from '../utils/levels.js';
import { useT } from '../i18n/LanguageContext.jsx';
import DashboardCharts from '../components/DashboardCharts.jsx';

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
        <circle cx="110" cy="110" r="92" fill="none" stroke="rgba(115, 87, 200, 0.28)" strokeWidth="1" strokeDasharray="4 4" />
        <circle cx="110" cy="110" r="64" fill="none" stroke="rgba(39, 155, 145, 0.35)" strokeWidth="1" />
        <circle cx="110" cy="110" r="36" fill="none" stroke="rgba(239, 128, 104, 0.4)" strokeWidth="1" />
        <line x1="110" y1="14" x2="110" y2="206" stroke="rgba(115, 87, 200, 0.16)" strokeWidth="1" />
        <line x1="14" y1="110" x2="206" y2="110" stroke="rgba(115, 87, 200, 0.16)" strokeWidth="1" />
        <g className="radar-sweep">
          <path d="M 110 110 L 110 18 A 92 92 0 0 1 190 64 Z" fill="rgba(115, 87, 200, 0.18)" />
          <line x1="110" y1="110" x2="110" y2="18" stroke="#7357C8" strokeWidth="1.5" strokeOpacity="0.8" />
        </g>
        <circle cx="152" cy="68" r="3.5" fill="#187D70" className="cyber-node" />
        <circle cx="72" cy="146" r="3" fill="#C74747" className="cyber-node" style={{ animationDelay: '1.2s' }} />
      </svg>
      <div className="glass-card absolute grid h-16 w-16 place-items-center rounded-2xl border-[#7357C8]/30 bg-gradient-to-br from-[#DDF3EB] to-[#DFEBFA] shadow-md">
        <Shield size={30} className="text-[#7357C8]" />
      </div>
    </div>
  );
}

export default function Home({ history = [] }) {
  const { t } = useT();
  const tools = [
    { id: 'message', icon: MessageSquare, badge: t('home.msgBadge'), title: t('nav.message'), text: t('home.msgDesc') },
    { id: 'url', icon: Link2, badge: t('home.urlBadge'), title: t('nav.url'), text: t('home.urlDesc') },
  ];
  const stats = [
    { label: t('home.statScanners'), value: String(TOOLS.length), sub: t('home.statScannersSub'), icon: Activity },
    { label: t('home.statScripts'), value: '3', sub: t('home.statScriptsSub'), icon: Globe },
    { label: t('home.statPrivacy'), value: '100%', sub: t('home.statPrivacySub'), icon: ShieldCheck },
  ];

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="glass-card relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F0ECFA] via-[#DDF3EB]/45 to-[#DFEBFA]/55 p-6 sm:p-10">
        <div className="flex flex-col items-center gap-8 lg:flex-row lg:justify-between">
          <div className="max-w-xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#7357C8]/25 bg-[#DDF3EB] px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#7357C8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7357C8]" />
              {t('home.badge')}
            </div>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#252442] sm:text-5xl">
              {t('home.title1')}{' '}
              <span className="bg-gradient-to-r from-[#7357C8] to-[#187D70] bg-clip-text text-transparent">
                {t('home.title2')}
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#62647A] sm:text-lg">
              {t('home.desc')}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
              <a href="#message"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#7357C8] to-[#5D42B0] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#7357C8]/25 transition-all hover:brightness-110">
                <MessageSquare size={18} aria-hidden />
                {t('home.ctaMessage')}
                <ArrowRight size={16} aria-hidden />
              </a>
              <a href="#url"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#187D70]/40 bg-[#DDF3EB] px-5 py-3 text-sm font-semibold text-[#252442] transition-all hover:border-[#187D70] hover:bg-[#DDF3EB]">
                <Link2 size={18} className="text-[#187D70]" aria-hidden />
                {t('home.ctaUrl')}
              </a>
            </div>
          </div>
          <ThreatRadar />
        </div>
      </section>

      {/* Scanner Entry Points */}
      <section aria-label="Scanners" className="grid gap-5 sm:grid-cols-2">
        {tools.map(({ id, icon: Icon, badge, title, text }, idx) => (
          <a key={id} href={`#${id}`} className={`glass-card glass-card-hover group rounded-2xl p-6 ${idx === 0 ? 'bg-gradient-to-br from-[#F0ECFA] to-[#DDF3EB]/45' : 'bg-gradient-to-br from-[#F0ECFA] to-[#DDF3EB]/55'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`grid h-11 w-11 place-items-center rounded-xl ring-1 ${idx === 0 ? 'bg-[#DDF3EB] text-[#7357C8] ring-[#7357C8]/25' : 'bg-[#DDF3EB] text-[#187D70] ring-[#187D70]/25'}`}>
                <Icon size={21} aria-hidden />
              </span>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${idx === 0 ? 'bg-[#DDF3EB] text-[#7357C8]' : 'bg-[#DDF3EB] text-[#187D70]'}`}>
                {badge}
              </span>
            </div>
            <h2 className="mt-4 flex items-center gap-2 text-lg font-semibold text-[#252442] group-hover:text-[#7357C8]">
              {title}
              <ArrowRight size={16} className="opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" aria-hidden />
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#62647A]">{text}</p>
          </a>
        ))}
      </section>

      <DashboardCharts history={history} />

      {/* Compact Security-Statistic Cards */}
      <section aria-label="Platform capabilities">
        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, sub, icon: Icon }, idx) => {
            const accents = [
              'bg-[#DDF3EB]/60 border-[#7357C8]/20 text-[#7357C8]',
              'bg-[#DDF3EB]/60 border-[#187D70]/20 text-[#187D70]',
              'bg-[#DDF3EB]/70 border-[#C74747]/25 text-[#C74747]',
            ];
            return (
              <div key={label} className={`glass-card rounded-2xl p-5 ${accents[idx % 3].split(' ').slice(0, 2).join(' ')}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-[#62647A]">{label}</span>
                  <Icon size={16} className={accents[idx % 3].split(' ')[2]} aria-hidden />
                </div>
                <p className="mt-2 text-3xl font-bold tracking-tight text-[#252442]">{value}</p>
                <p className="mt-1 text-xs text-[#62647A]">{sub}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Risk Level Guide */}
      <section>
        <h2 className="text-lg font-semibold text-white">{t('home.riskTitle')}</h2>
        <p className="mt-1 text-sm text-[#D0CBE0]">{t('home.riskDesc')}</p>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-5">
          {LEVEL_ORDER.map((l) => {
            const s = LEVEL_STYLE[l];
            return (
              <li key={l} className={`rounded-xl border ${s.border} ${s.bg} px-3.5 py-2.5`}>
                <p className={`text-sm font-semibold ${s.text}`}>{t(`level.${l}`)}</p>
                <p className="mt-0.5 text-xs text-[#62647A]">{t(`level.${l}.desc`)}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="flex gap-2 text-sm text-[#D0CBE0]">
        <Lock size={16} className="mt-0.5 shrink-0 text-[#48C6B0]" aria-hidden />
        {t('home.footerNote')}
      </p>
    </div>
  );
}
