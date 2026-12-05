const NODES = [
  [80, 120, 0], [190, 90, 0.5], [310, 160, 1.1], [440, 100, 1.7], [580, 150, 0.3],
  [720, 95, 1.4], [860, 170, 2.0], [950, 110, 0.9], [140, 290, 1.2], [270, 340, 0.4],
  [410, 270, 1.9], [540, 330, 0.7], [690, 280, 1.5], [820, 340, 0.2], [930, 290, 1.8],
  [90, 520, 0.6], [230, 480, 1.3], [370, 550, 2.1], [520, 490, 0.8], [660, 560, 1.6],
  // Desktop-only extra nodes (>640px)
  [800, 500, 0.4, true], [920, 540, 1.2, true], [130, 740, 0.9, true], [280, 790, 1.5, true],
  [430, 720, 0.3, true], [570, 780, 1.8, true], [710, 730, 0.7, true], [850, 800, 1.4, true],
  [180, 910, 1.0, true], [480, 900, 0.5, true], [760, 920, 1.7, true], [910, 890, 0.8, true],
];

const EDGES = [
  [80, 120, 190, 90], [190, 90, 310, 160], [310, 160, 440, 100], [440, 100, 580, 150],
  [580, 150, 720, 95], [720, 95, 860, 170], [860, 170, 950, 110],
  [80, 120, 140, 290], [190, 90, 270, 340], [310, 160, 410, 270], [440, 100, 540, 330],
  [580, 150, 690, 280], [720, 95, 820, 340], [860, 170, 930, 290],
  [140, 290, 270, 340], [270, 340, 410, 270], [410, 270, 540, 330], [540, 330, 690, 280],
  [690, 280, 820, 340], [820, 340, 930, 290],
  [140, 290, 90, 520], [270, 340, 230, 480], [410, 270, 370, 550], [540, 330, 520, 490],
  [690, 280, 660, 560], [820, 340, 800, 500], [930, 290, 920, 540],
  [90, 520, 230, 480], [230, 480, 370, 550], [370, 550, 520, 490], [520, 490, 660, 560],
  [660, 560, 800, 500], [800, 500, 920, 540],
  [90, 520, 130, 740], [230, 480, 280, 790], [370, 550, 430, 720], [520, 490, 570, 780],
  [660, 560, 710, 730], [800, 500, 850, 800], [920, 540, 910, 890],
  [130, 740, 280, 790], [280, 790, 430, 720], [430, 720, 570, 780], [570, 780, 710, 730],
  [710, 730, 850, 800], [130, 740, 180, 910], [430, 720, 480, 900], [710, 730, 760, 920],
];

const FLOW_PATHS = [
  'M 80 120 L 310 160 L 410 270 L 690 280 L 930 290',
  'M 90 520 L 230 480 L 520 490 L 660 560 L 850 800',
  'M 190 90 L 270 340 L 370 550 L 430 720 L 480 900',
];

export default function BackgroundSystem({ variant = 'app' }) {
  const isLanding = variant === 'landing';
  const isEmergency = variant === 'emergency';

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* 1. Base layered gradient: midnight navy to dark teal */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 12% 14%, rgba(20, 184, 166, 0.16), transparent 42%), radial-gradient(circle at 88% 86%, rgba(45, 212, 191, 0.08), transparent 40%), linear-gradient(155deg, #050b16 0%, #0a1426 48%, #0b2a2e 100%)',
        }}
      />

      {/* 2. Fine technical grid */}
      <div className={`bg-cyber-grid-fine absolute inset-0 ${isLanding ? 'opacity-100' : 'opacity-75'}`} />

      {/* 3 & 4. Circuit traces, neural network, data-flow, and particles */}
      <svg
        className={`absolute inset-0 h-full w-full ${isLanding ? 'opacity-80' : 'opacity-65'}`}
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Right-angle circuit traces */}
        <g stroke="#14b8a6" strokeOpacity={isLanding ? 0.18 : 0.12} strokeWidth="1" fill="none">
          <path d="M 0 210 H 120 L 160 250 H 290" />
          <path d="M 1000 390 H 840 L 800 430 H 670" />
          <path d="M 0 680 H 150 L 190 640 H 330" />
          <path d="M 1000 840 H 820 L 780 800 H 640" />
        </g>

        {/* Neural network edges */}
        <g stroke="#2dd4bf" strokeOpacity="0.24" strokeWidth="0.9">
          {EDGES.map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
          ))}
        </g>

        {/* Data-flow dashed paths */}
        <g fill="none" stroke="#2dd4bf" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="6 10" className="bg-data-flow">
          {FLOW_PATHS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>

        {/* Neural network nodes */}
        <g fill="#2dd4bf">
          {NODES.map(([cx, cy, delay, desktopOnly], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r="2.4"
              className={`cyber-node ${desktopOnly ? 'hidden sm:block' : ''}`}
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </g>

        {/* Travelling particles (hidden below 640px) */}
        <g className="hidden sm:block" fill="#14b8a6">
          {FLOW_PATHS.map((d, i) => (
            <circle key={i} r="2.6" opacity="0.85">
              <animateMotion dur={`${9 + i * 2}s`} repeatCount="indefinite" path={d} />
            </circle>
          ))}
        </g>
      </svg>

      {/* 5. Slow horizontal scanning line (omitted on Emergency Help) */}
      {!isEmergency && (
        <div className="bg-scan-line pointer-events-none absolute inset-x-0 top-0 h-px bg-[#2dd4bf]/25" />
      )}

      {/* Subtle vignette for >= 4.5:1 text contrast */}
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(circle at 50% 45%, transparent 35%, rgba(5, 11, 22, 0.45) 100%)' }}
      />
    </div>
  );
}
