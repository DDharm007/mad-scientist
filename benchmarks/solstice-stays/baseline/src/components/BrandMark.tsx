interface BrandMarkProps {
  compact?: boolean;
  onDark?: boolean;
}

export function BrandMark({ compact = false, onDark = false }: BrandMarkProps) {
  const accent = onDark ? '#F1D4BA' : '#C2593F';
  const ink = onDark ? '#FAF8F4' : '#1A2125';

  return (
    <span className="brand-mark">
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="brand-mark-icon"
      >
        <rect
          width="36"
          height="36"
          rx="10"
          fill={onDark ? 'rgba(255,255,255,0.14)' : '#F4ECE2'}
        />
        <path
          d="M9.5 23.5A8.5 8.5 0 0 1 26.5 23.5"
          stroke={accent}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="18" cy="18.2" r="4.4" fill={accent} />
        <line
          x1="7.5"
          y1="23.5"
          x2="28.5"
          y2="23.5"
          stroke={ink}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="12"
          y1="27.2"
          x2="24"
          y2="27.2"
          stroke={accent}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.72"
        />
      </svg>
      {!compact && (
        <span className="brand-mark-text" style={{ color: ink }}>
          Solstice <span className="brand-mark-light">Stays</span>
        </span>
      )}
    </span>
  );
}
