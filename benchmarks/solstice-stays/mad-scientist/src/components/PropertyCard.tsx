import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Star, Zap } from 'lucide-react';
import type { Property } from '../types';
import { formatCurrency } from '../utils/dateMath';
import { SceneArtwork } from './artwork/SceneArtwork';

interface PropertyCardProps {
  property: Property;
  isWishlisted: boolean;
  onToggleWishlist: (property: Property) => void;
  onOpen: (propertyId: string) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  isWishlisted,
  onToggleWishlist,
  onOpen,
}) => {
  const [frameIndex, setFrameIndex] = useState(0);
  const frames = property.gallery;
  const activeScene = frames[frameIndex] ?? frames[0]!;

  const stepFrame = (e: React.MouseEvent, delta: number) => {
    e.stopPropagation();
    e.preventDefault();
    setFrameIndex((prev) => (prev + delta + frames.length) % frames.length);
  };

  return (
    <article className="property-card">
      <div className="property-card__media">
        <a
          href={`#/stay/${encodeURIComponent(property.id)}`}
          className="property-card__media-link"
          onClick={(e) => {
            e.preventDefault();
            onOpen(property.id);
          }}
          aria-label={`Open ${property.title} in ${property.location}`}
        >
          <SceneArtwork variant={property.sceneVariant} scene={activeScene} />
        </a>

        <div className="property-card__badges">
          {property.host.isSuperhost && (
            <span className="badge badge--surface">Superhost</span>
          )}
          {property.instantBook && (
            <span className="badge badge--dark">
              <Zap size={11} aria-hidden="true" /> Instant
            </span>
          )}
        </div>

        <button
          type="button"
          className={`wishlist-btn ${isWishlisted ? 'is-saved' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(property);
          }}
          aria-pressed={isWishlisted}
          aria-label={isWishlisted ? `Remove ${property.title} from wishlist` : `Save ${property.title} to wishlist`}
        >
          <Heart
            size={18}
            fill={isWishlisted ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>

        {frames.length > 1 && (
          <>
            <button
              type="button"
              className="carousel-arrow carousel-arrow--prev"
              onClick={(e) => stepFrame(e, -1)}
              aria-label={`Previous image of ${property.title}`}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="carousel-arrow carousel-arrow--next"
              onClick={(e) => stepFrame(e, 1)}
              aria-label={`Next image of ${property.title}`}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
            <div className="carousel-dots" aria-hidden="true">
              {frames.map((frame, i) => (
                <span
                  key={frame.id}
                  className={`carousel-dot ${i === frameIndex ? 'is-active' : ''}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <a
        href={`#/stay/${encodeURIComponent(property.id)}`}
        className="property-card__body"
        onClick={(e) => {
          e.preventDefault();
          onOpen(property.id);
        }}
      >
        <div className="property-card__top">
          <span className="property-card__location">{property.location}</span>
          <span className="rating-inline" aria-label={`Rated ${property.rating.toFixed(2)} out of 5 from ${property.reviewCount} reviews`}>
            <Star size={13} fill="currentColor" aria-hidden="true" />
            <strong>{property.rating.toFixed(2)}</strong>
            <span className="muted">({property.reviewCount})</span>
          </span>
        </div>

        <h3 className="property-card__title">{property.title}</h3>

        <p className="property-card__meta">
          {property.propertyType} · {property.bedrooms} bed{property.bedrooms === 1 ? '' : 's'} · up to{' '}
          {property.maxGuests} guests
        </p>

        <div className="property-card__footer">
          <span className="property-card__price">
            <strong>{formatCurrency(property.nightlyRate)}</strong> <span>/ night</span>
          </span>
          <span className="property-card__view-cta">View stay →</span>
        </div>
      </a>
    </article>
  );
};
