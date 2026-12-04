export default function NetworkBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="cyber-grid absolute inset-0 opacity-70" />
      <div className="absolute -left-32 -top-32 h-[480px] w-[480px] rounded-full bg-brand-600/15 blur-[120px]" />
      <div className="absolute -right-24 top-1/4 h-[420px] w-[420px] rounded-full bg-cyan-400/10 blur-[120px]" />
      <div className="absolute bottom-0 left-1/3 h-[360px] w-[360px] rounded-full bg-violet-400/10 blur-[130px]" />
      <svg className="absolute inset-0 h-full w-full opacity-35" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="net-line" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        <g stroke="url(#net-line)" strokeWidth="1" fill="none">
          <path d="M 8% 18% L 24% 12% L 38% 26% L 20% 38% Z" />
          <path d="M 68% 14% L 86% 22% L 92% 42% L 74% 34% Z" />
          <path d="M 14% 72% L 32% 64% L 44% 82% L 22% 88% Z" />
          <path d="M 62% 70% L 80% 62% L 90% 80% L 70% 88% Z" />
          <line x1="38%" y1="26%" x2="68%" y2="14%" strokeDasharray="4 6" />
          <line x1="32%" y1="64%" x2="62%" y2="70%" strokeDasharray="4 6" />
        </g>
        <g fill="#22d3ee">
          <circle cx="8%" cy="18%" r="2.5" className="cyber-node" />
          <circle cx="24%" cy="12%" r="2" className="cyber-node" style={{ animationDelay: '0.8s' }} />
          <circle cx="38%" cy="26%" r="2.5" className="cyber-node" style={{ animationDelay: '1.6s' }} />
          <circle cx="68%" cy="14%" r="2.5" className="cyber-node" style={{ animationDelay: '0.4s' }} />
          <circle cx="86%" cy="22%" r="2" className="cyber-node" style={{ animationDelay: '1.2s' }} />
          <circle cx="92%" cy="42%" r="2.5" className="cyber-node" style={{ animationDelay: '2.1s' }} />
          <circle cx="14%" cy="72%" r="2" className="cyber-node" style={{ animationDelay: '0.6s' }} />
          <circle cx="44%" cy="82%" r="2.5" className="cyber-node" style={{ animationDelay: '1.9s' }} />
          <circle cx="80%" cy="62%" r="2.5" className="cyber-node" style={{ animationDelay: '1.1s' }} />
        </g>
      </svg>
    </div>
  );
}
