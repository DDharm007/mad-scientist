import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BedDouble,
  Bath,
  Car,
  Check,
  Clock,
  Flame,
  Heart,
  MapPin,
  Maximize2,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Waves,
  Wifi,
  Wind,
  Zap,
  Music,
  Coffee,
  Laptop,
  Droplets,
} from 'lucide-react';
import type { AuthUser, Booking, Property, Review } from '../types';
import { PropertyScene } from './PropertyScene';
import { BookingWidget } from './BookingWidget';
import { LightboxModal } from './LightboxModal';
import { formatFullDate } from '../utils/pricing';

interface PropertyDetailProps {
  property: Property;
  customReviews: Review[];
  saved: boolean;
  user: AuthUser | null;
  searchCheckIn: string;
  searchCheckOut: string;
  searchGuests: number;
  onBack: () => void;
  onToggleSave: (propertyId: string) => void;
  onShare: (property: Property) => void;
  onConfirmBooking: (booking: Booking) => void;
  onAddReview: (propertyId: string, review: Review) => void;
  onOpenTrips: () => void;
  onOpenAuth: () => void;
}

function amenityIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('wi-fi')) return <Wifi size={17} />;
  if (lower.includes('kitchen')) return <Coffee size={17} />;
  if (lower.includes('fireplace')) return <Flame size={17} />;
  if (lower.includes('hot tub') || lower.includes('sauna')) return <Droplets size={17} />;
  if (lower.includes('view')) return <Waves size={17} />;
  if (lower.includes('workspace')) return <Laptop size={17} />;
  if (lower.includes('parking')) return <Car size={17} />;
  if (lower.includes('ev charger')) return <Zap size={17} />;
  if (lower.includes('air conditioning')) return <Wind size={17} />;
  if (lower.includes('vinyl')) return <Music size={17} />;
  if (lower.includes('pool')) return <Waves size={17} />;
  return <Check size={17} />;
}

