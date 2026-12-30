export default function ShieldGraphic({ size = 148 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      fill="none"
      aria-label="CyberShield radar emblem"
    >
      <defs>
        <linearGradient id="csGrad" x1="24" y1="16" x2="136" y2="144" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#14b8a6" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="80" r="66" stroke="url(#csGrad)" strokeOpacity="0.25" strokeDasharray="5 5" />
      <circle cx="80" cy="80" r="50" stroke="url(#csGrad)" strokeOpacity="0.4" />
      <path
        d="M80 24L124 41V77C124 107 105 129 80 139C55 129 36 107 36 77V41L80 24Z"
        fill="url(#csGrad)"
        fillOpacity="0.16"
        stroke="url(#csGrad)"
        strokeWidth="3"
      />
      <path
        d="M62 81L74 93L100 65"
        stroke="url(#csGrad)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}