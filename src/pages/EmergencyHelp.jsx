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
    <div className="space-y-6 rounded-3xl border border-[#EAC7BE] bg-[#FFF1ED] p-5 sm:p-8">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#D94F45]/35 bg-[#FCE1DC] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#742F32]">
        <ShieldAlert size={14} className="text-[#D94F45]" aria-hidden />
        {t('emergency.badge')}
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#742F32]">{t('emergency.title')}</h1>
        <p className="mt-2 text-base leading-relaxed text-[#493B3B]">{t('emergency.subtitle')}</p>
      </div>

      {/* Prominent India-specific emergency actions */}
      <div className="rounded-2xl border border-[#EAC7BE] bg-[#FCE1DC] p-5 shadow-sm">
        <div className="flex flex-wrap gap-3">
          <a
            href="tel:1930"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D94F45] px-5 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#c03e35]"
          >
            <PhoneCall size={18} aria-hidden />
            {t('emergency.call')}
          </a>
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#EAC7BE] bg-[#FFFFFF] px-5 py-3 text-sm font-semibold text-[#742F32] transition-colors hover:border-[#D94F45] hover:bg-[#FDEBD8]"
          >
            <ExternalLink size={18} className="text-[#D94F45]" aria-hidden />
            {t('emergency.portal')}
          </a>
        </div>
        <p className="mt-4 text-sm font-medium text-[#493B3B]">{t('emergency.bankNote')}</p>
        <p className="mt-2 text-xs text-[#742F32]/85">{t('emergency.disclaimer')}</p>
      </div>

      {/* 7 Scenarios */}
      <section aria-label="Scam scenarios" className="space-y-3">
        {SCENARIOS.map((s, idx) => {
          const n = idx + 1;
          const isOpen = openId === s.id;
          return (
            <div key={s.id} className="overflow-hidden rounded-2xl border border-[#EAC7BE] bg-[#FFFFFF] shadow-sm">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? '' : s.id)}
                className="flex min-h-[44px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-[#742F32] transition-colors hover:bg-[#FDEBD8]/60"
              >
                <span>{t(`emergency.s${n}.title`)}</span>
                <span className="shrink-0 rounded-full bg-[#FDEBD8] px-3 py-1 text-xs font-semibold text-[#742F32]">
                  {isOpen ? t('emergency.hide') : t('emergency.view')}
                </span>
              </button>
              {isOpen && (
                <div className="grid gap-4 border-t border-[#EAC7BE] bg-[#FFFFFF] px-5 py-4 md:grid-cols-2">
                  <div className="rounded-xl border border-[#EAC7BE] bg-[#FCE1DC]/60 p-4">
                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D94F45]">
                      <AlertTriangle size={14} aria-hidden /> {t('emergency.urgent')}
                    </h2>
                    <ul className="mt-2.5 list-inside list-disc space-y-2 text-sm leading-relaxed text-[#493B3B]">
                      <li>{t(`emergency.s${n}.u1`)}</li>
                      <li>{t(`emergency.s${n}.u2`)}</li>
                    </ul>
                  </div>
                  <div className="rounded-xl border border-[#EAC7BE] bg-[#FDEBD8]/70 p-4">
                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#742F32]">
                      <ShieldCheck size={14} className="text-[#E58A55]" aria-hidden /> {t('emergency.precaution')}
                    </h2>
                    <ul className="mt-2.5 list-inside list-disc space-y-2 text-sm leading-relaxed text-[#493B3B]">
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
