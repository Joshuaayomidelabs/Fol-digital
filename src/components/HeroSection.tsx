import { ArrowRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroBookBeNotConformed from '../assets/hero/hero-book-be-not-conformed.webp';
import heroBookLeadershipWithPurpose from '../assets/hero/hero-book-leadership-with-purpose.webp';
import heroBookWordOfFaith from '../assets/hero/hero-book-word-of-faith.webp';
import heroGuideImg from '../assets/hero/hero-guide.webp';
import heroNotebookImg from '../assets/hero/hero-notebook.webp';
import heroReaderImg from '../assets/hero/hero-reader.webp';
import { Button } from './Button';
import { Container } from './Container';

const HERO_BOOKS = [
  {
    src: heroBookBeNotConformed,
    alt: 'Be Not Conformed book cover',
    width: 225,
    height: 360,
    wrapperClass:
      '-translate-x-[35%] translate-y-[4%] -rotate-[8deg] w-[44%] z-0',
  },
  {
    src: heroBookLeadershipWithPurpose,
    alt: 'Leadership with Purpose book cover',
    width: 240,
    height: 360,
    wrapperClass: 'translate-x-0 -translate-y-[1%] rotate-0 w-[48%] z-10',
  },
  {
    src: heroBookWordOfFaith,
    alt: 'Word of Faith book cover',
    width: 217,
    height: 360,
    wrapperClass:
      'translate-x-[35%] translate-y-[5%] rotate-[8deg] w-[43%] z-[5]',
  },
];

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-headline"
      className="relative overflow-x-hidden bg-[var(--page)] text-[var(--ink)] md:flex md:min-h-[calc(100svh-72px)] md:items-center"
    >
      <Container className="relative overflow-visible py-10 md:py-8">
        <div className="grid grid-cols-1 items-center gap-y-8 overflow-visible lg:grid-cols-[41%_59%] lg:gap-y-3">
          {/* Left Column Top: Eyebrow, Headline + Spark, Supporting Copy, and CTA Pills */}
          <div className="order-1 min-w-0 lg:col-start-1 lg:row-start-1 lg:pr-4">
            <p className="font-heading text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-[var(--mint-deep)]">
              Digital Library
            </p>

            <h1
              id="hero-headline"
              className="mt-4 sm:mt-5 lg:mt-3 font-heading text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.03em] text-[var(--ink)] text-balance"
            >
              Timeless Wisdom for the{' '}
              <span className="relative inline-block text-[var(--mint-deep)]">
                Modern Mind.
                {/* 2-stroke accent spark doodle beside the accent words (hidden on mobile < 768px) */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 36 36"
                  fill="none"
                  className="pointer-events-none hidden md:inline-block absolute -right-8 -top-3 h-7 w-7 text-[var(--mint-deep)]"
                >
                  <path
                    d="M7 22L16 5"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M15 27L30 16"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-4 sm:mt-5 lg:mt-3 max-w-[440px] font-sans text-[1.125rem] font-medium leading-[1.6] text-[color-mix(in_srgb,var(--ink)_70%,transparent)]">
              A curated place to read, listen, study and grow.
            </p>

            <div className="mt-6 sm:mt-7 lg:mt-5 flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
              <Button
                variant="primary"
                size="lg"
                to="/library"
                className="w-full md:w-auto focus-visible:!outline-2 focus-visible:!outline-offset-2 focus-visible:!outline-[var(--mint-deep)]"
              >
                <span>Explore the Library</span>
              </Button>
              <Button
                variant="secondary"
                size="lg"
                href="#meet-the-guide"
                className="w-full md:w-auto !bg-[var(--white)] focus-visible:!outline-2 focus-visible:!outline-offset-2 focus-visible:!outline-[var(--mint-deep)]"
              >
                <span>Meet the Guide</span>
              </Button>
            </div>
          </div>

          {/* Right Column: Circular Collage + Swoosh SVG Connectors */}
          <div className="order-2 relative z-20 min-w-0 overflow-visible lg:col-start-2 lg:row-start-1 lg:row-span-2">
            {/* Desktop & Tablet Collage (>= 768px) */}
            <div className="relative mx-auto hidden md:block w-full max-w-[660px] overflow-visible md:h-[clamp(440px,68svh,570px)]">
              {/* Bold decorative swoosh ribbons & thin --mint-deep accent line behind bubbles */}
              <svg
                aria-hidden="true"
                viewBox="0 0 660 590"
                preserveAspectRatio="xMidYMid meet"
                fill="none"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
              >
                {/* Thick ribbon looping between upper-right books, left guide, and lower-right reader bubbles */}
                <path
                  d="M618 118C554 54 440 62 356 142C264 230 160 220 96 296C42 360 92 468 206 492C334 518 468 486 566 392C614 346 626 278 586 226"
                  stroke="var(--mint-tint)"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                {/* Second thick ribbon arcing across the upper-to-lower right channel */}
                <path
                  d="M622 252C584 310 492 316 408 264C344 224 282 126 202 122"
                  stroke="var(--mint-tint)"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                {/* Thin 2px --mint-deep line tracing part of the main ribbon path */}
                <path
                  d="M556 84C488 64 410 92 356 142C308 188 250 214 196 226"
                  stroke="var(--mint-deep)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="196" cy="226" r="4" fill="var(--mint-deep)" />
              </svg>

              {/* Small --mint decorative dot */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[57%] bottom-[13%] z-30 h-4 w-4 rounded-full bg-[var(--mint)]"
              />

              {/* 1. LARGE circle (~400px): Guide portrait anchored at bottom */}
              <div
                className="hero-bubble-enter absolute left-[3%] bottom-[4%] z-20"
                style={{ animationDelay: '0ms' }}
              >
                <div className="hero-bubble-float-1">
                  <div className="hero-bubble-hover relative h-[clamp(260px,min(28vw,46svh),400px)] w-[clamp(260px,min(28vw,46svh),400px)] overflow-hidden rounded-full bg-[var(--mint-tint)] shadow-[0_20px_40px_rgba(14,13,28,0.10)]">
                    <img
                      src={heroGuideImg}
                      alt="Portrait of Farouq Olusola Lawson"
                      width={640}
                      height={802}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              {/* Small 84px mint notebook circle at the lower-left edge of the guide circle (hidden below 768px) */}
              <div
                className="hero-bubble-enter hidden md:block absolute left-0 bottom-[26%] z-30"
                style={{ animationDelay: '220ms' }}
              >
                <div className="hero-bubble-float-2">
                  <div className="hero-bubble-hover flex h-[clamp(68px,min(6vw,10svh),84px)] w-[clamp(68px,min(6vw,10svh),84px)] items-center justify-center overflow-hidden rounded-full border-4 border-[var(--white)] bg-[var(--mint)] p-3 shadow-[0_16px_32px_rgba(14,13,28,0.12)]">
                    <img
                      src={heroNotebookImg}
                      alt="Study journal notebook for notes and reflection"
                      width={409}
                      height={520}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full -rotate-6 object-contain drop-shadow-[0_4px_8px_rgba(14,13,28,0.18)]"
                    />
                  </div>
                </div>
              </div>

              {/* 2. BIGGER BOOKS circle (~270px, upper right, 24px from container edge) */}
              <div
                className="hero-bubble-enter absolute right-[24px] top-[1%] z-20"
                style={{ animationDelay: '80ms' }}
              >
                <div className="hero-bubble-float-2">
                  <div className="hero-bubble-hover relative flex h-[clamp(190px,min(19vw,31svh),270px)] w-[clamp(190px,min(19vw,31svh),270px)] items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--ink)_10%,transparent)] bg-[var(--white)] p-[8%] shadow-[0_20px_40px_rgba(14,13,28,0.10)]">
                    <div className="relative flex h-[82%] w-[84%] translate-y-[4%] items-center justify-center">
                      {HERO_BOOKS.map((book) => (
                        <div
                          key={book.alt}
                          className={`absolute flex h-full items-center justify-center ${book.wrapperClass}`}
                        >
                          <img
                            src={book.src}
                            alt={book.alt}
                            width={book.width}
                            height={book.height}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain drop-shadow-[0_8px_14px_rgba(14,13,28,0.20)]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Floating glass chip at lower-left of books bubble, overlapping edge by ~20px, clear of covers */}
                  <div className="pointer-events-none absolute bottom-[6%] -left-[20px] z-30 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--ink)_10%,transparent)] bg-[color-mix(in_srgb,var(--white)_85%,transparent)] px-3.5 py-1.5 font-sans text-[14px] font-semibold text-[var(--ink)] shadow-[0_10px_24px_rgba(14,13,28,0.10)] backdrop-blur-md">
                    Free &amp; paid titles
                  </div>
                </div>
              </div>

              {/* 3. READER BUBBLE (~210px, lower right, 24px from container edge, 6px white ring) */}
              <div
                className="hero-bubble-enter absolute right-[24px] bottom-[3%] z-20"
                style={{ animationDelay: '160ms' }}
              >
                <div className="hero-bubble-float-3">
                  <div className="hero-bubble-hover h-[clamp(150px,min(15vw,24svh),210px)] w-[clamp(150px,min(15vw,24svh),210px)] overflow-hidden rounded-full border-[6px] border-[var(--white)] bg-[var(--mint)] shadow-[0_20px_40px_rgba(14,13,28,0.10)]">
                    <img
                      src={heroReaderImg}
                      alt="A man studying and writing at a desk"
                      width={560}
                      height={560}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-[center_40%]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Collage (< 768px): Centered 260px guide bubble with 150px books & 120px reader overlapping lower edges */}
            <div className="relative mx-auto md:hidden h-[340px] w-full max-w-[330px]">
              {/* Single short curved path on mobile (< 768px) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 330 340"
                fill="none"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full"
              >
                <path
                  d="M272 52C312 96 314 166 286 218"
                  stroke="var(--mint-deep)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle cx="286" cy="218" r="3" fill="var(--mint-deep)" />
              </svg>

              {/* Small --mint decorative dot */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-10 z-10 h-3.5 w-3.5 rounded-full bg-[var(--mint)]"
              />

              {/* Centered ~260px guide bubble */}
              <div
                className="hero-bubble-enter absolute left-1/2 top-2 z-10 -translate-x-1/2"
                style={{ animationDelay: '0ms' }}
              >
                <div className="hero-bubble-float-1">
                  <div className="h-[260px] w-[260px] overflow-hidden rounded-full bg-[var(--mint-tint)] shadow-[0_20px_40px_rgba(14,13,28,0.10)]">
                    <img
                      src={heroGuideImg}
                      alt="Portrait of Farouq Olusola Lawson"
                      width={640}
                      height={802}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              {/* ~150px books bubble overlapping lower-left */}
              <div
                className="hero-bubble-enter absolute bottom-1 left-0 z-20"
                style={{ animationDelay: '80ms' }}
              >
                <div className="hero-bubble-float-2">
                  <div className="relative flex h-[150px] w-[150px] items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--ink)_10%,transparent)] bg-[var(--white)] p-[8%] shadow-[0_20px_40px_rgba(14,13,28,0.10)]">
                    <div className="relative flex h-[82%] w-[84%] translate-y-[4%] items-center justify-center">
                      {HERO_BOOKS.map((book) => (
                        <div
                          key={`mobile-${book.alt}`}
                          className={`absolute flex h-full items-center justify-center ${book.wrapperClass}`}
                        >
                          <img
                            src={book.src}
                            alt=""
                            width={book.width}
                            height={book.height}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain drop-shadow-[0_4px_8px_rgba(14,13,28,0.18)]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ~120px reader bubble overlapping lower-right (6px white ring) */}
              <div
                className="hero-bubble-enter absolute bottom-4 right-1 z-20"
                style={{ animationDelay: '160ms' }}
              >
                <div className="hero-bubble-float-3">
                  <div className="h-[120px] w-[120px] overflow-hidden rounded-full border-[6px] border-[var(--white)] bg-[var(--mint)] shadow-[0_20px_40px_rgba(14,13,28,0.10)]">
                    <img
                      src={heroReaderImg}
                      alt="A man studying and writing at a desk"
                      width={560}
                      height={560}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-[center_40%]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Left Column Bottom: Curly Arrow + ~640px Pill-Shaped Search/Info Bar
              On desktop >= 1024px, extends ~640px rightward so its right tail slides under the guide circle's lower-left edge (z-10 < z-20).
              The "Open" button sits in the left portion of the bar so it always remains clearly visible and clickable. */}
          <div className="order-3 relative z-10 min-w-0 lg:col-start-1 lg:row-start-2 lg:self-start">
            {/* Hand-drawn curly arrow pointing from paragraph/CTA area toward the pill bar (hidden < 768px) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 92 64"
              fill="none"
              className="pointer-events-none hidden md:block mb-0.5 ml-[54%] h-11 w-16 text-[var(--mint-deep)] lg:ml-[66%]"
            >
              <path
                d="M84 10C66 4 42 12 40 28C38 42 54 46 58 34C62 22 44 18 28 32C19 40 13 48 10 56"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M6 45L10 57L21 52"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <Link
              to="/library"
              aria-label="Browse books, audio, journals and teachings in the library"
              className="group flex w-full items-center justify-between gap-3 rounded-full border border-[color-mix(in_srgb,var(--ink)_10%,transparent)] bg-[var(--white)] py-2.5 pl-3 pr-2.5 shadow-[0_20px_40px_rgba(14,13,28,0.10)] transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:-translate-y-0.5 motion-reduce:transform-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint-deep)] lg:w-[560px] lg:justify-start lg:gap-4 lg:pr-[190px] xl:w-[640px] xl:pr-[220px]"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--mint-tint)] text-[var(--mint-deep)]"
                >
                  <Search className="h-4 w-4 stroke-[2.2]" />
                </span>
                <span className="truncate font-sans text-[15px] sm:text-[16px] font-normal text-[var(--ink-soft)]">
                  Browse books, audio, journals…
                </span>
              </span>

              <span
                aria-hidden="true"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--mint)] px-4 py-2 font-heading text-[13px] font-semibold text-[var(--ink)] transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:bg-[color-mix(in_srgb,var(--mint)_88%,var(--white))]"
              >
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[2.2]" />
              </span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
