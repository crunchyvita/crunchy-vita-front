import Page from '../../politique-livraison/page';
import { staticPageMetadata } from '@/lib/pageMetadata';
import { getSettings } from '@/lib/serverApi';
import { getFranceShippingThresholds } from '@/lib/shippingThresholds';

export const generateMetadata = staticPageMetadata('shipping', '/politique-livraison');

// Thresholds come from the admin shipping settings so this page always matches the cart.
export default async function ShippingPolicyPage() {
  const settings = await getSettings().catch(() => null);
  return <Page thresholds={getFranceShippingThresholds(settings)} />;
}
