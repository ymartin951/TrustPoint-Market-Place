import { X, ChevronUp, BadgeCheck, Info, Package, Shield } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES, GHANA_REGIONS, CONDITIONS } from '../types';
import { Tooltip } from './Tooltip';

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: {
    category: string;
    region: string;
    minPrice: string;
    maxPrice: string;
    condition: string;
    verifiedImportersOnly?: boolean;
    verifiedSellersOnly?: boolean;
    alreadyInGhanaOnly?: boolean;
  };
  onFilterChange: (filters: any) => void;
  onClearFilters: () => void;
}

export function FilterDrawer({
  isOpen,
  onClose,
  filters,
  onFilterChange,
  onClearFilters,
}: FilterDrawerProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const handleChange = (key: string, value: string) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = Object.values(filters).some((v) => v);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-lg z-50 md:hidden max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b flex items-center justify-between p-4">
          <h3 className="font-semibold text-lg">Filters</h3>
          <button type="button" onClick={onClose} className="p-1">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="border rounded-lg">
            <button
              type="button"
              onClick={() => setExpanded(expanded === 'category' ? null : 'category')}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50"
            >
              <span className="font-medium">Category</span>
              <ChevronUp className={`h-5 w-5 transition ${expanded === 'category' ? '' : 'rotate-180'}`} />
            </button>
            {expanded === 'category' && (
              <div className="border-t p-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleChange('category', '')}
                  className={`p-2 rounded text-sm ${!filters.category ? 'bg-brand-teal-100 text-brand-teal-700' : 'bg-gray-100'}`}
                >
                  All
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleChange('category', cat)}
                    className={`p-2 rounded text-sm text-left ${filters.category === cat ? 'bg-brand-teal-100 text-brand-teal-700' : 'bg-gray-100'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border rounded-lg">
            <button
              type="button"
              onClick={() => setExpanded(expanded === 'region' ? null : 'region')}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50"
            >
              <span className="font-medium">Region</span>
              <ChevronUp className={`h-5 w-5 transition ${expanded === 'region' ? '' : 'rotate-180'}`} />
            </button>
            {expanded === 'region' && (
              <div className="border-t p-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleChange('region', '')}
                  className={`p-2 rounded text-sm ${!filters.region ? 'bg-brand-teal-100 text-brand-teal-700' : 'bg-gray-100'}`}
                >
                  All
                </button>
                {GHANA_REGIONS.map((region) => (
                  <button
                    key={region}
                    type="button"
                    onClick={() => handleChange('region', region)}
                    className={`p-2 rounded text-sm text-left ${filters.region === region ? 'bg-brand-teal-100 text-brand-teal-700' : 'bg-gray-100'}`}
                  >
                    {region}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border rounded-lg">
            <button
              type="button"
              onClick={() => setExpanded(expanded === 'condition' ? null : 'condition')}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50"
            >
              <span className="font-medium">Condition</span>
              <ChevronUp className={`h-5 w-5 transition ${expanded === 'condition' ? '' : 'rotate-180'}`} />
            </button>
            {expanded === 'condition' && (
              <div className="border-t p-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleChange('condition', '')}
                  className={`p-2 rounded text-sm ${!filters.condition ? 'bg-brand-teal-100 text-brand-teal-700' : 'bg-gray-100'}`}
                >
                  All
                </button>
                {CONDITIONS.map((cond) => (
                  <button
                    key={cond.value}
                    type="button"
                    onClick={() => handleChange('condition', cond.value)}
                    className={`p-2 rounded text-sm text-left ${filters.condition === cond.value ? 'bg-brand-teal-100 text-brand-teal-700' : 'bg-gray-100'}`}
                  >
                    {cond.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border rounded-lg p-4">
            <button
              type="button"
              onClick={() => setExpanded(expanded === 'price' ? null : 'price')}
              className="w-full flex items-center justify-between hover:bg-gray-50"
            >
              <span className="font-medium">Price Range</span>
              <ChevronUp className={`h-5 w-5 transition ${expanded === 'price' ? '' : 'rotate-180'}`} />
            </button>
            {expanded === 'price' && (
              <div className="border-t pt-4 mt-4 space-y-3">
                <input
                  type="number"
                  placeholder="Min Price"
                  value={filters.minPrice}
                  onChange={(e) => handleChange('minPrice', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                />
                <input
                  type="number"
                  placeholder="Max Price"
                  value={filters.maxPrice}
                  onChange={(e) => handleChange('maxPrice', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                />
              </div>
            )}
          </div>

          <div className="border rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Additional Filters</h4>
            <div className="space-y-3">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-gray-600">Seller Type</span>
                  <Tooltip content="Filter by verified sellers and importers who have been reviewed by our team." position="top">
                    <Info className="h-3.5 w-3.5 text-gray-400 cursor-help" />
                  </Tooltip>
                </div>
                <div className="space-y-2">
                  <label
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleChange('verifiedImportersOnly', !filters.verifiedImportersOnly);
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={filters.verifiedImportersOnly || false}
                      onChange={() => {}}
                      className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-500 w-5 h-5 pointer-events-none"
                    />
                    <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <BadgeCheck className="h-5 w-5 text-yellow-500" />
                      <span>Verified Importers</span>
                    </span>
                  </label>
                  <label
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleChange('verifiedSellersOnly', !filters.verifiedSellersOnly);
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={filters.verifiedSellersOnly || false}
                      onChange={() => {}}
                      className="rounded border-gray-300 text-brand-gold-500 focus:ring-brand-gold-500 w-5 h-5 pointer-events-none"
                    />
                    <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Shield className="h-5 w-5 text-brand-gold-500" />
                      <span>Verified Sellers</span>
                    </span>
                  </label>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-gray-600">Availability</span>
                  <Tooltip content="Show only items that are already physically available in Ghana. No international shipping needed." position="top">
                    <Info className="h-3.5 w-3.5 text-gray-400 cursor-help" />
                  </Tooltip>
                </div>
                <label
                  className="flex items-center gap-3 cursor-pointer"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleChange('alreadyInGhanaOnly', !filters.alreadyInGhanaOnly);
                  }}
                >
                  <input
                    type="checkbox"
                    checked={filters.alreadyInGhanaOnly || false}
                    onChange={() => {}}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-5 h-5 pointer-events-none"
                  />
                  <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Package className="h-5 w-5 text-blue-600" />
                    <span>Already in Ghana</span>
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4 sticky bottom-0 bg-white">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-brand-gold-500 text-white rounded-lg hover:bg-brand-gold-600"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
