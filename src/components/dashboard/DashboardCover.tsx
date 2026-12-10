import { useState } from 'react';
import { coverUrl } from '../../lib/content';

interface DashboardCoverProps {
  coverPath: string | null | undefined;
  title: string;
  className?: string;
  compact?: boolean;
}

export function DashboardCover({
  coverPath,
  title,
  className = '',
  compact = false,
}: DashboardCoverProps) {
  const [imageError, setImageError] = useState(false);
  const src = coverUrl(coverPath);
  const showImage = Boolean(src) && !imageError;

  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-[12px] border border-[var(--border-ink)] bg-[var(--mint-tint)] ${className}`.trim()}
    >
      {showImage && src ? (
        <img
          src={src}
          alt={title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="h-full w-full object-contain p-1"
        />
      ) : (
        <div className="relative flex h-full w-full flex-col items-center justify-center bg-[var(--mint-tint)] px-2 text-center text-[var(--ink)]">
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[6px] border-r border-[color-mix(in_srgb,var(--ink)_14%,transparent)] bg-[color-mix(in_srgb,var(--ink)_7%,transparent)]"
          />
          <div aria-hidden="true" className="flex flex-col items-center gap-1">
            <div className={`flex flex-col gap-0.5 ${compact ? 'w-4' : 'w-6'}`}>
              <span className="h-[1.5px] w-full rounded-full bg-[var(--mint-deep)]" />
              <span className="h-[1.5px] w-full rounded-full bg-[var(--mint-deep)]" />
              <span className="h-[1.5px] w-full rounded-full bg-[var(--mint-deep)]" />
            </div>
            <span
              className={`font-heading font-bold tracking-[0.14em] text-[var(--ink)] ${
                compact ? 'text-[8px]' : 'text-[10px]'
              }`}
            >
              FOL
            </span>
          </div>
          {!compact && (
            <span className="mt-1.5 line-clamp-2 font-heading text-[10px] font-semibold leading-tight text-[var(--ink-soft)]">
              {title}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
