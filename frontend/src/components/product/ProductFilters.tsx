import FilterGroup from '@/components/catalog/FilterGroup';
import Icon from '@/components/ui/Icon';
import { PRICE_BANDS } from '@/lib/catalog/product';

interface ProductFiltersProps {
  /** Shown only when the list has more than one category (e.g. Gifts, Shop All). */
  categoryOptions?: { value: string; label: string }[];
  categories?: string[];
  onToggleCategory?: (category: string) => void;
  metalOptions: string[];
  metals: string[];
  prices: string[];
  onToggleMetal: (metal: string) => void;
  onTogglePrice: (bandId: string) => void;
  onClear: () => void;
  /** Phone: the filters fill the screen, with a button that shows how many pieces match. */
  onClose: () => void;
  result: string;
  /** Hide the metal group on single-metal pages (e.g. /diamond-gold). */
  showMetal?: boolean;
}

export default function ProductFilters({
  categoryOptions = [],
  categories = [],
  onToggleCategory = () => {},
  metalOptions,
  metals,
  prices,
  onToggleMetal,
  onTogglePrice,
  onClear,
  onClose,
  result,
  showMetal = true,
}: ProductFiltersProps) {
  const activeCount = categories.length + metals.length + prices.length;
  return (
    <aside className="plp__filters" aria-label="Filters">
      <div className="plp__filters-head">
        <p className="title-text">Filters</p>
        <button type="button" onClick={onClose} aria-label="Close filters"><Icon name="close" /></button>
      </div>
      {categoryOptions.length > 1 && (
        <FilterGroup legend="Category" options={categoryOptions} selected={categories} onToggle={onToggleCategory} />
      )}
      {showMetal && metalOptions.length > 0 && (
        <FilterGroup legend="Metal" options={metalOptions.map((m) => ({ value: m, label: m }))} selected={metals} onToggle={onToggleMetal} />
      )}
      <FilterGroup legend="Price" options={PRICE_BANDS.map((b) => ({ value: b.id, label: b.label }))} selected={prices} onToggle={onTogglePrice} />
      {activeCount > 0 && (
        <button className="link-underline" onClick={onClear}>
          Clear all
        </button>
      )}
      <div className="plp__filters-foot">
        <button type="button" className="btn btn--block" onClick={onClose}>Show {result}</button>
      </div>
    </aside>
  );
}
