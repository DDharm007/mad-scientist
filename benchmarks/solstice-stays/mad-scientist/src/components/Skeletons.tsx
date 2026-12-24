import React from 'react';

export const ListingGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="listings-grid" aria-busy="true" aria-label="Loading stays">
    {Array.from({ length: count }).map((_, idx) => (
      <div className="skeleton-card" key={idx}>
        <div className="skeleton skeleton--media" />
        <div className="skeleton-card__body">
          <div className="skeleton skeleton--line skeleton--w60" />
          <div className="skeleton skeleton--line skeleton--w85" />
          <div className="skeleton skeleton--line skeleton--w45" />
          <div className="skeleton skeleton--line skeleton--w35" />
        </div>
      </div>
    ))}
  </div>
);

export const DetailPageSkeleton: React.FC = () => (
  <div className="container detail-page" aria-busy="true" aria-label="Loading property details">
    <div className="skeleton skeleton--line skeleton--w35" style={{ height: 20, marginBottom: 16 }} />
    <div className="skeleton skeleton--line skeleton--w60" style={{ height: 38, marginBottom: 12 }} />
    <div className="skeleton skeleton--line skeleton--w45" style={{ height: 18, marginBottom: 24 }} />
    <div className="skeleton-gallery">
      <div className="skeleton skeleton-gallery__main" />
      <div className="skeleton skeleton-gallery__tile" />
      <div className="skeleton skeleton-gallery__tile" />
      <div className="skeleton skeleton-gallery__tile" />
      <div className="skeleton skeleton-gallery__tile" />
    </div>
    <div className="detail-layout" style={{ marginTop: 32 }}>
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="skeleton skeleton--line skeleton--w85" style={{ height: 24 }} />
        <div className="skeleton skeleton--line skeleton--w100" style={{ height: 16 }} />
        <div className="skeleton skeleton--line skeleton--w100" style={{ height: 16 }} />
        <div className="skeleton skeleton--line skeleton--w60" style={{ height: 16 }} />
      </div>
      <div className="skeleton" style={{ height: 320, borderRadius: 16 }} />
    </div>
  </div>
);
