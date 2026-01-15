import { useState, useEffect, useRef } from 'react';
import { Search as SearchIcon, SlidersHorizontal, Filter } from 'lucide-react';
import { ListingCard } from '../components/ListingCard';
import { FilterDrawer } from '../components/FilterDrawer';
import { CategorySidebar } from '../components/CategorySidebar';
import { CategoryDrawer } from '../components/CategoryDrawer';
import { supabase } from '../lib/supabase';
import { Listing } from '../types';
import { SEO } from '../components/SEO';
import { buildTitle, getCategoryMeta } from '../lib/seo';

export function Search() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    region: '',
    minPrice: '',
    maxPrice: '',
    condition: '',
    verifiedImportersOnly: false,
    verifiedSellersOnly: false,
    alreadyInGhanaOnly: false,
  });
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [showCategoryDrawer, setShowCategoryDrawer] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [verifiedImportersOnly, setVerifiedImportersOnly] = useState(false);
  const [verifiedSellersOnly, setVerifiedSellersOnly] = useState(false);
  const [alreadyInGhanaOnly, setAlreadyInGhanaOnly] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scrollPositionRef = useRef<number>(0);
  const isFilterChangeRef = useRef<boolean>(false);
  const lastScrollYRef = useRef<number>(0);
  const filterClickTimeRef = useRef<number>(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) {
      setSearchQuery(decodeURIComponent(q));
    }

    // TEMPORARY DEBUG: Set scroll restoration to manual
    const originalScrollRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';

    // TEMPORARY DEBUG: Scroll listener
    const handleScroll = () => {
      const currentY = window.scrollY;
      const lastY = lastScrollYRef.current;
      const timeSinceClick = Date.now() - filterClickTimeRef.current;

      if (timeSinceClick < 500 && Math.abs(currentY - lastY) > 300) {
        console.log('🔴 SCROLL JUMP DETECTED!');
        console.log('  Previous Y:', lastY);
        console.log('  Current Y:', currentY);
        console.log('  Jump:', currentY - lastY);
        console.log('  Time since filter click:', timeSinceClick + 'ms');
        console.log('  URL:', location.href);
        console.log('  Hash:', location.hash);
        console.log('  Active element:', document.activeElement?.tagName, document.activeElement?.id, document.activeElement?.className);
        console.log('  Stack trace:', new Error().stack);
      }

      lastScrollYRef.current = currentY;
    };

    // TEMPORARY DEBUG: Hash change listener
    const handleHashChange = () => {
      console.log('🔴 HASH CHANGED:', location.hash);
    };

    // TEMPORARY DEBUG: Form submit listener
    const handleSubmit = (e: Event) => {
      console.log('🔴 FORM SUBMIT DETECTED:', e.target);
    };

    // TEMPORARY DEBUG: Click capture
    const handleClickCapture = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('input[type="checkbox"]') || target.closest('label')) {
        console.log('🟢 FILTER CLICK:', target.tagName, target.textContent?.trim());
        filterClickTimeRef.current = Date.now();
        lastScrollYRef.current = window.scrollY;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('hashchange', handleHashChange);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('click', handleClickCapture, true);

    return () => {
      history.scrollRestoration = originalScrollRestoration;
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('hashchange', handleHashChange);
      document.removeEventListener('submit', handleSubmit);
      document.removeEventListener('click', handleClickCapture, true);
    };
  }, []);

  useEffect(() => {
    fetchListings();
  }, [searchQuery, filters, selectedCategory, verifiedImportersOnly, verifiedSellersOnly, alreadyInGhanaOnly]);

  useEffect(() => {
    if (isFilterChangeRef.current) {
      const savedScroll = scrollPositionRef.current;
      const lockedY = savedScroll;

      // Immediate check
      if (window.scrollY !== lockedY) {
        console.log('🟡 RESTORING SCROLL (immediate):', window.scrollY, '→', lockedY);
        window.scrollTo({ top: lockedY, left: 0, behavior: 'auto' });
      }

      // Check again after micro task
      setTimeout(() => {
        if (window.scrollY !== lockedY && Math.abs(window.scrollY - lockedY) > 100) {
          console.log('🟡 RESTORING SCROLL (setTimeout 0):', window.scrollY, '→', lockedY);
          window.scrollTo({ top: lockedY, left: 0, behavior: 'auto' });
        }
      }, 0);

      // Check again after animation frames
      requestAnimationFrame(() => {
        if (window.scrollY !== lockedY && Math.abs(window.scrollY - lockedY) > 100) {
          console.log('🟡 RESTORING SCROLL (RAF 1):', window.scrollY, '→', lockedY);
          window.scrollTo({ top: lockedY, left: 0, behavior: 'auto' });
        }

        requestAnimationFrame(() => {
          if (window.scrollY !== lockedY && Math.abs(window.scrollY - lockedY) > 100) {
            console.log('🟡 RESTORING SCROLL (RAF 2):', window.scrollY, '→', lockedY);
            window.scrollTo({ top: lockedY, left: 0, behavior: 'auto' });
          }

          // Final check after a small delay
          setTimeout(() => {
            if (window.scrollY !== lockedY && Math.abs(window.scrollY - lockedY) > 100) {
              console.log('🟡 RESTORING SCROLL (final):', window.scrollY, '→', lockedY);
              window.scrollTo({ top: lockedY, left: 0, behavior: 'auto' });
            }
            isFilterChangeRef.current = false;
          }, 100);
        });
      });
    }
  }, [verifiedImportersOnly, verifiedSellersOnly, alreadyInGhanaOnly]);

  const handleVerifiedImportersChange = (checked: boolean) => {
    console.log('🟢 handleVerifiedImportersChange called, current scroll:', window.scrollY);
    scrollPositionRef.current = window.scrollY;
    isFilterChangeRef.current = true;
    setVerifiedImportersOnly(checked);
  };

  const handleVerifiedSellersChange = (checked: boolean) => {
    console.log('🟢 handleVerifiedSellersChange called, current scroll:', window.scrollY);
    scrollPositionRef.current = window.scrollY;
    isFilterChangeRef.current = true;
    setVerifiedSellersOnly(checked);
  };

  const handleAlreadyInGhanaChange = (checked: boolean) => {
    console.log('🟢 handleAlreadyInGhanaChange called, current scroll:', window.scrollY);
    scrollPositionRef.current = window.scrollY;
    isFilterChangeRef.current = true;
    setAlreadyInGhanaOnly(checked);
  };

  const fetchListings = async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('listings')
        .select(`
          id,
          user_id,
          title,
          price_ghs,
          category,
          condition,
          region,
          city_town,
          status,
          is_already_in_ghana,
          created_at,
          seller:users!listings_user_id_fkey!inner(
            id,
            full_name,
            is_verified_importer,
            is_verified_seller
          )
        `)
        .in('status', ['approved', 'active', 'sold'])
        .eq('is_hidden', false)
        .eq('is_removed', false)
        .order('created_at', { ascending: false })
        .limit(50);

      if (searchQuery) {
        query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);
      }

      if (selectedCategory !== 'All') {
        query = query.eq('category', selectedCategory);
      } else if (filters.category) {
        query = query.eq('category', filters.category);
      }

      if (filters.region) {
        query = query.eq('region', filters.region);
      }

      if (filters.condition) {
        query = query.eq('condition', filters.condition);
      }

      if (filters.minPrice) {
        query = query.gte('price_ghs', parseFloat(filters.minPrice));
      }

      if (filters.maxPrice) {
        query = query.lte('price_ghs', parseFloat(filters.maxPrice));
      }

      if (verifiedImportersOnly || filters.verifiedImportersOnly) {
        query = query.eq('user.is_verified_importer', true);
      }

      if (verifiedSellersOnly || filters.verifiedSellersOnly) {
        query = query.eq('user.is_verified_seller', true);
      }

      if (alreadyInGhanaOnly || filters.alreadyInGhanaOnly) {
        query = query.eq('is_already_in_ghana', true);
      }

      const { data: listingsData, error: listingsError } = await query;

      if (listingsError) {
        console.error('Error fetching listings:', listingsError);
        throw listingsError;
      }

      console.log('Search listings fetched:', listingsData?.length || 0);

      const { data: imagesData, error: imagesError } = await supabase
        .from('listing_images')
        .select('*');

      if (imagesError) {
        console.error('Error fetching images:', imagesError);
        throw imagesError;
      }

      const listingsWithImages = (listingsData || []).map(listing => {
        const listingImages = (imagesData || [])
          .filter(img => img.listing_id === listing.id)
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map(img => img.image_url);

        return {
          ...listing,
          price: Number(listing.price_ghs) || 0,
          images: listingImages,
        };
      });

      console.log('Search listings with images:', listingsWithImages.length);
      setListings(listingsWithImages);
      setError(null);
    } catch (err: any) {
      console.error('Failed to load listings:', err);
      setError(err.message || 'Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setVerifiedImportersOnly(false);
    setVerifiedSellersOnly(false);
    setAlreadyInGhanaOnly(false);
    setFilters({
      category: '',
      region: '',
      minPrice: '',
      maxPrice: '',
      condition: '',
      verifiedImportersOnly: false,
      verifiedSellersOnly: false,
      alreadyInGhanaOnly: false,
    });
  };

  const hasActiveFilters = Object.values(filters).some((v) => v) || selectedCategory !== 'All' || verifiedImportersOnly || verifiedSellersOnly || alreadyInGhanaOnly;

  const seoTitle = searchQuery
    ? buildTitle(`Search results for "${searchQuery}"`)
    : selectedCategory !== 'All'
    ? getCategoryMeta(selectedCategory).title
    : buildTitle('Search Listings');

  const seoDescription = searchQuery
    ? `Find ${searchQuery} for sale in Ghana on TrustPoint. Browse listings and contact sellers directly.`
    : selectedCategory !== 'All'
    ? getCategoryMeta(selectedCategory).description
    : 'Search and browse listings on TrustPoint Ghana. Find great deals near you.';

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title={seoTitle}
        description={seoDescription}
        canonical="/search"
        noindex={searchQuery.length > 0}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowCategoryDrawer(true)}
            className="md:hidden flex items-center justify-center space-x-2 px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            <Filter className="h-5 w-5" />
            <span>Category</span>
          </button>
          <button
            type="button"
            onClick={() => setShowFilterDrawer(true)}
            className="flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            <SlidersHorizontal className="h-5 w-5" />
            <span className="hidden sm:inline">More Filters</span>
            <span className="sm:hidden">Filters</span>
          </button>
        </div>

        <div className="flex gap-6">
          <CategorySidebar
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
            verifiedImportersOnly={verifiedImportersOnly}
            onVerifiedFilterChange={handleVerifiedImportersChange}
            verifiedSellersOnly={verifiedSellersOnly}
            onVerifiedSellersFilterChange={handleVerifiedSellersChange}
            alreadyInGhanaOnly={alreadyInGhanaOnly}
            onAlreadyInGhanaFilterChange={handleAlreadyInGhanaChange}
          />

          <div className="flex-1">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-gray-500">Searching listings...</div>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-12">
                <p className="text-red-600 mb-4">{error}</p>
                <button
                  type="button"
                  onClick={fetchListings}
                  className="text-brand-gold-500 hover:text-brand-teal-700 font-medium"
                >
                  Try again
                </button>
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    {listings.length} {listings.length === 1 ? 'listing' : 'listings'} found
                    {selectedCategory !== 'All' && ` in ${selectedCategory}`}
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      Clear all filters
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                  {listings.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} variant="feed" />
                  ))}
                </div>

                {listings.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-gray-500 text-lg mb-4">No listings found</p>
                    <button type="button" onClick={clearFilters} className="text-brand-gold-500 hover:text-brand-teal-700 font-medium text-sm">
                      Clear filters to see all listings
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <CategoryDrawer
        isOpen={showCategoryDrawer}
        onClose={() => setShowCategoryDrawer(false)}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
        verifiedImportersOnly={verifiedImportersOnly}
        onVerifiedFilterChange={handleVerifiedImportersChange}
        verifiedSellersOnly={verifiedSellersOnly}
        onVerifiedSellersFilterChange={handleVerifiedSellersChange}
        alreadyInGhanaOnly={alreadyInGhanaOnly}
        onAlreadyInGhanaFilterChange={handleAlreadyInGhanaChange}
      />

      <FilterDrawer
        isOpen={showFilterDrawer}
        onClose={() => setShowFilterDrawer(false)}
        filters={filters}
        onFilterChange={setFilters}
        onClearFilters={clearFilters}
      />
    </div>
  );
}
