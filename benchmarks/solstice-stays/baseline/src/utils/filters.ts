import type { FilterState, Property } from '../types';

export const DEFAULT_FILTERS: FilterState = {
  query: '',
  category: 'all',
  checkIn: '',
  checkOut: '',
  guests: 1,
  minPrice: 0,
  maxPrice: 1200,
  propertyTypes: [],
  minBedrooms: 0,
  minBeds: 0,
  amenities: [],
  instantBookOnly: false,
  sortBy: 'recommended',
  collection: '',
};

export function filterAndSortProperties(
  properties: Property[],
  filters: FilterState,
): Property[] {
  const q = filters.query.trim().toLowerCase();

  const filtered = properties.filter((property) => {
    if (q) {
      const haystack = [
        property.title,
        property.subtitle,
        property.location,
        property.region,
        property.country,
        property.propertyType,
        property.host.name,
        ...property.categories,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (
      filters.category !== 'all' &&
      !property.categories.includes(filters.category)
    ) {
      return false;
    }

    if (filters.collection && property.collection !== filters.collection) {
      return false;
    }

    if (filters.guests > 1 && property.maxGuests < filters.guests) {
      return false;
    }

    if (property.nightlyRate < filters.minPrice) {
      return false;
    }

    if (filters.maxPrice < 1200 && property.nightlyRate > filters.maxPrice) {
      return false;
    }

    if (
      filters.propertyTypes.length > 0 &&
      !filters.propertyTypes.includes(property.propertyType)
    ) {
      return false;
    }

    if (filters.minBedrooms > 0 && property.bedrooms < filters.minBedrooms) {
      return false;
    }

    if (filters.minBeds > 0 && property.beds < filters.minBeds) {
      return false;
    }

    if (filters.amenities.length > 0) {
      const lowerAmenities = property.amenities.map((a) => a.toLowerCase());
      const hasAll = filters.amenities.every((req) =>
        lowerAmenities.includes(req.toLowerCase()),
      );
      if (!hasAll) return false;
    }

    if (filters.instantBookOnly && !property.instantBook) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => a.nightlyRate - b.nightlyRate);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.nightlyRate - a.nightlyRate);
      break;
    case 'rating_desc':
      sorted.sort(
        (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
      );
      break;
    case 'recommended':
    default:
      sorted.sort((a, b) => {
        const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        if (featDiff !== 0) return featDiff;
        return b.rating - a.rating;
      });
      break;
  }

  return sorted;
}

export interface ActiveFilterChip {
  key: string;
  label: string;
  clear: (prev: FilterState) => FilterState;
}

export function getActiveFilterChips(filters: FilterState): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (filters.query.trim()) {
    chips.push({
      key: 'query',
      label: `Search: "${filters.query.trim()}"`,
      clear: (prev) => ({ ...prev, query: '' }),
    });
  }

  if (filters.category !== 'all') {
    const label =
      filters.category.charAt(0).toUpperCase() + filters.category.slice(1);
    chips.push({
      key: 'category',
      label: `Category: ${label}`,
      clear: (prev) => ({ ...prev, category: 'all' }),
    });
  }

  if (filters.collection) {
    const map: Record<string, string> = {
      architectural: 'Architectural Icons',
      horizon: 'Coastal Horizons',
      quiet_wild: 'Quiet Wilderness',
    };
    chips.push({
      key: 'collection',
      label: map[filters.collection] ?? filters.collection,
      clear: (prev) => ({ ...prev, collection: '' }),
    });
  }

  if (filters.guests > 1) {
    chips.push({
      key: 'guests',
      label: `${filters.guests}+ guests`,
      clear: (prev) => ({ ...prev, guests: 1 }),
    });
  }

  if (filters.minPrice > 0 || filters.maxPrice < 1200) {
    const maxLabel = filters.maxPrice >= 1200 ? '$1,200+' : `$${filters.maxPrice}`;
    chips.push({
      key: 'price',
      label: `$${filters.minPrice} – ${maxLabel}/night`,
      clear: (prev) => ({ ...prev, minPrice: 0, maxPrice: 1200 }),
    });
  }

  filters.propertyTypes.forEach((pt) => {
    chips.push({
      key: `type-${pt}`,
      label: pt,
      clear: (prev) => ({
        ...prev,
        propertyTypes: prev.propertyTypes.filter((item) => item !== pt),
      }),
    });
  });

  if (filters.minBedrooms > 0) {
    chips.push({
      key: 'bedrooms',
      label: `${filters.minBedrooms}+ bedrooms`,
      clear: (prev) => ({ ...prev, minBedrooms: 0 }),
    });
  }

  if (filters.minBeds > 0) {
    chips.push({
      key: 'beds',
      label: `${filters.minBeds}+ beds`,
      clear: (prev) => ({ ...prev, minBeds: 0 }),
    });
  }

  filters.amenities.forEach((amenity) => {
    chips.push({
      key: `amenity-${amenity}`,
      label: amenity,
      clear: (prev) => ({
        ...prev,
        amenities: prev.amenities.filter((item) => item !== amenity),
      }),
    });
  });

  if (filters.instantBookOnly) {
    chips.push({
      key: 'instantBook',
      label: 'Instant Book',
      clear: (prev) => ({ ...prev, instantBookOnly: false }),
    });
  }

  return chips;
}

export function countModalFilters(filters: FilterState): number {
  let count = 0;
  if (filters.minPrice > 0 || filters.maxPrice < 1200) count += 1;
  count += filters.propertyTypes.length;
  if (filters.minBedrooms > 0) count += 1;
  if (filters.minBeds > 0) count += 1;
  count += filters.amenities.length;
  if (filters.instantBookOnly) count += 1;
  return count;
}
