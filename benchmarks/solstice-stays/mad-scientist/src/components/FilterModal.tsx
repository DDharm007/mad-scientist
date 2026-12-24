import React, { useEffect, useState } from 'react';
import { Minus, Plus, X, Zap } from 'lucide-react';
import { ALL_AMENITY_KEYS, ALL_PROPERTY_TYPES, AMENITY_LABELS } from '../data/amenities';
import type { AmenityKey, Property, PropertyType, SearchFilters } from '../types';
import { filterAndSortProperties } from '../utils/filtering';
import { useModalFocus } from '../utils/useModalFocus';

interface FilterModalProps {
  open: boolean;
  properties: readonly Property[];
  filters: SearchFilters;
  onClose: () => void;
  onApply: (next: Partial<SearchFilters>) => void;
}

export const FilterModal: React.FC<FilterModalProps> = ({
  open,
  properties,
  filters,
  onClose,
  onApply,
}) => {
  const [minPrice, setMinPrice] = useState<string>(filters.minPrice !== null ? String(filters.minPrice) : '');
  const [maxPrice, setMaxPrice] = useState<string>(filters.maxPrice !== null ? String(filters.maxPrice) : '');
  const [propertyTypes, setPropertyTypes] = useState<PropertyType[]>(filters.propertyTypes);
  const [minBedrooms, setMinBedrooms] = useState<number>(filters.minBedrooms);
  const [minBeds, setMinBeds] = useState<number>(filters.minBeds);
  const [amenities, setAmenities] = useState<AmenityKey[]>(filters.amenities);
  const [instantBookOnly, setInstantBookOnly] = useState<boolean>(filters.instantBookOnly);

  useEffect(() => {
    if (!open) return;
    setMinPrice(filters.minPrice !== null ? String(filters.minPrice) : '');
    setMaxPrice(filters.maxPrice !== null ? String(filters.maxPrice) : '');
    setPropertyTypes(filters.propertyTypes);
    setMinBedrooms(filters.minBedrooms);
    setMinBeds(filters.minBeds);
    setAmenities(filters.amenities);
    setInstantBookOnly(filters.instantBookOnly);
  }, [open, filters]);

  const dialogRef = useModalFocus(open, onClose);

  if (!open) return null;

  const parsePrice = (val: string): number | null => {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < 0) return null;
    return Math.round(num);
  };

  const parsedMin = parsePrice(minPrice);
  const parsedMax = parsePrice(maxPrice);
  const priceRangeInvalid = parsedMin !== null && parsedMax !== null && parsedMin > parsedMax;

  const previewFilters: SearchFilters = {
    ...filters,
    minPrice: priceRangeInvalid ? null : parsedMin,
    maxPrice: priceRangeInvalid ? null : parsedMax,
    propertyTypes,
    minBedrooms,
    minBeds,
    amenities,
    instantBookOnly,
  };
  const matchCount = filterAndSortProperties(properties, previewFilters).length;

  const toggleType = (type: PropertyType) => {
    setPropertyTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type],
    );
  };

  const toggleAmenity = (amenity: AmenityKey) => {
    setAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((item) => item !== amenity) : [...prev, amenity],
    );
  };

  const handleClear = () => {
    setMinPrice('');
    setMaxPrice('');
    setPropertyTypes([]);
    setMinBedrooms(0);
    setMinBeds(0);
    setAmenities([]);
    setInstantBookOnly(false);
  };

  const handleApply = () => {
    if (priceRangeInvalid) return;
    onApply({
      minPrice: parsedMin,
      maxPrice: parsedMax,
      propertyTypes,
      minBedrooms,
      minBeds,
      amenities,
      instantBookOnly,
    });
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel--lg" ref={dialogRef} tabIndex={-1}>
        <div className="modal-panel__header">
          <h2 id="filter-modal-title">Filter stays</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close filters dialog"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-panel__body">
          <section className="filter-section">
            <h3>Nightly price range (USD)</h3>
            <div className="price-inputs">
              <div className="field">
                <label htmlFor="filter-min-price">Minimum</label>
                <input
                  id="filter-min-price"
                  type="number"
                  min={0}
                  step={10}
                  placeholder="$0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  aria-invalid={priceRangeInvalid}
                />
              </div>
              <span className="price-inputs__dash" aria-hidden="true">
                —
              </span>
              <div className="field">
                <label htmlFor="filter-max-price">Maximum</label>
                <input
                  id="filter-max-price"
                  type="number"
                  min={0}
                  step={10}
                  placeholder="$1,000+"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  aria-invalid={priceRangeInvalid}
                />
              </div>
            </div>
            <div className="preset-row">
              <button
                type="button"
                className="chip"
                onClick={() => {
                  setMinPrice('');
                  setMaxPrice('400');
                }}
              >
                Under $400
              </button>
              <button
                type="button"
                className="chip"
                onClick={() => {
                  setMinPrice('400');
                  setMaxPrice('550');
                }}
              >
                $400 – $550
              </button>
              <button
                type="button"
                className="chip"
                onClick={() => {
                  setMinPrice('550');
                  setMaxPrice('');
                }}
              >
                $550+
              </button>
            </div>
            {priceRangeInvalid && (
              <p className="field-error" role="alert">
                Minimum price cannot be higher than maximum price.
              </p>
            )}
          </section>

          <section className="filter-section">
            <h3>Property type</h3>
            <div className="chip-grid">
              {ALL_PROPERTY_TYPES.map((type) => {
                const active = propertyTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={active}
                    className={`chip chip--selectable ${active ? 'is-selected' : ''}`}
                    onClick={() => toggleType(type)}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="filter-section">
            <h3>Rooms & beds</h3>
            <div className="filter-stepper-grid">
              <div className="guest-row">
                <div>
                  <strong>Bedrooms</strong>
                  <span>{minBedrooms === 0 ? 'Any' : `${minBedrooms}+ bedrooms`}</span>
                </div>
                <div className="stepper">
                  <button
                    type="button"
                    onClick={() => setMinBedrooms((v) => Math.max(0, v - 1))}
                    disabled={minBedrooms <= 0}
                    aria-label="Decrease minimum bedrooms"
                  >
                    <Minus size={14} aria-hidden="true" />
                  </button>
                  <span>{minBedrooms === 0 ? 'Any' : `${minBedrooms}+`}</span>
                  <button
                    type="button"
                    onClick={() => setMinBedrooms((v) => Math.min(5, v + 1))}
                    disabled={minBedrooms >= 5}
                    aria-label="Increase minimum bedrooms"
                  >
                    <Plus size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="guest-row">
                <div>
                  <strong>Beds</strong>
                  <span>{minBeds === 0 ? 'Any' : `${minBeds}+ beds`}</span>
                </div>
                <div className="stepper">
                  <button
                    type="button"
                    onClick={() => setMinBeds((v) => Math.max(0, v - 1))}
                    disabled={minBeds <= 0}
                    aria-label="Decrease minimum beds"
                  >
                    <Minus size={14} aria-hidden="true" />
                  </button>
                  <span>{minBeds === 0 ? 'Any' : `${minBeds}+`}</span>
                  <button
                    type="button"
                    onClick={() => setMinBeds((v) => Math.min(6, v + 1))}
                    disabled={minBeds >= 6}
                    aria-label="Increase minimum beds"
                  >
                    <Plus size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="filter-section">
            <h3>Amenities</h3>
            <div className="checkbox-grid">
              {ALL_AMENITY_KEYS.map((key) => {
                const checked = amenities.includes(key);
                return (
                  <label key={key} className={`check-card ${checked ? 'is-checked' : ''}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAmenity(key)}
                    />
                    <span>{AMENITY_LABELS[key]}</span>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="filter-section">
            <label className="toggle-row">
              <div>
                <strong>
                  <Zap size={15} aria-hidden="true" /> Instant Book only
                </strong>
                <span>Reserve immediately without waiting for host approval</span>
              </div>
              <input
                type="checkbox"
                checked={instantBookOnly}
                onChange={(e) => setInstantBookOnly(e.target.checked)}
                className="switch-input"
              />
            </label>
          </section>
        </div>

        <div className="modal-panel__footer">
          <button type="button" className="btn btn--ghost" onClick={handleClear}>
            Clear all
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleApply}
            disabled={priceRangeInvalid}
          >
            Show {matchCount} stay{matchCount === 1 ? '' : 's'}
          </button>
        </div>
      </div>
    </div>
  );
};
