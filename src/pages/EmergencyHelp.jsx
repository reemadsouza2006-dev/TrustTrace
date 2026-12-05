import { useState } from 'react';
import { AlertTriangle, ExternalLink, PhoneCall, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useT } from '../i18n/LanguageContext.jsx';

const SCENARIOS = [
  { id: 'otp-password' },
  { id: 'card-info' },
  { id: 'upi-transfer' },
  { id: 'clicked-link' },
  { id: 'apk-install' },
  { id: 'aadhaar-pan' },
  { id: 'upi-collect' },
];

export default function EmergencyHelp() {
  const { t } = useT();
  const [openId, setOpenId] = useState('otp-password');

  return (
    <div className="space-y-6">
      <div className="inline-flex items-center gap-2 rounded-full border border-red-400/35 bg-red-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-red-300">
        <ShieldAlert size={14} aria-hidden />
        {t('emergency.badge')}
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">{t('emergency.title')}</h1>
        <p className="mt-2 text-base leading-relaxed text-[#E2E9E8]/85">{t('emergency.subtitle')}</p>
      </div>

      <div className="glass-card rounded-2xl border-red-400/35 p-5">
        <div className="flex flex-wrap gap-3">
          <a
            href="tel:1930"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red-600/25 transition-colors hover:bg-red-500"
          >
            <PhoneCall size={18} aria-hidden />
            {t('emergency.call')}
          </a>
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#267F76]/50 bg-[#091516] px-5 py-3 text-sm font-semibold text-[#E2E9E8] transition-colors hover:border-cyan-400 hover:text-white"
          >
            <ExternalLink size={18} className="text-[#38A89B]" aria-hidden />
            {t('emergency.portal')}
          </a>
        </div>
        <p className="mt-4 text-sm text-[#E2E9E8]">{t('emergency.bankNote')}</p>
        <p className="mt-2 text-xs text-[#91A3A0]">{t('emergency.disclaimer')}</p>
      </div>

      <section aria-label="Scam scenarios" className="space-y-3">
        {SCENARIOS.map((s, idx) => {
          const n = idx + 1;
          const isOpen = openId === s.id;
          return (
            <div key={s.id} className="glass-card overflow-hidden rounded-2xl">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? '' : s.id)}
                className="flex min-h-[44px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-white transition-colors hover:bg-white/5"
              >
                <span>{t(`emergency.s${n}.title`)}</span>
                <span className="shrink-0 rounded-full border border-[#267F76]/45 bg-[#267F76]/20 px-3 py-1 text-xs font-semibold text-[#38A89B]">
                  {isOpen ? t('emergency.hide') : t('emergency.view')}
                </span>
              </button>
              {isOpen && (
                <div className="grid gap-4 border-t border-cyan-400/15 px-5 py-4 md:grid-cols-2">
                  <div className="rounded-xl border border-red-400/30 bg-red-500/10 p-4">
                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-300">
                      <AlertTriangle size={14} aria-hidden /> {t('emergency.urgent')}
                    </h2>
                    <ul className="mt-2.5 list-inside list-disc space-y-2 text-sm leading-relaxed text-[#E2E9E8]">
                      <li>{t(`emergency.s${n}.u1`)}</li>
                      <li>{t(`emergency.s${n}.u2`)}</li>
                    </ul>
                  </div>
                  <div className="rounded-xl border border-[#267F76]/40 bg-[#091516]/80 p-4">
                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#38A89B]">
                      <ShieldCheck size={14} aria-hidden /> {t('emergency.precaution')}
                    </h2>
                    <ul className="mt-2.5 list-inside list-disc space-y-2 text-sm leading-relaxed text-[#E2E9E8]/85">
                      <li>{t(`emergency.s${n}.p1`)}</li>
                      <li>{t(`emergency.s${n}.p2`)}</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
