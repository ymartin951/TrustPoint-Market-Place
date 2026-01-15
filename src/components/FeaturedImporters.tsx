import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, Package, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface VerifiedImporter {
  id: string;
  full_name: string;
  verified_importer_at: string;
  listing_count: number;
}

export function FeaturedImporters() {
  const navigate = useNavigate();
  const [importers, setImporters] = useState<VerifiedImporter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVerifiedImporters();
  }, []);

  const fetchVerifiedImporters = async () => {
    try {
      setLoading(true);

      const { data: importersData, error: importersError } = await supabase
        .from('users')
        .select('id, full_name, verified_importer_at')
        .eq('is_verified_importer', true)
        .eq('importer_status', 'approved')
        .order('verified_importer_at', { ascending: false })
        .limit(6);

      if (importersError) throw importersError;

      const importersWithCounts = await Promise.all(
        (importersData || []).map(async (importer) => {
          const { count, error: countError } = await supabase
            .from('listings')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', importer.id)
            .in('status', ['approved', 'active']);

          if (countError) {
            console.error('Error counting listings:', countError);
            return { ...importer, listing_count: 0 };
          }

          return { ...importer, listing_count: count || 0 };
        })
      );

      setImporters(importersWithCounts.filter(i => i.listing_count > 0));
    } catch (err) {
      console.error('Error fetching verified importers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleImporterClick = (importerId: string) => {
    navigate(`/seller/${importerId}`);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <BadgeCheck className="h-6 w-6 text-brand-gold-500" />
          <h2 className="text-xl font-bold text-gray-900">Featured Verified Importers</h2>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex-shrink-0 w-64 h-32 bg-gray-200 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (importers.length === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-brand-teal-50 to-white rounded-lg shadow-sm border border-brand-teal-100 p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BadgeCheck className="h-6 w-6 text-brand-gold-500" />
          <h2 className="text-xl font-bold text-gray-900">Featured Verified Importers</h2>
        </div>
        <p className="text-xs text-gray-500 hidden sm:block">Trusted sellers approved by TrustPoint GH</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {importers.map((importer) => (
          <button
            key={importer.id}
            onClick={() => handleImporterClick(importer.id)}
            className="group bg-white border-2 border-brand-teal-100 hover:border-brand-gold-500 rounded-lg p-4 text-left transition-all hover:shadow-md"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900 group-hover:text-brand-teal-700 transition">
                    {importer.full_name}
                  </h3>
                  <BadgeCheck className="h-4 w-4 text-brand-gold-500 flex-shrink-0" />
                </div>
                <p className="text-xs text-gray-500">Verified Importer</p>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-brand-gold-600 transition flex-shrink-0" />
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Package className="h-4 w-4" />
              <span>
                {importer.listing_count} {importer.listing_count === 1 ? 'listing' : 'listings'}
              </span>
            </div>

            <div className="mt-3 pt-3 border-t border-gray-100">
              <span className="text-xs font-medium text-brand-teal-700 group-hover:text-brand-teal-700 transition">
                View Listings →
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
