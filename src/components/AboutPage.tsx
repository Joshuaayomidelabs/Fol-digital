import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import coverBeNotConformed from '../assets/covers/cover-be-not-conformed.webp';
import coverLeadershipWithPurpose from '../assets/covers/cover-leadership-with-purpose.webp';
import coverWordOfFaith from '../assets/covers/cover-word-of-faith.webp';
import { GUIDE_NAME } from '../config/site';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { Button } from './Button';
import { Container } from './Container';
import { MeetTheGuideSection } from './MeetTheGuideSection';

interface BookShowcaseItem {
  title: string;
  src: string;
  width: number;
  height: number;
  circleClass: string;
}

const GUIDE_BOOKS: BookShowcaseItem[] = [
  {
    title: 'Be Not Conformed',
    src: coverBeNotConformed,
    width: 496,
    height: 800,
    circleClass: 'bg-[var(--mint)]',
  },
  {
    title: 'Leadership with Purpose',
    src: coverLeadershipWithPurpose,
    width: 530,
    height: 800,
    circleClass: 'bg-[var(--mint-tint)]',
  },
  {
    title: 'Word of Faith',
    src: coverWordOfFaith,
    width: 478,
    height: 800,
    circleClass: 'bg-[var(--white)] border border-[var(--border-ink)]',
  },
];

