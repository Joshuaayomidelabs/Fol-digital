import { Container } from './Container';

const MARQUEE_WORDS = [
  'Wisdom',
  'Books',
  'Teachings',
  'Audio',
  'Courses',
  'Mentorship',
  'Journal',
  'Prayer',
  'Study',
  'Growth',
];

function StripeMark({ isTrailing = false }: { isTrailing?: boolean }) {
  return (
    <span
      className={`inline-flex w-5 shrink-0 flex-col gap-[3px] ${
        isTrailing ? 'marquee-trailing-mark' : ''
      }`.trim()}
    >
      <span className="h-[1px] w-full bg-[color-mix(in_srgb,var(--white)_45%,transparent)]" />
      <span className="h-[1px] w-full bg-[color-mix(in_srgb,var(--white)_45%,transparent)]" />
      <span className="h-[1px] w-full bg-[color-mix(in_srgb,var(--white)_45%,transparent)]" />
    </span>
  );
}

function MarqueeSequence({ isDuplicate = false }: { isDuplicate?: boolean }) {
  return (
    <div
      className={`marquee-group flex shrink-0 items-center gap-7 sm:gap-9 pr-7 sm:pr-9 ${
        isDuplicate ? 'marquee-duplicate' : ''
      }`.trim()}
    >
      {MARQUEE_WORDS.map((word, index) => {
        const isItalicYellow = index % 2 === 0;
        const isLast = index === MARQUEE_WORDS.length - 1;

        return (
          <div
            key={`${isDuplicate ? 'dup' : 'main'}-${word}`}
            className="flex shrink-0 items-center gap-7 sm:gap-9"
          >
            {isItalicYellow ? (
              <span className="font-heading italic font-bold text-[24px] sm:text-[26px] leading-none text-[var(--yellow)] whitespace-nowrap">
                {word}
              </span>
            ) : (
              <span className="font-sans text-[13px] sm:text-[14px] font-semibold uppercase tracking-[0.2em] leading-none text-[color-mix(in_srgb,var(--white)_80%,transparent)] whitespace-nowrap">
                {word}
              </span>
            )}

            <StripeMark isTrailing={isLast} />
          </div>
        );
      })}
    </div>
  );
}

export function WordMarqueeBand() {
  return (
    <div
      aria-hidden="true"
      className="marquee-wrapper w-full max-w-full overflow-hidden border-y border-[var(--border-ink)] bg-[var(--ink)] py-[20px]"
    >
      <Container>
        <div className="marquee-mask w-full overflow-hidden">
          <div className="marquee-track">
            <MarqueeSequence />
            <MarqueeSequence isDuplicate />
          </div>
        </div>
      </Container>
    </div>
  );
}
