import type { GuestBreakdown, PriceBreakdown, Property } from '../types';

export function todayIso(offsetDays = 0): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseIsoDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  date.setHours(0, 0, 0, 0);
  return date;
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  if (!start || !end) return 0;
  const diffMs = end.getTime() - start.getTime();
  const nights = Math.round(diffMs / 86_400_000);
  return nights > 0 ? nights : 0;
}

export interface DateValidationResult {
  valid: boolean;
  error?: string;
}

export function validateDateRange(
  checkIn: string,
  checkOut: string,
  referenceTodayIso = todayIso(0),
): DateValidationResult {
  if (!checkIn || !checkOut) {
    return { valid: false, error: 'Please select both check-in and check-out dates.' };
  }
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  const today = parseIsoDate(referenceTodayIso);
  if (!start || !end || !today) {
    return { valid: false, error: 'Please enter valid calendar dates.' };
  }
  if (start.getTime() < today.getTime()) {
    return { valid: false, error: 'Check-in date cannot be in the past.' };
  }
  if (end.getTime() <= start.getTime()) {
    return { valid: false, error: 'Check-out must be at least one night after check-in.' };
  }
  return { valid: true };
}

export function calculatePriceBreakdown(
  property: Pick<Property, 'nightlyRate' | 'cleaningFee' | 'serviceFeeRate'>,
  nights: number,
): PriceBreakdown {
  const safeNights = Math.max(0, Math.floor(nights));
  const subtotal = safeNights * property.nightlyRate;
  const cleaningFee = safeNights > 0 ? property.cleaningFee : 0;
  const serviceFee = safeNights > 0 ? Math.round(subtotal * property.serviceFeeRate) : 0;
  const total = subtotal + cleaningFee + serviceFee;
  return {
    nights: safeNights,
    nightlyRate: property.nightlyRate,
    subtotal,
    cleaningFee,
    serviceFee,
    total,
  };
}

export function totalSeatedGuests(guests: GuestBreakdown): number {
  return guests.adults + guests.children;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatShortDate(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDate(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateRange(checkIn: string, checkOut: string): string {
  if (!checkIn && !checkOut) return 'Add dates';
  if (checkIn && !checkOut) return `${formatShortDate(checkIn)} – …`;
  if (!checkIn && checkOut) return `… – ${formatShortDate(checkOut)}`;
  return `${formatShortDate(checkIn)} – ${formatShortDate(checkOut)}`;
}

export function formatGuestSummary(guests: GuestBreakdown): string {
  const seated = totalSeatedGuests(guests);
  const parts = [`${seated} ${seated === 1 ? 'guest' : 'guests'}`];
  if (guests.infants > 0) {
    parts.push(`${guests.infants} ${guests.infants === 1 ? 'infant' : 'infants'}`);
  }
  return parts.join(', ');
}

export function generateConfirmationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(Math.random() * chars.length);
    suffix += chars[idx] ?? 'X';
  }
  return `SLS-${suffix}`;
}
