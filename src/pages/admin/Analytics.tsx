import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Eye,
  MessageCircle,
  Plus,
  Flag,
  Phone,
  Calendar,
  Download,
  BarChart3,
  Users,
  Shield,
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import {
  getAnalyticsSummary,
  getTrendData,
  getTopCategories,
  getTopLocations,
  getTopListings,
  getWhatsAppSourceBreakdown,
  type AnalyticsSummary,
  type TrendDataPoint,
  type TopItem,
  type TopListing,
} from '../../lib/analyticsData';

type DateRange = 'today' | '7days' | '30days' | 'custom';

export default function Analytics() {
  const [dateRange, setDateRange] = useState<DateRange>('7days');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [loading, setLoading] = useState(true);

  const [summary, setSummary] = useState<AnalyticsSummary>({
    totalEvents: 0,
    listingViews: 0,
    contactClicks: 0,
    newListings: 0,
    reports: 0,
    whatsappClicks: 0,
  });

  const [listingViewTrend, setListingViewTrend] = useState<TrendDataPoint[]>([]);
  const [contactTrend, setContactTrend] = useState<TrendDataPoint[]>([]);
  const [topCategories, setTopCategories] = useState<TopItem[]>([]);
  const [topLocations, setTopLocations] = useState<TopItem[]>([]);
  const [topListings, setTopListings] = useState<TopListing[]>([]);
  const [whatsappSources, setWhatsappSources] = useState<{ source: string; count: number }[]>([]);

  const getDateRange = (): { from: string; to: string } => {
    const now = new Date();
    const to = now.toISOString();
    let from: Date;

    switch (dateRange) {
      case 'today':
        from = new Date(now.setHours(0, 0, 0, 0));
        break;
      case '7days':
        from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30days':
        from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'custom':
        if (customFrom && customTo) {
          return {
            from: new Date(customFrom).toISOString(),
            to: new Date(customTo + 'T23:59:59').toISOString(),
          };
        }
        from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      default:
        from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    return { from: from.toISOString(), to };
  };

  useEffect(() => {
    loadAnalytics();
  }, [dateRange, customFrom, customTo]);

  const loadAnalytics = async () => {
    setLoading(true);
    const { from, to } = getDateRange();

    try {
      const [summaryData, viewTrendData, contactTrendData, categoriesData, locationsData, listingsData, whatsappData] = await Promise.all([
        getAnalyticsSummary(from, to),
        getTrendData('listing_view', from, to),
        getTrendData('contact_seller_click', from, to),
        getTopCategories(from, to),
        getTopLocations(from, to),
        getTopListings(from, to),
        getWhatsAppSourceBreakdown(from, to),
      ]);

      setSummary(summaryData);
      setListingViewTrend(viewTrendData);
      setContactTrend(contactTrendData);
      setTopCategories(categoriesData);
      setTopLocations(locationsData);
      setTopListings(listingsData);
      setWhatsappSources(whatsappData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    const csvRows = [
      ['Metric', 'Value'],
      ['Total Events', summary.totalEvents],
      ['Listing Views', summary.listingViews],
      ['Contact Clicks', summary.contactClicks],
      ['New Listings', summary.newListings],
      ['Reports', summary.reports],
      ['WhatsApp Clicks', summary.whatsappClicks],
      [],
      ['Top Categories'],
      ['Category', 'Views', 'Contacts', 'Reports'],
      ...topCategories.map(c => [c.name, c.views, c.contacts, c.reports || 0]),
      [],
      ['Top Locations'],
      ['Location', 'Views', 'Contacts'],
      ...topLocations.map(l => [l.name, l.views, l.contacts]),
      [],
      ['Top Listings'],
      ['Listing ID', 'Title', 'Views', 'Contacts', 'Reports'],
      ...topListings.map(l => [l.listing_id, l.title, l.views, l.contacts, l.reports]),
    ];

    const csvContent = csvRows.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trustpoint-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const conversionRate = summary.listingViews > 0
    ? ((summary.contactClicks / summary.listingViews) * 100).toFixed(1)
    : '0.0';

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 className="h-7 w-7 text-brand-gold-500" />
              Analytics Dashboard
            </h1>
            <p className="text-gray-600 mt-1">Monitor marketplace performance and user behavior</p>
          </div>
          <button
            onClick={downloadCSV}
            className="inline-flex items-center gap-2 px-4 py-2 bg-brand-gold-500 text-white rounded-lg hover:bg-brand-gold-600 transition"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gray-400" />
              <span className="font-medium text-gray-700">Date Range:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setDateRange('today')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  dateRange === 'today'
                    ? 'bg-brand-gold-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Today
              </button>
              <button
                onClick={() => setDateRange('7days')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  dateRange === '7days'
                    ? 'bg-brand-gold-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Last 7 Days
              </button>
              <button
                onClick={() => setDateRange('30days')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  dateRange === '30days'
                    ? 'bg-brand-gold-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Last 30 Days
              </button>
              <button
                onClick={() => setDateRange('custom')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  dateRange === 'custom'
                    ? 'bg-brand-gold-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Custom
              </button>
            </div>
          </div>

          {dateRange === 'custom' && (
            <div className="mt-4 flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
                <input
                  type="date"
                  value={customFrom}
                  onChange={e => setCustomFrom(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
                <input
                  type="date"
                  value={customTo}
                  onChange={e => setCustomTo(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                />
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-brand-gold-500 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading analytics...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Events</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{summary.totalEvents.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Listing Views</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{summary.listingViews.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Eye className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Contact Clicks</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{summary.contactClicks.toLocaleString()}</p>
                    <p className="text-xs text-gray-500 mt-1">{conversionRate}% conversion</p>
                  </div>
                  <div className="w-12 h-12 bg-brand-gold-100 rounded-lg flex items-center justify-center">
                    <MessageCircle className="h-6 w-6 text-brand-gold-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">New Listings</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{summary.newListings.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Plus className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Reports</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{summary.reports.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <Flag className="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">WhatsApp Clicks</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{summary.whatsappClicks.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Phone className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-brand-gold-500" />
                  Listing Views Trend
                </h3>
                {listingViewTrend.length > 0 ? (
                  <div className="space-y-2">
                    {listingViewTrend.map((point, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{new Date(point.date).toLocaleDateString()}</span>
                        <span className="font-semibold text-gray-900">{point.count} views</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No data available</p>
                )}
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-brand-gold-500" />
                  Contact Clicks Trend
                </h3>
                {contactTrend.length > 0 ? (
                  <div className="space-y-2">
                    {contactTrend.map((point, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{new Date(point.date).toLocaleDateString()}</span>
                        <span className="font-semibold text-gray-900">{point.count} clicks</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No data available</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Top Categories</h3>
                {topCategories.length > 0 ? (
                  <div className="space-y-3">
                    {topCategories.map((category, index) => (
                      <div key={index} className="border-b border-gray-100 pb-3 last:border-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-gray-900">{category.name}</span>
                          <span className="text-sm text-gray-500">#{index + 1}</span>
                        </div>
                        <div className="flex gap-4 text-sm text-gray-600">
                          <span>{category.views} views</span>
                          <span>{category.contacts} contacts</span>
                          {category.reports && category.reports > 0 && (
                            <span className="text-red-600">{category.reports} reports</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No data available</p>
                )}
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Top Locations</h3>
                {topLocations.length > 0 ? (
                  <div className="space-y-3">
                    {topLocations.map((location, index) => (
                      <div key={index} className="border-b border-gray-100 pb-3 last:border-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-gray-900">{location.name}</span>
                          <span className="text-sm text-gray-500">#{index + 1}</span>
                        </div>
                        <div className="flex gap-4 text-sm text-gray-600">
                          <span>{location.views} views</span>
                          <span>{location.contacts} contacts</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No data available</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Top Listings</h3>
              {topListings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">#</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Listing</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Views</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Contacts</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Reports</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topListings.map((listing, index) => (
                        <tr key={listing.listing_id} className="border-b border-gray-100 last:border-0">
                          <td className="py-3 px-4 text-sm text-gray-600">{index + 1}</td>
                          <td className="py-3 px-4">
                            <Link
                              to={`/listing/${listing.listing_id}`}
                              className="text-brand-gold-600 hover:text-brand-gold-700 font-medium truncate block max-w-xs"
                            >
                              {listing.title}
                            </Link>
                          </td>
                          <td className="py-3 px-4 text-right text-sm text-gray-900 font-medium">
                            {listing.views}
                          </td>
                          <td className="py-3 px-4 text-right text-sm text-gray-900 font-medium">
                            {listing.contacts}
                          </td>
                          <td className="py-3 px-4 text-right text-sm">
                            {listing.reports > 0 ? (
                              <span className="text-red-600 font-medium">{listing.reports}</span>
                            ) : (
                              <span className="text-gray-400">0</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No data available</p>
              )}
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5 text-brand-gold-500" />
                WhatsApp Support - Source Breakdown
              </h3>
              {whatsappSources.length > 0 ? (
                <div className="space-y-3">
                  {whatsappSources.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-gray-700 capitalize">
                        {item.source.replace(/_/g, ' ')}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {item.count} clicks
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No data available</p>
              )}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
