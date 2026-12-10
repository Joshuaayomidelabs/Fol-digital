import type { ReactNode } from 'react';

interface PhoneFrameProps {
  variant?: 'front' | 'back';
  className?: string;
  children: ReactNode;
}

export function PhoneFrame({
  variant = 'front',
  className = '',
  children,
}: PhoneFrameProps) {
  const isBack = variant === 'back';

  return (
    <div
      className={`relative aspect-[9/19] rounded-[44px] bg-[var(--ink)] p-[8px] shadow-[0_30px_60px_rgba(14,13,28,0.18)] ${
        isBack ? 'w-[250px] brightness-90' : 'w-[270px]'
      } ${className}`.trim()}
    >
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[36px] bg-[var(--white)] text-[var(--ink)]">
        {/* Status bar with Dynamic Island pill */}
        <div className="flex shrink-0 items-center justify-between px-4 pt-2.5 pb-1">
          <span className="font-heading text-[10px] font-bold leading-none tracking-[-0.01em] text-[var(--ink)]">
            9:41
          </span>

          <span className="h-[18px] w-[72px] rounded-full bg-[var(--ink)]" />

          <span className="flex items-center gap-1 text-[var(--ink)]">
            {/* Signal bars */}
            <svg
              width="12"
              height="9"
              viewBox="0 0 12 9"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="0" y="6" width="2" height="3" rx="0.6" />
              <rect x="3.2" y="4" width="2" height="5" rx="0.6" />
              <rect x="6.4" y="2" width="2" height="7" rx="0.6" />
              <rect x="9.6" y="0" width="2" height="9" rx="0.6" />
            </svg>
            {/* Battery */}
            <svg
              width="16"
              height="9"
              viewBox="0 0 16 9"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="0.5"
                y="0.5"
                width="13"
                height="8"
                rx="2"
                stroke="currentColor"
                strokeWidth="1"
              />
              <rect
                x="2"
                y="2"
                width="9.5"
                height="5"
                rx="1"
                fill="currentColor"
              />
              <path
                d="M14.5 3v3"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </div>

        {/* Inner screen body */}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}
