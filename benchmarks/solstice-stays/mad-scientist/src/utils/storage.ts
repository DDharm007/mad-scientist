import type { AuthUser, BookingRecord, GuestReview, SceneVariant } from '../types';

export const STORAGE_KEYS = {
  user: 'solstice.v1.user',
  bookings: 'solstice.v1.bookings',
  wishlists: 'solstice.v1.wishlists',
  reviews: 'solstice.v1.reviews',
} as const;

const VALID_SCENE_VARIANTS: ReadonlySet<SceneVariant> = new Set([
  'big-sur',
  'kyoto',
  'amalfi',
  'lofoten',
  'patagonia',
  'joshua-tree',
  'byron-bay',
  'dolomites',
  'queenstown',
  'marrakech',
  'azores',
  'banff',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeParseJson(raw: string | null): unknown {
  if (!raw || raw.length > 500_000) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SS';
  if (parts.length === 1) return (parts[0] ?? 'S').slice(0, 2).toUpperCase();
  return `${(parts[0]?.[0] ?? '')}${(parts[parts.length - 1]?.[0] ?? '')}`.toUpperCase();
}

/**
 * Parses and sanitizes persisted demo user session.
 * Never allows password/token fields to leak back into application state.
 */
export function parsePersistedUser(raw: string | null): AuthUser | null {
  const data = safeParseJson(raw);
  if (!isRecord(data)) return null;

  const { id, name, email, joinedYear } = data;
  if (
    typeof id !== 'string' ||
    id.trim().length < 2 ||
    typeof name !== 'string' ||
    name.trim().length < 1 ||
    typeof email !== 'string' ||
    !email.includes('@')
  ) {
    return null;
  }

  const cleanName = name.trim().slice(0, 80);
  const cleanEmail = email.trim().toLowerCase().slice(0, 120);
  const year =
    typeof joinedYear === 'number' && Number.isInteger(joinedYear) && joinedYear >= 2015 && joinedYear <= 2035
      ? joinedYear
      : new Date().getFullYear();

  return {
    id: id.trim().slice(0, 64),
    name: cleanName,
    email: cleanEmail,
    joinedYear: year,
    initials: getInitials(cleanName),
  };
}

export function parsePersistedWishlists(raw: string | null): Record<string, string[]> {
  const data = safeParseJson(raw);
  if (!isRecord(data)) return {};

  const out: Record<string, string[]> = {};
  for (const [scope, value] of Object.entries(data)) {
    if (!Array.isArray(value)) continue;
    const cleanScope = scope.slice(0, 80);
    const ids = Array.from(
      new Set(
        value
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim().slice(0, 80)),
      ),
    );
    out[cleanScope] = ids;
  }
  return out;
}

export function parsePersistedBookings(raw: string | null): BookingRecord[] {
  const data = safeParseJson(raw);
  if (!Array.isArray(data)) return [];

  const out: BookingRecord[] = [];
  for (const item of data) {
    if (!isRecord(item)) continue;
    const {
      id,
      confirmationCode,
      propertyId,
      propertyTitle,
      propertyLocation,
      sceneVariant,
      userId,
      guestName,
      checkIn,
      checkOut,
      guests,
      pricing,
      status,
      createdAt,
    } = item;

    if (
      typeof id !== 'string' ||
      typeof confirmationCode !== 'string' ||
      typeof propertyId !== 'string' ||
      typeof propertyTitle !== 'string' ||
      typeof propertyLocation !== 'string' ||
      typeof sceneVariant !== 'string' ||
      !VALID_SCENE_VARIANTS.has(sceneVariant as SceneVariant) ||
      typeof checkIn !== 'string' ||
      typeof checkOut !== 'string' ||
      !isRecord(guests) ||
      !isRecord(pricing)
    ) {
      continue;
    }

    const adults = typeof guests.adults === 'number' && guests.adults >= 1 ? Math.floor(guests.adults) : 1;
    const children =
      typeof guests.children === 'number' && guests.children >= 0 ? Math.floor(guests.children) : 0;
    const infants =
      typeof guests.infants === 'number' && guests.infants >= 0 ? Math.floor(guests.infants) : 0;

    const nights =
      typeof pricing.nights === 'number' && Number.isFinite(pricing.nights) && pricing.nights > 0
        ? Math.floor(pricing.nights)
        : 1;
    const nightlyRate =
      typeof pricing.nightlyRate === 'number' && Number.isFinite(pricing.nightlyRate) && pricing.nightlyRate >= 0
        ? Math.round(pricing.nightlyRate)
        : 0;
    const subtotal =
      typeof pricing.subtotal === 'number' && Number.isFinite(pricing.subtotal) && pricing.subtotal >= 0
        ? Math.round(pricing.subtotal)
        : nights * nightlyRate;
    const cleaningFee =
      typeof pricing.cleaningFee === 'number' && Number.isFinite(pricing.cleaningFee) && pricing.cleaningFee >= 0
        ? Math.round(pricing.cleaningFee)
        : 0;
    const serviceFee =
      typeof pricing.serviceFee === 'number' && Number.isFinite(pricing.serviceFee) && pricing.serviceFee >= 0
        ? Math.round(pricing.serviceFee)
        : 0;
    const total =
      typeof pricing.total === 'number' && Number.isFinite(pricing.total) && pricing.total >= 0
        ? Math.round(pricing.total)
        : subtotal + cleaningFee + serviceFee;

    out.push({
      id: id.slice(0, 80),
      confirmationCode: confirmationCode.slice(0, 32),
      propertyId: propertyId.slice(0, 80),
      propertyTitle: propertyTitle.slice(0, 120),
      propertyLocation: propertyLocation.slice(0, 120),
      sceneVariant: sceneVariant as SceneVariant,
      userId: typeof userId === 'string' && userId.length > 0 ? userId.slice(0, 64) : null,
      guestName: typeof guestName === 'string' ? guestName.slice(0, 80) : 'Guest',
      checkIn: checkIn.slice(0, 10),
      checkOut: checkOut.slice(0, 10),
      guests: { adults, children, infants },
      pricing: { nights, nightlyRate, subtotal, cleaningFee, serviceFee, total },
      status: status === 'cancelled' ? 'cancelled' : 'confirmed',
      createdAt: typeof createdAt === 'string' ? createdAt.slice(0, 40) : new Date().toISOString(),
    });
  }

  return out;
}

export function parsePersistedReviews(raw: string | null): Record<string, GuestReview[]> {
  const data = safeParseJson(raw);
  if (!isRecord(data)) return {};

  const out: Record<string, GuestReview[]> = {};
  for (const [propertyId, list] of Object.entries(data)) {
    if (!Array.isArray(list)) continue;
    const cleanReviews: GuestReview[] = [];
    for (const item of list) {
      if (!isRecord(item)) continue;
      if (
        typeof item.id !== 'string' ||
        typeof item.authorName !== 'string' ||
        typeof item.date !== 'string' ||
        typeof item.rating !== 'number' ||
        !Number.isFinite(item.rating) ||
        item.rating < 1 ||
        item.rating > 5 ||
        typeof item.comment !== 'string'
      ) {
        continue;
      }
      cleanReviews.push({
        id: item.id.slice(0, 80),
        authorName: item.authorName.trim().slice(0, 80),
        authorLocation:
          typeof item.authorLocation === 'string' ? item.authorLocation.trim().slice(0, 80) : 'Verified Guest',
        date: item.date.slice(0, 10),
        rating: Math.round(item.rating),
        comment: item.comment.trim().slice(0, 1000),
        stayLabel: typeof item.stayLabel === 'string' ? item.stayLabel.slice(0, 40) : 'Recent stay',
        userId: typeof item.userId === 'string' ? item.userId.slice(0, 64) : undefined,
      });
    }
    out[propertyId.slice(0, 80)] = cleanReviews;
  }
  return out;
}

export function safeReadStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeWriteStorage(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access restrictions (e.g., private browsing quota/security blocks)
  }
}
