import React from 'react';
import {
  Bike,
  Briefcase,
  Car,
  Coffee,
  Flame,
  Home,
  Snowflake,
  Sparkles,
  Sun,
  ThermometerSun,
  UtensilsCrossed,
  Waves,
  Wifi,
  Zap,
} from 'lucide-react';
import type { AmenityKey } from '../types';

export const AmenityIcon: React.FC<{ amenity: AmenityKey; size?: number }> = ({
  amenity,
  size = 18,
}) => {
  switch (amenity) {
    case 'ocean-view':
      return <Waves size={size} aria-hidden="true" />;
    case 'fireplace':
      return <Flame size={size} aria-hidden="true" />;
    case 'hot-tub':
    case 'soaking-tub':
      return <Sparkles size={size} aria-hidden="true" />;
    case 'kitchen':
      return <UtensilsCrossed size={size} aria-hidden="true" />;
    case 'wifi':
      return <Wifi size={size} aria-hidden="true" />;
    case 'workspace':
      return <Briefcase size={size} aria-hidden="true" />;
    case 'ev-charger':
      return <Zap size={size} aria-hidden="true" />;
    case 'pool':
      return <Waves size={size} aria-hidden="true" />;
    case 'sauna':
      return <ThermometerSun size={size} aria-hidden="true" />;
    case 'air-conditioning':
      return <Snowflake size={size} aria-hidden="true" />;
    case 'heating':
      return <ThermometerSun size={size} aria-hidden="true" />;
    case 'patio':
      return <Sun size={size} aria-hidden="true" />;
    case 'coffee-bar':
      return <Coffee size={size} aria-hidden="true" />;
    case 'parking':
      return <Car size={size} aria-hidden="true" />;
    case 'bikes':
      return <Bike size={size} aria-hidden="true" />;
    default:
      return <Home size={size} aria-hidden="true" />;
  }
};
