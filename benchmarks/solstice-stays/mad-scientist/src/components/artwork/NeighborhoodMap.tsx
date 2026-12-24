import React, { useId } from 'react';

interface NeighborhoodMapProps {
  location: string;
  lat: number;
  lng: number;
}

/**
 * Stylized offline vector topographic locator map — zero third-party map tiles or network calls.
 */
export const NeighborhoodMap: React.FC<NeighborhoodMapProps> = ({ location, lat, lng }) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bgId = `mapbg-${uid}`;
  const pinX = 240 + ((lng * 13.7) % 120);
  const pinY = 125 + ((lat * 9.3) % 55);

  const formattedCoords = `${Math.abs(lat).toFixed(3)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(3)}° ${lng >= 0 ? 'E' : 'W'}`;

  return (
    <div className="map-card">
      <svg
        viewBox="0 0 600 260"
        width="100%"
        height="100%"
        role="img"
        aria-label={`Stylized area map for ${location} at ${formattedCoords}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E6EFEA" />
            <stop offset="100%" stopColor="#ECE6DA" />
          </linearGradient>
        </defs>
        <rect width="600" height="260" fill={`url(#${bgId})`} />

        {/* Subtle topographic contours */}
        <g fill="none" stroke="#2F5247" strokeOpacity="0.14" strokeWidth="1.4">
          <ellipse cx={pinX} cy={pinY} rx="65" ry="38" />
          <ellipse cx={pinX} cy={pinY} rx="125" ry="74" />
          <ellipse cx={pinX} cy={pinY} rx="195" ry="118" />
          <path d="M-20 190 Q150 130 310 185 T630 140" />
          <path d="M-20 65 Q180 110 380 50 T630 95" />
        </g>

        {/* Subtle grid lines */}
        <g stroke="#1C1B18" strokeOpacity="0.06" strokeWidth="1">
          <line x1="150" y1="0" x2="150" y2="260" />
          <line x1="300" y1="0" x2="300" y2="260" />
          <line x1="450" y1="0" x2="450" y2="260" />
          <line x1="0" y1="86" x2="600" y2="86" />
          <line x1="0" y1="173" x2="600" y2="173" />
        </g>

        {/* Approximate area radius */}
        <circle cx={pinX} cy={pinY} r="36" fill="#B84A2F" fillOpacity="0.16" />
        <circle cx={pinX} cy={pinY} r="10" fill="#B84A2F" stroke="#FFFFFF" strokeWidth="3" />
      </svg>

      <div className="map-card__meta">
        <strong>{location}</strong>
        <span>{formattedCoords} · Approximate location shared prior to arrival</span>
      </div>
    </div>
  );
};
