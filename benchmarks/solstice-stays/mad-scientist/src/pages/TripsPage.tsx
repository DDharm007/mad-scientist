import React from 'react';
import { Calendar, Luggage, MapPin } from 'lucide-react';
import type { BookingRecord, Property } from '../types';
import { formatCurrency, formatDisplayDate } from '../utils/dateMath';
import { totalSeatedGuests } from '../utils/validation';
import { SceneArtwork } from '../components/artwork/SceneArtwork';

interface TripsPageProps {
  bookings: readonly BookingRecord[];
  properties: readonly Property[];
  userLabel: string | null;
  onOpenProperty: (propertyId: string) => void;
  onCancelBooking: (bookingId: string) => void;
  onBrowseAll: () => void;
}

export const TripsPage: React.FC<TripsPageProps> = ({
  bookings,
  properties,
  userLabel,
  onOpenProperty,
  onCancelBooking,
  onBrowseAll,
}) => {
  return (
    <section className="container subpage" aria-labelledby="trips-heading">
      <div className="section-head">
        <div>
          <p className="eyebrow">{userLabel ? `${userLabel}'s itinerary` : 'Guest itinerary'}</p>
          <h1 id="trips-heading">My Trips</h1>
          <p className="muted">
            Reservations saved locally in your browser. Cancel anytime before check-in.
          </p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="state-panel">
          <Luggage size={40} aria-hidden="true" />
          <h2>No trips booked yet</h2>
          <p>
            When you reserve an architectural home on Solstice Stays, your confirmation code and
            itinerary appear right here.
          </p>
          <button type="button" className="btn btn--primary" onClick={onBrowseAll}>
            Explore stays
          </button>
        </div>
      ) : (
        <div className="trips-list">
          {bookings.map((booking) => {
            const prop = properties.find((p) => p.id === booking.propertyId);
            const scene = prop?.gallery[0];
            const seated = totalSeatedGuests(booking.guests);
            return (
              <article
                key={booking.id}
                className={`trip-card ${booking.status === 'cancelled' ? 'is-cancelled' : ''}`}
              >
                <div className="trip-card__media">
                  {prop && scene && (
                    <SceneArtwork variant={prop.sceneVariant} scene={scene} />
                  )}
                </div>

                <div className="trip-card__body">
                  <div className="trip-card__top">
                    <span
                      className={`badge ${
                        booking.status === 'confirmed' ? 'badge--sage' : 'badge--muted'
                      }`}
                    >
                      {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
                    </span>
                    <span className="trip-card__code">{booking.confirmationCode}</span>
                  </div>

                  <h2>{booking.propertyTitle}</h2>
                  <p className="muted trip-card__meta">
                    <MapPin size={14} aria-hidden="true" /> {booking.propertyLocation}
                  </p>
                  <p className="trip-card__meta">
                    <Calendar size={14} aria-hidden="true" />{' '}
                    {formatDisplayDate(booking.checkIn)} → {formatDisplayDate(booking.checkOut)} ·{' '}
                    {booking.pricing.nights} night{booking.pricing.nights === 1 ? '' : 's'} ·{' '}
                    {seated} guest{seated === 1 ? '' : 's'}
                  </p>

                  <div className="trip-card__footer">
                    <div>
                      <span className="muted">Total</span>{' '}
                      <strong>{formatCurrency(booking.pricing.total)}</strong>
                    </div>
                    <div className="trip-card__actions">
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => onOpenProperty(booking.propertyId)}
                      >
                        View stay
                      </button>
                      {booking.status === 'confirmed' && (
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => onCancelBooking(booking.id)}
                        >
                          Cancel trip
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
