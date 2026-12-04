'use client';

import { useEffect, useState } from 'react';
import { isChristmasSeason } from '@/lib/christmas';

/**
 * Light snowfall overlay for the home page. Rendered only after mount (random positions would
 * otherwise differ between server and client), skipped for visitors who ask for reduced motion,
 * and never intercepts clicks.
 */
export default function Snowfall() {
  const [flakes, setFlakes] = useState([]);

  useEffect(() => {
    if (!isChristmasSeason()) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const count = window.innerWidth < 640 ? 12 : 24;
    setFlakes(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 4 + Math.random() * 6,
        duration: 9 + Math.random() * 9,
        delay: -Math.random() * 18,
        drift: (Math.random() - 0.5) * 60,
        opacity: 0.5 + Math.random() * 0.4,
      }))
    );
  }, []);

  if (!flakes.length) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="cv-snowflake"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            '--cv-drift': `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
