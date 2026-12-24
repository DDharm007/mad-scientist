import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Original Solstice Stays emblem: minimal sun-horizon arch above a clean architectural datum line.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 28, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <rect x="2" y="2" width="28" height="28" rx="8" fill="#1C1B18" />
    <path
      d="M7 21.5H25"
      stroke="#FAF8F4"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M10.5 21.5C10.5 17.634 12.9624 14.5 16 14.5C19.0376 14.5 21.5 17.634 21.5 21.5"
      fill="#D46A46"
    />
    <circle cx="16" cy="11" r="2.2" fill="#F2C88B" />
    <path
      d="M8.5 24.5H23.5"
      stroke="#F2C88B"
      strokeOpacity="0.55"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);
