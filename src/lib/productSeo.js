import { SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/seo';
import { getTranslatedProduct } from '@/lib/productTranslations';

// Mirrors the rules used by the shop UI (latest pricingHistory entry wins).
export function getCurrentPrice(product) {
  const history = product?.pricingHistory;
  const latest = history?.length ? history[history.length - 1]?.price : undefined;
  const price = latest ?? product?.price ?? 0;
  return Number(price) || 0;
}

export function getAvailableStock(product) {
  const stock = product?.stock;
  if (!stock) return 0;
  return stock.availableQuantity ?? (stock.quantity || 0) - (stock.reservedQuantity || 0);
}

export function getProductImages(product) {
  const media = (product?.media || []).map((m) => m?.url || m).filter((u) => u && u !== 'undefined');
  if (media.length) return media;
  const single = product?.imageUrl || product?.productImage || product?.image;
  return single && single !== 'undefined' ? [single] : [];
}

/** Description lines as stored in the admin (one bullet per line). */
export function getDescriptionLines(description) {
  if (typeof description !== 'string') return [];
  return description
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-•]\s*/, '').trim())
    .filter(Boolean);
}

export function getAverageRating(product) {
  const ratings = (product?.ratings || []).map((r) => Number(r?.rating)).filter((n) => n >= 1 && n <= 5);
  if (!ratings.length) return null;
  return { value: ratings.reduce((a, b) => a + b, 0) / ratings.length, count: ratings.length };
}

export function productJsonLd(product, locale, { category } = {}) {
  const { name, description } = getTranslatedProduct(product, locale);
  const url = absoluteUrl(locale, `/shop/${product._id}`);
  const rating = getAverageRating(product);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name,
    description:
      [getProductSummary(product, locale), getDescriptionLines(description).join(', ')].filter(Boolean).join(' ') ||
      undefined,
    image: getProductImages(product),
    sku: product._id,
    brand: { '@type': 'Brand', name: SITE_NAME },
    ...(category && { category }),
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'EUR',
      price: getCurrentPrice(product).toFixed(2),
      availability:
        getAvailableStock(product) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': `${SITE_URL}/#organization` },
    },
    ...(rating && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: rating.value.toFixed(1),
        ratingCount: rating.count,
        bestRating: 5,
        worstRating: 1,
      },
    }),
  };
}

/** `items`: [{ name, path }] in order, home first. */
export function breadcrumbJsonLd(locale, items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(locale, item.path),
    })),
  };
}

// Search-friendly product titles ("Fraises lyophilisées bio en tranches, sans sucre ajouté, 13 g").
// The cut (slices, pieces, whole) is the one printed on each retail bag. Bulk formats and fruits
// not listed here keep their admin name.
const SEARCH_TITLES = [
  { match: /fraise|strawberr/i, fr: 'Fraises lyophilisées bio en tranches', en: 'Organic freeze-dried strawberry slices' },
  { match: /banane|banana/i, fr: 'Bananes lyophilisées bio en tranches', en: 'Organic freeze-dried banana slices' },
  { match: /ananas|pineapple/i, fr: 'Ananas lyophilisé bio en morceaux', en: 'Organic freeze-dried pineapple pieces' },
  { match: /mangue|mango/i, fr: 'Mangue lyophilisée bio en morceaux', en: 'Organic freeze-dried mango pieces' },
  { match: /myrtille|blueberr|bilberr/i, fr: 'Myrtilles entières lyophilisées bio', en: 'Organic freeze-dried whole blueberries' },
];

export function getSearchTitle(product, locale = 'fr') {
  const name = getTranslatedProduct(product, locale).name || product?.name || '';
  const grams = String(product?.name || '').match(/\((\d+)\s?g\)/i)?.[1];
  const entry = grams && SEARCH_TITLES.find((e) => e.match.test(product?.name || ''));
  if (!entry) return name;
  const label = locale === 'en' ? entry.en : entry.fr;
  return locale === 'en' ? `${label}, no added sugar, ${grams} g` : `${label}, sans sucre ajouté, ${grams} g`;
}

/**
 * One plain, quotable sentence about a retail bag ("Fraises lyophilisées bio en tranches :
 * 100 % fruit, sans sucre ajouté. Sachet de 13 g conditionné en France par un ESAT."), or null
 * for products not covered by SEARCH_TITLES. Every claim is confirmed by the owner.
 */
export function getProductSummary(product, locale = 'fr') {
  const grams = String(product?.name || '').match(/\((\d+)\s?g\)/i)?.[1];
  const entry = grams && SEARCH_TITLES.find((e) => e.match.test(product?.name || ''));
  if (!entry) return null;
  return locale === 'en'
    ? `${entry.en}: 100% fruit, no added sugar. ${grams} g bag packed in France by an ESAT (a sheltered-employment workshop).`
    : `${entry.fr} : 100 % fruit, sans sucre ajouté. Sachet de ${grams} g conditionné en France par un ESAT.`;
}
