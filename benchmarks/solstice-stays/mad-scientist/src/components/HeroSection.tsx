import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Minus, Plus, Search, Users, X } from 'lucide-react';
import type { GuestBreakdown, Property, SearchFilters } from '../types';
import { getTodayString } from '../utils/dateMath';
import { totalSeatedGuests } from '../utils/validation';
import { SceneArtwork } from './artwork/SceneArtwork';

interface HeroSectionProps {
  featuredProperty: Property;
  filters: SearchFilters;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onUpdateQuery: (query: string) => void;
  onUpdateDates: (checkIn: string, checkOut: string) => void;
  onUpdateGuests: (guests: GuestBreakdown) => void;
  onSubmitSearch: () => void;
  onOpenProperty: (propertyId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredProperty,
  filters,
  searchInputRef,
  onUpdateQuery,
  onUpdateDates,
  onUpdateGuests,
  onSubmitSearch,
  onOpenProperty,
}) => {
  const [guestsOpen, setGuestsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const today = getTodayString();
  const seated = totalSeatedGuests(filters.guests);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setGuestsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGuestsOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const step = (key: keyof GuestBreakdown, delta: number, min: number, max: number) => {
    const next = Math.min(max, Math.max(min, filters.guests[key] + delta));
    onUpdateGuests({ ...filters.guests, [key]: next });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGuestsOpen(false);
    onSubmitSearch();
  };

  const heroScene = featuredProperty.gallery[0]!;

  return (
    <section className="hero" aria-label="Discover Solstice Stays">
      <div className="container hero__grid">
        <div className="hero__content">
          <p className="eyebrow">Curated architectural retreats</p>
          <h1 className="hero__title">
            Spaces shaped by <em>horizon</em>, timber, and quiet light.
          </h1>
          <p className="hero__subtitle">
            Twelve hand-selected homes across coastlines, mountain ridges, and desert basins—hosted
            by architects, builders, and stewards who care how a morning feels.
          </p>

          <form className="search-bar" onSubmit={handleSubmit} role="search" aria-label="Search stays">
            <div className="search-bar__field search-bar__field--grow">
              <label htmlFor="hero-search-query" className="search-bar__label">
                Destination
              </label>
              <div className="search-bar__input-wrap">
                <input
                  ref={searchInputRef}
                  id="hero-search-query"
                  type="text"
                  value={filters.query}
                  onChange={(e) => onUpdateQuery(e.target.value)}
                  placeholder="Big Sur, Kyoto, cabins…"
                  autoComplete="off"
                />
                {filters.query && (
                  <button
                    type="button"
                    className="icon-btn icon-btn--xs"
                    onClick={() => onUpdateQuery('')}
                    aria-label="Clear destination query"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="search-bar__field">
              <label htmlFor="hero-check-in" className="search-bar__label">
                <Calendar size={12} aria-hidden="true" /> Check in
              </label>
              <input
                id="hero-check-in"
                type="date"
                min={today}
                value={filters.checkIn}
                onChange={(e) => onUpdateDates(e.target.value, filters.checkOut)}
              />
            </div>

            <div className="search-bar__field">
              <label htmlFor="hero-check-out" className="search-bar__label">
                <Calendar size={12} aria-hidden="true" /> Check out
              </label>
              <input
                id="hero-check-out"
                type="date"
                min={filters.checkIn || today}
                value={filters.checkOut}
                onChange={(e) => onUpdateDates(filters.checkIn, e.target.value)}
              />
            </div>

            <div className="search-bar__field search-bar__guests" ref={popoverRef}>
              <span className="search-bar__label">
                <Users size={12} aria-hidden="true" /> Guests
              </span>
              <button
                type="button"
                className="search-bar__guest-trigger"
                onClick={() => setGuestsOpen((v) => !v)}
                aria-expanded={guestsOpen}
                aria-haspopup="dialog"
              >
                {seated} guest{seated === 1 ? '' : 's'}
                {filters.guests.infants > 0 ? `, ${filters.guests.infants} inf` : ''}
              </button>

              {guestsOpen && (
                <div className="guest-popover" role="dialog" aria-label="Select guests">
                  <div className="guest-row">
                    <div>
                      <strong>Adults</strong>
                      <span>Ages 13 or above</span>
                    </div>
                    <div className="stepper">
                      <button
                        type="button"
                        onClick={() => step('adults', -1, 1, 10)}
                        disabled={filters.guests.adults <= 1}
                        aria-label="Decrease adults"
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span aria-live="polite">{filters.guests.adults}</span>
                      <button
                        type="button"
                        onClick={() => step('adults', 1, 1, 10)}
                        disabled={filters.guests.adults >= 10}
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
                        onClick={() => step('children', -1, 0, 8)}
                        disabled={filters.guests.children <= 0}
                        aria-label="Decrease children"
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span aria-live="polite">{filters.guests.children}</span>
                      <button
                        type="button"
                        onClick={() => step('children', 1, 0, 8)}
                        disabled={filters.guests.children >= 8}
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
                        onClick={() => step('infants', -1, 0, 5)}
                        disabled={filters.guests.infants <= 0}
                        aria-label="Decrease infants"
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span aria-live="polite">{filters.guests.infants}</span>
                      <button
                        type="button"
                        onClick={() => step('infants', 1, 0, 5)}
                        disabled={filters.guests.infants >= 5}
                        aria-label="Increase infants"
                      >
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button type="submit" className="btn btn--primary search-bar__submit">
              <Search size={17} aria-hidden="true" />
              <span>Explore</span>
            </button>
          </form>

          <div className="hero__stats" aria-label="Marketplace highlights">
            <div>
              <strong>12</strong>
              <span>Architectural homes</span>
            </div>
            <div>
              <strong>4.94</strong>
              <span>Avg. guest rating</span>
            </div>
            <div>
              <strong>100%</strong>
              <span>Verified host craft</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="hero__showcase"
          onClick={() => onOpenProperty(featuredProperty.id)}
          aria-label={`View featured stay: ${featuredProperty.title}`}
        >
          <div className="hero__artwork-frame">
            <SceneArtwork variant={featuredProperty.sceneVariant} scene={heroScene} />
          </div>
          <div className="hero__showcase-caption">
            <div>
              <span className="eyebrow eyebrow--light">Featured stay</span>
              <strong>{featuredProperty.title}</strong>
              <span>{featuredProperty.location}</span>
            </div>
            <div className="hero__showcase-price">
              <strong>${featuredProperty.nightlyRate}</strong>
              <span>/ night</span>
            </div>
          </div>
        </button>
      </div>
    </section>
  );
};
