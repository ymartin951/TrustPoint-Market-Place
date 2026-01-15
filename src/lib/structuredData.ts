import { SITE_URL } from './seo';
import { WHATSAPP_SUPPORT_NUMBER } from '../config/features';

export function getOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'TrustPoint',
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description: 'TrustPoint is a trusted marketplace to buy and sell safely in Ghana.',
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: WHATSAPP_SUPPORT_NUMBER,
      contactType: 'Customer Support',
      areaServed: 'GH',
      availableLanguage: ['English'],
    },
  };
}

export function getProductSchema(listing: {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  condition: string;
  category: string;
  city_town?: string;
  region?: string;
  user?: {
    full_name: string;
  };
}) {
  const location = listing.city_town || listing.region || 'Ghana';
  const url = `${SITE_URL}/listing/${listing.id}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: listing.title,
    description: listing.description,
    image: listing.images.map((img) => img),
    offers: {
      '@type': 'Offer',
      url: url,
      priceCurrency: 'GHS',
      price: listing.price,
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Person',
        name: listing.user?.full_name || 'Seller',
      },
    },
    category: listing.category,
    itemCondition: `https://schema.org/${getConditionSchema(listing.condition)}`,
  };
}

function getConditionSchema(condition: string): string {
  const conditionMap: Record<string, string> = {
    'new': 'NewCondition',
    'like-new': 'NewCondition',
    'good': 'UsedCondition',
    'fair': 'UsedCondition',
  };
  return conditionMap[condition] || 'UsedCondition';
}

export function getBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.url}`,
    })),
  };
}
