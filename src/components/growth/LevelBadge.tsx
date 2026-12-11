import { Star } from 'lucide-react';
import { getLevelMeta, type LevelKey } from '../../lib/growth';

interface LevelBadgeProps {
  level: LevelKey | { key: LevelKey; name?: string };
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  className?: string;
}

export function LevelBadge({
  level,
  size = 'md',
  animate = false,
  className = '',
}: LevelBadgeProps) {
  const key = typeof level === 'string' ? level : level.key;
  const meta = getLevelMeta(key);
  const displayName =
    typeof level === 'object' && level.name?.trim() ? level.name.trim() : meta.name;

  const isLightFill = meta.key === 'learner' || meta.key === 'leader';
  const shieldIconColor = isLightFill ? '#0E0D1C' : '#FFFFFF';

  const sizeConfig = {
    sm: {
      wrapper: 'gap-2 rounded-[12px] px-2.5 py-1.5',
      shieldBox: 'h-6 w-6',
      shieldStar: 'h-3 w-3',
      rowStar: 'h-3 w-3',
      text: 'text-[12px]',
      starsGap: 'gap-0.5',
    },
    md: {
      wrapper: 'gap-2.5 rounded-[14px] px-3 py-2',
      shieldBox: 'h-8 w-8',
      shieldStar: 'h-3.5 w-3.5',
      rowStar: 'h-3.5 w-3.5',
      text: 'text-[14px]',
      starsGap: 'gap-0.5',
    },
    lg: {
      wrapper: 'gap-3.5 rounded-[18px] px-4 py-3',
      shieldBox: 'h-12 w-12',
      shieldStar: 'h-5 w-5',
      rowStar: 'h-4 w-4',
      text: 'text-[18px]',
      starsGap: 'gap-1',
    },
  }[size];

  return (
    <div
      className={`inline-flex items-center border bg-[var(--white)] ${sizeConfig.wrapper} ${
        animate ? 'anim-rise-24' : ''
      } ${className}`.trim()}
      style={{
        backgroundColor: `color-mix(in srgb, ${meta.color} 11%, var(--white))`,
        borderColor: meta.hasGoldRing
          ? '#E0A91F'
          : `color-mix(in srgb, ${meta.color} 42%, transparent)`,
        boxShadow: meta.hasGoldRing
          ? '0 0 0 1px rgba(224, 169, 31, 0.35)'
          : undefined,
      }}
    >
      {/* Rounded shield / medallion in exact level colour */}
      <span
        aria-hidden="true"
        className={`relative inline-flex shrink-0 items-center justify-center ${sizeConfig.shieldBox}`}
      >
        <svg
          viewBox="0 0 36 40"
          className="h-full w-full drop-shadow-[0_2px_4px_rgba(14,13,28,0.14)]"
          fill="none"
        >
          <path
            d="M18 2.2C23.4 5.2 28.4 6.5 32.5 7.1C33.4 7.2 34 8 34 8.9V19.2C34 27.9 27.3 34.4 18.8 37.7C18.3 37.9 17.7 37.9 17.2 37.7C8.7 34.4 2 27.9 2 19.2V8.9C2 8 2.6 7.2 3.5 7.1C7.6 6.5 12.6 5.2 18 2.2Z"
            fill={meta.color}
            stroke={meta.hasGoldRing ? '#E0A91F' : 'rgba(255,255,255,0.45)'}
            strokeWidth={meta.hasGoldRing ? 2.6 : 1.4}
          />
        </svg>
        <Star
          className={`absolute ${sizeConfig.shieldStar}`}
          style={{ color: shieldIconColor, fill: shieldIconColor }}
        />
      </span>

      {/* Level name + star count */}
      <div className="min-w-0">
        <p
          className={`font-heading font-bold leading-tight text-[var(--ink)] whitespace-nowrap ${sizeConfig.text}`}
        >
          {displayName}
        </p>
        <div
          className={`mt-0.5 flex items-center ${sizeConfig.starsGap}`}
          aria-label={`${meta.stars} of 5 stars`}
        >
          {Array.from({ length: meta.stars }).map((_, idx) => (
            <Star
              key={idx}
              aria-hidden="true"
              className={sizeConfig.rowStar}
              style={{
                color: meta.color,
                fill: meta.color,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
