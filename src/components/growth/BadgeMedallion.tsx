import { useId, useState } from 'react';
import {
  BookCheck,
  Footprints,
  Lock,
  Medal,
  Target,
  type LucideIcon,
} from 'lucide-react';
import { BADGE_MAP, type BadgeKey } from '../../lib/growth';

const BADGE_ICONS: Record<BadgeKey, LucideIcon> = {
  first_title: Footprints,
  perfect_score: Target,
  three_titles: BookCheck,
  five_titles: Medal,
};

interface BadgeMedallionProps {
  badgeKey: BadgeKey;
  earned: boolean;
  highlighted?: boolean;
  compact?: boolean;
}

export function BadgeMedallion({
  badgeKey,
  earned,
  highlighted = false,
  compact = false,
}: BadgeMedallionProps) {
  const badge = BADGE_MAP[badgeKey];
  const Icon = BADGE_ICONS[badgeKey];
  const [hintOpen, setHintOpen] = useState(false);
  const tooltipId = useId();

  return (
    <div className="relative min-w-0">
      <button
        type="button"
        onClick={() => setHintOpen((prev) => !prev)}
        onMouseEnter={() => setHintOpen(true)}
        onMouseLeave={() => setHintOpen(false)}
        onFocus={() => setHintOpen(true)}
        onBlur={() => setHintOpen(false)}
        aria-describedby={hintOpen ? tooltipId : undefined}
        aria-label={`${badge.name} badge, ${
          earned ? 'earned' : 'locked'
        }. ${badge.hint}`}
        className={`group flex w-full flex-col items-center justify-center rounded-[14px] border text-center transition-colors duration-[var(--dur-fast)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
          compact ? 'min-h-[76px] gap-1 px-1.5 py-2' : 'min-h-[82px] gap-1.5 p-2.5'
        } ${
          earned
            ? highlighted
              ? 'border-[var(--mint-deep)] bg-[var(--mint-tint)]'
              : 'border-[color-mix(in_srgb,var(--mint-deep)_28%,transparent)] bg-[var(--mint-surface)] hover:bg-[var(--mint-tint)]'
            : 'border-[var(--border-ink)] bg-[color-mix(in_srgb,var(--ink)_3%,var(--white))] opacity-75 hover:opacity-95'
        }`}
      >
        <span
          className={`relative inline-flex items-center justify-center rounded-full border bg-[var(--white)] ${
            compact ? 'h-8 w-8' : 'h-9 w-9'
          }`}
          style={{
            borderColor: earned
              ? badge.accentColor
              : 'var(--border-ink)',
            backgroundColor: earned
              ? `color-mix(in srgb, ${badge.accentColor} 14%, var(--white))`
              : 'var(--white)',
          }}
        >
          <Icon
            aria-hidden="true"
            className="h-4 w-4 stroke-[2]"
            style={{
              color: earned ? badge.accentColor : 'rgba(14, 13, 28, 0.38)',
            }}
          />
          {!earned && (
            <span
              aria-hidden="true"
              className="absolute -bottom-1 -right-1 inline-flex h-4 w-4 items-center justify-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] text-[var(--ink-soft)]"
            >
              <Lock className="h-2.5 w-2.5 stroke-[2.2]" />
            </span>
          )}
        </span>

        <span
          className={`font-heading font-bold leading-[1.2] ${
            compact ? 'text-[10.5px]' : 'text-[11px]'
          } ${
            earned ? 'text-[var(--ink)]' : 'text-[var(--ink-soft)]'
          }`}
        >
          {badge.name}
        </span>
      </button>

      {hintOpen && (
        <div
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-30 w-44 -translate-x-1/2 rounded-[10px] bg-[var(--ink)] px-2.5 py-2 text-center font-sans text-[11px] font-semibold leading-snug text-[var(--white)] shadow-lg"
        >
          <span className="block font-heading text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--mint)]">
            {earned ? 'Earned' : 'How to earn'}
          </span>
          <span className="mt-0.5 block">{badge.hint}</span>
        </div>
      )}
    </div>
  );
}
