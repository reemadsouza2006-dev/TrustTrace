// Shared risk-level visual tokens (high contrast on dark SOC glass surfaces).
export const LEVEL_ORDER = ['Critical', 'High', 'Medium', 'Low', 'Inconclusive'];

export const LEVEL_STYLE = {
  Critical:     { color: '#f87171', text: 'text-red-300',     bg: 'bg-red-500/15',     border: 'border-red-400/40',     desc: 'Strong scam signs' },
  High:         { color: '#fb923c', text: 'text-orange-300',  bg: 'bg-orange-500/15',  border: 'border-orange-400/40',  desc: 'Likely scam' },
  Medium:       { color: '#facc15', text: 'text-amber-300',   bg: 'bg-amber-500/15',   border: 'border-amber-400/40',   desc: 'Verify first' },
  Low:          { color: '#4ade80', text: 'text-emerald-300', bg: 'bg-emerald-500/15', border: 'border-emerald-400/40', desc: 'No strong signs' },
  Inconclusive: { color: '#cbd5e1', text: 'text-slate-300',   bg: 'bg-slate-500/15',   border: 'border-slate-400/40',   desc: 'Need more info' },
};
