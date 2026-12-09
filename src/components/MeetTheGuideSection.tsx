import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { GUIDE_NAME } from '../config/site';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { Button } from './Button';
import { Container } from './Container';

const GUIDE_PORTRAIT_SRC = '/assets/aistudio/guide-cutout_8c6e1993.png';

const ROLE_TAGS = ['Transformative Leader', 'Author', 'Mentor'];

interface MeetTheGuideSectionProps {
  compactTopPadding?: boolean;
}

export function MeetTheGuideSection({
  compactTopPadding = false,
}: MeetTheGuideSectionProps) {
  const [sectionRef, isVisible] = useInViewOnce<HTMLElement>(0.15);
  const [portraitError, setPortraitError] = useState(false);

  return (
    <section
      ref={sectionRef}
      id="meet-the-guide"
      aria-labelledby="meet-the-guide-heading"
      className="relative scroll-mt-[var(--nav-height)] overflow-hidden bg-[var(--white)] text-[var(--ink)]"
    >
      {/* Very soft --mint-tint circle cropped at top-right corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="anim-drift-a absolute -right-28 -top-24 h-[340px] w-[340px] rounded-full bg-[var(--mint-tint)] opacity-60" />
      </div>

      <Container
        className={`relative z-10 ${
          compactTopPadding
            ? 'pt-8 pb-16 sm:pt-10 sm:pb-20 lg:pt-12 lg:pb-24'
            : 'py-16 sm:py-20 lg:py-24'
        }`}
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-12 xl:gap-16">
          {/* Text Column (left on desktop, second on mobile) */}
          <div
            className={`order-2 lg:order-1 lg:col-span-6 min-w-0 reveal-fade-up-28 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
            }`}
          >
            <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--mint-deep)]">
              MEET THE GUIDE
            </p>

            <h2
              id="meet-the-guide-heading"
              className="mt-4 font-heading text-[2rem] leading-[1.08] sm:text-[2.5rem] lg:text-[2.85rem] font-extrabold tracking-[-0.025em] text-[var(--ink)] text-balance"
            >
              {GUIDE_NAME}
            </h2>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {ROLE_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full border border-[var(--border-ink)] bg-[var(--mint-surface)] px-3.5 py-1.5 font-heading text-[13px] font-bold text-[var(--ink)]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-6 space-y-4 font-sans text-[17px] leading-[1.65] text-[color-mix(in_srgb,var(--ink)_90%,transparent)]">
              <p>
                {GUIDE_NAME} is a transformative leader, author, and global
                speaker passionate about shaping culture and raising leaders who
                influence industries and nations. He is the Director of
                Konerstone Christian Center, a thriving global network with over
                15 campuses across Africa, Europe and North America, and the
                Founder of FOL Ministries.
              </p>
              <p>
                For over two decades, FOL has traveled extensively across
                continents, inspiring thousands through his work as a
                communicator, thought-leader, and convener of large-scale
                gatherings attended by people in their thousands.
              </p>
              <p>
                As an author, he has written several impactful books including
                Be Not Conformed, Leadership with Purpose and Word of Faith.
              </p>
              <p>
                His unique ability to distill profound truths into practical,
                actionable insights has positioned him as a mentor to leaders,
                entrepreneurs, and professionals seeking transformation in their
                spheres of influence.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button variant="primary" size="lg" to="/mentorship">
                <span>Book a session</span>
                <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </Button>
              <Button variant="secondary" size="lg" to="/library?type=book">
                <span>Get his books</span>
              </Button>
            </div>
          </div>

          {/* Portrait Composition Column (right on desktop, first on mobile) */}
          <div className="order-1 lg:order-2 lg:col-span-6 min-w-0">
            <div className="relative mx-auto flex min-h-[400px] w-full max-w-[490px] items-end justify-center pt-10 sm:min-h-[490px] sm:pt-14">
              {/* Layered decorative circles behind portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                {/* --mint-tint ring */}
                <div
                  className={`reveal-scale-in absolute right-3 top-6 h-[240px] w-[240px] rounded-full border-[14px] border-[var(--mint-tint)] sm:right-6 sm:top-8 sm:h-[300px] sm:w-[300px] sm:border-[18px] ${
                    isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                  }`}
                  style={{
                    transitionDelay: isVisible ? '60ms' : '0ms',
                  }}
                />

                {/* Large --mint circle */}
                <div
                  className={`reveal-scale-in absolute bottom-3 left-1/2 h-[290px] w-[290px] -translate-x-1/2 rounded-full bg-[var(--mint)] sm:bottom-4 sm:h-[360px] sm:w-[360px] ${
                    isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                  }`}
                  style={{
                    transitionDelay: isVisible ? '140ms' : '0ms',
                  }}
                />

                {/* Smaller white circle overlapping the mint circle */}
                <div
                  className={`reveal-scale-in absolute left-4 top-16 h-[116px] w-[116px] rounded-full border border-[var(--border-ink)] bg-[var(--white)] sm:left-6 sm:top-20 sm:h-[144px] sm:w-[144px] ${
                    isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                  }`}
                  style={{
                    transitionDelay: isVisible ? '220ms' : '0ms',
                  }}
                />

                {/* Small --mint-deep circle at corner */}
                <div
                  className={`reveal-scale-in absolute bottom-12 right-5 h-[52px] w-[52px] rounded-full bg-[var(--mint-deep)] sm:bottom-16 sm:right-7 sm:h-[64px] sm:w-[64px] ${
                    isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                  }`}
                  style={{
                    transitionDelay: isVisible ? '300ms' : '0ms',
                  }}
                />
              </div>

              {/* Portrait rising 24px and fading in, overlapping top of circles */}
              <div
                className={`relative z-10 flex w-full justify-center reveal-fade-up-28 ${
                  isVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-6'
                }`}
                style={{
                  transitionDelay: isVisible ? '120ms' : '0ms',
                }}
              >
                {!portraitError ? (
                  <img
                    src={GUIDE_PORTRAIT_SRC}
                    alt={`Portrait of ${GUIDE_NAME}`}
                    width={712}
                    height={892}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitError(true)}
                    className="block h-auto w-[84%] max-w-[380px] select-none object-contain sm:w-[82%] sm:max-w-[410px]"
                  />
                ) : (
                  <div className="flex aspect-[4/5] w-[82%] max-w-[380px] items-center justify-center rounded-[24px] border border-[var(--border-ink)] bg-[var(--mint-tint)] p-6 text-center">
                    <span className="font-heading text-lg font-bold text-[var(--ink)]">
                      {GUIDE_NAME}
                    </span>
                  </div>
                )}
              </div>

              {/* Floating white card at bottom-left */}
              <div className="anim-card-float-6 absolute bottom-3 left-2 z-20 max-w-[235px] rounded-[18px] border border-[var(--border-ink)] bg-[var(--white)] px-4 py-3 shadow-[0_14px_32px_color-mix(in_srgb,var(--ink)_14%,transparent)] sm:bottom-5 sm:left-0 sm:max-w-[265px] sm:px-5 sm:py-3.5">
                <p className="font-heading text-[14px] sm:text-[15px] font-bold leading-snug text-[var(--ink)]">
                  Every leader today was formerly a mentor
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
