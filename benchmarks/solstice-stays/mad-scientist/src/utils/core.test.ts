import { describe, expect, it } from 'vitest';
import { PROPERTIES } from '../data/properties';
import {
  addCalendarDays,
  calculateNights,
  calculatePriceBreakdown,
  formatCurrency,
  parseCalendarDate,
} from './dateMath';
import {
  countActiveAdvancedFilters,
  createDefaultFilters,
  filterAndSortProperties,
  sortAndFilterReviews,
} from './filtering';
import { parseHashRoute, routeToHash } from './routing';
import {
  getInitials,
  parsePersistedBookings,
  parsePersistedReviews,
  parsePersistedUser,
  parsePersistedWishlists,
} from './storage';
import {
  hasErrors,
  validateAuthInput,
  validateBookingInput,
  validateReviewInput,
} from './validation';

describe('dateMath (HYP-001)', () => {
  it('strictly parses valid dates and rejects impossible calendar dates', () => {
    expect(parseCalendarDate('2026-02-28')).toEqual({ year: 2026, month: 2, day: 28 });
    expect(parseCalendarDate('2028-02-29')).toEqual({ year: 2028, month: 2, day: 29 }); // leap year
    expect(parseCalendarDate('2026-02-29')).toBeNull(); // non-leap year
    expect(parseCalendarDate('2026-04-31')).toBeNull();
    expect(parseCalendarDate('2026-13-01')).toBeNull();
    expect(parseCalendarDate('not-a-date')).toBeNull();
  });

  it('computes exact integer nights across DST transitions and leap years', () => {
    // US spring-forward boundary (23-hour wall day)
    expect(calculateNights('2027-03-13', '2027-03-15')).toBe(2);
    // US fall-back boundary (25-hour wall day)
    expect(calculateNights('2027-11-06', '2027-11-08')).toBe(2);
    // Leap-year February span
    expect(calculateNights('2028-02-28', '2028-03-01')).toBe(2);
    // Same day and reversed dates return 0
    expect(calculateNights('2027-05-10', '2027-05-10')).toBe(0);
    expect(calculateNights('2027-05-12', '2027-05-10')).toBe(0);
  });

  it('shifts calendar dates without drifting month lengths', () => {
    expect(addCalendarDays('2026-12-30', 5)).toBe('2027-01-04');
    expect(addCalendarDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('calculates deterministic price breakdown and guards zero/negative nights', () => {
    const p = calculatePriceBreakdown(500, 120, 0.12, 3);
    expect(p).toEqual({
      nights: 3,
      nightlyRate: 500,
      subtotal: 1500,
      cleaningFee: 120,
      serviceFee: 180,
      total: 1800,
    });
    expect(calculatePriceBreakdown(500, 120, 0.12, 0).total).toBe(0);
    expect(calculatePriceBreakdown(500, 120, 0.12, -2).total).toBe(0);
    expect(formatCurrency(1800)).toBe('$1,800');
  });
});

describe('validation', () => {
  const today = '2026-12-24';

  it('rejects past check-in, reversed checkout, minNights, and maxGuests violations', () => {
    const pastErr = validateBookingInput({
      checkIn: '2026-12-20',
      checkOut: '2026-12-25',
      guests: { adults: 2, children: 0, infants: 0 },
      maxGuests: 4,
      minNights: 2,
      maxNights: 14,
      today,
    });
    expect(pastErr.checkIn).toMatch(/past/i);

    const equalErr = validateBookingInput({
      checkIn: '2027-01-10',
      checkOut: '2027-01-10',
      guests: { adults: 2, children: 0, infants: 0 },
      maxGuests: 4,
      minNights: 2,
      maxNights: 14,
      today,
    });
    expect(equalErr.checkOut).toMatch(/after check-in/i);

    const minNightErr = validateBookingInput({
      checkIn: '2027-01-10',
      checkOut: '2027-01-11',
      guests: { adults: 2, children: 0, infants: 0 },
      maxGuests: 4,
      minNights: 3,
      maxNights: 14,
      today,
    });
    expect(minNightErr.checkOut).toMatch(/Minimum stay/i);

    const overCapErr = validateBookingInput({
      checkIn: '2027-01-10',
      checkOut: '2027-01-14',
      guests: { adults: 3, children: 2, infants: 1 },
      maxGuests: 4,
      minNights: 2,
      maxNights: 14,
      today,
    });
    expect(overCapErr.guests).toMatch(/up to 4/i);

    // Infants do not count toward maxGuests
    const infantsAllowed = validateBookingInput({
      checkIn: '2027-01-10',
      checkOut: '2027-01-14',
      guests: { adults: 2, children: 2, infants: 2 },
      maxGuests: 4,
      minNights: 2,
      maxNights: 14,
      today,
    });
    expect(hasErrors(infantsAllowed)).toBe(false);
  });

  it('validates auth inputs strictly for signin and signup', () => {
    const signupErrs = validateAuthInput('signup', {
      name: '',
      email: 'bad-email',
      password: '123',
    });
    expect(signupErrs.name).toBeTruthy();
    expect(signupErrs.email).toBeTruthy();
    expect(signupErrs.password).toBeTruthy();

    const validSignin = validateAuthInput('signin', {
      name: '',
      email: 'maya@example.com',
      password: 'password123',
    });
    expect(hasErrors(validSignin)).toBe(false);
  });

  it('validates review submissions', () => {
    const bad = validateReviewInput({
      authorName: 'A',
      rating: 0,
      comment: 'Too short',
      requireAuthorName: true,
    });
    expect(bad.authorName).toBeTruthy();
    expect(bad.rating).toBeTruthy();
    expect(bad.comment).toMatch(/15 characters/i);

    const good = validateReviewInput({
      authorName: 'Elena Vance',
      rating: 5,
      comment: 'Astonishing morning light across the cedar deck.',
      requireAuthorName: true,
    });
    expect(hasErrors(good)).toBe(false);
  });
});

describe('filtering & catalog invariants', () => {
  it('ships at least 12 distinct properties each with 3+ gallery scenes and reviews', () => {
    expect(PROPERTIES.length).toBeGreaterThanOrEqual(12);
    const ids = new Set(PROPERTIES.map((p) => p.id));
    expect(ids.size).toBe(PROPERTIES.length);
    for (const p of PROPERTIES) {
      expect(p.gallery.length).toBeGreaterThanOrEqual(3);
      expect(p.reviews.length).toBeGreaterThanOrEqual(3);
      expect(p.host.name.length).toBeGreaterThan(2);
    }
  });

  it('filters by query, category, price, amenities, instant-book, and sorts cleanly', () => {
    const base = createDefaultFilters();

    const kyoto = filterAndSortProperties(PROPERTIES, { ...base, query: 'kyoto' });
    expect(kyoto.map((p) => p.id)).toEqual(['kyoto-cedar-pavilion']);

    const coastalCheap = filterAndSortProperties(PROPERTIES, {
      ...base,
      category: 'Coastal',
      maxPrice: 400,
    });
    expect(coastalCheap.every((p) => p.categories.includes('Coastal') && p.nightlyRate <= 400)).toBe(true);

    const saunaAndInstant = filterAndSortProperties(PROPERTIES, {
      ...base,
      amenities: ['sauna', 'fireplace'],
      instantBookOnly: true,
    });
    expect(saunaAndInstant.length).toBeGreaterThan(0);
    expect(
      saunaAndInstant.every(
        (p) => p.instantBook && p.amenities.includes('sauna') && p.amenities.includes('fireplace'),
      ),
    ).toBe(true);

    const asc = filterAndSortProperties(PROPERTIES, { ...base, sortBy: 'price-asc' });
    for (let i = 1; i < asc.length; i += 1) {
      expect(asc[i]!.nightlyRate).toBeGreaterThanOrEqual(asc[i - 1]!.nightlyRate);
    }

    const desc = filterAndSortProperties(PROPERTIES, { ...base, sortBy: 'price-desc' });
    for (let i = 1; i < desc.length; i += 1) {
      expect(desc[i]!.nightlyRate).toBeLessThanOrEqual(desc[i - 1]!.nightlyRate);
    }

    expect(
      countActiveAdvancedFilters({
        ...base,
        minPrice: 200,
        propertyTypes: ['Cabin'],
        instantBookOnly: true,
      }),
    ).toBe(3);
  });

  it('sorts and filters reviews correctly', () => {
    const prop = PROPERTIES.find((p) => p.id === 'amalfi-lemon-terrace')!;
    const lowest = sortAndFilterReviews(prop.reviews, 'lowest', 0, '');
    expect(lowest[0]!.rating).toBe(4);
    const fiveOnly = sortAndFilterReviews(prop.reviews, 'newest', 5, '');
    expect(fiveOnly.every((r) => r.rating === 5)).toBe(true);
    const searched = sortAndFilterReviews(prop.reviews, 'newest', 0, 'porter');
    expect(searched.length).toBe(1);
  });
});

describe('storage recovery & secret stripping (HYP-003)', () => {
  it('strips unexpected password/token keys and recovers from malformed JSON', () => {
    expect(parsePersistedUser('{bad json')).toBeNull();
    expect(parsePersistedUser('{"name":"No Email"}')).toBeNull();

    const sanitized = parsePersistedUser(
      JSON.stringify({
        id: 'u-1',
        name: '  Maya Lin ',
        email: 'MAYA@Example.com',
        password: 'should-never-persist',
        token: 'sk-secret',
        joinedYear: 2026,
      }),
    );
    expect(sanitized).toEqual({
      id: 'u-1',
      name: 'Maya Lin',
      email: 'maya@example.com',
      joinedYear: 2026,
      initials: 'ML',
    });
    expect('password' in (sanitized ?? {})).toBe(false);
    expect('token' in (sanitized ?? {})).toBe(false);
    expect(getInitials('Elena')).toBe('EL');
  });

  it('drops invalid booking records and deduplicates wishlists safely', () => {
    const wishlists = parsePersistedWishlists(
      JSON.stringify({ guest: ['a', 'a', '', 123, 'b'], broken: 'nope' }),
    );
    expect(wishlists).toEqual({ guest: ['a', 'b'] });

    const bookings = parsePersistedBookings(
      JSON.stringify([
        { bad: true },
        {
          id: 'bk-1',
          confirmationCode: 'SOL-1234-5678',
          propertyId: 'kyoto-cedar-pavilion',
          propertyTitle: 'Kamo Cedar Tea Pavilion',
          propertyLocation: 'Kyoto, Japan',
          sceneVariant: 'invalid-variant',
          checkIn: '2027-01-10',
          checkOut: '2027-01-13',
          guests: { adults: 2, children: 0, infants: 0 },
          pricing: { nights: 3, nightlyRate: 420, subtotal: 1260, cleaningFee: 95, serviceFee: 151, total: 1506 },
        },
        {
          id: 'bk-2',
          confirmationCode: 'SOL-ABCD-EFGH',
          propertyId: 'kyoto-cedar-pavilion',
          propertyTitle: 'Kamo Cedar Tea Pavilion',
          propertyLocation: 'Kyoto, Japan',
          sceneVariant: 'kyoto',
          checkIn: '2027-01-10',
          checkOut: '2027-01-13',
          guests: { adults: 2, children: 0, infants: 0 },
          pricing: { nights: 3, nightlyRate: 420, subtotal: 1260, cleaningFee: 95, serviceFee: 151, total: 1506 },
          status: 'confirmed',
        },
      ]),
    );
    expect(bookings).toHaveLength(1);
    expect(bookings[0]!.id).toBe('bk-2');

    const reviews = parsePersistedReviews(
      JSON.stringify({
        'kyoto-cedar-pavilion': [
          { id: '1', authorName: 'Good', date: '2026-12-01', rating: 5, comment: 'Lovely stay.' },
          { id: '2', authorName: 'BadRating', date: '2026-12-01', rating: 99, comment: 'Oops' },
        ],
      }),
    );
    expect(reviews['kyoto-cedar-pavilion']).toHaveLength(1);
  });
});

describe('hash routing (HYP-004)', () => {
  it('parses and formats routes safely including malformed URI segments', () => {
    expect(parseHashRoute('')).toEqual({ name: 'home' });
    expect(parseHashRoute('#/trips')).toEqual({ name: 'trips' });
    expect(parseHashRoute('#/wishlists')).toEqual({ name: 'wishlists' });
    expect(parseHashRoute('#/stay/kyoto-cedar-pavilion')).toEqual({
      name: 'stay',
      propertyId: 'kyoto-cedar-pavilion',
    });
    expect(parseHashRoute('#/stay/%E0%A4%A')).toEqual({
      name: 'stay',
      propertyId: '%E0%A4%A',
    });
    expect(routeToHash({ name: 'stay', propertyId: 'big-sur-driftwood-house' })).toBe(
      '#/stay/big-sur-driftwood-house',
    );
  });
});
