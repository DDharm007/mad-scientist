import React from 'react';
import {
  AlertCircle,
  Compass,
  RotateCcw,
  SearchX,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { AMENITY_LABELS } from '../data/amenities';
import { CURATED_COLLECTIONS } from '../data/collections';
import type { Property, PropertyCategory, SearchFilters } from '../types';
import { countActiveAdvancedFilters } from '../utils/filtering';
import { totalSeatedGuests } from '../utils/validation';
import { SceneArtwork } from '../components/artwork/SceneArtwork';
import { CategoryStrip } from '../components/CategoryStrip';
import { HeroSection } from '../components/HeroSection';
import { PropertyCard } from '../components/PropertyCard';
import { ListingGridSkeleton } from '../components/Skeletons';

interface HomePageProps {
  allProperties: readonly Property[];
  filteredProperties: readonly Property[];
  filters: SearchFilters;
  isLoading: boolean;
  simulatedError: string | null;
  wishlistIds: ReadonlySet<string>;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  listingsSectionRef: React.RefObject<HTMLElement | null>;
  onUpdateFilters: (partial: Partial<SearchFilters>) => void;
  onClearAllFilters: () => void;
  onOpenFiltersModal: () => void;
  onSubmitSearch: () => void;
  onRetryError: () => void;
  onToggleWishlist: (property: Property) => void;
  onOpenProperty: (propertyId: string) => void;
  onSelectCollection: (collectionId: 'cliffside-sanctuaries' | 'forest-timber' | 'design-icons') => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  allProperties,
  filteredProperties,
  filters,
  isLoading,
  simulatedError,
  wishlistIds,
  searchInputRef,
  listingsSectionRef,
  onUpdateFilters,
  onClearAllFilters,
  onOpenFiltersModal,
  onSubmitSearch,
  onRetryError,
  onToggleWishlist,
  onOpenProperty,
  onSelectCollection,
}) => {
  const featured = allProperties[0]!;
  const advancedCount = countActiveAdvancedFilters(filters);
  const seated = totalSeatedGuests(filters.guests);

  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (filters.query.trim()) {
    activeChips.push({
      key: 'query',
      label: `“${filters.query.trim()}”`,
      onRemove: () => onUpdateFilters({ query: '' }),
    });
  }
  if (filters.category !== 'All') {
    activeChips.push({
      key: 'category',
      label: filters.category,
      onRemove: () => onUpdateFilters({ category: 'All' }),
    });
  }
  if (filters.minPrice !== null || filters.maxPrice !== null) {
    const label =
      filters.minPrice !== null && filters.maxPrice !== null
        ? `$${filters.minPrice}–$${filters.maxPrice}`
        : filters.minPrice !== null
          ? `From $${filters.minPrice}`
          : `Up to $${filters.maxPrice}`;
    activeChips.push({
      key: 'price',
      label,
      onRemove: () => onUpdateFilters({ minPrice: null, maxPrice: null }),
    });
  }
  for (const type of filters.propertyTypes) {
    activeChips.push({
      key: `type-${type}`,
      label: type,
      onRemove: () =>
        onUpdateFilters({
          propertyTypes: filters.propertyTypes.filter((item) => item !== type),
        }),
    });
  }
  if (filters.minBedrooms > 0) {
    activeChips.push({
      key: 'bedrooms',
      label: `${filters.minBedrooms}+ bedrooms`,
      onRemove: () => onUpdateFilters({ minBedrooms: 0 }),
    });
  }
  if (filters.minBeds > 0) {
    activeChips.push({
      key: 'beds',
      label: `${filters.minBeds}+ beds`,
      onRemove: () => onUpdateFilters({ minBeds: 0 }),
    });
  }
  for (const amenity of filters.amenities) {
    activeChips.push({
      key: `amenity-${amenity}`,
      label: AMENITY_LABELS[amenity],
      onRemove: () =>
        onUpdateFilters({
          amenities: filters.amenities.filter((item) => item !== amenity),
        }),
    });
  }
  if (filters.instantBookOnly) {
    activeChips.push({
      key: 'instant',
      label: 'Instant Book',
      onRemove: () => onUpdateFilters({ instantBookOnly: false }),
    });
  }
  if (seated > 2) {
    activeChips.push({
      key: 'guests',
      label: `${seated} guests`,
      onRemove: () => onUpdateFilters({ guests: { adults: 2, children: 0, infants: 0 } }),
    });
  }
  if (filters.checkIn || filters.checkOut) {
    activeChips.push({
      key: 'dates',
      label:
        filters.checkIn && filters.checkOut
          ? `${filters.checkIn} → ${filters.checkOut}`
          : filters.checkIn
            ? `From ${filters.checkIn}`
            : `Until ${filters.checkOut}`,
      onRemove: () => onUpdateFilters({ checkIn: '', checkOut: '' }),
    });
  }

  const handleSelectCategory = (category: PropertyCategory | 'All') => {
    onUpdateFilters({ category });
  };

  return (
    <>
      <HeroSection
        featuredProperty={featured}
        filters={filters}
        searchInputRef={searchInputRef}
        onUpdateQuery={(query) => onUpdateFilters({ query })}
        onUpdateDates={(checkIn, checkOut) => onUpdateFilters({ checkIn, checkOut })}
        onUpdateGuests={(guests) => onUpdateFilters({ guests })}
        onSubmitSearch={onSubmitSearch}
        onOpenProperty={onOpenProperty}
      />

      <CategoryStrip
        activeCategory={filters.category}
        sortBy={filters.sortBy}
        advancedFilterCount={advancedCount}
        onSelectCategory={handleSelectCategory}
        onChangeSort={(sortBy) => onUpdateFilters({ sortBy })}
        onOpenFilters={onOpenFiltersModal}
      />

      <section
        className="container listings-section"
        ref={listingsSectionRef}
        aria-labelledby="listings-heading"
      >
        <div className="section-head">
          <div>
            <h2 id="listings-heading">
              {filters.category === 'All' ? 'All architectural stays' : `${filters.category} stays`}
            </h2>
            <p className="muted" role="status" aria-live="polite">
              Showing {filteredProperties.length} of {allProperties.length} curated home
              {allProperties.length === 1 ? '' : 's'}
              {filters.query.trim() ? ` matching “${filters.query.trim()}”` : ''}
            </p>
          </div>
          {activeChips.length > 0 && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={onClearAllFilters}>
              Clear all
            </button>
          )}
        </div>

        {activeChips.length > 0 && (
          <div className="active-chips" aria-label="Active filters">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className="active-chip"
                onClick={chip.onRemove}
                aria-label={`Remove filter ${chip.label}`}
              >
                <span>{chip.label}</span>
                <X size={13} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}

        {simulatedError ? (
          <div className="state-panel state-panel--error" role="alert">
            <AlertCircle size={38} aria-hidden="true" />
            <h3>We couldn’t refresh stays</h3>
            <p>{simulatedError}</p>
            <button type="button" className="btn btn--primary" onClick={onRetryError}>
              <RotateCcw size={16} aria-hidden="true" /> Retry loading stays
            </button>
          </div>
        ) : isLoading ? (
          <ListingGridSkeleton count={Math.max(3, Math.min(6, filteredProperties.length || 6))} />
        ) : filteredProperties.length === 0 ? (
          <div className="state-panel" role="status">
            <SearchX size={40} aria-hidden="true" />
            <h3>No stays match your current filters</h3>
            <p>
              Try widening your price range, switching categories, or clearing a few amenity
              requirements to see all {allProperties.length} architectural homes.
            </p>
            <button type="button" className="btn btn--primary" onClick={onClearAllFilters}>
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="listings-grid">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isWishlisted={wishlistIds.has(property.id)}
                onToggleWishlist={onToggleWishlist}
                onOpen={onOpenProperty}
              />
            ))}
          </div>
        )}
      </section>

      <section className="collections-section" aria-labelledby="collections-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Editorial picks</p>
              <h2 id="collections-heading">Curated collections</h2>
            </div>
          </div>

          <div className="collections-grid">
            {CURATED_COLLECTIONS.map((collection) => {
              const sampleProp = allProperties.find(
                (p) => p.sceneVariant === collection.sceneVariant,
              )!;
              return (
                <button
                  key={collection.id}
                  type="button"
                  className="collection-card"
                  onClick={() => onSelectCollection(collection.id)}
                >
                  <div className="collection-card__media">
                    <SceneArtwork
                      variant={sampleProp.sceneVariant}
                      scene={sampleProp.gallery[0]!}
                    />
                  </div>
                  <div className="collection-card__overlay">
                    <span className="collection-card__count">{collection.propertyCountLabel}</span>
                    <h3>{collection.title}</h3>
                    <p>{collection.subtitle}</p>
                    <span className="collection-card__cta">Explore collection →</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="values-section" aria-labelledby="values-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Why Solstice Stays</p>
              <h2 id="values-heading">Designed for unhurried travel</h2>
            </div>
          </div>

          <div className="values-grid">
            <article className="value-card">
              <div className="value-card__icon">
                <Compass size={22} aria-hidden="true" />
              </div>
              <h3>Architect-vetted homes</h3>
              <p>
                Every property is chosen for spatial craft, natural light, honest materials, and a
                genuine sense of landscape.
              </p>
            </article>

            <article className="value-card">
              <div className="value-card__icon">
                <ShieldCheck size={22} aria-hidden="true" />
              </div>
              <h3>Transparent pricing</h3>
              <p>
                Nightly rates, cleaning fees, and our flat 12% service fee appear upfront before you
                ever confirm a reservation.
              </p>
            </article>

            <article className="value-card">
              <div className="value-card__icon">
                <Sparkles size={22} aria-hidden="true" />
              </div>
              <h3>Direct host stewardship</h3>
              <p>
                Stay with builders, ceramicists, and locals who know the quiet trailheads, bakery
                hours, and tidal windows by heart.
              </p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
};
