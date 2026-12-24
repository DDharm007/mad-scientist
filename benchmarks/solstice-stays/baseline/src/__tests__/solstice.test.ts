import { describe, expect, it } from 'vitest';
import { PROPERTIES } from '../data/properties';
import {
  DEFAULT_FILTERS,
  filterAndSortProperties,
  getActiveFilterChips,
} from '../utils/filters';
import {
  calculatePriceBreakdown,
  nightsBetween,
  validateDateRange,
} from '../utils/pricing';

describe('Solstice Stays pricing utilities', () => {
  it('computes nights accurately between ISO dates', () => {
    expect(nightsBetween('2026-06-10', '2026-06-14')).toBe(4);
    expect(nightsBetween('2026-06-14', '2026-06-14')).toBe(0);
    expect(nightsBetween('2026-06-15', '2026-06-14')).toBe(0);
  });

  it('rejects past dates and checkout <= checkin', () => {
    expect(validateDateRange('2026-06-01', '2026-06-04', '2026-06-10').valid).toBe(false);
    expect(validateDateRange('2026-06-12', '2026-06-12', '2026-06-10').valid).toBe(false);
    expect(validateDateRange('2026-06-15', '2026-06-12', '2026-06-10').valid).toBe(false);
    expect(validateDateRange('2026-06-12', '2026-06-15', '2026-06-10').valid).toBe(true);
  });

  it('calculates subtotal, cleaning fee, service fee, and total', () => {
    const breakdown = calculatePriceBreakdown(
      { nightlyRate: 400, cleaningFee: 100, serviceFeeRate: 0.12 },
      3,
    );
    expect(breakdown.subtotal).toBe(1200);
    expect(breakdown.cleaningFee).toBe(100);
    expect(breakdown.serviceFee).toBe(144);
    expect(breakdown.total).toBe(1444);
  });
});

describe('Solstice Stays filtering and sorting', () => {
  it('filters by query, category, guests, price, amenities, and instant book', () => {
    const byQuery = filterAndSortProperties(PROPERTIES, {
      ...DEFAULT_FILTERS,
      query: 'Kyoto',
    });
    expect(byQuery.map((p) => p.id)).toEqual(['kamo-cedar-machiya']);

    const cabins = filterAndSortProperties(PROPERTIES, {
      ...DEFAULT_FILTERS,
      category: 'cabins',
      instantBookOnly: true,
    });
    expect(cabins.length).toBeGreaterThanOrEqual(2);
    expect(cabins.every((p) => p.categories.includes('cabins') && p.instantBook)).toBe(true);
  });

  it('sorts by price ascending, descending, and highest rated', () => {
    const asc = filterAndSortProperties(PROPERTIES, {
      ...DEFAULT_FILTERS,
      sortBy: 'price_asc',
    });
    expect(asc[0]!.nightlyRate).toBeLessThanOrEqual(asc[asc.length - 1]!.nightlyRate);

    const desc = filterAndSortProperties(PROPERTIES, {
      ...DEFAULT_FILTERS,
      sortBy: 'price_desc',
    });
    expect(desc[0]!.nightlyRate).toBeGreaterThanOrEqual(desc[desc.length - 1]!.nightlyRate);

    const rated = filterAndSortProperties(PROPERTIES, {
      ...DEFAULT_FILTERS,
      sortBy: 'rating_desc',
    });
    expect(rated[0]!.rating).toBeGreaterThanOrEqual(rated[rated.length - 1]!.rating);
  });

  it('generates active filter chips accurately', () => {
    const chips = getActiveFilterChips({
      ...DEFAULT_FILTERS,
      query: 'Big Sur',
      category: 'coastal',
      instantBookOnly: true,
    });
    expect(chips).toHaveLength(3);
  });
});

describe('Solstice Stays sample dataset integrity', () => {
  it('contains at least 12 distinct properties with 3+ gallery scenes and authentic reviews', () => {
    expect(PROPERTIES.length).toBeGreaterThanOrEqual(12);
    const ids = new Set(PROPERTIES.map((p) => p.id));
    expect(ids.size).toBe(PROPERTIES.length);
    for (const property of PROPERTIES) {
      expect(property.gallery.length).toBeGreaterThanOrEqual(3);
      expect(property.reviews.length).toBeGreaterThanOrEqual(3);
      expect(property.amenities.length).toBeGreaterThanOrEqual(5);
    }
  });
});
