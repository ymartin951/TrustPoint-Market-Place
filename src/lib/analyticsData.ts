import { supabase } from './supabase';

export interface AnalyticsSummary {
  totalEvents: number;
  listingViews: number;
  contactClicks: number;
  newListings: number;
  reports: number;
  whatsappClicks: number;
}

export interface TrendDataPoint {
  date: string;
  count: number;
}

export interface TopItem {
  name: string;
  views: number;
  contacts: number;
  reports?: number;
}

export interface TopListing {
  listing_id: string;
  title: string;
  views: number;
  contacts: number;
  reports: number;
}

export async function getAnalyticsSummary(
  fromDate: string,
  toDate: string
): Promise<AnalyticsSummary> {
  const { data, error } = await supabase
    .from('event_analytics')
    .select('event_name')
    .gte('event_time', fromDate)
    .lte('event_time', toDate);

  if (error) {
    console.error('Error fetching analytics summary:', error);
    return {
      totalEvents: 0,
      listingViews: 0,
      contactClicks: 0,
      newListings: 0,
      reports: 0,
      whatsappClicks: 0,
    };
  }

  const summary: AnalyticsSummary = {
    totalEvents: data.length,
    listingViews: 0,
    contactClicks: 0,
    newListings: 0,
    reports: 0,
    whatsappClicks: 0,
  };

  data.forEach(event => {
    switch (event.event_name) {
      case 'listing_view':
        summary.listingViews++;
        break;
      case 'contact_seller_click':
        summary.contactClicks++;
        break;
      case 'listing_create':
        summary.newListings++;
        break;
      case 'report_listing':
        summary.reports++;
        break;
      case 'whatsapp_support_click':
        summary.whatsappClicks++;
        break;
    }
  });

  return summary;
}

