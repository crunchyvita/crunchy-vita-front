import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import ProductDetailClient from '@/components/product/ProductDetailClient';
import RelatedProducts from '@/components/product/RelatedProducts';
import JsonLd from '@/components/seo/JsonLd';
import { buildMetadata, truncate } from '@/lib/seo';
import { getProduct, getPublicProducts, getSettings } from '@/lib/serverApi';
import { getFranceShippingThresholds } from '@/lib/shippingThresholds';
import { isProPack } from '@/lib/proPacks';
import { getVariants } from '@/lib/productVariants';
import { getTranslatedProduct } from '@/lib/productTranslations';
import {
  breadcrumbJsonLd,
  getDescriptionLines,
  getProductImages,
  productJsonLd,
  getSearchTitle,
} from '@/lib/productSeo';

const RELATED_COUNT = 4;

// Same visibility rule the client page used: hidden-from-shop products don't exist publicly.
async function loadProduct(id) {
  const product = await getProduct(id);
  if (!product?._id || product.showInShop === false) notFound();
  return product;
}

export async function generateMetadata({ params }) {
  const { locale, id } = await params;
  const product = await loadProduct(id);
  const t = await getTranslations({ locale, namespace: 'ProductDetail.meta' });
  const { name, description } = getTranslatedProduct(product, locale);

  const details = getDescriptionLines(description).join(', ');
  const image = getProductImages(product)[0];

  return buildMetadata({
    locale,
    path: `/shop/${product._id}`,
    title: t('title', { name: getSearchTitle(product, locale) }),
    description: truncate(t('description', { name, details: details ? `${details}.` : '' })),
    images: image ? [{ url: image, alt: name }] : undefined,
    noIndex: product.status !== 'ACTIVE',
  });
}

export default async function ProductPage({ params }) {
  const { locale, id } = await params;
  const product = await loadProduct(id);
  const [tMeta, tCrumbs, allProducts, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'ProductDetail.meta' }),
    getTranslations({ locale, namespace: 'Breadcrumbs' }),
    getPublicProducts().catch(() => []),
    getSettings().catch(() => null),
  ]);

  const { name } = getTranslatedProduct(product, locale);
  // Suggest products of the same kind: retail bags with retail bags, bulk formats with bulk formats.
  const variants = getVariants(product, allProducts);
  const variantIds = new Set(variants.map((v) => String(v._id)));
  const related = allProducts
    .filter((p) => p._id !== product._id && !variantIds.has(String(p._id)) && isProPack(p) === isProPack(product))
    .slice(0, RELATED_COUNT);

  return (
    <>
      <JsonLd data={productJsonLd(product, locale, { category: tMeta('category') })} />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: tCrumbs('home'), path: '/' },
          { name: tCrumbs('shop'), path: '/shop' },
          { name, path: `/shop/${product._id}` },
        ])}
      />
      <ProductDetailClient
        key={product._id}
        initialProduct={product}
        relayFreeShipping={getFranceShippingThresholds(settings).relayFree}
        variants={variants.map((v) => ({ id: String(v._id), name: v.name, pricingHistory: v.pricingHistory }))}
        relatedSlot={<RelatedProducts products={related} locale={locale} />}
      />
    </>
  );
}
