'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/navigation';
import ChristmasLights from './ChristmasLights';
import { christmasDeadlineLabel, isChristmasSeason } from '@/lib/christmas';

/** Thin seasonal strip under the header (1 Dec – 6 Jan). */
export default function ChristmasBanner() {
  const t = useTranslations('Christmas');
  const locale = useLocale();
  if (!isChristmasSeason()) return null;
  const deadline = christmasDeadlineLabel(locale);

  return (
    <>
    <Link
      href="/shop?tab=packages"
      className="block bg-[#B3261E] px-4 py-2 text-center text-xs sm:text-sm font-bold text-white hover:bg-[#9b1f19] transition-colors"
    >
      🎄 {t('banner')}
      {deadline ? <span className="font-normal"> · {t('deadline', { date: deadline })}</span> : null}
    </Link>
    <ChristmasLights />
    </>
  );
}