export async function getTrendData(
  eventName: string,
  fromDate: string,
  toDate: string
): Promise<TrendDataPoint[]> {
  const { data, error } = await supabase.rpc('get_analytics_trend', {
    p_event_name: eventName,
    p_from_date: fromDate,
    p_to_date: toDate,
  });

  if (error) {
    console.error('Error fetching trend data:', error);

    const fallbackData = await supabase
      .from('event_analytics')
      .select('event_time')
      .eq('event_name', eventName)
      .gte('event_time', fromDate)
      .lte('event_time', toDate);

    if (fallbackData.error || !fallbackData.data) {
      return [];
    }

    const countsByDate = new Map<string, number>();
    fallbackData.data.forEach(event => {
      const date = new Date(event.event_time).toISOString().split('T')[0];
      countsByDate.set(date, (countsByDate.get(date) || 0) + 1);
    });

    return Array.from(countsByDate.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  return data || [];
}

export async function getTopCategories(
  fromDate: string,
  toDate: string
): Promise<TopItem[]> {
  const { data: viewData } = await supabase
    .from('event_analytics')
    .select('category')
    .eq('event_name', 'listing_view')
    .gte('event_time', fromDate)
    .lte('event_time', toDate)
    .not('category', 'is', null);

  const { data: contactData } = await supabase
    .from('event_analytics')
    .select('category')
    .eq('event_name', 'contact_seller_click')
    .gte('event_time', fromDate)
    .lte('event_time', toDate)
    .not('category', 'is', null);

  const { data: reportData } = await supabase
    .from('event_analytics')
    .select('category')
    .eq('event_name', 'report_listing')
    .gte('event_time', fromDate)
    .lte('event_time', toDate)
    .not('category', 'is', null);

  const categories = new Map<string, { views: number; contacts: number; reports: number }>();

  viewData?.forEach(item => {
    if (!item.category) return;
    const cat = categories.get(item.category) || { views: 0, contacts: 0, reports: 0 };
    cat.views++;
    categories.set(item.category, cat);
  });

  contactData?.forEach(item => {
    if (!item.category) return;
    const cat = categories.get(item.category) || { views: 0, contacts: 0, reports: 0 };
    cat.contacts++;
    categories.set(item.category, cat);
  });

  reportData?.forEach(item => {
    if (!item.category) return;
    const cat = categories.get(item.category) || { views: 0, contacts: 0, reports: 0 };
    cat.reports++;
    categories.set(item.category, cat);
  });

  return Array.from(categories.entries())
    .map(([name, stats]) => ({
      name,
      views: stats.views,
      contacts: stats.contacts,
      reports: stats.reports,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);
}

export async function getTopLocations(
  fromDate: string,
  toDate: string
): Promise<TopItem[]> {
  const { data: viewData } = await supabase
    .from('event_analytics')
    .select('location')
    .eq('event_name', 'listing_view')
    .gte('event_time', fromDate)
    .lte('event_time', toDate)
    .not('location', 'is', null);

  const { data: contactData } = await supabase
    .from('event_analytics')
    .select('location')
    .eq('event_name', 'contact_seller_click')
    .gte('event_time', fromDate)
    .lte('event_time', toDate)
    .not('location', 'is', null);

  const locations = new Map<string, { views: number; contacts: number }>();

  viewData?.forEach(item => {
    if (!item.location || item.location === 'unknown') return;
    const loc = locations.get(item.location) || { views: 0, contacts: 0 };
    loc.views++;
    locations.set(item.location, loc);
  });

  contactData?.forEach(item => {
    if (!item.location || item.location === 'unknown') return;
    const loc = locations.get(item.location) || { views: 0, contacts: 0 };
    loc.contacts++;
    locations.set(item.location, loc);
  });

  return Array.from(locations.entries())
    .map(([name, stats]) => ({
      name,
      views: stats.views,
      contacts: stats.contacts,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);
}

export async function getTopListings(
  fromDate: string,
  toDate: string
): Promise<TopListing[]> {
  const { data: viewData } = await supabase
    .from('event_analytics')
    .select('listing_id')
    .eq('event_name', 'listing_view')
    .gte('event_time', fromDate)
    .lte('event_time', toDate)
    .not('listing_id', 'is', null);

  const { data: contactData } = await supabase
    .from('event_analytics')
    .select('listing_id')
    .eq('event_name', 'contact_seller_click')
    .gte('event_time', fromDate)
    .lte('event_time', toDate)
    .not('listing_id', 'is', null);

  const { data: reportData } = await supabase
    .from('event_analytics')
    .select('listing_id')
    .eq('event_name', 'report_listing')
    .gte('event_time', fromDate)
    .lte('event_time', toDate)
    .not('listing_id', 'is', null);

  const listings = new Map<string, { views: number; contacts: number; reports: number }>();

  viewData?.forEach(item => {
    if (!item.listing_id) return;
    const listing = listings.get(item.listing_id) || { views: 0, contacts: 0, reports: 0 };
    listing.views++;
    listings.set(item.listing_id, listing);
  });

  contactData?.forEach(item => {
    if (!item.listing_id) return;
    const listing = listings.get(item.listing_id) || { views: 0, contacts: 0, reports: 0 };
    listing.contacts++;
    listings.set(item.listing_id, listing);
  });

  reportData?.forEach(item => {
    if (!item.listing_id) return;
    const listing = listings.get(item.listing_id) || { views: 0, contacts: 0, reports: 0 };
    listing.reports++;
    listings.set(item.listing_id, listing);
  });

  const listingIds = Array.from(listings.keys()).slice(0, 20);

  if (listingIds.length === 0) {
    return [];
  }

  const { data: listingDetails } = await supabase
    .from('listings')
    .select('id, title')
    .in('id', listingIds);

  const listingMap = new Map(
    listingDetails?.map(l => [l.id, l.title]) || []
  );

  return Array.from(listings.entries())
    .map(([listing_id, stats]) => ({
      listing_id,
      title: listingMap.get(listing_id) || 'Unknown Listing',
      views: stats.views,
      contacts: stats.contacts,
      reports: stats.reports,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);
}

export async function getWhatsAppSourceBreakdown(
  fromDate: string,
  toDate: string
): Promise<{ source: string; count: number }[]> {
  const { data } = await supabase
    .from('event_analytics')
    .select('source')
    .eq('event_name', 'whatsapp_support_click')
    .gte('event_time', fromDate)
    .lte('event_time', toDate)
    .not('source', 'is', null);

  const sources = new Map<string, number>();

  data?.forEach(item => {
    if (!item.source) return;
    sources.set(item.source, (sources.get(item.source) || 0) + 1);
  });

  return Array.from(sources.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);
}
