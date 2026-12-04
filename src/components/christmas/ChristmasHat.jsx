import { isChristmasSeason } from '@/lib/christmas';

/**
 * Wraps the square logo and, during the Christmas season, sets a small Santa hat on the "C" of
 * "CRUNCHY". Positions are percentages of the logo box, so it follows every logo size.
 */
export default function ChristmasHat({ children }) {
  if (!isChristmasSeason()) return children;
  return (
    <span className="relative inline-block">
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 80"
        className="pointer-events-none absolute"
        style={{ left: '-5%', top: '13%', width: '27%', transform: 'rotate(-18deg)' }}
      >
        <path d="M14 62 C 22 30, 48 6, 78 14 C 70 24, 66 40, 70 60 Z" fill="#C62828" />
        <path d="M58 14 C 66 10, 74 10, 78 14 C 72 18, 66 22, 62 30 Z" fill="#9B1C1C" />
        <rect x="6" y="56" width="74" height="16" rx="8" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
        <circle cx="80" cy="15" r="9" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
      </svg>
    </span>
  );
}
