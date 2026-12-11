import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLibraryBase } from '../hooks/useLibraryBase';
import {
  coverUrl,
  getTypeLabel,
  type AccessLevel,
  type ContentItem,
} from '../lib/content';

const ACCESS_LABELS: Record<AccessLevel, string> = {
  free: 'Free',
  paid: 'Paid',
  members: 'Members',
};

function getAccessBadgeStyle(accessLevel: string, surface: 'ink' | 'light') {
  if (accessLevel === 'free') {
    return {
      label: ACCESS_LABELS.free,
      classes: 'bg-[var(--mint)] text-[var(--ink)]',
    };
  }
  if (accessLevel === 'paid') {
    return {
      label: ACCESS_LABELS.paid,
      classes: 'bg-[var(--mint-tint)] text-[var(--ink)]',
    };
  }
  return {
    label: ACCESS_LABELS.members,
    classes:
      surface === 'ink'
        ? 'border border-[color-mix(in_srgb,var(--white)_28%,transparent)] bg-[color-mix(in_srgb,var(--white)_10%,transparent)] text-[var(--white)]'
        : 'border border-[var(--border-ink)] bg-[var(--mint-surface)] text-[var(--ink)]',
  };
}

function FolStripeMark() {
  return (
    <div aria-hidden="true" className="flex flex-col items-center gap-1.5">
      <div className="flex w-8 flex-col gap-[3px]">
        <span className="h-[2px] w-full rounded-full bg-[var(--mint-deep)]" />
        <span className="h-[2px] w-full rounded-full bg-[var(--mint-deep)]" />
        <span className="h-[2px] w-full rounded-full bg-[var(--mint-deep)]" />
      </div>
      <span className="font-heading text-[11px] font-bold tracking-[0.16em] text-[var(--ink)]">
        FOL
      </span>
    </div>
  );
}

interface ContentCardProps {
  item: ContentItem;
  surface?: 'ink' | 'light';
}

export function ContentCard({ item, surface = 'ink' }: ContentCardProps) {
  const [imageError, setImageError] = useState(false);
  const libraryBase = useLibraryBase();
  const publicCover = coverUrl(item.cover_path);
  const showImage = Boolean(publicCover) && !imageError;

  const accessBadge = getAccessBadgeStyle(item.access_level, surface);
  const typeLabel = getTypeLabel(item.type);
  const hasFile = Boolean(item.file_path && item.file_path.trim());

  const isInkSurface = surface === 'ink';

  return (
    <Link
      to={`${libraryBase}/${item.slug}`}
      className={`group flex min-w-0 h-full flex-col rounded-[20px] border p-3.5 sm:p-5 transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:-translate-y-1.5 hover:rotate-2 active:scale-[0.98] motion-reduce:transform-none motion-reduce:hover:translate-y-0 motion-reduce:hover:rotate-0 ${
        isInkSurface
          ? 'border-[color-mix(in_srgb,var(--white)_12%,transparent)] bg-[color-mix(in_srgb,var(--white)_6%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--mint)]'
          : 'border-[var(--border-ink)] bg-[var(--white)] shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_8%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]'
      }`}
    >
      <div
        className={`relative aspect-[2/3] w-full overflow-hidden rounded-[14px] bg-[var(--mint-tint)] ${
          isInkSurface
            ? 'shadow-[0_6px_18px_color-mix(in_srgb,var(--ink)_40%,transparent)] group-hover:shadow-[0_18px_36px_color-mix(in_srgb,var(--mint)_24%,transparent)]'
            : 'shadow-[0_6px_18px_color-mix(in_srgb,var(--ink)_10%,transparent)]'
        } transition-shadow duration-[var(--dur-fast)] ease-[var(--ease-out)] motion-reduce:transition-none`}
      >
        {showImage && publicCover ? (
          <div className="flex h-full w-full items-center justify-center p-3">
            <img
              src={publicCover}
              alt={item.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="h-full w-full object-contain drop-shadow-[0_12px_24px_rgba(14,13,28,0.18)]"
            />
          </div>
        ) : (
          <div className="relative flex h-full w-full flex-col items-center justify-center gap-3 bg-[var(--mint-tint)] pl-6 pr-4 py-4 text-center text-[var(--ink)]">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[10px] border-r border-[color-mix(in_srgb,var(--ink)_15%,transparent)] bg-[color-mix(in_srgb,var(--ink)_7%,transparent)]"
            />
            <FolStripeMark />
            <span className="font-heading text-sm font-bold leading-snug text-[var(--ink)]">
              Cover coming soon
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex-1">
        <h3
          className={`line-clamp-2 break-words font-heading text-[17px] font-bold leading-snug ${
            isInkSurface ? 'text-[var(--white)]' : 'text-[var(--ink)]'
          }`}
        >
          {item.title}
        </h3>

        {item.author && (
          <p
            className={`mt-1 truncate font-sans text-[14px] leading-snug ${
              isInkSurface
                ? 'text-[color-mix(in_srgb,var(--white)_75%,transparent)]'
                : 'text-[var(--ink-soft)]'
            }`}
          >
            {item.author}
          </p>
        )}
      </div>

      <div
        className={`mt-3 flex items-center justify-between gap-2 border-t pt-3 ${
          isInkSurface
            ? 'border-[color-mix(in_srgb,var(--white)_12%,transparent)]'
            : 'border-[var(--border-ink)]'
        }`}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
          <span
            className={`font-sans text-[12px] font-bold uppercase tracking-[0.12em] whitespace-nowrap ${
              isInkSurface
                ? 'text-[color-mix(in_srgb,var(--white)_80%,transparent)]'
                : 'text-[var(--ink-soft)]'
            }`}
          >
            {typeLabel}
          </span>
          {hasFile && (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-sans text-[11px] font-bold uppercase tracking-[0.08em] whitespace-nowrap ${accessBadge.classes}`}
            >
              {accessBadge.label}
            </span>
          )}
        </div>

        <ArrowRight
          className={`h-4 w-4 shrink-0 stroke-[2] transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1 motion-reduce:transform-none ${
            isInkSurface ? 'text-[var(--mint)]' : 'text-[var(--mint-deep)]'
          }`}
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
