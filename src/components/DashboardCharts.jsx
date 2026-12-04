import { Activity, BarChart3, Clock, PieChart } from 'lucide-react';
import { LEVEL_ORDER, LEVEL_STYLE } from '../utils/levels.js';
import { useT } from '../i18n/LanguageContext.jsx';

export default function DashboardCharts({ history = [] }) {
  const { t } = useT();
  const total = history.length;

  // 1. Risk-level distribution
  const counts = LEVEL_ORDER.map((lvl) => ({
    level: lvl,
    count: history.filter((h) => h.level === lvl).length,
    color: LEVEL_STYLE[lvl].color,
  }));

  const R = 38;
  const C = 2 * Math.PI * R;
  let offset = 0;

  // 2. Horizontal bar chart: top detected threat categories
  const catMap = new Map();
  for (const item of history) {
    for (const w of item.warnings || []) {
      catMap.set(w.id, (catMap.get(w.id) || 0) + 1);
    }
  }
  const topCats = [...catMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, count]) => {
      const k = `signal.${id}.label`;
      const tr = t(k);
      return { id, label: tr === k ? id : tr, count };
    });
  const maxCat = topCats[0]?.count || 1;

  // 3. Line graph: scan scores over session sequence
  const points = history.slice(-10).map((h, i, arr) => {
    const x = arr.length === 1 ? 140 : (i / (arr.length - 1)) * 260 + 10;
    const y = 90 - ((h.score ?? 0) / 100) * 75;
    return `${x},${y}`;
  });

  return (
    <section aria-label="Session threat intelligence" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-white">{t('home.capTitle')}</h2>
        <span className="rounded-full border border-[#F2C66D]/50 bg-[#F2C66D]/20 px-3 py-0.5 text-[11px] font-semibold text-[#F2C66D]">
          Session Telemetry · {total} {total === 1 ? 'scan' : 'scans'} (not stored)
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* 1. Donut Chart */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#62647A]">Risk Distribution</h3>
            <PieChart size={16} className="text-[#7357C8]" aria-hidden />
          </div>
          <div className="mt-4 flex items-center gap-4">
            <svg viewBox="0 0 100 100" className="h-24 w-24 shrink-0 -rotate-90" role="img" aria-label="Risk distribution donut chart">
              <circle cx="50" cy="50" r={R} fill="none" stroke="#EAE6DC" strokeWidth="12" />
              {total > 0 &&
                counts.map((c) => {
                  if (!c.count) return null;
                  const len = (c.count / total) * C;
                  const seg = (
                    <circle
                      key={c.level}
                      cx="50"
                      cy="50"
                      r={R}
                      fill="none"
                      stroke={c.color}
                      strokeWidth="12"
                      strokeDasharray={`${len} ${C - len}`}
                      strokeDashoffset={-offset}
                    />
                  );
                  offset += len;
                  return seg;
                })}
            </svg>
            <ul className="space-y-1 text-xs">
              {counts.map((c) => (
                <li key={c.level} className="flex items-center gap-2 text-[#252A34]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                  <span className="flex-1">{t(`level.${c.level}`)}</span>
                  <span className="font-semibold tabular-nums">{c.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 2. Line Graph */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#62647A]">Scan Activity</h3>
            <Activity size={16} className="text-[#C74747]" aria-hidden />
          </div>
          {total === 0 ? (
            <p className="mt-8 text-center text-xs text-[#62647A]">Run a scan to view session score trends.</p>
          ) : (
            <svg viewBox="0 0 280 105" className="mt-3 h-24 w-full" role="img" aria-label="Session scan score line graph">
              <line x1="10" y1="90" x2="270" y2="90" stroke="#D0C9E8" strokeWidth="1" />
              <line x1="10" y1="52" x2="270" y2="52" stroke="#D0C9E8" strokeDasharray="3 3" strokeWidth="1" />
              {points.length > 1 && (
                <polyline fill="none" stroke="#7357C8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={points.join(' ')} />
              )}
              {points.map((pt, i) => {
                const [cx, cy] = pt.split(',');
                return <circle key={i} cx={cx} cy={cy} r="3.5" fill="#C74747" />;
              })}
            </svg>
          )}
        </div>

        {/* 3. Horizontal Bar Chart */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#62647A]">Detected Categories</h3>
            <BarChart3 size={16} className="text-[#187D70]" aria-hidden />
          </div>
          {topCats.length === 0 ? (
            <p className="mt-8 text-center text-xs text-[#62647A]">No threat categories flagged in this session yet.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {topCats.map((cat) => (
                <li key={cat.id} className="text-xs">
                  <div className="flex justify-between gap-2 text-[#252442]">
                    <span className="truncate">{cat.label}</span>
                    <span className="font-semibold tabular-nums">{cat.count}</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#DDF3EB]">
                    <div className="h-full rounded-full bg-[#187D70]" style={{ width: `${(cat.count / maxCat) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* 4. Activity Timeline (only when real session history exists) */}
      {total > 0 && (
        <div className="glass-card rounded-2xl p-5">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#777C83]">
            <Clock size={14} className="text-[#315C4C]" aria-hidden />
            Session Activity Timeline
          </h3>
          <ul className="mt-3 divide-y divide-[#EFECE4]">
            {history.slice(-5).reverse().map((item, idx) => {
              const st = LEVEL_STYLE[item.level] || LEVEL_STYLE.Inconclusive;
              return (
                <li key={idx} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="font-medium capitalize text-[#252A34]">{item.type} scan</span>
                  <span className={`rounded-full border ${st.border} ${st.bg} px-2.5 py-0.5 text-xs font-semibold ${st.text}`}>
                    {t(`level.${item.level}`)} {item.score != null ? `(${item.score}/100)` : ''}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
