import type { MouseEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroStageDesktop from '../assets/hero/hero-stage-desktop.webp';
import heroStageMobile from '../assets/hero/hero-stage-mobile.webp';

function HeroBackground() {
  return (
    <div
      aria-hidden="true"
      className="hero-stage-mask pointer-events-none absolute inset-0 z-0 overflow-hidden lg:top-[64px]"
    >
      <picture className="hero-stage-zoom block h-full w-full">
        <source
          media="(min-width: 768px)"
          srcSet={heroStageDesktop}
          width={1672}
          height={941}
        />
        <img
          src={heroStageMobile}
          alt=""
          width={900}
          height={1126}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-[70%_center] md:object-[right_center] lg:object-[right_top]"
        />
      </picture>
    </div>
  );
}

export function CinematicHero() {
  const handleScrollToGuide = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('meet-the-guide');
    if (!target) return;
    event.preventDefault();
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      aria-labelledby="hero-headline"
      className="relative flex min-h-[clamp(640px,100svh,900px)] w-full items-end overflow-hidden bg-[rgba(5,30,22,1)] text-[var(--white)] md:items-center"
    >
      <HeroBackground />

      {/* Desktop legibility & atmospheric overlays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 hidden md:block"
        style={{
          backgroundImage: [
            'linear-gradient(90deg, rgba(5,30,22,0.92) 0%, rgba(5,30,22,0.75) 35%, rgba(5,30,22,0.25) 60%, transparent 80%)',
            'linear-gradient(to top, rgba(14,13,28,0.55), transparent 30%)',
            'linear-gradient(to bottom, rgba(5,30,22,0.56) 0%, rgba(5,30,22,0.2) 13%, transparent 25%)',
            'radial-gradient(ellipse at 66% 48%, transparent 48%, rgba(5,30,22,0.34) 100%)',
          ].join(', '),
        }}
      />

      {/* Mobile stronger bottom legibility gradient keeping speaker visible in upper half */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 md:hidden"
        style={{
          backgroundImage: [
            'linear-gradient(to top, rgba(5,30,22,0.95) 0%, rgba(5,30,22,0.7) 45%, transparent 75%)',
            'linear-gradient(to bottom, rgba(5,30,22,0.52) 0%, transparent 20%)',
            'radial-gradient(ellipse at 55% 32%, transparent 48%, rgba(5,30,22,0.3) 100%)',
          ].join(', '),
        }}
      />

      {/* Content Container: max-width 1240px, ~120px top clearance for fixed nav */}
      <div className="relative z-20 mx-auto w-full max-w-[1240px] px-5 pt-[120px] pb-10 sm:px-8 sm:pb-14 md:py-[120px] lg:px-10">
        <div className="max-w-[620px]">
          {/* Eyebrow + 48px x 2px --mint line */}
          <div
            className="hero-content-rise flex items-center gap-3.5"
            style={{ animationDelay: '0ms' }}
          >
            <p className="font-heading text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-[var(--mint)]">
              THE FOL DIGITAL LIBRARY
            </p>
            <span
              aria-hidden="true"
              className="h-[2px] w-[48px] bg-[var(--mint)]"
            />
          </div>

          {/* Headline */}
          <h1
            id="hero-headline"
            className="hero-content-rise mt-4 font-heading text-[clamp(2.75rem,6vw,4.75rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--white)] [text-shadow:0_2px_24px_rgba(0,0,0,0.35)]"
            style={{ animationDelay: '80ms' }}
          >
            Timeless Wisdom for the{' '}
            <span className="text-[var(--mint)]">Modern Mind.</span>
          </h1>

          {/* Supporting Copy */}
          <p
            className="hero-content-rise mt-5 max-w-[460px] font-sans text-[1.1875rem] leading-[1.6] text-[rgba(255,255,255,0.85)]"
            style={{ animationDelay: '160ms' }}
          >
            A curated place to read, listen, study and grow.
          </p>

          {/* CTAs */}
          <div
            className="hero-content-rise mt-8 flex flex-col gap-3.5 md:flex-row md:flex-wrap md:items-center md:gap-4"
            style={{ animationDelay: '240ms' }}
          >
            <Link
              to="/library"
              className="group inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-[var(--mint)] px-7 py-3 font-heading text-[0.9375rem] font-bold tracking-[0.01em] text-[var(--ink)] transition-transform duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--white)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--mint)] motion-reduce:transform-none motion-reduce:hover:translate-y-0 md:w-auto"
            >
              <span>Explore the Library</span>
              <ArrowRight
                className="h-4 w-4 stroke-[2.25] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                aria-hidden="true"
              />
            </Link>

            <a
              href="#meet-the-guide"
              onClick={handleScrollToGuide}
              className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full border-[1.5px] border-[var(--white)] bg-transparent px-7 py-3 font-heading text-[0.9375rem] font-bold tracking-[0.01em] text-[var(--white)] transition-[transform,background-color] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:bg-[rgba(255,255,255,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--white)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--mint)] motion-reduce:transform-none motion-reduce:hover:translate-y-0 md:w-auto"
            >
              Meet the Guide
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
