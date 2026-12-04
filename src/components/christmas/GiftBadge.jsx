'use client';

import { useTranslations } from 'next-intl';
import { isChristmasSeason } from '@/lib/christmas';

/** "🎁 Idée cadeau" pill for shop cards during the Christmas season. */
export default function GiftBadge({ className = '' }) {
  const t = useTranslations('Christmas');
  if (!isChristmasSeason()) return null;
  return (
    <span
      className={`pointer-events-none bg-[#B3261E] text-white text-[11px] font-black px-3 py-1.5 rounded-full tracking-wide shadow-lg ${className}`}
    >
      🎁 {t('giftIdea')}
    </span>
  );
}
