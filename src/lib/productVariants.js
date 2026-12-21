import { isProPack } from '@/lib/proPacks';

// Bulk formats of the same fruit ("Fraises bio lyophilisées – 250 g / 500 g / 1 kg") are separate
// products in the admin (own price, stock, weight, photo). They are grouped by their name without
// the weight, so the shop shows one card per fruit and the product page a "Format" dropdown.
const WEIGHT = /(\d+(?:[.,]\d+)?)\s?(kg|g)(?![a-z])/i;

const normalize = (value) =>
  String(value || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** Net weight in grams from the product name, or null. */
export function getWeightGrams(product) {
  const match = String(product?.name || '').match(WEIGHT);
  if (!match) return null;
  const amount = Number(match[1].replace(',', '.'));
  return match[2].toLowerCase() === 'kg' ? amount * 1000 : amount;
}

/** "250 g" / "1 kg" */
export function formatWeight(grams) {
  if (!grams) return '';
  return grams >= 1000 ? `${String(grams / 1000).replace('.', ',')} kg` : `${grams} g`;
}

function variantKey(product) {
  return normalize(product?.name)
    .replace(WEIGHT, ' ')
    .replace(/crunchy\s?vita/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Bulk-format siblings of a product (itself included), smallest first; [] when it has none. */
export function getVariants(product, allProducts = []) {
  if (!isProPack(product) || !getWeightGrams(product)) return [];
  const key = variantKey(product);
  const siblings = allProducts.filter(
    (p) => isProPack(p) && getWeightGrams(p) && variantKey(p) === key
  );
  if (!siblings.some((p) => String(p._id) === String(product._id))) siblings.push(product);
  return siblings.length > 1 ? siblings.sort((a, b) => getWeightGrams(a) - getWeightGrams(b)) : [];
}

/** Groups bulk products so each fruit appears once: [{ main, variants }], in input order. */
export function groupVariants(products = []) {
  const groups = new Map();
  for (const p of products) {
    const key = getWeightGrams(p) ? variantKey(p) : `id:${p._id}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }
  return [...groups.values()].map((list) => {
    const variants = list.length > 1 ? [...list].sort((a, b) => getWeightGrams(a) - getWeightGrams(b)) : [];
    return { main: variants[0] || list[0], variants };
  });
}
