export function HeroStudyIllustration() {
  return (
    <div className="relative w-full h-full min-h-[260px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-6 flex items-center justify-center overflow-hidden">
      <svg
        viewBox="0 0 420 290"
        className="w-full h-full max-w-[380px] select-none"
        role="img"
        aria-label="رسم توضيحي لمكتب دراسي منظم مع ساعة تركيز ومصباح دافئ"
      >
        <defs>
          <linearGradient id="lampGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d6a547" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#d6a547" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle geometric scholarly rings */}
        <circle
          cx="210"
          cy="145"
          r="116"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle
          cx="210"
          cy="145"
          r="84"
          fill="none"
          stroke="#9a6b16"
          strokeOpacity="0.2"
          strokeWidth="1.2"
        />

        {/* Desk surface */}
        <rect
          x="42"
          y="214"
          width="336"
          height="12"
          rx="6"
          fill="var(--accent-gold)"
          fillOpacity="0.85"
        />
        <rect
          x="74"
          y="226"
          width="10"
          height="40"
          rx="3"
          fill="currentColor"
          fillOpacity="0.25"
        />
        <rect
          x="336"
          y="226"
          width="10"
          height="40"
          rx="3"
          fill="currentColor"
          fillOpacity="0.25"
        />

        {/* Warm study lamp */}
        <path
          d="M110 214 L110 132 L145 102"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse cx="110" cy="212" rx="22" ry="5" fill="currentColor" fillOpacity="0.35" />
        <polygon points="130,96 168,112 152,126 122,110" fill="var(--accent-gold)" />
        <polygon points="122,110 168,112 204,214 96,214" fill="url(#lampGlow)" />

        {/* Open notebook */}
        <path
          d="M156 190 Q205 182 215 194 Q225 182 274 190 L282 214 L148 214 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-hairline)"
          strokeWidth="2"
        />
        <line
          x1="215"
          y1="194"
          x2="215"
          y2="214"
          stroke="var(--accent-gold)"
          strokeWidth="1.5"
        />
        <line x1="168" y1="199" x2="202" y2="198" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
        <line x1="166" y1="206" x2="198" y2="205" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" />
        <line x1="226" y1="198" x2="262" y2="199" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
        <line x1="228" y1="205" x2="256" y2="206" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" />

        {/* Focus timer clock on desk */}
        <circle
          cx="306"
          cy="178"
          r="26"
          fill="var(--bg-surface)"
          stroke="var(--accent-gold)"
          strokeWidth="2.5"
        />
        <circle
          cx="306"
          cy="178"
          r="19"
          fill="none"
          stroke="var(--accent-teal)"
          strokeWidth="2.5"
          strokeDasharray="88 120"
          strokeLinecap="round"
        />
        <line x1="306" y1="178" x2="306" y2="165" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="306" y1="178" x2="315" y2="182" stroke="var(--accent-gold)" strokeWidth="2" strokeLinecap="round" />
        <rect x="294" y="204" width="24" height="10" rx="3" fill="currentColor" fillOpacity="0.2" />

        {/* Plant / calm element */}
        <rect x="66" y="186" width="22" height="28" rx="4" fill="var(--accent-teal)" fillOpacity="0.75" />
        <path d="M77 186 Q64 166 74 156 Q84 168 77 186" fill="var(--accent-teal)" fillOpacity="0.9" />
        <path d="M77 186 Q90 164 82 152 Q72 164 77 186" fill="var(--accent-teal)" fillOpacity="0.65" />
      </svg>
    </div>
  );
}

export function CalmDeskVisual({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-5 flex flex-col items-center justify-center text-center">
      <svg
        viewBox="0 0 300 180"
        className="w-full max-w-[270px] h-auto mb-3"
        role="img"
        aria-label="مشهد بصري هادئ لبيئة المذاكرة والمؤثرات الصوتية"
      >
        <rect
          x="20"
          y="16"
          width="260"
          height="148"
          rx="12"
          fill="var(--bg-surface)"
          stroke="var(--border-hairline)"
          strokeWidth="1.5"
        />
        {/* Book stack */}
        <rect x="48" y="118" width="72" height="14" rx="3" fill="var(--accent-gold)" fillOpacity="0.85" />
        <rect x="54" y="102" width="60" height="14" rx="3" fill="var(--accent-teal)" fillOpacity="0.7" />
        <rect x="60" y="88" width="48" height="12" rx="3" fill="currentColor" fillOpacity="0.2" />

        {/* Sound waves */}
        {[0, 1, 2, 3, 4].map((i) => {
          const baseHeight = [24, 44, 62, 38, 22][i];
          const x = 165 + i * 18;
          return (
            <rect
              key={i}
              x={x}
              y={96 - baseHeight / 2}
              width="8"
              height={baseHeight}
              rx="4"
              fill={i % 2 === 0 ? "var(--accent-gold)" : "var(--accent-teal)"}
              fillOpacity={isPlaying ? 0.9 : 0.35}
            />
          );
        })}

        {/* Cup of tea/coffee */}
        <rect x="190" y="118" width="32" height="22" rx="6" fill="currentColor" fillOpacity="0.2" />
        <path
          d="M222 123 Q232 123 232 130 Q232 136 222 136"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.3"
          strokeWidth="2.5"
        />
      </svg>
      <p className="text-sm font-semibold text-[var(--ink-primary)]">
        بيئة مذاكرة هادئة وخالية من المشتّتات
      </p>
      <p className="text-xs text-[var(--ink-muted)] mt-1">
        {isPlaying ? "الأجواء الصوتية تعمل الآن لدعم تركيزك" : "شغّل الصوت الهادئ لتهيئة ذهنك قبل الجلسة"}
      </p>
    </div>
  );
}
