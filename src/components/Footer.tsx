import { Link } from 'react-router-dom';
import { Container } from './Container';
import { NAV_ITEMS } from './NavBar';

const LOGO_SRC = '/assets/aistudio/fol-logo-transparent_fdd00e78.png';

export function Footer() {
  return (
    <footer className="bg-[var(--ink)] text-[color-mix(in_srgb,var(--white)_80%,transparent)]">
      <Container className="py-10 sm:py-12">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between border-b border-[color-mix(in_srgb,var(--white)_14%,transparent)] pb-8">
          <Link
            to="/"
            aria-label="FOL Digital Library — Home"
            className="inline-flex min-h-[44px] w-fit items-center focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--mint)]"
          >
            <img
              src={LOGO_SRC}
              alt="FOL Digital Library"
              className="h-[40px] w-auto object-contain select-none"
              referrerPolicy="no-referrer"
            />
          </Link>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {[...NAV_ITEMS, { label: 'Mentorship', to: '/mentorship' }].map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="inline-flex min-h-[44px] items-center font-sans text-[14px] font-semibold text-[color-mix(in_srgb,var(--white)_80%,transparent)] transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:text-[var(--mint)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--mint)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="font-sans text-[14px] text-[color-mix(in_srgb,var(--white)_80%,transparent)]">
            © 2026 FOL Digital Library
          </p>
        </div>
      </Container>
    </footer>
  );
}
