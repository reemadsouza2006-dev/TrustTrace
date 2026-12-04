import { Lock, Shield } from 'lucide-react';

export default function NetworkBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="cyber-grid absolute inset-0 opacity-75" />

      {/* Slowly moving gradient orbs */}
      <div className="float-slow absolute -left-28 -top-28 h-[420px] w-[420px] rounded-full bg-[#9B83F5]/20 blur-[120px]" />
      <div className="float-slow absolute -right-24 top-1/4 h-[380px] w-[380px] rounded-full bg-[#48C6B0]/15 blur-[120px]" style={{ animationDelay: '3s' }} />
      <div className="float-slow absolute bottom-0 left-1/3 h-[340px] w-[340px] rounded-full bg-[#FF927D]/15 blur-[130px]" style={{ animationDelay: '5s' }} />

      {/* Floating cybersecurity outlines */}
      <Shield size={64} strokeWidth={1.25} className="float-slow absolute left-[6%] top-[14%] text-[#9B83F5] opacity-10" />
      <Lock size={52} strokeWidth={1.25} className="float-slow absolute right-[8%] top-[22%] text-[#48C6B0] opacity-10" style={{ animationDelay: '2.5s' }} />
      <Shield size={56} strokeWidth={1.25} className="float-slow absolute right-[12%] bottom-[16%] text-[#FF927D] opacity-10" style={{ animationDelay: '4.2s' }} />

      <svg className="absolute inset-0 h-full w-full opacity-30" viewBox="0 0 1000 1000" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="net-line" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9B83F5" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#48C6B0" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#FF927D" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        <g stroke="url(#net-line)" strokeWidth="1" fill="none">
          <path d="M 80 180 L 240 120 L 380 260 L 200 380 Z" />
          <path d="M 680 140 L 860 220 L 920 420 L 740 340 Z" />
          <path d="M 140 720 L 320 640 L 440 820 L 220 880 Z" />
          <path d="M 620 700 L 800 620 L 900 800 L 700 880 Z" />
          <line x1="380" y1="260" x2="680" y2="140" strokeDasharray="4 6" />
          <line x1="320" y1="640" x2="620" y2="700" strokeDasharray="4 6" />
          <path d="M 40 480 H 140 L 180 520 H 260" strokeOpacity="0.4" />
          <path d="M 960 540 H 860 L 820 500 H 740" strokeOpacity="0.4" />
        </g>
        <g transform="translate(820, 180)" opacity="0.35">
          <circle cx="0" cy="0" r="55" fill="none" stroke="#48C6B0" strokeWidth="1" strokeDasharray="6 6" />
          <line x1="0" y1="0" x2="0" y2="-55" stroke="#9B83F5" strokeWidth="1.5" className="radar-sweep" />
        </g>
        <g fill="#48C6B0">
          <circle cx="80" cy="180" r="2.5" className="cyber-node" />
          <circle cx="240" cy="120" r="2" className="cyber-node" style={{ animationDelay: '0.8s' }} />
          <circle cx="380" cy="260" r="2.5" className="cyber-node" style={{ animationDelay: '1.6s' }} />
          <circle cx="680" cy="140" r="2.5" className="cyber-node" style={{ animationDelay: '0.4s' }} />
          <circle cx="860" cy="220" r="2" className="cyber-node" style={{ animationDelay: '1.2s' }} />
          <circle cx="920" cy="420" r="2.5" className="cyber-node" style={{ animationDelay: '2.1s' }} />
          <circle cx="140" cy="720" r="2" className="cyber-node" style={{ animationDelay: '0.6s' }} />
          <circle cx="440" cy="820" r="2.5" className="cyber-node" style={{ animationDelay: '1.9s' }} />
          <circle cx="800" cy="620" r="2.5" className="cyber-node" style={{ animationDelay: '1.1s' }} />
          <circle cx="500" cy="300" r="2" fill="#9B83F5" className="cyber-node" style={{ animationDelay: '1.4s' }} />
          <circle cx="540" cy="760" r="2" fill="#FF927D" className="cyber-node" style={{ animationDelay: '2.3s' }} />
        </g>
      </svg>
    </div>
  );
}
