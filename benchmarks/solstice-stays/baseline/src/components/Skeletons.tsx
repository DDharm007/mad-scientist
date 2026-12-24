export function ListingSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div
      className="property-grid"
      role="status"
      aria-live="polite"
      aria-label="Loading stays"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton-card">
          <div className="skeleton-media shimmer" />
          <div className="skeleton-line skeleton-line-lg shimmer" />
          <div className="skeleton-line skeleton-line-md shimmer" />
          <div className="skeleton-line skeleton-line-sm shimmer" />
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div
      className="container detail-skeleton"
      role="status"
      aria-live="polite"
      aria-label="Loading property details"
    >
      <div className="skeleton-line skeleton-line-sm shimmer" />
      <div className="skeleton-line skeleton-line-title shimmer" />
      <div className="detail-skeleton-gallery">
        <div className="skeleton-hero shimmer" />
        <div className="skeleton-side shimmer" />
        <div className="skeleton-side shimmer" />
      </div>
      <div className="detail-skeleton-body">
        <div className="skeleton-block shimmer" />
        <div className="skeleton-widget shimmer" />
      </div>
    </div>
  );
}
