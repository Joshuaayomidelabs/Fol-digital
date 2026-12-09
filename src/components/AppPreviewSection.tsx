import { Play, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import appPhoneHandImg from '../assets/app-phone-hand.webp';
import heroGuideImg from '../assets/hero/hero-guide.webp';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { Container } from './Container';

const STORE_PILLS = [
  {
    name: 'App Store',
    ariaLabel: 'App Store, coming soon',
    icon: Smartphone,
  },
  {
    name: 'Google Play',
    ariaLabel: 'Google Play, coming soon',
    icon: Play,
  },
];

export function AppPreviewSection() {
  const [sectionRef, isVisible] = useInViewOnce<HTMLElement>(0.15);

  return (
    <section
      ref={sectionRef}
      id="mobile-app-preview"
      aria-labelledby="app-preview-heading"
      className="bg-[var(--page)] pt-[96px] pb-[24px] text-[var(--ink)]"
    >
      <Container>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-[20px]">
          {/* Left Card: Light neutral (#F3F5F7), Copy, Coming Soon Store Pills, Browser Link & Guide Portrait */}
          <div
            className={`reveal-fade-up-16 relative overflow-hidden rounded-[28px] bg-[#F3F5F7] p-6 lg:h-[560px] lg:rounded-[40px] lg:px-10 lg:pt-8 lg:pb-7 ${
              isVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-4'
            }`}
          >
            {/* Soft --mint-tint circle/arc behind portrait, partly cut by bottom-right card edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-10 z-0 h-[210px] w-[210px] rounded-full bg-[var(--mint-tint)] sm:h-[250px] sm:w-[250px] lg:-bottom-20 lg:-right-12 lg:h-[300px] lg:w-[300px]"
            />

            <div className="relative z-10 flex h-full flex-col justify-between pb-[155px] sm:pb-[175px] lg:max-w-[355px] lg:pb-0">
              <div>
                <p className="font-heading text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-[var(--mint-deep)]">
                  FOL Digital Library
                </p>

                <h2
                  id="app-preview-heading"
                  className="mt-3 lg:mt-2.5 font-heading text-[clamp(2.5rem,4.6vw,4rem)] leading-[1.04] font-bold tracking-[-0.03em] text-[var(--ink)]"
                >
                  <span className="block">Timeless</span>
                  <span className="block">Wisdom.</span>
                  <span className="block">Now in Your</span>
                  <span className="block text-[var(--mint-deep)]">Pocket.</span>
                </h2>

                <p className="mt-3.5 lg:mt-3 max-w-[345px] font-sans text-[1.0625rem] leading-[1.5] text-[color-mix(in_srgb,var(--ink)_70%,transparent)]">
                  Read, listen and study on any phone. Browse books, teachings,
                  journals and courses from the FOL Digital Library, wherever
                  you go.
                </p>
              </div>

              <div className="mt-6 lg:mt-4">
                <div className="grid grid-cols-1 gap-2.5 min-[370px]:grid-cols-2 lg:flex lg:flex-nowrap lg:items-center">
                  {STORE_PILLS.map(({ name, ariaLabel, icon: Icon }) => (
                    <div
                      key={name}
                      role="img"
                      aria-label={ariaLabel}
                      className="flex min-h-[52px] w-full items-center gap-2.5 rounded-[14px] bg-[var(--ink)] px-3.5 py-2 text-[var(--white)] select-none lg:w-auto lg:shrink-0"
                    >
                      <Icon
                        className="h-5 w-5 shrink-0 stroke-[1.8]"
                        aria-hidden="true"
                      />
                      <span className="flex flex-col text-left">
                        <span className="font-sans text-[10px] font-bold uppercase tracking-[0.08em] leading-none text-[color-mix(in_srgb,var(--white)_78%,transparent)]">
                          COMING SOON
                        </span>
                        <span className="mt-1 font-heading text-[15px] font-semibold leading-none whitespace-nowrap text-[var(--white)]">
                          {name}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 lg:mt-2.5">
                  <Link
                    to="/library"
                    className="inline-flex min-h-[32px] items-center font-sans text-[15px] font-semibold text-[var(--mint-deep)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint-deep)]"
                  >
                    Use it in your browser today →
                  </Link>
                </div>
              </div>
            </div>

            {/* Guide portrait anchored at bottom-right corner, cropped cleanly by card edge */}
            <img
              src={heroGuideImg}
              alt="Farouq Olusola Lawson"
              width={640}
              height={802}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute -bottom-2 -right-3 z-[5] h-auto w-[160px] select-none object-contain sm:w-[190px] lg:-right-4 lg:w-[240px]"
            />
          </div>

          {/* Right Card: --mint-tint card with soft --mint depth circle and floating phone-in-hand preview */}
          <div
            className={`reveal-fade-up-16 relative h-[420px] overflow-hidden rounded-[28px] bg-[var(--mint-tint)] p-6 lg:h-[560px] lg:rounded-[40px] lg:p-10 ${
              isVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-4'
            }`}
            style={{ transitionDelay: isVisible ? '80ms' : '0ms' }}
          >
            {/* Soft --mint circle (~55% opacity) behind phone for depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color-mix(in_srgb,var(--mint)_55%,transparent)] sm:h-[320px] sm:w-[320px] lg:h-[380px] lg:w-[380px]"
            />

            {/* Floating phone preview anchored so phone is centered and arm bleeds off bottom-right corner */}
            <div className="app-phone-float pointer-events-none absolute -bottom-6 -right-4 z-10 w-[300px] max-w-[300px] sm:w-[340px] sm:max-w-[340px] lg:-bottom-7 lg:-right-4 lg:w-[420px] lg:max-w-[420px]">
              <img
                src={appPhoneHandImg}
                alt="FOL Digital Library app preview on a phone"
                width={573}
                height={762}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="block h-auto w-full select-none object-contain"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
