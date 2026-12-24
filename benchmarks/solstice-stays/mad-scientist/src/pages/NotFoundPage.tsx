import React from 'react';
import { Compass } from 'lucide-react';

interface NotFoundPageProps {
  invalidId: string;
  onBrowseAll: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ invalidId, onBrowseAll }) => (
  <section className="container subpage">
    <div className="state-panel" role="alert">
      <Compass size={42} aria-hidden="true" />
      <h1>Property not found</h1>
      <p>
        We couldn’t find a stay matching <code>{invalidId || 'unknown-id'}</code>. It may have been
        moved or typed incorrectly.
      </p>
      <button type="button" className="btn btn--primary" onClick={onBrowseAll}>
        Browse all stays
      </button>
    </div>
  </section>
);
