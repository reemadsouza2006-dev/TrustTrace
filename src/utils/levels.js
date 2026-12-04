// Shared risk-level visual tokens (high contrast on light #F0ECFA / #FFFFFF cards).
export const LEVEL_ORDER = ['Critical', 'High', 'Medium', 'Low', 'Inconclusive'];

export const LEVEL_STYLE = {
  Critical:     { color: '#dc2626', text: 'text-red-700',     bg: 'bg-red-100',     border: 'border-red-300',     desc: 'Strong scam signs' },
  High:         { color: '#ea580c', text: 'text-orange-700',  bg: 'bg-orange-100',  border: 'border-orange-300',  desc: 'Likely scam' },
  Medium:       { color: '#b45309', text: 'text-amber-800',   bg: 'bg-amber-100',   border: 'border-amber-300',   desc: 'Verify first' },
  Low:          { color: '#15803d', text: 'text-emerald-700', bg: 'bg-emerald-100', border: 'border-emerald-300', desc: 'No strong signs' },
  Inconclusive: { color: '#475569', text: 'text-slate-700',   bg: 'bg-slate-200',   border: 'border-slate-300',   desc: 'Need more info' },
};
