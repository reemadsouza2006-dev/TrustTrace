// UI styling per risk level. Keep class names as full literals so Tailwind can detect them.
export const LEVEL_STYLE = {
  Low: { color: '#34d399', text: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', desc: 'Few warning signs' },
  Medium: { color: '#fbbf24', text: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-500/30', desc: 'Some warning signs' },
  High: { color: '#fb923c', text: 'text-orange-300', bg: 'bg-orange-500/10', border: 'border-orange-500/30', desc: 'Likely a scam' },
  Critical: { color: '#f87171', text: 'text-red-300', bg: 'bg-red-500/10', border: 'border-red-500/30', desc: 'Almost certainly a scam' },
  Inconclusive: { color: '#94a3b8', text: 'text-slate-300', bg: 'bg-slate-500/10', border: 'border-slate-500/30', desc: 'Not enough information' },
};
export const LEVEL_ORDER = ['Low', 'Medium', 'High', 'Critical', 'Inconclusive'];
