import { Calendar, Compass, Trash2 } from 'lucide-react';
import { PROPERTY_BY_ID } from '../data/properties';
import type { Booking } from '../types';
import { PropertyScene } from './PropertyScene';
import { formatCurrency, formatFullDate, formatGuestSummary } from '../utils/pricing';

interface TripsViewProps {
  bookings: Booking[];
  onExplore: () => void;
  onOpenProperty: (propertyId: string) => void;
  onCancelBooking: (bookingId: string) => void;
}

export function TripsView({
  bookings,
  onExplore,
  onOpenProperty,
  onCancelBooking,
}: TripsViewProps) {
  return (
    <section className="subpage-section" aria-labelledby="trips-heading">
      <div className="container">
        <header className="subpage-header">
          <span className="eyebrow-plain">Reservations</span>
          <h1 id="trips-heading">My Trips</h1>
          <p className="muted-sm">
            Upcoming and past reservations persisted locally in your browser.
          </p>
        </header>

        {bookings.length === 0 ? (
          <div className="empty-state-card">
            <Compass size={34} aria-hidden="true" />
            <h2>No trips booked yet</h2>
            <p>
              When you reserve a Solstice Stay, your confirmation code and itinerary will live
              right here.
            </p>
            <button type="button" className="btn btn-primary" onClick={onExplore}>
              Explore stays
            </button>
          </div>
        ) : (
          <div className="trips-list">
            {bookings.map((booking) => {
              const property = PROPERTY_BY_ID.get(booking.propertyId);
              if (!property) return null;
              const scene = property.gallery[0];
              return (
                <article
                  key={booking.id}
                  className={`trip-card ${booking.status === 'cancelled' ? 'is-cancelled' : ''}`}
                >
                  <button
                    type="button"
                    className="trip-media-btn"
                    onClick={() => onOpenProperty(property.id)}
                    aria-label={`View ${property.title}`}
                  >
                    <PropertyScene
                      archetype={scene?.archetype ?? 'cliff_pavilion'}
                      mood={scene?.mood ?? 'golden'}
                      variant="exterior"
                      title={property.title}
                    />
                  </button>

                  <div className="trip-body">
                    <div className="trip-head-row">
                      <div>
                        <span
                          className={`status-pill ${booking.status === 'confirmed' ? 'status-confirmed' : 'status-cancelled'}`}
                        >
                          {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
                        </span>
                        <span className="trip-code">{booking.confirmationCode}</span>
                      </div>
                      <strong className="trip-total">
                        {formatCurrency(booking.pricing.total)}
                      </strong>
                    </div>

                    <h2 className="trip-title">
                      <button
                        type="button"
                        className="inline-title-btn"
                        onClick={() => onOpenProperty(property.id)}
                      >
                        {property.title}
                      </button>
                    </h2>
                    <p className="muted-sm">{property.location}</p>

                    <div className="trip-meta">
                      <span>
                        <Calendar size={14} aria-hidden="true" />
                        {formatFullDate(booking.checkIn)} – {formatFullDate(booking.checkOut)} (
                        {booking.pricing.nights}{' '}
                        {booking.pricing.nights === 1 ? 'night' : 'nights'})
                      </span>
                      <span>{formatGuestSummary(booking.guests)}</span>
                    </div>

                    {booking.specialRequests && (
                      <p className="trip-note">Note: {booking.specialRequests}</p>
                    )}

                    <div className="trip-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onOpenProperty(property.id)}
                      >
                        View stay
                      </button>
                      {booking.status === 'confirmed' && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm danger-text"
                          onClick={() => onCancelBooking(booking.id)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Cancel reservation</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
