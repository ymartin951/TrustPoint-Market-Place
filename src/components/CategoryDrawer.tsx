import { useEffect, useState } from 'react';
import { X, BadgeCheck, Info, Package, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Tooltip } from './Tooltip';

interface CategoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
  verifiedImportersOnly?: boolean;
  onVerifiedFilterChange?: (checked: boolean) => void;
  verifiedSellersOnly?: boolean;
  onVerifiedSellersFilterChange?: (checked: boolean) => void;
  alreadyInGhanaOnly?: boolean;
  onAlreadyInGhanaFilterChange?: (checked: boolean) => void;
}

export function CategoryDrawer({
  isOpen,
  onClose,
  selectedCategory,
  onCategorySelect,
  verifiedImportersOnly = false,
  onVerifiedFilterChange,
  verifiedSellersOnly = false,
  onVerifiedSellersFilterChange,
  alreadyInGhanaOnly = false,
  onAlreadyInGhanaFilterChange,
}: CategoryDrawerProps) {
  const [categories, setCategories] = useState<Array<{ name: string; count: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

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
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
        onClick={onClose}
      />
      <div className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-2xl shadow-lg max-h-[80vh] flex flex-col md:hidden">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Categories</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-gray-200 rounded animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {categories.map((category) => (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => handleCategoryClick(category.name)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition ${
                    selectedCategory === category.name
                      ? 'bg-brand-teal-100 text-brand-teal-700 font-medium'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span>{category.name}</span>
                  <span className={`text-sm ${
                    selectedCategory === category.name ? 'text-brand-gold-500' : 'text-gray-500'
                  }`}>
                    {category.count}
                  </span>
                </button>
              ))}
            </div>
          )}

          {(onVerifiedFilterChange || onVerifiedSellersFilterChange || onAlreadyInGhanaFilterChange) && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="px-4 mb-3">
                <h4 className="text-sm font-semibold text-gray-900">Filters</h4>
              </div>
              <div className="space-y-2">
                {(onVerifiedFilterChange || onVerifiedSellersFilterChange) && (
                  <div className="px-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-gray-600">Seller Verification</span>
                      <Tooltip content="Filter by verified sellers. Importers have business verification, while sellers have identity verification." position="top">
                        <Info className="h-3.5 w-3.5 text-gray-400 cursor-help" />
                      </Tooltip>
                    </div>
                    <div className="space-y-2">
                      {onVerifiedFilterChange && (
                        <label
                          className="flex items-center gap-3 cursor-pointer p-3 bg-gray-50 rounded-lg"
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
                            className="rounded border-gray-300 text-brand-gold-500 focus:ring-brand-gold-500 w-5 h-5 pointer-events-none"
                          />
                          <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                            <BadgeCheck className="h-5 w-5 text-brand-gold-500" />
                            <span>Verified Importers</span>
                          </span>
                        </label>
                      )}
                      {onVerifiedSellersFilterChange && (
                        <label
                          className="flex items-center gap-3 cursor-pointer p-3 bg-gray-50 rounded-lg"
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
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-5 h-5 pointer-events-none"
                          />
                          <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                            <ShieldCheck className="h-5 w-5 text-blue-600" />
                            <span>Verified Sellers</span>
                          </span>
                        </label>
                      )}
                    </div>
                  </div>
                )}
                {onAlreadyInGhanaFilterChange && (
                  <div className="px-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-gray-600">Availability</span>
                      <Tooltip content="Show only items that are already physically available in Ghana. No international shipping needed." position="top">
                        <Info className="h-3.5 w-3.5 text-gray-400 cursor-help" />
                      </Tooltip>
                    </div>
                    <label
                      className="flex items-center gap-3 cursor-pointer p-3 bg-gray-50 rounded-lg"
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
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-5 h-5 pointer-events-none"
                      />
                      <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <Package className="h-5 w-5 text-blue-600" />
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
    </>
  );
}
