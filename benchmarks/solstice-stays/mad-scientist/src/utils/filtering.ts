import type { GuestReview, Property, ReviewSortOption, SearchFilters } from '../types';
import { totalSeatedGuests } from './validation';

export function createDefaultFilters(): SearchFilters {
  return {
    query: '',
    category: 'All',
    checkIn: '',
    checkOut: '',
    guests: { adults: 2, children: 0, infants: 0 },
    minPrice: null,
    maxPrice: null,
    propertyTypes: [],
    minBedrooms: 0,
    minBeds: 0,
    amenities: [],
    instantBookOnly: false,
    sortBy: 'recommended',
  };
}

export function filterAndSortProperties(
  properties: readonly Property[],
  filters: SearchFilters,
): Property[] {
  const normalizedQuery = filters.query.trim().toLowerCase();
  const seatedGuests = totalSeatedGuests(filters.guests);

  const filtered = properties.filter((property) => {
    if (filters.category !== 'All' && !property.categories.includes(filters.category)) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const haystack = [
        property.title,
        property.location,
        property.city,
        property.region,
        property.country,
        property.propertyType,
        property.tagline,
        ...property.categories,
      ]
        .join(' ')
        .toLowerCase();

      const terms = normalizedQuery.split(/\s+/).filter(Boolean);
      const matchesAll = terms.every((term) => haystack.includes(term));
      if (!matchesAll) return false;
    }

    if (seatedGuests > 0 && property.maxGuests < seatedGuests) {
      return false;
    }

    if (filters.minPrice !== null && property.nightlyRate < filters.minPrice) {
      return false;
    }

    if (filters.maxPrice !== null && property.nightlyRate > filters.maxPrice) {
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

    if (filters.instantBookOnly && !property.instantBook) {
      return false;
    }

    if (
      filters.amenities.length > 0 &&
      !filters.amenities.every((amenity) => property.amenities.includes(amenity))
    ) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.nightlyRate - b.nightlyRate || b.rating - a.rating);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.nightlyRate - a.nightlyRate || b.rating - a.rating);
      break;
    case 'rating-desc':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'recommended':
    default:
      // Preserve editorial curation order
      break;
  }

  return sorted;
}

export function countActiveAdvancedFilters(filters: SearchFilters): number {
  let count = 0;
  if (filters.minPrice !== null) count += 1;
  if (filters.maxPrice !== null) count += 1;
  if (filters.propertyTypes.length > 0) count += filters.propertyTypes.length;
  if (filters.minBedrooms > 0) count += 1;
  if (filters.minBeds > 0) count += 1;
  if (filters.amenities.length > 0) count += filters.amenities.length;
  if (filters.instantBookOnly) count += 1;
  return count;
}

export function sortAndFilterReviews(
  reviews: readonly GuestReview[],
  sortBy: ReviewSortOption,
  minStars: number,
  searchText: string,
): GuestReview[] {
  const q = searchText.trim().toLowerCase();
  const filtered = reviews.filter((review) => {
    if (minStars > 0 && review.rating < minStars) return false;
    if (q.length > 0) {
      const hay = `${review.authorName} ${review.authorLocation} ${review.comment}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (sortBy) {
    case 'highest':
      sorted.sort((a, b) => b.rating - a.rating || b.date.localeCompare(a.date));
      break;
    case 'lowest':
      sorted.sort((a, b) => a.rating - b.rating || b.date.localeCompare(a.date));
      break;
    case 'newest':
    default:
      sorted.sort((a, b) => b.date.localeCompare(a.date));
      break;
  }
  return sorted;
}
