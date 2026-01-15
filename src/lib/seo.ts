export const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://trustpoint.gh';

export const SEO_DEFAULTS = {
  title: 'TrustPoint – Buy, Sell, Save & Grow Safely',
  description: 'TrustPoint is a trust-powered ecosystem helping people trade, save money, and grow safely. Marketplace | Savings Club | TrustPoint Pay (Coming Soon).',
  siteName: 'TrustPoint',
  twitterHandle: '@trustpointgh',
};

export function buildTitle(pageTitle?: string): string {
  if (!pageTitle) return SEO_DEFAULTS.title;
  return `${pageTitle} | TrustPoint`;
}

export function buildDescription(description?: string): string {
  return description || SEO_DEFAULTS.description;
}

export function buildCanonical(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${cleanPath}`;
}

export function buildImageUrl(imagePath?: string): string {
  if (!imagePath) return `${SITE_URL}/og-default.jpg`;
  if (imagePath.startsWith('http')) return imagePath;
  return `${SITE_URL}${imagePath}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildListingSlug(title: string, location: string, id: string): string {
  const titleSlug = slugify(title);
  const locationSlug = slugify(location);
  const shortId = id.slice(0, 8);
  return `${titleSlug}-${locationSlug}-${shortId}`;
}

export function getCategoryMeta(category: string) {
  const categoryTitle = `${category} for Sale in Ghana`;
  const categoryDescription = `Browse ${category} listings across Ghana. Contact sellers and trade safely on TrustPoint.`;

  return {
    title: buildTitle(categoryTitle),
    description: categoryDescription,
  };
}

export function getListingMeta(listing: {
  title: string;
  description: string;
  city_town?: string;
  region?: string;
  images: string[];
  price: number;
  id: string;
}) {
  const location = listing.city_town || listing.region || 'Ghana';
  const title = `${listing.title} for Sale in ${location}`;
  const description = `Buy ${listing.title} in ${location}. GH₵ ${listing.price.toLocaleString()}. ${listing.description.slice(0, 100)}...`;
  const image = listing.images[0] || '';

  return {
    title: buildTitle(title),
    description,
    image: buildImageUrl(image),
  };
}
