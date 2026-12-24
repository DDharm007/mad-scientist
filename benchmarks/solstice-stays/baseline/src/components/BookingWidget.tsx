import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  Star,
  Zap,
} from 'lucide-react';
import type { AuthUser, Booking, GuestBreakdown, Property } from '../types';
import {
  calculatePriceBreakdown,
  formatCurrency,
  formatFullDate,
  formatGuestSummary,
  generateConfirmationCode,
  nightsBetween,
  todayIso,
  totalSeatedGuests,
  validateDateRange,
} from '../utils/pricing';

interface BookingWidgetProps {
  property: Property;
  user: AuthUser | null;
  initialCheckIn: string;
  initialCheckOut: string;
  initialGuests: number;
  onConfirmBooking: (booking: Booking) => void;
  onOpenTrips: () => void;
  onOpenAuth: () => void;
}

export function BookingWidget({
  property,
  user,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  onConfirmBooking,
  onOpenTrips,
  onOpenAuth,
}: BookingWidgetProps) {
  const [checkIn, setCheckIn] = useState(initialCheckIn || todayIso(14));
  const [checkOut, setCheckOut] = useState(initialCheckOut || todayIso(17));
  const [guests, setGuests] = useState<GuestBreakdown>({
    adults: Math.min(Math.max(1, initialGuests), property.maxGuests),
    children: 0,
    infants: 0,
  });
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [specialRequests, setSpecialRequests] = useState('');
  const [errors, setErrors] = useState<{ dates?: string; guests?: string }>({});
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  const dateCheck = validateDateRange(checkIn, checkOut);
  const nights = dateCheck.valid ? nightsBetween(checkIn, checkOut) : 0;
  const pricing = calculatePriceBreakdown(property, nights);
  const seated = totalSeatedGuests(guests);
  const exceedsMax = seated > property.maxGuests;

  const updateGuestCount = (key: keyof GuestBreakdown, delta: number) => {
    setGuests((prev) => {
      const next = { ...prev };
      const min = key === 'adults' ? 1 : 0;
      const max = key === 'infants' ? 5 : 12;
      next[key] = Math.min(max, Math.max(min, prev[key] + delta));
      return next;
    });
    setErrors((prev) => ({ ...prev, guests: undefined }));
  };

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    const validation = validateDateRange(checkIn, checkOut);

    if (!validation.valid) {
      nextErrors.dates = validation.error;
    }
    if (seated > property.maxGuests) {
      nextErrors.guests = `This stay allows up to ${property.maxGuests} guests (excluding infants).`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const booking: Booking = {
      id: `bk-${Date.now().toString(36)}`,
      confirmationCode: generateConfirmationCode(),
      propertyId: property.id,
      userId: user?.id ?? 'guest',
      checkIn,
      checkOut,
      guests,
      pricing,
      createdAt: new Date().toISOString(),
      status: 'confirmed',
      specialRequests: specialRequests.trim() || undefined,
    };

    onConfirmBooking(booking);
    setConfirmed(booking);
  };

  if (confirmed) {
    return (
      <aside className="booking-widget booking-confirmed" aria-live="polite">
        <div className="confirmed-icon">
          <CheckCircle2 size={36} />
        </div>
        <h3>Reservation confirmed</h3>
        <p className="muted-sm">
          Your stay at <strong>{property.title}</strong> is saved locally in My Trips.
        </p>

        <div className="confirmation-code-box">
          <span>Confirmation code</span>
          <strong>{confirmed.confirmationCode}</strong>
        </div>

        <dl className="confirmation-summary">
          <div>
            <dt>Check-in</dt>
            <dd>{formatFullDate(confirmed.checkIn)}</dd>
          </div>
          <div>
            <dt>Check-out</dt>
            <dd>{formatFullDate(confirmed.checkOut)}</dd>
          </div>
          <div>
            <dt>Guests</dt>
            <dd>{formatGuestSummary(confirmed.guests)}</dd>
          </div>
          <div className="summary-total">
            <dt>Total ({confirmed.pricing.nights} nights)</dt>
            <dd>{formatCurrency(confirmed.pricing.total)}</dd>
          </div>
        </dl>

        <div className="confirmed-actions">
          <button type="button" className="btn btn-primary btn-full" onClick={onOpenTrips}>
            View My Trips
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-full btn-sm"
            onClick={() => setConfirmed(null)}
          >
            Modify or book again
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside className="booking-widget" aria-label="Reserve this stay">
      <div className="booking-price-head">
        <div>
          <strong className="booking-nightly">{formatCurrency(property.nightlyRate)}</strong>{' '}
          <span className="muted-sm">/ night</span>
        </div>
        <div className="booking-rating-inline">
          <Star size={14} fill="currentColor" aria-hidden="true" />
          <strong>{property.rating.toFixed(2)}</strong>
          <span className="muted-sm">({property.reviewCount})</span>
        </div>
      </div>

      <form onSubmit={handleReserve} noValidate className="booking-form">
        <div className="booking-dates-box">
          <label className="booking-date-cell">
            <span>Check-in</span>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => {
                setCheckIn(e.target.value);
                setErrors((prev) => ({ ...prev, dates: undefined }));
              }}
              aria-invalid={Boolean(errors.dates || !dateCheck.valid)}
            />
          </label>
          <label className="booking-date-cell">
            <span>Check-out</span>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => {
                setCheckOut(e.target.value);
                setErrors((prev) => ({ ...prev, dates: undefined }));
              }}
              aria-invalid={Boolean(errors.dates || !dateCheck.valid)}
            />
          </label>
        </div>

        {(errors.dates || (!dateCheck.valid && checkIn && checkOut)) && (
          <p className="field-error" role="alert">
            {errors.dates ?? dateCheck.error}
          </p>
        )}

        {/* Guest Breakdown Picker */}
        <div className="booking-guests-box">
          <button
            type="button"
            className="guests-trigger"
            onClick={() => setGuestsOpen((prev) => !prev)}
            aria-expanded={guestsOpen}
            aria-label="Select guests"
          >
            <div>
              <span className="booking-cell-label">Guests</span>
              <span className="booking-guests-text">{formatGuestSummary(guests)}</span>
            </div>
            {guestsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {guestsOpen && (
            <div className="guests-panel">
              <div className="guest-row">
                <div>
                  <strong>Adults</strong>
                  <span className="muted-sm">Ages 13+</span>
                </div>
                <div className="stepper-controls">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => updateGuestCount('adults', -1)}
                    disabled={guests.adults <= 1}
                    aria-label="Decrease adults"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="stepper-num">{guests.adults}</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => updateGuestCount('adults', 1)}
                    aria-label="Increase adults"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="guest-row">
                <div>
                  <strong>Children</strong>
                  <span className="muted-sm">Ages 2–12</span>
                </div>
                <div className="stepper-controls">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => updateGuestCount('children', -1)}
                    disabled={guests.children <= 0}
                    aria-label="Decrease children"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="stepper-num">{guests.children}</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => updateGuestCount('children', 1)}
                    aria-label="Increase children"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="guest-row">
                <div>
                  <strong>Infants</strong>
                  <span className="muted-sm">Under 2 (not counted toward max)</span>
                </div>
                <div className="stepper-controls">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => updateGuestCount('infants', -1)}
                    disabled={guests.infants <= 0}
                    aria-label="Decrease infants"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="stepper-num">{guests.infants}</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => updateGuestCount('infants', 1)}
                    aria-label="Increase infants"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <p className="muted-xs">Maximum {property.maxGuests} seated guests.</p>
            </div>
          )}
        </div>

        {(errors.guests || exceedsMax) && (
          <p className="field-error" role="alert">
            {errors.guests ??
              `This stay accommodates up to ${property.maxGuests} guests (adults + children).`}
          </p>
        )}

        <label className="form-field booking-note-field">
          <span>Arrival note (optional)</span>
          <input
            type="text"
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            placeholder="Estimated arrival time, dietary notes…"
          />
        </label>

        <button type="submit" className="btn btn-primary btn-full booking-submit-btn">
          {property.instantBook ? (
            <>
              <Zap size={16} aria-hidden="true" />
              <span>Reserve instantaneously</span>
            </>
          ) : (
            <span>Request reservation</span>
          )}
        </button>

        {!user && (
          <p className="booking-auth-hint">
            Booking as guest.{' '}
            <button type="button" className="inline-link-btn" onClick={onOpenAuth}>
              Sign in
            </button>{' '}
            to sync under your profile.
          </p>
        )}

        {pricing.nights > 0 && (
          <div className="price-breakdown" aria-label="Price breakdown">
            <div className="price-row">
              <span>
                {formatCurrency(pricing.nightlyRate)} × {pricing.nights}{' '}
                {pricing.nights === 1 ? 'night' : 'nights'}
              </span>
              <span>{formatCurrency(pricing.subtotal)}</span>
            </div>
            <div className="price-row">
              <span>Cleaning fee</span>
              <span>{formatCurrency(pricing.cleaningFee)}</span>
            </div>
            <div className="price-row">
              <span>Solstice service fee (12%)</span>
              <span>{formatCurrency(pricing.serviceFee)}</span>
            </div>
            <div className="price-row price-row-total">
              <strong>Total</strong>
              <strong>{formatCurrency(pricing.total)}</strong>
            </div>
          </div>
        )}
      </form>
    </aside>
  );
}
