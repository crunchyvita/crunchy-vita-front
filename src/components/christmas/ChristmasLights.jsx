import { isChristmasSeason } from '@/lib/christmas';

const COLORS = ['#E10C69', '#B3C800', '#F5B700', '#3BA7E8'];

/** String of blinking bulbs hanging under the Christmas strip (season only). */
export default function ChristmasLights() {
  if (!isChristmasSeason()) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-5 overflow-hidden bg-white">
      <svg className="absolute inset-x-0 top-0 h-3 w-full" preserveAspectRatio="none" viewBox="0 0 100 10">
        <path
          d="M0 1 Q 5 7 10 1 T 20 1 T 30 1 T 40 1 T 50 1 T 60 1 T 70 1 T 80 1 T 90 1 T 100 1"
          fill="none"
          stroke="#2F3B12"
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="absolute inset-x-0 top-1 flex justify-around">
        {Array.from({ length: 30 }, (_, i) => (
          <span
            key={i}
            className={`h-2.5 w-2 rounded-b-full motion-safe:animate-pulse ${i >= 12 ? 'hidden sm:block' : ''}`}
            style={{
              backgroundColor: COLORS[i % 4],
              boxShadow: `0 0 6px ${COLORS[i % 4]}`,
              animationDelay: `${(i % 4) * 0.4}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
