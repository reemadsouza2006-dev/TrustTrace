import { ExternalLink, FileWarning, PhoneCall, ShieldCheck } from 'lucide-react';
import { useT } from '../i18n/LanguageContext.jsx';

export default function ReportCybercrime() {
  const { t } = useT();
  const steps = [1, 2, 3, 4].map((n) => ({
    title: t(`report.step${n}.title`),
    detail: t(`report.step${n}.detail`),
  }));

  return (
    <div className="space-y-6">
      <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#7357C8]">
        <FileWarning size={14} aria-hidden />
        {t('report.badge')}
      </div>

      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-white">{t('report.title')}</h1>
        <p className="mt-2 text-[#EAE8F5]">
          {t('report.subtitle')}
        </p>
      </div>

      <div className="glass-card rounded-2xl border-red-500/30 p-5">
        <div className="flex flex-wrap gap-3">
          <a
            href="tel:1930"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red-600/25 transition-colors hover:bg-red-500"
          >
            <PhoneCall size={18} aria-hidden />
            {t('report.call')}
          </a>
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cyan-400/40 bg-[#DDF3EB] px-5 py-3 text-sm font-semibold text-[#7357C8] transition-colors hover:border-cyan-400/70 hover:text-[#252442]"
          >
            <ExternalLink size={18} aria-hidden />
            {t('report.portal')}
          </a>
        </div>
        <p className="mt-4 text-xs text-[#62647A]">
          {t('report.note')}
        </p>
      </div>

      <section aria-label="Steps for reporting financial fraud" className="grid gap-4 sm:grid-cols-2">
        {steps.map((s) => (
          <div key={s.title} className="glass-card rounded-2xl p-5">
            <h2 className="flex items-start gap-2 text-base font-semibold text-[#252442]">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#7357C8]" aria-hidden />
              <span>{s.title}</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#62647A]">{s.detail}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
