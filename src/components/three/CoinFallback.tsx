/**
 * Static illustration of the hero scene: shown while three.js loads, and kept
 * if WebGL is unavailable. Pure SVG, so it costs nothing.
 */
export function CoinFallback({ className = '' }: { className?: string }) {
  const coins = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="A stack of coins in front of a debit card">
      <defs>
        <linearGradient id="fb-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#17573c" />
          <stop offset="1" stopColor="#071a11" />
        </linearGradient>
        <radialGradient id="fb-glow" cx="0.85" cy="1" r="0.7">
          <stop offset="0" stopColor="#c6f432" stopOpacity="0.55" />
          <stop offset="1" stopColor="#c6f432" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fb-coin-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8cae16" />
          <stop offset="0.45" stopColor="#e6fd9a" />
          <stop offset="1" stopColor="#6f9a0a" />
        </linearGradient>
        <radialGradient id="fb-coin-top" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#f6ffd2" />
          <stop offset="0.6" stopColor="#d4fb5c" />
          <stop offset="1" stopColor="#a6d61a" />
        </radialGradient>
        <radialGradient id="fb-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.35" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="translate(196 58) rotate(14)">
        <rect width="190" height="120" rx="12" fill="url(#fb-card)" />
        <rect width="190" height="120" rx="12" fill="url(#fb-glow)" />
        <rect x="18" y="44" width="28" height="21" rx="4" fill="#e6d58a" />
        <text x="18" y="28" fill="#ecfdf3" fontSize="15" fontWeight="700" fontFamily="var(--font-display)">
          Spendly
        </text>
        <text x="18" y="94" fill="#ecfdf3" fillOpacity="0.85" fontSize="10" fontFamily="var(--font-sans)" letterSpacing="2">
          5280 •••• •••• 2026
        </text>
      </g>
      <ellipse cx="150" cy="262" rx="92" ry="18" fill="url(#fb-shadow)" />
      {coins.map((i) => {
        const y = 240 - i * 13;
        const dx = (i % 2 ? 3 : -2) + (i % 3);
        return (
          <g key={i} transform={`translate(${150 + dx} ${y})`}>
            <path d="M-62 0 v10 a62 17 0 0 0 124 0 v-10" fill="url(#fb-coin-side)" />
            <ellipse cx="0" cy="0" rx="62" ry="17" fill="url(#fb-coin-top)" />
            <ellipse cx="0" cy="0" rx="50" ry="13" fill="none" stroke="#0b2a1d" strokeOpacity="0.15" strokeWidth="1.5" />
          </g>
        );
      })}
      <g transform="translate(318 214) rotate(-18)">
        <ellipse rx="30" ry="30" fill="url(#fb-coin-top)" />
        <ellipse rx="23" ry="23" fill="none" stroke="#0b2a1d" strokeOpacity="0.2" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
