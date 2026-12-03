import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from './Button';
import { Container } from './Container';

interface ComingSoonPageProps {
  title: string;
  message?: string;
  isNotFound?: boolean;
}

const DEFAULT_MESSAGE =
  "We're still building this part of the FOL Digital Library. Please check back soon.";

export function ComingSoonPage({
  title,
  message = DEFAULT_MESSAGE,
  isNotFound = false,
}: ComingSoonPageProps) {
  useEffect(() => {
    document.title = `${title} | FOL Digital Library`;

    let robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    const created = !robotsMeta;
    const previousContent = robotsMeta?.getAttribute('content') ?? null;

    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = 'noindex';

    return () => {
      if (!robotsMeta) return;
      if (created) {
        robotsMeta.remove();
      } else if (previousContent !== null) {
        robotsMeta.content = previousContent;
      } else {
        robotsMeta.removeAttribute('content');
      }
    };
  }, [title]);

  return (
    <section
      aria-labelledby="coming-soon-heading"
      className="relative flex min-h-[calc(100vh-var(--nav-height))] flex-col justify-between overflow-hidden bg-[var(--yellow)] text-[var(--ink)]"
    >
      {/* Decorative overlapping circles and quarter-circles drifting slowly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="anim-drift-a absolute -right-20 top-10 h-[240px] w-[240px] rounded-tl-[130px] rounded-bl-[130px] bg-[var(--yellow-mid)]" />
        <div className="anim-drift-b absolute -right-12 -bottom-24 h-[260px] w-[260px] rounded-full bg-[var(--amber)] opacity-80" />
        <div className="anim-drift-c hidden sm:block absolute -left-16 bottom-16 h-[160px] w-[160px] rounded-full bg-[var(--yellow-mid)] opacity-85" />
        <div className="anim-drift-a hidden sm:block absolute right-[12%] bottom-[18%] h-[76px] w-[76px] rounded-full bg-[var(--white)]" />
      </div>

      <Container className="relative z-10 flex flex-1 flex-col items-center justify-center py-16 text-center">
        <div className="mx-auto flex max-w-[600px] flex-col items-center">
          <p className="anim-rise-24 font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
            {isNotFound ? 'NOT FOUND' : 'LAUNCHING SOON'}
          </p>

          <h1
            id="coming-soon-heading"
            className="anim-rise-24 mt-5 font-heading text-[clamp(38px,5vw,60px)] leading-[1.06] font-extrabold tracking-[-0.03em] text-[var(--ink)] text-balance"
            style={{ animationDelay: '80ms' }}
          >
            <span className="block">{title}</span>
            {!isNotFound && (
              <span className="mt-1 block italic font-bold">is coming soon.</span>
            )}
          </h1>

          <p
            className="anim-rise-24 mt-6 max-w-[460px] font-sans text-[16px] sm:text-[17px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]"
            style={{ animationDelay: '160ms' }}
          >
            {message}
          </p>

          <div className="anim-rise-24 mt-9" style={{ animationDelay: '240ms' }}>
            <Button
              variant="primary"
              size="lg"
              to="/"
              className="min-h-[48px] hover:[&_svg]:-translate-x-1"
            >
              <ArrowLeft className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              <span>Back to home</span>
            </Button>
          </div>
        </div>
      </Container>

      <footer className="relative z-10 pb-8 pt-4 text-center">
        <Container>
          <p className="font-sans text-[13px] font-semibold tracking-[0.02em] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
            © 2026 FOL Digital Library
          </p>
        </Container>
      </footer>
    </section>
  );
}
