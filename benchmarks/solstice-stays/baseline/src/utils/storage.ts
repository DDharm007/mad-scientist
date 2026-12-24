import type { AuthUser, Booking, Review, StoredAccount } from '../types';

const KEYS = {
  session: 'solstice_stays_session_v1',
  accounts: 'solstice_stays_accounts_v1',
  wishlists: 'solstice_stays_wishlists_v1',
  bookings: 'solstice_stays_bookings_v1',
  reviews: 'solstice_stays_reviews_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function hashDemoPassword(password: string): string {
  // Lightweight non-cryptographic local-only hash solely for demo localStorage auth
  let hash = 5381;
  for (let i = 0; i < password.length; i += 1) {
    hash = (hash * 33) ^ password.charCodeAt(i);
  }
  return `demo_${(hash >>> 0).toString(36)}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SS';
  if (parts.length === 1) return (parts[0] ?? 'S').slice(0, 2).toUpperCase();
  return `${(parts[0] ?? '')[0] ?? ''}${(parts[parts.length - 1] ?? '')[0] ?? ''}`.toUpperCase();
}

export function loadSession(): AuthUser | null {
  return readJson<AuthUser | null>(KEYS.session, null);
}

export function saveSession(user: AuthUser | null): void {
  if (!user) {
    try {
      window.localStorage.removeItem(KEYS.session);
    } catch {
      // ignore
    }
    return;
  }
  writeJson(KEYS.session, user);
}

export function loadAccounts(): StoredAccount[] {
  const accounts = readJson<StoredAccount[]>(KEYS.accounts, []);
  if (accounts.length === 0) {
    const demoAccount: StoredAccount = {
      id: 'user-demo-clara',
      name: 'Clara Vance',
      email: 'clara@solsticestays.example',
      initials: 'CV',
      createdAt: '2024-06-12T00:00:00.000Z',
      passwordHash: hashDemoPassword('solstice123'),
    };
    return [demoAccount];
  }
  return accounts;
}

export function saveAccounts(accounts: StoredAccount[]): void {
  writeJson(KEYS.accounts, accounts);
}

export type WishlistMap = Record<string, string[]>;

export function loadWishlists(): WishlistMap {
  return readJson<WishlistMap>(KEYS.wishlists, {});
}

export function saveWishlists(map: WishlistMap): void {
  writeJson(KEYS.wishlists, map);
}

export function loadBookings(): Booking[] {
  return readJson<Booking[]>(KEYS.bookings, []);
}

export function saveBookings(bookings: Booking[]): void {
  writeJson(KEYS.bookings, bookings);
}

export type CustomReviewsMap = Record<string, Review[]>;

export function loadCustomReviews(): CustomReviewsMap {
  return readJson<CustomReviewsMap>(KEYS.reviews, {});
}

export function saveCustomReviews(map: CustomReviewsMap): void {
  writeJson(KEYS.reviews, map);
}
