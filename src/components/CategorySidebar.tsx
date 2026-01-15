import { useEffect, useState } from 'react';
import { BadgeCheck, Info, Package, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Tooltip } from './Tooltip';

interface CategorySidebarProps {
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
  verifiedImportersOnly?: boolean;
  onVerifiedFilterChange?: (checked: boolean) => void;
  verifiedSellersOnly?: boolean;
  onVerifiedSellersFilterChange?: (checked: boolean) => void;
  alreadyInGhanaOnly?: boolean;
  onAlreadyInGhanaFilterChange?: (checked: boolean) => void;
}

export function CategorySidebar({
  selectedCategory,
  onCategorySelect,
  verifiedImportersOnly = false,
  onVerifiedFilterChange,
  verifiedSellersOnly = false,
  onVerifiedSellersFilterChange,
  alreadyInGhanaOnly = false,
  onAlreadyInGhanaFilterChange
}: CategorySidebarProps) {
  const [categories, setCategories] = useState<Array<{ name: string; count: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('listings')
        .select('category')
        .in('status', ['approved', 'active', 'sold']);

      if (error) throw error;

      const categoryCounts = (data || []).reduce((acc: Record<string, number>, listing) => {
        const category = listing.category;
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {});

      const categoryList = Object.entries(categoryCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name));

      const totalCount = categoryList.reduce((sum, cat) => sum + cat.count, 0);
      setCategories([{ name: 'All', count: totalCount }, ...categoryList]);
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (category: string) => {
    onCategorySelect(category);
  };

  if (loading) {
    return (
      <div className="hidden md:block w-64 bg-white rounded-lg shadow sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Categories</h3>
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-8 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="hidden md:block w-64 bg-white rounded-lg shadow sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Categories</h3>

        <nav className="space-y-1 mb-4">
          {categories.map((category) => (
            <button
              key={category.name}
              type="button"
              onClick={() => handleCategoryClick(category.name)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition ${
                selectedCategory === category.name
                  ? 'bg-brand-teal-100 text-brand-teal-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span>{category.name}</span>
              <span className={`text-xs ${
                selectedCategory === category.name ? 'text-brand-gold-500' : 'text-gray-500'
              }`}>
                {category.count}
              </span>
            </button>
          ))}
        </nav>

        {(onVerifiedFilterChange || onVerifiedSellersFilterChange || onAlreadyInGhanaFilterChange) && (
          <div className="pt-4 border-t border-gray-200">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Filters</h4>
            <div className="space-y-3">
              {(onVerifiedFilterChange || onVerifiedSellersFilterChange) && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-gray-600">Seller Verification</span>
                    <Tooltip content="Filter by verified sellers. Importers have business verification, while sellers have identity verification." position="right">
                      <Info className="h-3.5 w-3.5 text-gray-400 cursor-help" />
                    </Tooltip>
                  </div>
                  <div className="space-y-2">
                    {onVerifiedFilterChange && (
                      <label
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onVerifiedFilterChange(!verifiedImportersOnly);
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={verifiedImportersOnly}
                          onChange={() => {}}
                          className="rounded border-gray-300 text-brand-gold-500 focus:ring-brand-gold-500 pointer-events-none"
                        />
                        <span className="flex items-center gap-1 text-sm text-gray-700">
                          <BadgeCheck className="h-4 w-4 text-brand-gold-500" />
                          <span>Verified Importers</span>
                        </span>
                      </label>
                    )}
                    {onVerifiedSellersFilterChange && (
                      <label
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onVerifiedSellersFilterChange(!verifiedSellersOnly);
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={verifiedSellersOnly}
                          onChange={() => {}}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 pointer-events-none"
                        />
                        <span className="flex items-center gap-1 text-sm text-gray-700">
                          <ShieldCheck className="h-4 w-4 text-blue-600" />
                          <span>Verified Sellers</span>
                        </span>
                      </label>
                    )}
                  </div>
                </div>
              )}
              {onAlreadyInGhanaFilterChange && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-gray-600">Availability</span>
                    <Tooltip content="Show only items that are already physically available in Ghana. No international shipping needed." position="right">
                      <Info className="h-3.5 w-3.5 text-gray-400 cursor-help" />
                    </Tooltip>
                  </div>
                  <label
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onAlreadyInGhanaFilterChange(!alreadyInGhanaOnly);
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={alreadyInGhanaOnly}
                      onChange={() => {}}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 pointer-events-none"
                    />
                    <span className="flex items-center gap-1 text-sm text-gray-700">
                      <Package className="h-4 w-4 text-blue-600" />
                      <span>Already in Ghana</span>
                    </span>
                  </label>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
