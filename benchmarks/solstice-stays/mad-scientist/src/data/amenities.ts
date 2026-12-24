import type { AmenityKey, PropertyCategory } from '../types';

export const AMENITY_LABELS: Record<AmenityKey, string> = {
  'ocean-view': 'Ocean view',
  fireplace: 'Fireplace',
  'hot-tub': 'Private hot tub',
  kitchen: "Chef's kitchen",
  wifi: 'Fast Wi-Fi',
  workspace: 'Dedicated workspace',
  'ev-charger': 'EV charger',
  pool: 'Infinity pool',
  sauna: 'Wood sauna',
  'air-conditioning': 'Climate control',
  heating: 'Radiant heating',
  patio: 'Private terrace',
  'coffee-bar': 'Espresso bar',
  parking: 'Free parking',
  bikes: 'Bicycles',
  'soaking-tub': 'Soaking tub',
};

export const ALL_AMENITY_KEYS: AmenityKey[] = Object.keys(AMENITY_LABELS) as AmenityKey[];

export const ALL_CATEGORIES: Array<PropertyCategory | 'All'> = [
  'All',
  'Coastal',
  'Cabins',
  'Design',
  'Alpine',
  'Countryside',
  'Urban',
  'Lakefront',
  'Tropical',
];

export const ALL_PROPERTY_TYPES = [
  'House',
  'Cabin',
  'Villa',
  'Chalet',
  'Pavilion',
  'Riad',
  'Cottage',
  'Lodge',
] as const;
