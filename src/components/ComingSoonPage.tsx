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
      className="relative flex min-h-[calc(100vh-var(--nav-height))] flex-col justify-between overflow-x-clip bg-[var(--ink)] text-[var(--cream)]"
    >
      {/* Subtle 6% cream radial glow behind centered content */}
      <div
        aria-hidden="true"
        className="coming-soon-glow pointer-events-none absolute inset-0"
      />

      <Container className="relative z-10 flex flex-1 flex-col items-center justify-center py-16 text-center">
        <div className="mx-auto flex max-w-[600px] flex-col items-center">
          <p className="fade-in-editorial font-sans text-[12px] font-medium uppercase tracking-[0.22em] text-[var(--muted)]">
            {isNotFound ? 'NOT FOUND' : 'LAUNCHING SOON'}
          </p>

          <h1
            id="coming-soon-heading"
            className="fade-in-editorial fade-in-delay-1 mt-5 font-serif text-[clamp(40px,5vw,64px)] leading-[1.08] font-normal tracking-[-0.01em] text-[var(--cream)] text-balance"
          >
            <span className="block">{title}</span>
            {!isNotFound && (
              <span className="mt-1 block italic">is coming soon.</span>
            )}
          </h1>

          <p className="fade-in-editorial fade-in-delay-2 mt-6 max-w-[460px] font-sans text-[16px] sm:text-[17px] leading-[1.6] text-[color-mix(in_srgb,var(--cream)_75%,transparent)]">
            {message}
          </p>

          <div className="fade-in-editorial fade-in-delay-3 mt-9">
            <Button variant="primary" size="lg" to="/" className="min-h-[48px]">
              <ArrowLeft className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
              <span>Back to home</span>
            </Button>
          </div>
        </div>
      </Container>

      <footer className="relative z-10 pb-8 pt-4 text-center">
        <Container>
          <p className="font-sans text-[13px] tracking-[0.02em] text-[var(--muted)]">
            © 2026 FOL Digital Library
          </p>
        </Container>
      </footer>
    </section>
  );
}
