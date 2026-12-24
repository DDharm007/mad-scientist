import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  MapPin,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react';
import { AMENITY_LABELS } from '../data/amenities';
import type {
  AuthUser,
  BookingRecord,
  GuestBreakdown,
  GuestReview,
  Property,
  ReviewSortOption,
} from '../types';
import {
  addCalendarDays,
  calculateNights,
  calculatePriceBreakdown,
  formatCurrency,
  formatDisplayDate,
  generateConfirmationCode,
  getTodayString,
} from '../utils/dateMath';
import { sortAndFilterReviews } from '../utils/filtering';
import {
  hasErrors,
  totalSeatedGuests,
  validateBookingInput,
  validateReviewInput,
  type BookingValidationErrors,
  type ReviewValidationErrors,
} from '../utils/validation';
import { AmenityIcon } from '../components/AmenityIcon';
import { NeighborhoodMap } from '../components/artwork/NeighborhoodMap';
import { SceneArtwork } from '../components/artwork/SceneArtwork';
import { LightboxModal } from '../components/LightboxModal';

interface PropertyDetailPageProps {
  property: Property;
  initialCheckIn: string;
  initialCheckOut: string;
  initialGuests: GuestBreakdown;
  isWishlisted: boolean;
  user: AuthUser | null;
  extraReviews: readonly GuestReview[];
  onBack: () => void;
  onToggleWishlist: (property: Property) => void;
  onShare: (property: Property) => void;
  onCreateBooking: (booking: BookingRecord) => void;
  onSubmitReview: (propertyId: string, review: GuestReview) => void;
  onViewTrips: () => void;
}

