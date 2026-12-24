import { Heart, Star, Zap } from 'lucide-react';
import type { Property } from '../types';
import { PropertyScene } from './PropertyScene';
import { formatCurrency } from '../utils/pricing';

interface PropertyCardProps {
  property: Property;
  saved: boolean;
  onToggleSave: (propertyId: string) => void;
  onOpen: (propertyId: string) => void;
}

export function PropertyCard({
  property,
  saved,
  onToggleSave,
  onOpen,
}: PropertyCardProps) {
  const leadScene = property.gallery[0];

  return (
    <article className="property-card">
      <div className="property-card-media">
        <button
          type="button"
          className="property-card-media-btn"
          onClick={() => onOpen(property.id)}
          aria-label={`View details for ${property.title} in ${property.location}`}
        >
          <PropertyScene
            archetype={leadScene?.archetype ?? 'cliff_pavilion'}
            mood={leadScene?.mood ?? 'golden'}
            variant="exterior"
            title={property.title}
          />
        </button>

        <div className="card-badges">
          {property.host.isSuperhost && (
            <span className="badge badge-superhost">Superhost</span>
          )}
          {property.instantBook && (
            <span className="badge badge-instant" title="Instant Book">
              <Zap size={11} aria-hidden="true" />
              Instant
            </span>
          )}
        </div>

        <button
          type="button"
          className={`wishlist-heart-btn ${saved ? 'is-saved' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(property.id);
          }}
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${property.title} from wishlist`
              : `Save ${property.title} to wishlist`
          }
        >
          <Heart
            size={18}
            fill={saved ? 'currentColor' : 'none'}
            strokeWidth={2}
          />
        </button>
      </div>

      <div className="property-card-body">
        <div className="property-card-header">
          <button
            type="button"
            className="property-card-title"
            onClick={() => onOpen(property.id)}
          >
            {property.title}
          </button>
          <span className="property-rating" aria-label={`Rated ${property.rating.toFixed(2)} out of 5 from ${property.reviewCount} reviews`}>
            <Star size={14} fill="currentColor" aria-hidden="true" />
            <span>{property.rating.toFixed(2)}</span>
            <span className="rating-count">({property.reviewCount})</span>
          </span>
        </div>

        <p className="property-location">{property.location}</p>
        <p className="property-specs">
          {property.propertyType} · {property.maxGuests} guests · {property.bedrooms}{' '}
          {property.bedrooms === 1 ? 'bedroom' : 'bedrooms'} · {property.beds}{' '}
          {property.beds === 1 ? 'bed' : 'beds'} · {property.bathrooms} bath
        </p>

        <div className="property-card-footer">
          <span className="property-price">
            <strong>{formatCurrency(property.nightlyRate)}</strong>{' '}
            <span>/ night</span>
          </span>
          <button
            type="button"
            className="card-view-link"
            onClick={() => onOpen(property.id)}
          >
            View stay
          </button>
        </div>
      </div>
    </article>
  );
}
