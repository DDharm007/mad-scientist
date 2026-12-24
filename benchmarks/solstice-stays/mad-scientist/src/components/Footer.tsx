import React from 'react';
import type { AppRoute, PropertyCategory } from '../types';
import { BrandMark } from './artwork/BrandMark';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
  onSelectCategory: (category: PropertyCategory | 'All') => void;
  onSimulateError: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onSelectCategory,
  onSimulateError,
}) => {
  const jumpCategory = (cat: PropertyCategory | 'All') => {
    onNavigate({ name: 'home' });
    onSelectCategory(cat);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <div className="brand-link">
            <BrandMark size={28} />
            <span className="brand-link__text">
              <strong>Solstice</strong> Stays
            </span>
          </div>
          <p>
            An independent collection of architectural homes, timber cabins, and coastal retreats.
            Demo marketplace — all listings, bookings, and authentication run locally in your
            browser.
          </p>
        </div>

        <div>
          <h3>Explore</h3>
          <ul>
            <li>
              <button type="button" onClick={() => jumpCategory('Coastal')}>
                Coastal escapes
              </button>
            </li>
            <li>
              <button type="button" onClick={() => jumpCategory('Cabins')}>
                Timber cabins
              </button>
            </li>
            <li>
              <button type="button" onClick={() => jumpCategory('Design')}>
                Design icons
              </button>
            </li>
            <li>
              <button type="button" onClick={() => jumpCategory('Alpine')}>
                Alpine lodges
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3>Your Account</h3>
          <ul>
            <li>
              <button type="button" onClick={() => onNavigate({ name: 'trips' })}>
                My Trips
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ name: 'wishlists' })}>
                Saved Wishlists
              </button>
            </li>
            <li>
              <button type="button" onClick={() => jumpCategory('All')}>
                Browse all 12 stays
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3>Trust & Demo</h3>
          <ul>
            <li>Verified host craftsmanship</li>
            <li>Transparent fee breakdowns</li>
            <li>Zero external tracking</li>
            <li>
              <button
                type="button"
                className="footer-error-test-btn"
                onClick={onSimulateError}
              >
                Test error recovery state
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <span>© {new Date().getFullYear()} Solstice Stays. Fictional demonstration brand.</span>
        <span>Local persistence · Offline SVG architecture scenes</span>
      </div>
    </footer>
  );
};
