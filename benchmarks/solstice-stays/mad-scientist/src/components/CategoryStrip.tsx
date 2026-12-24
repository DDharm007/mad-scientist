import React from 'react';
import {
  Building2,
  Compass,
  Grid2x2,
  Mountain,
  Palmtree,
  SlidersHorizontal,
  Trees,
  Waves,
  Wheat,
} from 'lucide-react';
import { ALL_CATEGORIES } from '../data/amenities';
import type { PropertyCategory, SortOption } from '../types';

const CATEGORY_ICONS: Record<PropertyCategory | 'All', React.ReactNode> = {
  All: <Grid2x2 size={18} aria-hidden="true" />,
  Coastal: <Waves size={18} aria-hidden="true" />,
  Cabins: <Trees size={18} aria-hidden="true" />,
  Design: <Compass size={18} aria-hidden="true" />,
  Alpine: <Mountain size={18} aria-hidden="true" />,
  Countryside: <Wheat size={18} aria-hidden="true" />,
  Urban: <Building2 size={18} aria-hidden="true" />,
  Lakefront: <Waves size={18} aria-hidden="true" />,
  Tropical: <Palmtree size={18} aria-hidden="true" />,
};

interface CategoryStripProps {
  activeCategory: PropertyCategory | 'All';
  sortBy: SortOption;
  advancedFilterCount: number;
  onSelectCategory: (category: PropertyCategory | 'All') => void;
  onChangeSort: (sort: SortOption) => void;
  onOpenFilters: () => void;
}

export const CategoryStrip: React.FC<CategoryStripProps> = ({
  activeCategory,
  sortBy,
  advancedFilterCount,
  onSelectCategory,
  onChangeSort,
  onOpenFilters,
}) => {
  return (
    <div className="category-bar">
      <div className="container category-bar__inner">
        <div className="category-tabs" role="tablist" aria-label="Property categories">
          {ALL_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`category-tab ${isSelected ? 'is-active' : ''}`}
                onClick={() => onSelectCategory(category)}
              >
                {CATEGORY_ICONS[category]}
                <span>{category}</span>
              </button>
            );
          })}
        </div>

        <div className="category-bar__controls">
          <div className="sort-select-wrap">
            <label htmlFor="sort-stays" className="sr-only">
              Sort listings
            </label>
            <select
              id="sort-stays"
              value={sortBy}
              onChange={(e) => onChangeSort(e.target.value as SortOption)}
              className="sort-select"
            >
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating-desc">Highest rated</option>
            </select>
          </div>

          <button
            type="button"
            className={`btn btn--secondary btn--sm filter-btn ${advancedFilterCount > 0 ? 'has-filters' : ''}`}
            onClick={onOpenFilters}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>Filters</span>
            {advancedFilterCount > 0 && (
              <span className="filter-btn__count" aria-label={`${advancedFilterCount} active filters`}>
                {advancedFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
