// Poster for the serum bottle. It shows when 3D cannot run: reduced motion,
// or a device without WebGL. It matches the shape of the 3D bottle.
export default function StaticBottle({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 360"
      role="img"
      aria-label="Bramble & Balm Blackberry Dew Serum bottle"
      className={className}
    >
      <defs>
        <linearGradient id="sb-gold" x1="0" x2="1">
          <stop offset="0" stopColor="#8f7440" />
          <stop offset="0.35" stopColor="#e6cd96" />
          <stop offset="0.7" stopColor="#c9a96a" />
          <stop offset="1" stopColor="#7d6436" />
        </linearGradient>
        <linearGradient id="sb-glass" x1="0" x2="1">
          <stop offset="0" stopColor="#f5efe4" stopOpacity="0.22" />
          <stop offset="0.25" stopColor="#f5efe4" stopOpacity="0.45" />
          <stop offset="0.55" stopColor="#f5efe4" stopOpacity="0.1" />
          <stop offset="1" stopColor="#f5efe4" stopOpacity="0.26" />
        </linearGradient>
        <linearGradient id="sb-wine" x1="0" x2="1">
          <stop offset="0" stopColor="#5a1535" />
          <stop offset="0.4" stopColor="#8e2c55" />
          <stop offset="1" stopColor="#4a1942" />
        </linearGradient>
      </defs>

      {/* Rubber bulb */}
      <path
        d="M81 121 V84 Q81 58 90 42 Q95 33 100 33 Q105 33 110 42 Q119 58 119 84 V121 Z"
        fill="#1a0d19"
      />
      <path
        d="M88 78 Q88 58 94 46"
        fill="none"
        stroke="#f5efe4"
        strokeOpacity="0.18"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Gold collar */}
      <rect x="72" y="117" width="56" height="6" rx="2" fill="url(#sb-gold)" />
      <rect x="72" y="123" width="56" height="38" fill="url(#sb-gold)" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((rib) => (
        <line
          key={rib}
          x1={76 + rib * 6}
          x2={76 + rib * 6}
          y1="123"
          y2="161"
          stroke="#7d6436"
          strokeOpacity="0.5"
        />
      ))}
      <rect x="69" y="161" width="62" height="8" rx="2" fill="url(#sb-gold)" />

      {/* Glass */}
      <path
        d="M77 169 V179 Q77 190 66 200 Q55 211 55 226 V331 Q55 348 72 349 H128 Q145 348 145 331 V226 Q145 211 134 200 Q123 190 123 179 V169 Z"
        fill="url(#sb-glass)"
        stroke="#f5efe4"
        strokeOpacity="0.35"
      />

      {/* Serum */}
      <path
        d="M58 242 H142 V331 Q142 342 130 342 H70 Q58 342 58 331 Z"
        fill="url(#sb-wine)"
      />

      {/* Gold foil label, printed on the glass */}
      <g fill="#e0c88f" stroke="#e0c88f">
        <line x1="76" x2="124" y1="256" y2="256" strokeWidth="0.6" />
        <line x1="76" x2="124" y1="330" y2="330" strokeWidth="0.6" />
        <text
          x="100"
          y="268"
          textAnchor="middle"
          fontSize="5"
          letterSpacing="1.5"
          stroke="none"
          fontFamily="var(--font-jost), Arial, sans-serif"
        >
          BRAMBLE &amp; BALM
        </text>
        <text
          x="100"
          y="288"
          textAnchor="middle"
          fontSize="15"
          fontStyle="italic"
          stroke="none"
          fill="#f0dca8"
          fontFamily="var(--font-bodoni), Georgia, serif"
        >
          Blackberry Dew
        </text>
        <text
          x="100"
          y="302"
          textAnchor="middle"
          fontSize="5.5"
          letterSpacing="2.6"
          stroke="none"
          fontFamily="var(--font-jost), Arial, sans-serif"
        >
          SERUM
        </text>
        <text
          x="100"
          y="322"
          textAnchor="middle"
          fontSize="4.6"
          letterSpacing="1"
          stroke="none"
          fill="#f5efe4"
          fontFamily="var(--font-jost), Arial, sans-serif"
        >
          30 ML · CONCEPT
        </text>
      </g>

      <rect
        x="60"
        y="230"
        width="5"
        height="100"
        rx="2.5"
        fill="#f5efe4"
        opacity="0.25"
      />
    </svg>
  );
}
