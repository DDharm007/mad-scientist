import { ArrowDownRight, Compass, Sparkles } from 'lucide-react';
import { PropertyScene } from './PropertyScene';
import { SearchBar } from './SearchBar';

interface HeroSectionProps {
  query: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  resultsCount: number;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onSearchChange: (patch: {
    query?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
  }) => void;
  onSearchSubmit: () => void;
  onQuickFeatureClick: () => void;
}

export function HeroSection({
  query,
  checkIn,
  checkOut,
  guests,
  resultsCount,
  searchInputRef,
  onSearchChange,
  onSearchSubmit,
  onQuickFeatureClick,
}: HeroSectionProps) {
  return (
    <section className="hero-section" aria-label="Solstice Stays introduction">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="eyebrow">
            <Sparkles size={13} aria-hidden="true" />
            <span>Curated architectural retreats · Autumn / Winter Edit</span>
          </div>
          <h1 className="hero-title">
            Quiet homes built for light, terrain, and unhurried days.
          </h1>
          <p className="hero-lead">
            From cantilevered cliff pavilions in Big Sur to hinoki townhouses in Kyoto, every
            Solstice Stay is selected for architectural craft, warm hospitality, and a true sense
            of place.
          </p>

          <div className="hero-metrics" aria-label="Marketplace highlights">
            <div>
              <strong>12</strong>
              <span>Vetted homes</span>
            </div>
            <div>
              <strong>9</strong>
              <span>Countries</span>
            </div>
            <div>
              <strong>4.92</strong>
              <span>Avg. rating</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="hero-showcase-card"
          onClick={onQuickFeatureClick}
          aria-label="Inspect featured property Saltwind Cliff Pavilion"
        >
          <PropertyScene
            archetype="cliff_pavilion"
            mood="golden"
            variant="exterior"
            title="Saltwind Cliff Pavilion"
          />
          <div className="hero-showcase-scrim" />
          <div className="hero-showcase-caption">
            <div>
              <span className="showcase-tag">
                <Compass size={12} aria-hidden="true" />
                Featured Residence
              </span>
              <strong>Saltwind Cliff Pavilion</strong>
              <span>Big Sur, California · $620 / night</span>
            </div>
            <span className="showcase-arrow" aria-hidden="true">
              <ArrowDownRight size={18} />
            </span>
          </div>
        </button>
      </div>

      <div className="container hero-search-wrap">
        <SearchBar
          query={query}
          checkIn={checkIn}
          checkOut={checkOut}
          guests={guests}
          resultsCount={resultsCount}
          inputRef={searchInputRef}
          onChange={onSearchChange}
          onSubmit={onSearchSubmit}
        />
      </div>
    </section>
  );
}
