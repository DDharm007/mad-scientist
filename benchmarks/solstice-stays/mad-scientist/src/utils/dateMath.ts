import type { PriceBreakdown } from '../types';

const MS_PER_DAY = 86_400_000;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface CalendarDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

/**
 * Strictly parses a YYYY-MM-DD string and rejects impossible calendar dates
 * (e.g., 2026-02-30 or 2026-13-01) without any timezone offset shift.
 */
export function parseCalendarDate(value: string): CalendarDate | null {
  const match = DATE_RE.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const probe = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() + 1 !== month ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

/**
 * Converts a valid CalendarDate to an integer day index since Unix epoch
 * using UTC noon to avoid DST 23h/25h transitions.
 */
export function toDayNumber(date: CalendarDate): number {
  return Math.floor(Date.UTC(date.year, date.month - 1, date.day, 12, 0, 0) / MS_PER_DAY);
}

/**
 * Returns today's date in the user's LOCAL calendar as YYYY-MM-DD.
 */
export function getTodayString(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Adds integer calendar days to a YYYY-MM-DD string safely.
 */
export function addCalendarDays(dateStr: string, days: number): string {
  const parsed = parseCalendarDate(dateStr);
  if (!parsed) return dateStr;
  const shifted = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day + days, 12, 0, 0));
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Computes exact integer nights between checkIn and checkOut (returns 0 if invalid or <= 0).
 */
export function calculateNights(checkIn: string, checkOut: string): number {
  const start = parseCalendarDate(checkIn);
  const end = parseCalendarDate(checkOut);
  if (!start || !end) return 0;
  const diff = toDayNumber(end) - toDayNumber(start);
  return diff > 0 ? diff : 0;
}

/**
 * Formats a YYYY-MM-DD string as a readable short date, e.g. "May 14, 2027".
 */
export function formatDisplayDate(dateStr: string): string {
  const parsed = parseCalendarDate(dateStr);
  if (!parsed) return dateStr;
  const dt = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

/**
 * Formats integer currency amounts cleanly in USD.
 */
export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(safe);
}

/**
 * Calculates full booking price breakdown deterministically.
 */
export function calculatePriceBreakdown(
  nightlyRate: number,
  cleaningFee: number,
  serviceFeeRate: number,
  nights: number,
): PriceBreakdown {
  const safeNights = Number.isInteger(nights) && nights > 0 ? nights : 0;
  const safeRate = Number.isFinite(nightlyRate) && nightlyRate > 0 ? Math.round(nightlyRate) : 0;
  const safeCleaning = Number.isFinite(cleaningFee) && cleaningFee >= 0 ? Math.round(cleaningFee) : 0;
  const safeServiceRate =
    Number.isFinite(serviceFeeRate) && serviceFeeRate >= 0 && serviceFeeRate <= 0.5
      ? serviceFeeRate
      : 0.12;

  const subtotal = safeNights * safeRate;
  const serviceFee = safeNights > 0 ? Math.round(subtotal * safeServiceRate) : 0;
  const total = safeNights > 0 ? subtotal + safeCleaning + serviceFee : 0;

  return {
    nights: safeNights,
    nightlyRate: safeRate,
    subtotal,
    cleaningFee: safeCleaning,
    serviceFee,
    total,
  };
}

/**
 * Generates a readable confirmation code like SOL-48K2-9M7P.
 */
export function generateConfirmationCode(): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const pick = (len: number) => {
    let out = '';
    for (let i = 0; i < len; i += 1) {
      out += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return out;
  };
  return `SOL-${pick(4)}-${pick(4)}`;
}
