'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/navigation';
import ChristmasLights from './ChristmasLights';
import { christmasDeadlineLabel, isChristmasSeason } from '@/lib/christmas';
import { findDiscoveryPack } from '@/lib/discoveryPack';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// The strip is on every page: look the pack up once per visit, not once per page.
let packHrefPromise = null;
function loadPackHref() {
  packHrefPromise ??= fetch(`${API_URL}/packages`)
    .then((res) => res.json())
    .then((json) => {
      const pack = findDiscoveryPack(json?.data);
      return pack ? `/shop/packages/${pack._id || pack.id}` : null;
    })
    .catch(() => null);
  return packHrefPromise;
}

/** Thin seasonal strip under the header (1 Dec – 6 Jan), linking to the Pack Découverte. */
export default function ChristmasBanner() {
  const t = useTranslations('Christmas');
  const locale = useLocale();
  const season = isChristmasSeason();
  const [packHref, setPackHref] = useState(null);

  useEffect(() => {
    if (!season) return;
    let active = true;
    loadPackHref().then((href) => active && setPackHref(href));
    return () => {
      active = false;
    };
  }, [season]);

  if (!season) return null;
  const deadline = christmasDeadlineLabel(locale);

  return (
    <>
    <Link
      href={packHref || '/shop?tab=packages'}
      className="block bg-[#B3261E] px-4 py-2 text-center text-xs sm:text-sm font-bold text-white hover:bg-[#9b1f19] transition-colors"
    >
      🎄 {t('banner')}
      {deadline ? <span className="font-normal"> · {t('deadline', { date: deadline })}</span> : null}
    </Link>
    <ChristmasLights />
    </>
  );
}
