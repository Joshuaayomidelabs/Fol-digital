import { useEffect, useId, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import {
  FALLBACK_LEVELS,
  fetchLevels,
  type LevelInfo,
  type LevelKey,
} from '../../lib/growth';
import { LevelBadge } from './LevelBadge';

interface LevelsInfoModalProps {
  open: boolean;
  currentLevelKey?: LevelKey | null;
  onClose: () => void;
}

export function LevelsInfoModal({
  open,
  currentLevelKey,
  onClose,
}: LevelsInfoModalProps) {
  const titleId = useId();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [levels, setLevels] = useState<LevelInfo[]>(FALLBACK_LEVELS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    const previousFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocused?.focus();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    void fetchLevels().then(({ data }) => {
      if (cancelled) return;
      setLevels(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[color-mix(in_srgb,var(--ink)_48%,transparent)] p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-[24px] border border-[var(--border-ink)] bg-[var(--white)] p-5 sm:p-7 text-[var(--ink)] shadow-[0_20px_54px_color-mix(in_srgb,var(--ink)_20%,transparent)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-[var(--mint-deep)]">
              GROWTH JOURNEY
            </p>
            <h2
              id={titleId}
              className="mt-1 font-heading text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              How levels work
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close levels guide"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] text-[var(--ink)] transition-colors hover:bg-[var(--mint-surface)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
          >
            <X className="h-5 w-5 stroke-[2]" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 font-sans text-[14px] leading-[1.6] text-[var(--ink-soft)]">
          Complete free titles and pass their 5-question quizzes to earn Growth
          Points and climb through five levels.
        </p>

        <div className="mt-5 space-y-2.5">
          {loading && levels.length === 0 ? (
            <div className="space-y-2.5">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-16 rounded-[14px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
                />
              ))}
            </div>
          ) : (
            levels.map((lvl) => {
              const isCurrent = currentLevelKey === lvl.key;
              return (
                <div
                  key={lvl.key}
                  className={`flex items-center justify-between gap-3 rounded-[16px] border px-3.5 py-3 ${
                    isCurrent
                      ? 'border-[var(--mint-deep)] bg-[var(--mint-surface)]'
                      : 'border-[var(--border-ink)] bg-[var(--white)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <LevelBadge level={lvl} size="sm" />
                    {isCurrent && (
                      <span className="font-sans text-[12px] font-bold text-[var(--mint-deep)]">
                        Current level
                      </span>
                    )}
                  </div>

                  <span className="shrink-0 font-heading text-[13px] font-bold text-[var(--ink)] tabular-nums">
                    {lvl.min_points === 0
                      ? '0 pts'
                      : `${lvl.min_points}+ pts`}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-[16px] border border-[color-mix(in_srgb,#E0A91F_55%,transparent)] bg-[color-mix(in_srgb,#E0A91F_11%,var(--white))] p-4">
          <Sparkles
            className="mt-0.5 h-5 w-5 shrink-0 text-[#9A6F05]"
            aria-hidden="true"
          />
          <p className="font-sans text-[14px] font-semibold leading-[1.55] text-[var(--ink)]">
            Reach Mentor to unlock priority access to mentorship with FOL.
          </p>
        </div>
      </div>
    </div>
  );
}
