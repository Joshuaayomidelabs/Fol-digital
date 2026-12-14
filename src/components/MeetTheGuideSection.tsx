import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import guidePortrait from '../assets/guide-cutout-praying.webp';
import { GUIDE_NAME } from '../config/site';
import { useInViewOnce } from '../hooks/useInViewOnce';

const ROLE_TAGS = ['Transformative Leader', 'Author', 'Mentor'] as const;

interface MeetTheGuideSectionProps {
  compactTopPadding?: boolean;
}

export function MeetTheGuideSection({
  compactTopPadding = false,
}: MeetTheGuideSectionProps) {
  const [sectionRef, isVisible] = useInViewOnce<HTMLElement>(0.12);
  const [bioExpanded, setBioExpanded] = useState(false);

  const revealItemClass = (visible: boolean) =>
    `reveal-fade-up-20 motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
      visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
    }`;

  return (
    <section
      ref={sectionRef}
      id="meet-the-guide"
      aria-labelledby="meet-the-guide-heading"
      className="relative scroll-mt-[var(--nav-height)] overflow-x-hidden bg-[var(--page)] text-[var(--ink)]"
    >
      {/* Decorative --mint-tint circles at top-right and bottom-right corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-24 -top-20 h-[220px] w-[220px] rounded-full bg-[var(--mint-tint)] opacity-70 sm:-right-28 sm:-top-24 sm:h-[300px] sm:w-[300px]" />
        <div className="absolute -bottom-24 -right-20 h-[240px] w-[240px] rounded-full bg-[var(--mint-tint)] opacity-65 sm:-bottom-28 sm:-right-24 sm:h-[320px] sm:w-[320px]" />
      </div>

      <div className="relative z-10 grid w-full grid-cols-1 md:grid-cols-[40%_60%] lg:grid-cols-[42%_58%]">
        {/* Left Panel: Full-bleed dark gradient arch panel clipping its contents */}
        <div
          className="relative flex items-end justify-center self-stretch overflow-hidden rounded-b-[40px] pt-16 sm:pt-20 md:rounded-b-none md:rounded-tr-[28%_100%] md:pt-14"
          style={{
            background:
              'linear-gradient(160deg, color-mix(in srgb, var(--mint-deep) 70%, var(--ink)) 0%, color-mix(in srgb, var(--mint-deep) 35%, var(--ink)) 100%)',
          }}
        >
          {/* Shared portrait-sized anchor box (825x726): keeps ring and glow centred on head/face */}
          <div className="pointer-events-none relative z-10 aspect-[825/726] w-full lg:absolute lg:bottom-0 lg:left-1/2 lg:h-[85%] lg:w-auto lg:max-w-none lg:-translate-x-1/2">
            {/* Soft --mint radial glow (15% opacity) + thin ring centred behind head/face */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
            >
              <div
                className="absolute left-[52.5%] top-[24%] aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full lg:top-[26%] lg:w-[68%]"
                style={{
                  background:
                    'radial-gradient(circle, color-mix(in srgb, var(--mint) 15%, transparent) 0%, transparent 70%)',
                }}
              />
              <div className="absolute left-[52.5%] top-[24%] aspect-square w-[54%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[color-mix(in_srgb,var(--mint)_60%,transparent)] lg:top-[26%] lg:w-[42%]" />
            </div>

            {/* Portrait: fills anchor box, bottom-anchored, centred horizontally, no head cropping */}
            <img
              src={guidePortrait}
              alt="Farouq Olusola Lawson"
              width={825}
              height={726}
              loading="lazy"
              decoding="async"
              className={`relative z-10 block h-full w-full lg:w-auto lg:max-w-none select-none object-contain object-bottom ${revealItemClass(
                isVisible
              )}`}
              style={{
                objectPosition: 'bottom center',
                transitionDelay: isVisible ? '60ms' : '0ms',
              }}
            />
          </div>
        </div>

        {/* Right Column: Editorial Copy, Credentials, Quote Card & CTA */}
        <div
          className={`relative z-20 flex min-w-0 items-center px-[24px] py-12 md:py-[64px] md:pl-10 md:pr-[24px] lg:pl-[64px] lg:pr-[max(2.5rem,calc((100vw-1200px)/2+2.5rem))] ${
            compactTopPadding ? 'lg:py-[64px]' : 'lg:py-[80px]'
          }`}
        >
          <div className="w-full max-w-[640px]">
            {/* Eyebrow + 56px x 2px line */}
            <div
              className={`flex items-center gap-3.5 ${revealItemClass(
                isVisible
              )}`}
              style={{ transitionDelay: isVisible ? '0ms' : '0ms' }}
            >
              <p className="font-heading text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-[var(--mint-deep)]">
                MEET THE GUIDE
              </p>
              <span
                aria-hidden="true"
                className="h-[2px] w-[56px] bg-[var(--mint-deep)]"
              />
            </div>

            {/* Name (h2) */}
            <h2
              id="meet-the-guide-heading"
              className={`mt-4 font-heading text-[2.25rem] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--ink)] md:text-[clamp(2rem,3.6vw,2.75rem)] lg:text-[clamp(2.25rem,4.4vw,3.75rem)] ${revealItemClass(
                isVisible
              )}`}
              style={{ transitionDelay: isVisible ? '80ms' : '0ms' }}
            >
              {GUIDE_NAME}
            </h2>

            {/* Role badges */}
            <div
              className={`mt-5 flex flex-wrap items-center gap-2.5 ${revealItemClass(
                isVisible
              )}`}
              style={{ transitionDelay: isVisible ? '160ms' : '0ms' }}
            >
              {ROLE_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full bg-[var(--mint-tint)] px-3.5 py-1.5 font-heading text-[0.875rem] font-semibold leading-none text-[var(--ink)]"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Approved Biography Paragraphs (word-for-word) */}
            <div
              className={`mt-6 max-w-[640px] ${revealItemClass(isVisible)}`}
              style={{ transitionDelay: isVisible ? '240ms' : '0ms' }}
            >
              <div className="space-y-4 font-sans text-[1.0625rem] leading-[1.7] text-[rgba(14,13,28,0.8)] md:text-[0.975rem] lg:text-[1.0625rem]">
                <p>
                  {GUIDE_NAME} is a transformative leader, author, and global
                  speaker passionate about shaping culture and raising leaders
                  who influence industries and nations. He is the Director of
                  Konerstone Christian Center, a thriving global network with
                  over 15 campuses across Africa, Europe and North America, and
                  the Founder of FOL Ministries.
                </p>
                <p>
                  For over two decades, FOL has traveled extensively across
                  continents, inspiring thousands through his work as a
                  communicator, thought-leader, and convener of large-scale
                  gatherings attended by people in their thousands.
                </p>
                <div
                  id="guide-bio-more"
                  className={`space-y-4 ${
                    bioExpanded ? 'block' : 'hidden md:block'
                  }`}
                >
                  <p>
                    As an author, he has written several impactful books
                    including Be Not Conformed, Leadership with Purpose and Word
                    of Faith.
                  </p>
                  <p>
                    His unique ability to distill profound truths into
                    practical, actionable insights has positioned him as a
                    mentor to leaders, entrepreneurs, and professionals seeking
                    transformation in their spheres of influence.
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-expanded={bioExpanded}
                aria-controls="guide-bio-more"
                onClick={() => setBioExpanded((prev) => !prev)}
                className="mt-3 inline-flex min-h-[44px] cursor-pointer items-center font-heading text-[0.9375rem] font-bold text-[var(--mint-deep)] underline decoration-[var(--mint)] decoration-2 underline-offset-4 transition-colors hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--mint-deep)] md:hidden"
              >
                {bioExpanded ? 'Read less' : 'Read more'}
              </button>
            </div>

            {/* Credentials Row */}
            <div
              className={`mt-7 grid grid-cols-[1fr_auto_1fr] items-stretch gap-4 border-y border-[rgba(14,13,28,0.08)] py-5 sm:gap-6 ${revealItemClass(
                isVisible
              )}`}
              style={{ transitionDelay: isVisible ? '320ms' : '0ms' }}
            >
              <div>
                <p className="font-heading text-[1.5rem] font-bold leading-none tracking-[-0.02em] text-[var(--mint-deep)] lg:text-[1.75rem]">
                  20+
                </p>
                <p className="mt-1.5 font-sans text-[0.875rem] leading-[1.45] text-[rgba(14,13,28,0.7)]">
                  Years of leadership, speaking and mentoring
                </p>
              </div>

              <div
                aria-hidden="true"
                className="w-px self-stretch bg-[rgba(14,13,28,0.12)]"
              />

              <div>
                <p className="font-heading text-[1.5rem] font-bold leading-none tracking-[-0.02em] text-[var(--mint-deep)] lg:text-[1.75rem]">
                  15+
                </p>
                <p className="mt-1.5 font-sans text-[0.875rem] leading-[1.45] text-[rgba(14,13,28,0.7)]">
                  Campuses across Africa, Europe and North America
                </p>
              </div>
            </div>

            {/* Quote Card */}
            <div
              className={`mt-7 flex items-center gap-4 rounded-[18px] bg-[var(--mint-tint)] px-[24px] py-[20px] sm:gap-5 ${revealItemClass(
                isVisible
              )}`}
              style={{ transitionDelay: isVisible ? '400ms' : '0ms' }}
            >
              <svg
                width="30"
                height="24"
                viewBox="0 0 30 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0 text-[var(--mint-deep)]"
              >
                <path
                  d="M12.5 2.4C7.9 4.5 5.4 8.2 5.2 12.2H9.8C11.7 12.2 13.1 13.6 13.1 15.6V20.5C13.1 22.4 11.7 23.8 9.8 23.8H3.9C1.8 23.8 0.3 22.2 0.3 20V14.4C0.3 7.5 4.2 2.2 10.9 0L12.5 2.4ZM28.9 2.4C24.3 4.5 21.8 8.2 21.6 12.2H26.2C28.1 12.2 29.5 13.6 29.5 15.6V20.5C29.5 22.4 28.1 23.8 26.2 23.8H20.3C18.2 23.8 16.7 22.2 16.7 20V14.4C16.7 7.5 20.6 2.2 27.3 0L28.9 2.4Z"
                  fill="currentColor"
                />
              </svg>

              <div
                aria-hidden="true"
                className="w-px self-stretch bg-[color-mix(in_srgb,var(--mint-deep)_28%,transparent)]"
              />

              <p className="font-heading text-[1.125rem] font-semibold italic leading-[1.4] text-[var(--ink)] lg:text-[1.25rem]">
                Every leader today was formerly a mentor.
              </p>
            </div>

            {/* CTA Pill */}
            <div
              className={`mt-8 ${revealItemClass(isVisible)}`}
              style={{ transitionDelay: isVisible ? '480ms' : '0ms' }}
            >
              <Link
                to="/books"
                className="group inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-full bg-[var(--mint)] px-7 py-3 font-heading text-[0.9375rem] font-bold tracking-[0.01em] text-[var(--ink)] shadow-[0_10px_24px_rgba(39,195,147,0.22)] transition-transform duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--mint-deep)] motion-reduce:transform-none motion-reduce:hover:translate-y-0 md:w-auto"
              >
                <span>Explore His Books</span>
                <ArrowRight
                  className="h-4 w-4 stroke-[2.25] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