export const PropertyDetailPage: React.FC<PropertyDetailPageProps> = ({
  property,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  isWishlisted,
  user,
  extraReviews,
  onBack,
  onToggleWishlist,
  onShare,
  onCreateBooking,
  onSubmitReview,
  onViewTrips,
}) => {
  const today = getTodayString();
  const [checkIn, setCheckIn] = useState(initialCheckIn || addCalendarDays(today, 14));
  const [checkOut, setCheckOut] = useState(
    initialCheckOut || addCalendarDays(today, 14 + Math.max(property.minNights, 3)),
  );
  const [guests, setGuests] = useState<GuestBreakdown>({
    adults: Math.min(property.maxGuests, Math.max(1, initialGuests.adults)),
    children: Math.max(
      0,
      Math.min(property.maxGuests - Math.min(property.maxGuests, Math.max(1, initialGuests.adults)), initialGuests.children),
    ),
    infants: initialGuests.infants,
  });
  const [bookingErrors, setBookingErrors] = useState<BookingValidationErrors>({});
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const [reviewSort, setReviewSort] = useState<ReviewSortOption>('newest');
  const [reviewMinStars, setReviewMinStars] = useState<number>(0);
  const [reviewSearch, setReviewSearch] = useState('');

  const [newAuthor, setNewAuthor] = useState(user?.name ?? '');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewErrors, setReviewErrors] = useState<ReviewValidationErrors>({});

  const nights = calculateNights(checkIn, checkOut);
  const pricing = calculatePriceBreakdown(
    property.nightlyRate,
    property.cleaningFee,
    property.serviceFeeRate,
    nights,
  );
  const seated = totalSeatedGuests(guests);

  const combinedReviews = useMemo(
    () => [...extraReviews, ...property.reviews],
    [extraReviews, property.reviews],
  );
  const visibleReviews = useMemo(
    () => sortAndFilterReviews(combinedReviews, reviewSort, reviewMinStars, reviewSearch),
    [combinedReviews, reviewSort, reviewMinStars, reviewSearch],
  );

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const stepGuest = (key: keyof GuestBreakdown, delta: number, min: number, max: number) => {
    setGuests((prev) => ({
      ...prev,
      [key]: Math.min(max, Math.max(min, prev[key] + delta)),
    }));
    setBookingErrors((prev) => ({ ...prev, guests: undefined }));
  };

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateBookingInput({
      checkIn,
      checkOut,
      guests,
      maxGuests: property.maxGuests,
      minNights: property.minNights,
      maxNights: property.maxNights,
      today,
    });
    setBookingErrors(errs);
    if (hasErrors(errs)) return;

    const record: BookingRecord = {
      id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      confirmationCode: generateConfirmationCode(),
      propertyId: property.id,
      propertyTitle: property.title,
      propertyLocation: property.location,
      sceneVariant: property.sceneVariant,
      userId: user?.id ?? null,
      guestName: user?.name ?? 'Guest Traveler',
      checkIn,
      checkOut,
      guests: { ...guests },
      pricing,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    onCreateBooking(record);
    setConfirmedBooking(record);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const authorName = user?.name || newAuthor;
    const errs = validateReviewInput({
      authorName,
      rating: newRating,
      comment: newComment,
      requireAuthorName: !user,
    });
    setReviewErrors(errs);
    if (hasErrors(errs)) return;

    const review: GuestReview = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      authorName: authorName.trim(),
      authorLocation: user ? 'Solstice Member' : 'Guest Reviewer',
      date: getTodayString(),
      rating: newRating,
      comment: newComment.trim(),
      stayLabel: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(
        new Date(),
      ),
      userId: user?.id,
    };
    onSubmitReview(property.id, review);
    setNewComment('');
    setNewRating(5);
    setReviewErrors({});
  };

  const breakdownRows: Array<{ label: string; score: number }> = [
    { label: 'Cleanliness', score: property.ratingBreakdown.cleanliness },
    { label: 'Accuracy', score: property.ratingBreakdown.accuracy },
    { label: 'Check-in', score: property.ratingBreakdown.checkIn },
    { label: 'Communication', score: property.ratingBreakdown.communication },
    { label: 'Location', score: property.ratingBreakdown.location },
    { label: 'Value', score: property.ratingBreakdown.value },
  ];

  return (
    <div className="container detail-page">
      <div className="detail-topbar">
        <button type="button" className="btn btn--ghost btn--sm" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to stays
        </button>

        <div className="detail-topbar__actions">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onShare(property)}
          >
            <Share2 size={15} aria-hidden="true" /> Share
          </button>
          <button
            type="button"
            className={`btn btn--secondary btn--sm ${isWishlisted ? 'is-wishlisted' : ''}`}
            onClick={() => onToggleWishlist(property)}
            aria-pressed={isWishlisted}
          >
            <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{isWishlisted ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      <header className="detail-header">
        <div className="detail-header__eyebrow">
          <span>{property.propertyType}</span>
          {property.host.isSuperhost && <span className="badge badge--sage">Superhost</span>}
          {property.instantBook && (
            <span className="badge badge--dark">
              <Zap size={11} aria-hidden="true" /> Instant Book
            </span>
          )}
        </div>
        <h1>{property.title}</h1>
        <div className="detail-header__meta">
          <span className="rating-inline">
            <Star size={14} fill="currentColor" aria-hidden="true" />
            <strong>{property.rating.toFixed(2)}</strong>
            <span className="muted">({property.reviewCount + extraReviews.length} reviews)</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="detail-header__location">
            <MapPin size={14} aria-hidden="true" /> {property.location}
          </span>
        </div>
      </header>

      <section className="detail-gallery" aria-label={`${property.title} gallery`}>
        {property.gallery.slice(0, 4).map((scene, idx) => (
          <button
            key={scene.id}
            type="button"
            className={`detail-gallery__item ${idx === 0 ? 'is-primary' : ''}`}
            onClick={() => openLightbox(idx)}
            aria-label={`Open gallery view ${idx + 1}: ${scene.caption}`}
          >
            <SceneArtwork variant={property.sceneVariant} scene={scene} />
          </button>
        ))}
        <button
          type="button"
          className="detail-gallery__more-btn"
          onClick={() => openLightbox(0)}
        >
          View all {property.gallery.length} frames
        </button>
      </section>

      <div className="detail-layout">
        <div className="detail-main">
          <section className="detail-section detail-summary">
            <div>
              <h2>
                Entire {property.propertyType.toLowerCase()} hosted by {property.host.name}
              </h2>
              <p className="muted">
                Up to {property.maxGuests} guests · {property.bedrooms} bedroom
                {property.bedrooms === 1 ? '' : 's'} · {property.beds} bed
                {property.beds === 1 ? '' : 's'} · {property.bathrooms} bath
                {property.bathrooms === 1 ? '' : 's'}
              </p>
            </div>
            <div
              className="avatar-circle avatar-circle--lg"
              style={{ backgroundColor: property.host.avatarColor }}
              aria-hidden="true"
            >
              {property.host.initials}
            </div>
          </section>

          <section className="detail-section">
            <p className="detail-tagline">{property.tagline}</p>
            {property.description.map((paragraph, i) => (
              <p key={i} className="detail-prose">
                {paragraph}
              </p>
            ))}
          </section>

          <section className="detail-section" aria-labelledby="amenities-heading">
            <h2 id="amenities-heading">What this stay offers</h2>
            <div className="amenities-grid">
              {property.amenities.map((key) => (
                <div key={key} className="amenity-item">
                  <AmenityIcon amenity={key} />
                  <span>{AMENITY_LABELS[key]}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="detail-section" aria-labelledby="host-heading">
            <h2 id="host-heading">Meet your host</h2>
            <div className="host-card">
              <div className="host-card__identity">
                <div
                  className="avatar-circle avatar-circle--xl"
                  style={{ backgroundColor: property.host.avatarColor }}
                  aria-hidden="true"
                >
                  {property.host.initials}
                </div>
                <div>
                  <h3>{property.host.name}</h3>
                  <p className="muted">{property.host.title}</p>
                  <div className="host-card__badges">
                    {property.host.isSuperhost && (
                      <span className="badge badge--sage">
                        <ShieldCheck size={12} aria-hidden="true" /> Superhost
                      </span>
                    )}
                    <span className="muted">Hosting since {property.host.joinedYear}</span>
                  </div>
                </div>
              </div>
              <p className="detail-prose">{property.host.bio}</p>
              <dl className="host-stats">
                <div>
                  <dt>Response rate</dt>
                  <dd>{property.host.responseRate}%</dd>
                </div>
                <div>
                  <dt>Response time</dt>
                  <dd>{property.host.responseTime}</dd>
                </div>
                <div>
                  <dt>Languages</dt>
                  <dd>{property.host.languages.join(', ')}</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="detail-section" aria-labelledby="rules-heading">
            <h2 id="rules-heading">House rules</h2>
            <ul className="rules-list">
              {property.houseRules.map((rule, i) => (
                <li key={i}>{rule}</li>
              ))}
            </ul>
          </section>

          <section className="detail-section" aria-labelledby="neighborhood-heading">
            <h2 id="neighborhood-heading">Neighborhood & location</h2>
            <p className="detail-prose">{property.neighborhoodSummary}</p>
            <ul className="highlight-list">
              {property.neighborhoodHighlights.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
            <NeighborhoodMap
              location={property.location}
              lat={property.coordinates.lat}
              lng={property.coordinates.lng}
            />
          </section>

          <section className="detail-section" aria-labelledby="reviews-heading">
            <div className="reviews-header">
              <h2 id="reviews-heading">
                <Star size={18} fill="currentColor" aria-hidden="true" /> {property.rating.toFixed(2)}{' '}
                · {property.reviewCount + extraReviews.length} reviews
              </h2>
            </div>

            <div className="rating-bars">
              {breakdownRows.map((row) => (
                <div className="rating-bar-row" key={row.label}>
                  <span>{row.label}</span>
                  <div className="rating-bar-track" aria-hidden="true">
                    <div
                      className="rating-bar-fill"
                      style={{ width: `${Math.min(100, (row.score / 5) * 100)}%` }}
                    />
                  </div>
                  <strong>{row.score.toFixed(2)}</strong>
                </div>
              ))}
            </div>

            <div className="review-controls">
              <input
                type="search"
                value={reviewSearch}
                onChange={(e) => setReviewSearch(e.target.value)}
                placeholder="Search reviews…"
                aria-label="Search guest reviews"
              />
              <select
                value={reviewMinStars}
                onChange={(e) => setReviewMinStars(Number(e.target.value))}
                aria-label="Filter reviews by minimum rating"
              >
                <option value={0}>All ratings</option>
                <option value={5}>5 stars only</option>
                <option value={4}>4+ stars</option>
              </select>
              <select
                value={reviewSort}
                onChange={(e) => setReviewSort(e.target.value as ReviewSortOption)}
                aria-label="Sort reviews"
              >
                <option value="newest">Most recent</option>
                <option value="highest">Highest rated</option>
                <option value="lowest">Lowest rated</option>
              </select>
            </div>

            {visibleReviews.length === 0 ? (
              <p className="muted" style={{ padding: '16px 0' }}>
                No reviews match your filter.
              </p>
            ) : (
              <div className="reviews-grid">
                {visibleReviews.map((review) => (
                  <article key={review.id} className="review-card">
                    <div className="review-card__head">
                      <div>
                        <strong>{review.authorName}</strong>
                        <span className="muted">
                          {review.authorLocation} · {review.stayLabel}
                        </span>
                      </div>
                      <span className="rating-inline" aria-label={`${review.rating} out of 5 stars`}>
                        <Star size={13} fill="currentColor" aria-hidden="true" />
                        {review.rating}
                      </span>
                    </div>
                    <p>{review.comment}</p>
                  </article>
                ))}
              </div>
            )}

            <form className="review-form" onSubmit={handleReviewSubmit} noValidate>
              <h3>Leave a guest review</h3>
              {!user && (
                <div className="field">
                  <label htmlFor="review-author">Your name</label>
                  <input
                    id="review-author"
                    type="text"
                    value={newAuthor}
                    onChange={(e) => {
                      setNewAuthor(e.target.value);
                      if (reviewErrors.authorName) {
                        setReviewErrors((prev) => ({ ...prev, authorName: undefined }));
                      }
                    }}
                    placeholder="e.g., Jordan Reed"
                    aria-invalid={Boolean(reviewErrors.authorName)}
                    aria-describedby={reviewErrors.authorName ? 'review-author-err' : undefined}
                  />
                  {reviewErrors.authorName && (
                    <p id="review-author-err" className="field-error" role="alert">
                      {reviewErrors.authorName}
                    </p>
                  )}
                </div>
              )}

              <div className="field">
                <span className="field-label">Rating</span>
                <div className="star-picker" role="radiogroup" aria-label="Select star rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={newRating === star}
                      aria-label={`${star} star${star === 1 ? '' : 's'}`}
                      className={`star-picker__btn ${star <= newRating ? 'is-filled' : ''}`}
                      onClick={() => setNewRating(star)}
                    >
                      <Star size={20} fill={star <= newRating ? 'currentColor' : 'none'} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label htmlFor="review-comment">Your review</label>
                <textarea
                  id="review-comment"
                  rows={3}
                  value={newComment}
                  onChange={(e) => {
                    setNewComment(e.target.value);
                    if (reviewErrors.comment) {
                      setReviewErrors((prev) => ({ ...prev, comment: undefined }));
                    }
                  }}
                  placeholder="Share what stood out about the light, architecture, or host hospitality…"
                  aria-invalid={Boolean(reviewErrors.comment)}
                  aria-describedby={reviewErrors.comment ? 'review-comment-err' : undefined}
                />
                {reviewErrors.comment && (
                  <p id="review-comment-err" className="field-error" role="alert">
                    {reviewErrors.comment}
                  </p>
                )}
              </div>

              <button type="submit" className="btn btn--secondary">
                Post review
              </button>
            </form>
          </section>
        </div>

        <aside className="detail-sidebar" aria-label="Reservation widget">
          <div className="booking-card">
            {confirmedBooking ? (
              <div className="booking-confirmation" role="status" aria-live="polite">
                <CheckCircle2 size={36} className="text-sage" aria-hidden="true" />
                <h3>Reservation confirmed</h3>
                <p className="muted">
                  Your local demo booking is saved under <strong>My Trips</strong>.
                </p>
                <div className="confirmation-code">
                  <span>Confirmation code</span>
                  <strong>{confirmedBooking.confirmationCode}</strong>
                </div>
                <dl className="confirmation-summary">
                  <div>
                    <dt>Dates</dt>
                    <dd>
                      {formatDisplayDate(confirmedBooking.checkIn)} →{' '}
                      {formatDisplayDate(confirmedBooking.checkOut)}
                    </dd>
                  </div>
                  <div>
                    <dt>Guests</dt>
                    <dd>
                      {totalSeatedGuests(confirmedBooking.guests)} guest
                      {totalSeatedGuests(confirmedBooking.guests) === 1 ? '' : 's'}
                      {confirmedBooking.guests.infants > 0
                        ? `, ${confirmedBooking.guests.infants} infant`
                        : ''}
                    </dd>
                  </div>
                  <div>
                    <dt>Total</dt>
                    <dd>
                      <strong>{formatCurrency(confirmedBooking.pricing.total)}</strong>
                    </dd>
                  </div>
                </dl>
                <div className="booking-confirmation__actions">
                  <button type="button" className="btn btn--primary btn--full" onClick={onViewTrips}>
                    View in My Trips
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--full"
                    onClick={() => setConfirmedBooking(null)}
                  >
                    Book different dates
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReserve} noValidate>
                <div className="booking-card__price-row">
                  <div>
                    <strong>{formatCurrency(property.nightlyRate)}</strong>{' '}
                    <span className="muted">/ night</span>
                  </div>
                  <span className="rating-inline">
                    <Star size={13} fill="currentColor" aria-hidden="true" />
                    <strong>{property.rating.toFixed(2)}</strong>
                  </span>
                </div>

                <div className="booking-dates">
                  <div className="field">
                    <label htmlFor="booking-check-in">Check in</label>
                    <input
                      id="booking-check-in"
                      type="date"
                      value={checkIn}
                      onChange={(e) => {
                        setCheckIn(e.target.value);
                        setBookingErrors((prev) => ({ ...prev, checkIn: undefined, checkOut: undefined }));
                      }}
                      aria-invalid={Boolean(bookingErrors.checkIn)}
                      aria-describedby={bookingErrors.checkIn ? 'booking-checkin-err' : undefined}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="booking-check-out">Check out</label>
                    <input
                      id="booking-check-out"
                      type="date"
                      value={checkOut}
                      onChange={(e) => {
                        setCheckOut(e.target.value);
                        setBookingErrors((prev) => ({ ...prev, checkOut: undefined }));
                      }}
                      aria-invalid={Boolean(bookingErrors.checkOut)}
                      aria-describedby={bookingErrors.checkOut ? 'booking-checkout-err' : undefined}
                    />
                  </div>
                </div>

                {bookingErrors.checkIn && (
                  <p id="booking-checkin-err" className="field-error" role="alert">
                    {bookingErrors.checkIn}
                  </p>
                )}
                {bookingErrors.checkOut && (
                  <p id="booking-checkout-err" className="field-error" role="alert">
                    {bookingErrors.checkOut}
                  </p>
                )}

                <div className="booking-guests">
                  <div className="guest-row">
                    <div>
                      <strong>Adults</strong>
                      <span>Ages 13+</span>
                    </div>
                    <div className="stepper">
                      <button
                        type="button"
                        onClick={() => stepGuest('adults', -1, 1, 12)}
                        disabled={guests.adults <= 1}
                        aria-label="Decrease adults"
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span>{guests.adults}</span>
                      <button
                        type="button"
                        onClick={() => stepGuest('adults', 1, 1, 12)}
                        aria-label="Increase adults"
                      >
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="guest-row">
                    <div>
                      <strong>Children</strong>
                      <span>Ages 2–12</span>
                    </div>
                    <div className="stepper">
                      <button
                        type="button"
                        onClick={() => stepGuest('children', -1, 0, 10)}
                        disabled={guests.children <= 0}
                        aria-label="Decrease children"
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span>{guests.children}</span>
                      <button
                        type="button"
                        onClick={() => stepGuest('children', 1, 0, 10)}
                        aria-label="Increase children"
                      >
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="guest-row">
                    <div>
                      <strong>Infants</strong>
                      <span>Under 2</span>
                    </div>
                    <div className="stepper">
                      <button
                        type="button"
                        onClick={() => stepGuest('infants', -1, 0, 5)}
                        disabled={guests.infants <= 0}
                        aria-label="Decrease infants"
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span>{guests.infants}</span>
                      <button
                        type="button"
                        onClick={() => stepGuest('infants', 1, 0, 5)}
                        disabled={guests.infants >= 5}
                        aria-label="Increase infants"
                      >
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                <p className="muted booking-capacity">
                  {seated} of {property.maxGuests} max guests selected (min {property.minNights}{' '}
                  nights)
                </p>

                {bookingErrors.guests && (
                  <p className="field-error" role="alert">
                    {bookingErrors.guests}
                  </p>
                )}

                <button type="submit" className="btn btn--primary btn--full">
                  {property.instantBook ? 'Reserve now' : 'Request to book'}
                </button>

                <p className="booking-disclaimer">
                  Demo checkout — no payment is charged. Persisted locally in your browser.
                </p>

                {nights > 0 && (
                  <div className="price-breakdown" aria-label="Price breakdown">
                    <div className="price-breakdown__row">
                      <span>
                        {formatCurrency(pricing.nightlyRate)} × {pricing.nights} night
                        {pricing.nights === 1 ? '' : 's'}
                      </span>
                      <span>{formatCurrency(pricing.subtotal)}</span>
                    </div>
                    <div className="price-breakdown__row">
                      <span>Cleaning fee</span>
                      <span>{formatCurrency(pricing.cleaningFee)}</span>
                    </div>
                    <div className="price-breakdown__row">
                      <span>Solstice service fee (12%)</span>
                      <span>{formatCurrency(pricing.serviceFee)}</span>
                    </div>
                    <div className="price-breakdown__row is-total">
                      <strong>Total</strong>
                      <strong>{formatCurrency(pricing.total)}</strong>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </aside>
      </div>

      <LightboxModal
        open={lightboxOpen}
        property={property}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
};
