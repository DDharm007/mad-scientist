import {
  Building2,
  Compass,
  Grid2x2,
  Home,
  Mountain,
  Palmtree,
  SlidersHorizontal,
  Trees,
  Waves,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/properties';
import type { CategoryId, SortOption } from '../types';
import type { ActiveFilterChip } from '../utils/filters';

interface CategoryStripProps {
  activeCategory: CategoryId;
  sortBy: SortOption;
  modalFilterCount: number;
  chips: ActiveFilterChip[];
  resultsCount: number;
  onSelectCategory: (category: CategoryId) => void;
  onChangeSort: (sort: SortOption) => void;
  onOpenFilters: () => void;
  onRemoveChip: (chip: ActiveFilterChip) => void;
  onClearAll: () => void;
}

const CATEGORY_ICONS: Record<CategoryId, React.ReactNode> = {
  all: <Grid2x2 size={18} />,
  coastal: <Waves size={18} />,
  cabins: <Trees size={18} />,
  design: <Compass size={18} />,
  alpine: <Mountain size={18} />,
  countryside: <Home size={18} />,
  urban: <Building2 size={18} />,
  lakefront: <Waves size={18} />,
  tropical: <Palmtree size={18} />,
};

export function CategoryStrip({
  activeCategory,
  sortBy,
  modalFilterCount,
  chips,
  resultsCount,
  onSelectCategory,
  onChangeSort,
  onOpenFilters,
  onRemoveChip,
  onClearAll,
}: CategoryStripProps) {
  return (
    <div className="category-strip-section" id="listings-anchor">
      <div className="container">
        <div className="category-toolbar">
          <div className="category-tabs" role="tablist" aria-label="Property categories">
            {CATEGORIES.map((cat) => {
              const selected = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`category-tab ${selected ? 'is-active' : ''}`}
                  onClick={() => onSelectCategory(cat.id)}
                >
                  <span className="category-tab-icon" aria-hidden="true">
                    {CATEGORY_ICONS[cat.id]}
                  </span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="toolbar-controls">
            <label className="sort-select-wrap" aria-label="Sort listings">
              <span className="sr-only">Sort listings</span>
              <select
                value={sortBy}
                onChange={(e) => onChangeSort(e.target.value as SortOption)}
                className="sort-select"
              >
                <option value="recommended">Recommended</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="rating_desc">Highest rated</option>
              </select>
            </label>

            <button
              type="button"
              className={`btn btn-secondary filter-trigger-btn ${modalFilterCount > 0 ? 'has-filters' : ''}`}
              onClick={onOpenFilters}
              aria-label="Open filters"
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span>Filters</span>
              {modalFilterCount > 0 && (
                <span className="filter-count-badge">{modalFilterCount}</span>
              )}
            </button>
          </div>
        </div>

        <div className="results-meta-row">
          <p className="results-count" aria-live="polite">
            <strong>{resultsCount}</strong>{' '}
            {resultsCount === 1 ? 'architectural stay' : 'architectural stays'} available
          </p>

          {chips.length > 0 && (
            <div className="active-chips-bar" aria-label="Active filters">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  className="filter-chip"
                  onClick={() => onRemoveChip(chip)}
                  aria-label={`Remove filter ${chip.label}`}
                >
                  <span>{chip.label}</span>
                  <X size={13} aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                className="clear-all-link"
                onClick={onClearAll}
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