export function PropertyDetail({
  property,
  customReviews,
  saved,
  user,
  searchCheckIn,
  searchCheckOut,
  searchGuests,
  onBack,
  onToggleSave,
  onShare,
  onConfirmBooking,
  onAddReview,
  onOpenTrips,
  onOpenAuth,
}: PropertyDetailProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [reviewSort, setReviewSort] = useState<'newest' | 'highest' | 'lowest'>('newest');
  const [reviewFilter, setReviewFilter] = useState<'all' | '5'>('all');

  // Review submission state
  const [authorName, setAuthorName] = useState(user?.name ?? '');
  const [authorLocation, setAuthorLocation] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const allReviews = useMemo(
    () => [...customReviews, ...property.reviews],
    [customReviews, property.reviews],
  );

  const displayedReviews = useMemo(() => {
    const filtered =
      reviewFilter === '5'
        ? allReviews.filter((r) => Math.round(r.rating) === 5)
        : allReviews;
    const sorted = [...filtered];
    if (reviewSort === 'newest') {
      sorted.sort((a, b) => b.date.localeCompare(a.date));
    } else if (reviewSort === 'highest') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else {
      sorted.sort((a, b) => a.rating - b.rating);
    }
    return sorted;
  }, [allReviews, reviewFilter, reviewSort]);

  const averages = useMemo(() => {
    const count = allReviews.length || 1;
    const sum = (key: keyof Review['ratings']) =>
      allReviews.reduce((acc, r) => acc + r.ratings[key], 0) / count;
    return [
      { label: 'Cleanliness', score: sum('cleanliness') },
      { label: 'Accuracy', score: sum('accuracy') },
      { label: 'Check-in', score: sum('checkIn') },
      { label: 'Communication', score: sum('communication') },
      { label: 'Location', score: sum('location') },
      { label: 'Value', score: sum('value') },
    ];
  }, [allReviews]);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedComment = comment.trim();
    const trimmedName = (authorName || user?.name || '').trim();

    if (trimmedName.length < 2) {
      setReviewError('Please enter your name before posting a review.');
      return;
    }
    if (trimmedComment.length < 15) {
      setReviewError('Please share at least 15 characters about your stay.');
      return;
    }

    const newReview: Review = {
      id: `rev-user-${Date.now().toString(36)}`,
      authorName: trimmedName,
      authorLocation: authorLocation.trim() || 'Solstice Traveler',
      date: new Date().toISOString().slice(0, 10),
      rating,
      comment: trimmedComment,
      ratings: {
        cleanliness: rating,
        accuracy: rating,
        checkIn: rating,
        communication: rating,
        location: rating,
        value: rating,
      },
      isUserSubmitted: true,
    };

    onAddReview(property.id, newReview);
    setComment('');
    setAuthorLocation('');
    setReviewError('');
  };

  const lead = property.gallery[0];
  const secondary = property.gallery.slice(1, 3);

  return (
    <article className="property-detail-page">
      <div className="container">
        {/* Top action bar */}
        <div className="detail-topbar">
          <button type="button" className="back-link-btn" onClick={onBack}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to stays</span>
          </button>

          <div className="detail-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onShare(property)}
            >
              <Share2 size={15} aria-hidden="true" />
              <span>Share</span>
            </button>
            <button
              type="button"
              className={`btn btn-ghost btn-sm ${saved ? 'is-saved-text' : ''}`}
              onClick={() => onToggleSave(property.id)}
              aria-pressed={saved}
            >
              <Heart size={15} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        {/* Title header */}
        <header className="detail-header">
          <div className="detail-eyebrow-row">
            {property.host.isSuperhost && (
              <span className="badge badge-superhost">Superhost</span>
            )}
            <span className="detail-type-pill">{property.propertyType}</span>
            {property.instantBook && (
              <span className="badge badge-instant">
                <Zap size={11} aria-hidden="true" />
                Instant Book
              </span>
            )}
          </div>
          <h1>{property.title}</h1>
          <div className="detail-meta-strip">
            <span className="detail-rating">
              <Star size={15} fill="currentColor" aria-hidden="true" />
              <strong>{property.rating.toFixed(2)}</strong>
              <span>({property.reviewCount + customReviews.length} reviews)</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="detail-location">
              <MapPin size={14} aria-hidden="true" />
              {property.location}
            </span>
          </div>
        </header>

        {/* Multi-frame Gallery */}
        <div className="detail-gallery-grid">
          {lead && (
            <button
              type="button"
              className="gallery-tile gallery-tile-lead"
              onClick={() => {
                setLightboxIdx(0);
                setLightboxOpen(true);
              }}
              aria-label={`Open gallery: ${lead.label}`}
            >
              <PropertyScene
                archetype={lead.archetype}
                mood={lead.mood}
                variant={lead.variant}
                title={property.title}
              />
              <span className="gallery-tile-label">{lead.label}</span>
            </button>
          )}

          <div className="gallery-side-stack">
            {secondary.map((scene, idx) => (
              <button
                key={scene.id}
                type="button"
                className="gallery-tile"
                onClick={() => {
                  setLightboxIdx(idx + 1);
                  setLightboxOpen(true);
                }}
                aria-label={`Open gallery: ${scene.label}`}
              >
                <PropertyScene
                  archetype={scene.archetype}
                  mood={scene.mood}
                  variant={scene.variant}
                  title={property.title}
                />
                <span className="gallery-tile-label">{scene.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="show-all-photos-btn"
            onClick={() => {
              setLightboxIdx(0);
              setLightboxOpen(true);
            }}
          >
            <Maximize2 size={14} aria-hidden="true" />
            <span>Open gallery ({property.gallery.length})</span>
          </button>
        </div>

        {/* Main 2-column content + sticky booking widget */}
        <div className="detail-layout">
          <div className="detail-main-column">
            {/* Spec Strip */}
            <section className="detail-section detail-intro">
              <h2>{property.subtitle}</h2>
              <div className="spec-pills">
                <span><Users size={15} /> {property.maxGuests} guests</span>
                <span><BedDouble size={15} /> {property.bedrooms} bedrooms · {property.beds} beds</span>
                <span><Bath size={15} /> {property.bathrooms} baths</span>
              </div>
              <p className="detail-description">{property.description}</p>

              <ul className="highlight-list">
                {property.highlights.map((item) => (
                  <li key={item}>
                    <Sparkles size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Host Profile Card */}
            <section className="detail-section">
              <div className="host-card">
                <div
                  className="host-avatar"
                  style={{ backgroundColor: property.host.avatarColor }}
                  aria-hidden="true"
                >
                  {property.host.initials}
                </div>
                <div className="host-info">
                  <div className="host-heading">
                    <h3>Hosted by {property.host.name}</h3>
                    {property.host.isSuperhost && (
                      <span className="host-super-tag">
                        <Award size={13} aria-hidden="true" />
                        Superhost
                      </span>
                    )}
                  </div>
                  <p className="muted-sm">
                    Hosting since {property.host.sinceYear} · {property.host.responseRate}% response rate · Replies {property.host.responseTime}
                  </p>
                  <p className="host-bio">{property.host.bio}</p>
                  <p className="muted-xs">Languages: {property.host.languages.join(', ')}</p>
                </div>
              </div>
            </section>

            {/* Amenities */}
            <section className="detail-section">
              <h3>What this stay offers</h3>
              <div className="amenities-grid">
                {property.amenities.map((amenity) => (
                  <div key={amenity} className="amenity-item">
                    <span className="amenity-icon" aria-hidden="true">
                      {amenityIcon(amenity)}
                    </span>
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* House Rules */}
            <section className="detail-section">
              <h3>House rules &amp; good to know</h3>
              <ul className="rules-list">
                {property.houseRules.map((rule) => (
                  <li key={rule}>
                    <ShieldCheck size={16} aria-hidden="true" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Neighborhood Summary */}
            <section className="detail-section">
              <h3>The neighborhood</h3>
              <p className="detail-description">{property.neighborhoodSummary}</p>
              <div className="mini-map-card">
                <svg
                  viewBox="0 0 600 180"
                  role="img"
                  aria-label={`Stylized location diagram for ${property.location}`}
                  className="mini-map-svg"
                >
                  <rect width="600" height="180" fill="#EAE4D9" />
                  <path d="M0 120 Q150 90 300 112 T600 84 L600 180 L0 180 Z" fill="#C9D8D4" />
                  <g stroke="#D5CCBE" strokeWidth="1.5" fill="none">
                    <path d="M0 45 Q180 65 360 36 T600 58" />
                    <path d="M90 0 Q120 90 80 180" />
                    <path d="M280 0 Q310 90 270 180" />
                    <path d="M470 0 Q430 90 480 180" />
                  </g>
                  <circle cx="300" cy="86" r="34" fill="#C2593F" opacity="0.16" />
                  <circle cx="300" cy="86" r="14" fill="#C2593F" />
                  <circle cx="300" cy="86" r="5" fill="#FAF8F4" />
                </svg>
                <div className="mini-map-meta">
                  <strong>{property.location}</strong>
                  <span>
                    {Math.abs(property.coordinates.lat).toFixed(4)}°{' '}
                    {property.coordinates.lat >= 0 ? 'N' : 'S'},{' '}
                    {Math.abs(property.coordinates.lng).toFixed(4)}°{' '}
                    {property.coordinates.lng >= 0 ? 'E' : 'W'}
                  </span>
                </div>
              </div>
            </section>

            {/* Reviews & Breakdown */}
            <section className="detail-section" id="reviews-section">
              <div className="reviews-header">
                <div>
                  <h3>
                    <Star size={18} fill="currentColor" className="star-inline" aria-hidden="true" />{' '}
                    {property.rating.toFixed(2)} · {property.reviewCount + customReviews.length}{' '}
                    reviews
                  </h3>
                </div>
                <div className="review-controls">
                  <select
                    aria-label="Filter reviews"
                    value={reviewFilter}
                    onChange={(e) => setReviewFilter(e.target.value as 'all' | '5')}
                    className="sort-select sort-select-sm"
                  >
                    <option value="all">All ratings</option>
                    <option value="5">5 stars only</option>
                  </select>
                  <select
                    aria-label="Sort reviews"
                    value={reviewSort}
                    onChange={(e) => setReviewSort(e.target.value as 'newest' | 'highest' | 'lowest')}
                    className="sort-select sort-select-sm"
                  >
                    <option value="newest">Newest</option>
                    <option value="highest">Highest rated</option>
                    <option value="lowest">Lowest rated</option>
                  </select>
                </div>
              </div>

              <div className="rating-bars-grid">
                {averages.map((item) => (
                  <div key={item.label} className="rating-bar-row">
                    <span>{item.label}</span>
                    <div className="bar-track" aria-hidden="true">
                      <div
                        className="bar-fill"
                        style={{ width: `${Math.min(100, (item.score / 5) * 100)}%` }}
                      />
                    </div>
                    <strong>{item.score.toFixed(1)}</strong>
                  </div>
                ))}
              </div>

              <div className="reviews-list">
                {displayedReviews.length === 0 ? (
                  <p className="muted-sm">No reviews match this filter yet.</p>
                ) : (
                  displayedReviews.map((rev) => (
                    <article key={rev.id} className="review-card">
                      <div className="review-card-top">
                        <div>
                          <strong>{rev.authorName}</strong>
                          <span className="muted-sm">
                            {rev.authorLocation} · {formatFullDate(rev.date)}
                          </span>
                        </div>
                        <span className="review-score-pill">
                          <Star size={12} fill="currentColor" aria-hidden="true" />
                          {rev.rating.toFixed(1)}
                        </span>
                      </div>
                      <p>{rev.comment}</p>
                      {rev.isUserSubmitted && (
                        <span className="user-review-tag">
                          <Clock size={11} aria-hidden="true" /> Posted locally in this browser
                        </span>
                      )}
                    </article>
                  ))
                )}
              </div>

              {/* Write a review form */}
              <form className="review-form" onSubmit={handleReviewSubmit} noValidate>
                <h4>Share your stay notes</h4>
                <div className="review-form-row">
                  <label className="form-field">
                    <span>Your name</span>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder={user?.name || 'Alex Morgan'}
                    />
                  </label>
                  <label className="form-field">
                    <span>City (optional)</span>
                    <input
                      type="text"
                      value={authorLocation}
                      onChange={(e) => setAuthorLocation(e.target.value)}
                      placeholder="San Francisco, CA"
                    />
                  </label>
                  <label className="form-field">
                    <span>Rating</span>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                    >
                      <option value={5}>5 — Exceptional</option>
                      <option value={4}>4 — Wonderful</option>
                      <option value={3}>3 — Good</option>
                      <option value={2}>2 — Fair</option>
                      <option value={1}>1 — Needs work</option>
                    </select>
                  </label>
                </div>

                <label className="form-field">
                  <span>Review</span>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => {
                      setComment(e.target.value);
                      if (reviewError) setReviewError('');
                    }}
                    placeholder="What stood out about the architecture, view, or host?"
                  />
                </label>

                {reviewError && (
                  <p className="field-error" role="alert">
                    {reviewError}
                  </p>
                )}

                <button type="submit" className="btn btn-secondary">
                  Post Review
                </button>
              </form>
            </section>
          </div>

          <div className="detail-sidebar-column">
            <BookingWidget
              property={property}
              user={user}
              initialCheckIn={searchCheckIn}
              initialCheckOut={searchCheckOut}
              initialGuests={searchGuests}
              onConfirmBooking={onConfirmBooking}
              onOpenTrips={onOpenTrips}
              onOpenAuth={onOpenAuth}
            />
          </div>
        </div>
      </div>

      <LightboxModal
        open={lightboxOpen}
        title={property.title}
        scenes={property.gallery}
        activeIndex={lightboxIdx}
        onChangeIndex={setLightboxIdx}
        onClose={() => setLightboxOpen(false)}
      />
    </article>
  );
}
