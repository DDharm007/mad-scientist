import { Heart } from 'lucide-react';
import type { Property } from '../types';
import { PropertyCard } from './PropertyCard';

interface WishlistsViewProps {
  savedProperties: Property[];
  onToggleSave: (propertyId: string) => void;
  onOpenProperty: (propertyId: string) => void;
  onExplore: () => void;
}

export function WishlistsView({
  savedProperties,
  onToggleSave,
  onOpenProperty,
  onExplore,
}: WishlistsViewProps) {
  return (
    <section className="subpage-section" aria-labelledby="wishlists-heading">
      <div className="container">
        <header className="subpage-header">
          <span className="eyebrow-plain">Saved Homes</span>
          <h1 id="wishlists-heading">Wishlists</h1>
          <p className="muted-sm">
            {savedProperties.length === 0
              ? 'Tap the heart on any stay to start building your shortlist.'
              : `${savedProperties.length} saved ${savedProperties.length === 1 ? 'stay' : 'stays'} linked to your current profile.`}
          </p>
        </header>

        {savedProperties.length === 0 ? (
          <div className="empty-state-card">
            <Heart size={34} aria-hidden="true" />
            <h2>Your wishlist is empty</h2>
            <p>
              Save cliffside villas, cedar cabins, and sunlit riads so you can compare them later.
            </p>
            <button type="button" className="btn btn-primary" onClick={onExplore}>
              Browse stays
            </button>
          </div>
        ) : (
          <div className="property-grid">
            {savedProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                saved={true}
                onToggleSave={onToggleSave}
                onOpen={onOpenProperty}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