function BookShowcaseCard({
  book,
  isVisible,
  delayMs,
}: {
  book: BookShowcaseItem;
  isVisible: boolean;
  delayMs: number;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <article
      className={`flex flex-col rounded-[24px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-6 sm:p-7 reveal-fade-up-28 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
      }`}
      style={{ transitionDelay: isVisible ? `${delayMs}ms` : '0ms' }}
    >
      <div className="relative flex aspect-[4/5] w-full items-center justify-center p-4">
        <div
          aria-hidden="true"
          className={`absolute w-[76%] max-w-[220px] aspect-square rounded-full ${book.circleClass}`}
        />
        {!imgError ? (
          <img
            src={book.src}
            alt={book.title}
            width={book.width}
            height={book.height}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="relative z-10 h-[86%] w-auto max-w-[82%] object-contain drop-shadow-[0_14px_26px_rgba(14,13,28,0.2)]"
          />
        ) : (
          <div className="relative z-10 flex aspect-[2/3] w-[60%] items-center justify-center rounded-[12px] border border-[var(--border-ink)] bg-[var(--white)] p-4 text-center">
            <span className="font-heading text-sm font-bold text-[var(--ink)]">
              {book.title}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 text-center">
        <h3 className="font-heading text-[18px] sm:text-[19px] font-bold leading-snug text-[var(--ink)]">
          {book.title}
        </h3>
        <p className="mt-1 font-sans text-[14px] text-[var(--ink-soft)]">
          By {GUIDE_NAME}
        </p>
      </div>
    </article>
  );
}

export function AboutPage() {
  const [libraryRef, libraryVisible] = useInViewOnce<HTMLElement>(0.15);
  const [booksRef, booksVisible] = useInViewOnce<HTMLElement>(0.15);
  const [ctaRef, ctaVisible] = useInViewOnce<HTMLElement>(0.15);

  useEffect(() => {
    document.title = 'About | FOL Digital Library';

    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }

    const existingDesc = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    const createdDesc = !existingDesc;
    const previousDesc = existingDesc?.getAttribute('content') ?? null;

    let meta = existingDesc;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = 'Learn about the FOL Digital Library and the guide behind it.';

    return () => {
      const currentDesc = document.querySelector<HTMLMetaElement>(
        'meta[name="description"]'
      );
      if (!currentDesc) return;
      if (createdDesc) {
        currentDesc.remove();
      } else if (previousDesc !== null) {
        currentDesc.content = previousDesc;
      }
    };
  }, []);

  return (
    <div className="bg-[var(--white)] text-[var(--ink)]">
      {/* Page Header */}
      <header className="border-b border-[var(--border-ink)] bg-[var(--mint-surface)] py-12 sm:py-16">
        <Container>
          <div className="anim-rise-24 max-w-[760px]">
            <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--mint-deep)]">
              ABOUT
            </p>
            <h1 className="mt-3 font-heading text-[2.15rem] leading-[1.08] sm:text-[2.75rem] lg:text-[3.1rem] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance">
              About the FOL Digital Library.
            </h1>
          </div>
        </Container>
      </header>

      {/* Section 1: Meet the Guide (reused component) */}
      <MeetTheGuideSection compactTopPadding />

      {/* Section 2: About the library */}
      <section
        ref={libraryRef}
        aria-labelledby="about-library-heading"
        className="border-t border-[var(--border-ink)] bg-[var(--mint-surface)] py-16 sm:py-20 lg:py-24"
      >
        <Container>
          <div
            className={`mx-auto max-w-[760px] reveal-fade-up-28 ${
              libraryVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-7'
            }`}
          >
            <h2
              id="about-library-heading"
              className="font-heading text-[1.85rem] leading-[1.1] sm:text-[2.35rem] font-bold tracking-[-0.02em] text-[var(--ink)] text-balance"
            >
              About the library
            </h2>

            <div className="mt-6 space-y-5 font-sans text-[17px] leading-[1.7] text-[color-mix(in_srgb,var(--ink)_90%,transparent)]">
              <p>
                FOL Library is resourced from livestreams, mentorship programs,
                private teachings, and personal conversations with individuals
                over the years. It is a carefully curated compendium of wisdom,
                insight, revelation, and practical knowledge brought together
                into one accessible digital library.
              </p>
              <p>
                Every resource in this collection carries the depth of lived
                experience, biblical truth, leadership principles, strategic
                thinking, and transformational conversations that have impacted
                lives across different seasons and spheres.
              </p>
              <p>
                Whether you are seeking spiritual growth, leadership
                development, personal transformation, purpose discovery, or
                practical wisdom for navigating life, this library has been
                designed to serve as a lifelong learning resource.
              </p>
              <p>
                This is more than a collection of messages. It is a repository
                of timeless truths, preserved to educate, equip, challenge, and
                raise individuals who will influence their generation with wisdom
                and excellence.
              </p>
            </div>

            <div className="mt-8 rounded-[20px] border border-[var(--mint)] bg-[var(--mint-tint)] p-6 sm:p-8">
              <p className="font-heading text-[18px] sm:text-[20px] font-bold leading-[1.5] text-[var(--ink)]">
                Welcome to the FOL Digital Library, where knowledge becomes
                understanding, understanding becomes wisdom, and wisdom produces
                transformation.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Section 3: His books */}
      <section
        ref={booksRef}
        aria-labelledby="about-books-heading"
        className="border-t border-[var(--border-ink)] bg-[var(--white)] py-16 sm:py-20 lg:py-24"
      >
        <Container>
          <div
            className={`text-center reveal-fade-up-28 ${
              booksVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-7'
            }`}
          >
            <h2
              id="about-books-heading"
              className="font-heading text-[1.85rem] leading-[1.1] sm:text-[2.35rem] font-bold tracking-[-0.02em] text-[var(--ink)] text-balance"
            >
              His books
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
            {GUIDE_BOOKS.map((book, index) => (
              <BookShowcaseCard
                key={book.title}
                book={book}
                isVisible={booksVisible}
                delayMs={(index + 1) * 70}
              />
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Button variant="primary" size="lg" to="/library">
              <span>Browse the library</span>
              <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </section>

      {/* Section 4: Closing CTA */}
      <section
        ref={ctaRef}
        aria-labelledby="about-cta-heading"
        className="pb-16 sm:pb-20 lg:pb-24"
      >
        <Container>
          <div
            className={`rounded-[24px] border border-[var(--border-ink)] bg-[var(--mint-tint)] px-6 py-10 text-center sm:px-10 sm:py-14 reveal-fade-up-28 ${
              ctaVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-7'
            }`}
          >
            <h2
              id="about-cta-heading"
              className="font-heading text-[1.75rem] leading-[1.1] sm:text-[2.25rem] font-bold tracking-[-0.02em] text-[var(--ink)] text-balance"
            >
              Ready for the next step?
            </h2>
            <div className="mt-6 flex justify-center">
              <Button variant="primary" size="lg" to="/mentorship">
                <span>Book a session</span>
                <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
