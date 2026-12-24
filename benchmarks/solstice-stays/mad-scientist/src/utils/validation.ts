import type { GuestBreakdown } from '../types';
import { calculateNights, getTodayString, parseCalendarDate, toDayNumber } from './dateMath';

export interface BookingValidationErrors {
  checkIn?: string;
  checkOut?: string;
  guests?: string;
}

export interface BookingValidationInput {
  checkIn: string;
  checkOut: string;
  guests: GuestBreakdown;
  maxGuests: number;
  minNights: number;
  maxNights: number;
  today?: string;
}

export function totalSeatedGuests(guests: GuestBreakdown): number {
  return guests.adults + guests.children;
}

export function validateBookingInput(input: BookingValidationInput): BookingValidationErrors {
  const errors: BookingValidationErrors = {};
  const todayStr = input.today ?? getTodayString();
  const todayParsed = parseCalendarDate(todayStr);
  const todayDay = todayParsed ? toDayNumber(todayParsed) : 0;

  const checkInParsed = parseCalendarDate(input.checkIn);
  const checkOutParsed = parseCalendarDate(input.checkOut);

  if (!input.checkIn) {
    errors.checkIn = 'Please choose a check-in date.';
  } else if (!checkInParsed) {
    errors.checkIn = 'Enter a valid check-in date.';
  } else if (toDayNumber(checkInParsed) < todayDay) {
    errors.checkIn = 'Check-in date cannot be in the past.';
  }

  if (!input.checkOut) {
    errors.checkOut = 'Please choose a check-out date.';
  } else if (!checkOutParsed) {
    errors.checkOut = 'Enter a valid check-out date.';
  } else if (toDayNumber(checkOutParsed) < todayDay) {
    errors.checkOut = 'Check-out date cannot be in the past.';
  } else if (checkInParsed && !errors.checkIn) {
    const nights = calculateNights(input.checkIn, input.checkOut);
    if (nights <= 0) {
      errors.checkOut = 'Check-out must be at least one night after check-in.';
    } else if (nights < input.minNights) {
      errors.checkOut = `Minimum stay for this property is ${input.minNights} night${input.minNights === 1 ? '' : 's'}.`;
    } else if (nights > input.maxNights) {
      errors.checkOut = `Maximum stay for this property is ${input.maxNights} nights.`;
    }
  }

  const seated = totalSeatedGuests(input.guests);
  if (input.guests.adults < 1) {
    errors.guests = 'At least 1 adult is required for a reservation.';
  } else if (seated > input.maxGuests) {
    errors.guests = `This stay accommodates up to ${input.maxGuests} guest${input.maxGuests === 1 ? '' : 's'} (infants not counted).`;
  } else if (input.guests.infants > 5) {
    errors.guests = 'Please limit infants to 5 per reservation.';
  } else if (input.guests.children < 0 || input.guests.infants < 0) {
    errors.guests = 'Guest counts cannot be negative.';
  }

  return errors;
}

export interface AuthValidationErrors {
  name?: string;
  email?: string;
  password?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateAuthInput(
  mode: 'signin' | 'signup',
  fields: { name: string; email: string; password: string },
): AuthValidationErrors {
  const errors: AuthValidationErrors = {};
  const trimmedEmail = fields.email.trim();
  const trimmedName = fields.name.trim();

  if (mode === 'signup') {
    if (!trimmedName) {
      errors.name = 'Please enter your full name.';
    } else if (trimmedName.length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }
  }

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_RE.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address (for example, name@example.com).';
  }

  if (!fields.password) {
    errors.password = 'Please enter your password.';
  } else if (fields.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  }

  return errors;
}

export interface ReviewValidationErrors {
  authorName?: string;
  rating?: string;
  comment?: string;
}

export function validateReviewInput(fields: {
  authorName: string;
  rating: number;
  comment: string;
  requireAuthorName: boolean;
}): ReviewValidationErrors {
  const errors: ReviewValidationErrors = {};
  const trimmedName = fields.authorName.trim();
  const trimmedComment = fields.comment.trim();

  if (fields.requireAuthorName && trimmedName.length < 2) {
    errors.authorName = 'Please enter your name (at least 2 characters).';
  }

  if (!Number.isInteger(fields.rating) || fields.rating < 1 || fields.rating > 5) {
    errors.rating = 'Please select a star rating from 1 to 5.';
  }

  if (!trimmedComment) {
    errors.comment = 'Please share a few words about your stay.';
  } else if (trimmedComment.length < 15) {
    errors.comment = `Review must be at least 15 characters (${trimmedComment.length}/15).`;
  } else if (trimmedComment.length > 1000) {
    errors.comment = 'Review must be 1,000 characters or fewer.';
  }

  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some((v) => typeof v === 'string' && v.length > 0);
}
