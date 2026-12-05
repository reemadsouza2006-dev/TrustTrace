export default function NetworkBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full opacity-15" viewBox="0 0 1000 1000" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#267F76" strokeWidth="1" fill="none">
          <path d="M 80 180 L 240 120 L 380 260 L 200 380 Z" />
          <path d="M 680 140 L 860 220 L 920 420 L 740 340 Z" />
          <path d="M 140 720 L 320 640 L 440 820 L 220 880 Z" />
          <path d="M 620 700 L 800 620 L 900 800 L 700 880 Z" />
          <line x1="380" y1="260" x2="680" y2="140" strokeDasharray="4 6" />
          <line x1="320" y1="640" x2="620" y2="700" strokeDasharray="4 6" />
        </g>
        <g fill="#38A89B">
          <circle cx="80" cy="180" r="2" className="cyber-node" />
          <circle cx="240" cy="120" r="1.8" className="cyber-node" style={{ animationDelay: '0.8s' }} />
          <circle cx="380" cy="260" r="2" className="cyber-node" style={{ animationDelay: '1.6s' }} />
          <circle cx="680" cy="140" r="2" className="cyber-node" style={{ animationDelay: '0.4s' }} />
          <circle cx="860" cy="220" r="1.8" className="cyber-node" style={{ animationDelay: '1.2s' }} />
          <circle cx="140" cy="720" r="1.8" className="cyber-node" style={{ animationDelay: '0.6s' }} />
          <circle cx="800" cy="620" r="2" className="cyber-node" style={{ animationDelay: '1.1s' }} />
        </g>
      </svg>
    </div>
  );
}
