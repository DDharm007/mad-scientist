import React from 'react';
import { Heart } from 'lucide-react';
import type { Property } from '../types';
import { PropertyCard } from '../components/PropertyCard';

interface WishlistsPageProps {
  properties: readonly Property[];
  wishlistIds: ReadonlySet<string>;
  userLabel: string | null;
  onToggleWishlist: (property: Property) => void;
  onOpenProperty: (propertyId: string) => void;
  onBrowseAll: () => void;
}

export const WishlistsPage: React.FC<WishlistsPageProps> = ({
  properties,
  wishlistIds,
  userLabel,
  onToggleWishlist,
  onOpenProperty,
  onBrowseAll,
}) => {
  const saved = properties.filter((p) => wishlistIds.has(p.id));

  return (
    <section className="container subpage" aria-labelledby="wishlists-heading">
      <div className="section-head">
        <div>
          <p className="eyebrow">{userLabel ? `${userLabel}'s saved stays` : 'Saved stays'}</p>
          <h1 id="wishlists-heading">Wishlists</h1>
          <p className="muted">
            {saved.length} saved home{saved.length === 1 ? '' : 's'} ready for your next trip.
          </p>
        </div>
      </div>

      {saved.length === 0 ? (
        <div className="state-panel">
          <Heart size={40} aria-hidden="true" />
          <h2>Your wishlist is empty</h2>
          <p>
            Tap the heart icon on any architectural home to keep it close while comparing dates and
            destinations.
          </p>
          <button type="button" className="btn btn--primary" onClick={onBrowseAll}>
            Browse stays
          </button>
        </div>
      ) : (
        <div className="listings-grid">
          {saved.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              isWishlisted={true}
              onToggleWishlist={onToggleWishlist}
              onOpen={onOpenProperty}
            />
          ))}
        </div>
      )}
    </section>
  );
};
