import { AlertTriangle, ArrowRight, Compass, KeyRound, ShieldCheck, Sparkles } from 'lucide-react';
import { CURATED_COLLECTIONS } from '../data/properties';
import type { CategoryId } from '../types';
import { BrandMark } from './BrandMark';
import { PropertyScene } from './PropertyScene';

interface CuratedCollectionsProps {
  onSelectCollection: (collection: 'architectural' | 'horizon' | 'quiet_wild') => void;
}

export function CuratedCollections({ onSelectCollection }: CuratedCollectionsProps) {
  return (
    <section className="editorial-section" aria-labelledby="collections-heading">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow-plain">Curated Collections</span>
            <h2 id="collections-heading">Three ways to stay with the landscape</h2>
          </div>
          <p className="muted-sm">
            Editorial groupings organized by architectural language, shoreline, and altitude.
          </p>
        </div>

        <div className="collections-grid">
          {CURATED_COLLECTIONS.map((col) => (
            <button
              key={col.id}
              type="button"
              className="collection-card"
              onClick={() => onSelectCollection(col.id)}
            >
              <div className="collection-media">
                <PropertyScene
                  archetype={col.archetype}
                  mood={col.mood}
                  variant="exterior"
                  title={col.title}
                />
                <div className="collection-scrim" />
              </div>
              <div className="collection-content">
                <span className="collection-eyebrow">
                  {col.eyebrow} · {col.count} homes
                </span>
                <h3>{col.title}</h3>
                <p>{col.description}</p>
                <span className="collection-cta">
                  Explore collection <ArrowRight size={15} aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ValuePropositionStrip() {
  const pillars = [
    {
      icon: <Compass size={22} />,
      title: 'Architect-vetted spaces',
      text: 'Every home is selected for natural light, material honesty, and thoughtful indoor-outdoor flow.',
    },
    {
      icon: <ShieldCheck size={22} />,
      title: 'Transparent pricing',
      text: 'See nightly rates, cleaning fees, and service fees up front before confirming any dates.',
    },
    {
      icon: <KeyRound size={22} />,
      title: 'Calm arrival standards',
      text: 'Reliable Wi-Fi, curated local field notes, and hosts who respond within an hour on average.',
    },
    {
      icon: <Sparkles size={22} />,
      title: 'Offline-first craft',
      text: 'Original architectural scenes, local persistence, and crisp performance across every screen size.',
    },
  ];

  return (
    <section className="value-prop-section" aria-labelledby="why-solstice-heading">
      <div className="container">
        <div className="section-head centered">
          <span className="eyebrow-plain">Why Solstice Stays</span>
          <h2 id="why-solstice-heading">Designed for travelers who notice the details</h2>
        </div>

        <div className="value-grid">
          {pillars.map((pillar) => (
            <div key={pillar.title} className="value-card">
              <div className="value-icon" aria-hidden="true">
                {pillar.icon}
              </div>
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface SiteFooterProps {
  onSelectCategory: (cat: CategoryId) => void;
  onNavigateTrips: () => void;
  onNavigateWishlists: () => void;
  onSimulateError: () => void;
}

export function SiteFooter({
  onSelectCategory,
  onNavigateTrips,
  onNavigateWishlists,
  onSimulateError,
}: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <BrandMark onDark />
          <p className="footer-tagline">
            An original fictional vacation rental marketplace showcasing quiet, architect-crafted
            stays across coastal cliffs, mountain meadows, and courtyard cities.
          </p>
        </div>

        <div>
          <h4>Destinations</h4>
          <ul>
            <li><button type="button" onClick={() => onSelectCategory('coastal')}>Coastal Retreats</button></li>
            <li><button type="button" onClick={() => onSelectCategory('cabins')}>Timber Cabins</button></li>
            <li><button type="button" onClick={() => onSelectCategory('alpine')}>Alpine Chalets</button></li>
            <li><button type="button" onClick={() => onSelectCategory('lakefront')}>Lakefront Lodges</button></li>
          </ul>
        </div>

        <div>
          <h4>Explore</h4>
          <ul>
            <li><button type="button" onClick={() => onSelectCategory('design')}>Design Icons</button></li>
            <li><button type="button" onClick={() => onSelectCategory('countryside')}>Countryside</button></li>
            <li><button type="button" onClick={() => onSelectCategory('urban')}>Urban Courtyards</button></li>
            <li><button type="button" onClick={() => onSelectCategory('tropical')}>Tropical Escapes</button></li>
          </ul>
        </div>

        <div>
          <h4>Your Stay</h4>
          <ul>
            <li><button type="button" onClick={onNavigateWishlists}>Saved Wishlists</button></li>
            <li><button type="button" onClick={onNavigateTrips}>My Trips</button></li>
            <li>
              <button type="button" className="footer-utility-btn" onClick={onSimulateError}>
                <AlertTriangle size={13} aria-hidden="true" />
                Preview error state
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Solstice Stays — Original Demo Application</span>
        <span>All listings, hosts, and reviews are fictional sample data stored locally.</span>
      </div>
    </footer>
  );
}
