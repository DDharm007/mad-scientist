import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { FILTERABLE_AMENITIES, PROPERTY_TYPES } from '../data/properties';
import type { FilterState, Property, PropertyType } from '../types';
import { DEFAULT_FILTERS, filterAndSortProperties } from '../utils/filters';

interface FilterModalProps {
  open: boolean;
  filters: FilterState;
  properties: Property[];
  onClose: () => void;
  onApply: (next: FilterState) => void;
}

export function FilterModal({
  open,
  filters,
  properties,
  onClose,
  onApply,
}: FilterModalProps) {
  const [draft, setDraft] = useState<FilterState>(filters);

  useEffect(() => {
    if (open) {
      setDraft(filters);
    }
  }, [open, filters]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const previewCount = filterAndSortProperties(properties, draft).length;

  const togglePropertyType = (type: PropertyType) => {
    setDraft((prev) => ({
      ...prev,
      propertyTypes: prev.propertyTypes.includes(type)
        ? prev.propertyTypes.filter((t) => t !== type)
        : [...prev.propertyTypes, type],
    }));
  };

  const toggleAmenity = (amenity: string) => {
    setDraft((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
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
      <div className="modal-panel filter-modal-panel">
        <div className="modal-header">
          <h2 id="filter-modal-title">Filters</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close filters"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body filter-modal-body">
          {/* Price Range */}
          <section className="filter-section">
            <h3>Nightly price range</h3>
            <p className="muted-sm">Filter stays before cleaning and service fees</p>
            <div className="price-inputs-row">
              <label className="field-box">
                <span>Minimum ($)</span>
                <input
                  type="number"
                  min={0}
                  max={draft.maxPrice}
                  step={10}
                  value={draft.minPrice}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    setDraft((prev) => ({
                      ...prev,
                      minPrice: Math.min(val, prev.maxPrice),
                    }));
                  }}
                />
              </label>
              <span className="range-dash" aria-hidden="true">–</span>
              <label className="field-box">
                <span>Maximum ($)</span>
                <input
                  type="number"
                  min={draft.minPrice}
                  max={1200}
                  step={10}
                  value={draft.maxPrice}
                  onChange={(e) => {
                    const val = Math.min(1200, Math.max(draft.minPrice, Number(e.target.value) || 0));
                    setDraft((prev) => ({ ...prev, maxPrice: val }));
                  }}
                />
              </label>
            </div>
            <div className="dual-range-sliders">
              <label className="slider-label">
                <span>Max nightly rate: {draft.maxPrice >= 1200 ? '$1,200+' : `$${draft.maxPrice}`}</span>
                <input
                  type="range"
                  min={150}
                  max={1200}
                  step={10}
                  value={draft.maxPrice}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      maxPrice: Math.max(prev.minPrice, Number(e.target.value)),
                    }))
                  }
                />
              </label>
            </div>
          </section>

          {/* Property Type */}
          <section className="filter-section">
            <h3>Property type</h3>
            <div className="pill-grid">
              {PROPERTY_TYPES.map((type) => {
                const active = draft.propertyTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    className={`select-pill ${active ? 'is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => togglePropertyType(type)}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Rooms & Beds */}
          <section className="filter-section">
            <h3>Rooms &amp; beds</h3>
            <div className="stepper-list">
              <div className="stepper-row">
                <div>
                  <strong>Minimum bedrooms</strong>
                  <span className="muted-sm">
                    {draft.minBedrooms === 0 ? 'Any' : `${draft.minBedrooms}+ bedrooms`}
                  </span>
                </div>
                <div className="stepper-controls">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        minBedrooms: Math.max(0, prev.minBedrooms - 1),
                      }))
                    }
                    disabled={draft.minBedrooms === 0}
                    aria-label="Decrease minimum bedrooms"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="stepper-num">{draft.minBedrooms}</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        minBedrooms: Math.min(5, prev.minBedrooms + 1),
                      }))
                    }
                    disabled={draft.minBedrooms >= 5}
                    aria-label="Increase minimum bedrooms"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>

              <div className="stepper-row">
                <div>
                  <strong>Minimum beds</strong>
                  <span className="muted-sm">
                    {draft.minBeds === 0 ? 'Any' : `${draft.minBeds}+ beds`}
                  </span>
                </div>
                <div className="stepper-controls">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        minBeds: Math.max(0, prev.minBeds - 1),
                      }))
                    }
                    disabled={draft.minBeds === 0}
                    aria-label="Decrease minimum beds"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="stepper-num">{draft.minBeds}</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        minBeds: Math.min(6, prev.minBeds + 1),
                      }))
                    }
                    disabled={draft.minBeds >= 6}
                    aria-label="Increase minimum beds"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Amenities */}
          <section className="filter-section">
            <h3>Amenities</h3>
            <div className="checkbox-grid">
              {FILTERABLE_AMENITIES.map((amenity) => {
                const checked = draft.amenities.includes(amenity);
                return (
                  <label key={amenity} className={`checkbox-item ${checked ? 'is-checked' : ''}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAmenity(amenity)}
                    />
                    <span>{amenity}</span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Instant Book */}
          <section className="filter-section">
            <label className="toggle-row">
              <div>
                <strong>Instant Book only</strong>
                <span className="muted-sm">
                  Book immediately without waiting for host approval
                </span>
              </div>
              <input
                type="checkbox"
                role="switch"
                className="switch-input"
                checked={draft.instantBookOnly}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, instantBookOnly: e.target.checked }))
                }
              />
            </label>
          </section>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="clear-all-link"
            onClick={() =>
              setDraft({
                ...DEFAULT_FILTERS,
                query: draft.query,
                category: draft.category,
                checkIn: draft.checkIn,
                checkOut: draft.checkOut,
                guests: draft.guests,
                sortBy: draft.sortBy,
                collection: draft.collection,
              })
            }
          >
            Clear all
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            Show {previewCount} {previewCount === 1 ? 'stay' : 'stays'}
          </button>
        </div>
      </div>
    </div>
  );
}
