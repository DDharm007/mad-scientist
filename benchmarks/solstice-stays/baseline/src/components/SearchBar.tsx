import { Calendar, Minus, Plus, Search, Users, X } from 'lucide-react';
import { todayIso } from '../utils/pricing';

interface SearchBarProps {
  query: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  resultsCount: number;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onChange: (patch: {
    query?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
  }) => void;
  onSubmit: () => void;
}

export function SearchBar({
  query,
  checkIn,
  checkOut,
  guests,
  resultsCount,
  inputRef,
  onChange,
  onSubmit,
}: SearchBarProps) {
  const minDate = todayIso(0);

  return (
    <form
      className="search-bar"
      role="search"
      aria-label="Search vacation rentals"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div className="search-field search-field-query">
        <label htmlFor="search-destination" className="search-label">
          Destination
        </label>
        <div className="search-input-wrap">
          <input
            ref={inputRef}
            id="search-destination"
            type="text"
            value={query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="Big Sur, Kyoto, cabins…"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="clear-inline-btn"
              onClick={() => onChange({ query: '' })}
              aria-label="Clear search query"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="search-field">
        <label htmlFor="search-checkin" className="search-label">
          <Calendar size={12} aria-hidden="true" />
          <span>Check in</span>
        </label>
        <input
          id="search-checkin"
          type="date"
          min={minDate}
          value={checkIn}
          onChange={(e) => onChange({ checkIn: e.target.value })}
        />
      </div>

      <div className="search-field">
        <label htmlFor="search-checkout" className="search-label">
          <Calendar size={12} aria-hidden="true" />
          <span>Check out</span>
        </label>
        <input
          id="search-checkout"
          type="date"
          min={checkIn || minDate}
          value={checkOut}
          onChange={(e) => onChange({ checkOut: e.target.value })}
        />
      </div>

      <div className="search-field search-field-guests">
        <span className="search-label" id="search-guests-label">
          <Users size={12} aria-hidden="true" />
          <span>Guests</span>
        </span>
        <div className="guest-stepper-inline" role="group" aria-labelledby="search-guests-label">
          <button
            type="button"
            className="stepper-mini"
            onClick={() => onChange({ guests: Math.max(1, guests - 1) })}
            disabled={guests <= 1}
            aria-label="Decrease guests"
          >
            <Minus size={13} />
          </button>
          <span className="stepper-value">
            {guests} {guests === 1 ? 'guest' : 'guests'}
          </span>
          <button
            type="button"
            className="stepper-mini"
            onClick={() => onChange({ guests: Math.min(10, guests + 1) })}
            disabled={guests >= 10}
            aria-label="Increase guests"
          >
            <Plus size={13} />
          </button>
        </div>
      </div>

      <button type="submit" className="btn btn-primary search-submit-btn">
        <Search size={17} aria-hidden="true" />
        <span>Explore</span>
      </button>

      <div className="search-live-count" aria-live="polite">
        {resultsCount} {resultsCount === 1 ? 'stay' : 'stays'} match
      </div>
    </form>
  );
}
