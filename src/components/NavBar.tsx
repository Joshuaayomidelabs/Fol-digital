import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { Button } from './Button';
import { Container } from './Container';

export interface NavItem {
  label: string;
  to: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Library', to: '/library' },
  { label: 'Books', to: '/books' },
  { label: 'Media', to: '/media' },
  { label: 'Courses', to: '/courses' },
  { label: 'About', to: '/about' },
];

const LOGO_SRC = '/assets/aistudio/fol-logo-transparent_fdd00e78.png';

export function NavBar() {
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleCloseMenu = () => {
    setMobileMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 ${
          isScrolled ? 'nav-bar-scrolled' : 'nav-bar-top'
        }`}
      >
        <Container
          className={`flex items-center justify-between gap-4 ${
            isScrolled ? 'nav-inner-height-scrolled' : 'nav-inner-height'
          }`}
        >
          {/* Zone 1: White FOL Logo inside a rounded #0E0D1C badge */}
          <Link
            to="/"
            aria-label="FOL Digital Library — Home"
            className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--ink)] px-3.5 md:px-4 transition-[height,transform] duration-[var(--dur-fast)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] ${
              isScrolled ? 'h-[44px] md:h-[50px]' : 'h-[48px] md:h-[56px]'
            }`}
          >
            <img
              src={LOGO_SRC}
              alt="FOL Digital Library"
              className={`w-auto object-contain select-none transition-[height] duration-[var(--dur-fast)] ease-[var(--ease-out)] ${
                isScrolled ? 'h-[26px] md:h-[32px]' : 'h-[30px] md:h-[36px]'
              }`}
              referrerPolicy="no-referrer"
            />
          </Link>

          {/* Zone 2: Desktop Navigation Links with underline sliding from left on hover */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap shrink-0 font-sans text-[13px] uppercase tracking-[0.12em] transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)] after:absolute after:bottom-2.5 after:left-0 after:h-[2px] after:w-full after:origin-left after:bg-[var(--ink)] after:transition-transform after:duration-[var(--dur-fast)] after:ease-[var(--ease-out)] motion-reduce:after:transition-none ${
                    isActive
                      ? 'font-bold text-[var(--ink)] after:scale-x-100'
                      : 'font-semibold text-[color-mix(in_srgb,var(--ink)_85%,transparent)] hover:text-[var(--ink)] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Login (white pill) & Sign Up (ink pill) / Mobile Menu trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden lg:flex items-center gap-2.5">
              <Button variant="secondary" size="md" to="/login">
                <span>Login</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[2.25]" aria-hidden="true" />
              </Button>
              <Button variant="primary" size="md" to="/signup">
                <span>Sign Up</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[2.25]" aria-hidden="true" />
              </Button>
            </div>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-menu"
              aria-label="Open navigation menu"
              className="inline-flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-3.5 text-[13px] font-heading font-bold text-[var(--white)] transition-[transform,opacity] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:-translate-y-0.5 active:scale-[0.97] motion-reduce:transform-none cursor-pointer"
            >
              <span>Menu</span>
              <Menu className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            </button>
          </div>
        </Container>
      </header>

      {/* Full-Screen Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-50 flex flex-col bg-[var(--yellow)] text-[var(--ink)] lg:hidden anim-route-fade"
        >
          <div className="border-b border-[var(--border-ink)]">
            <Container className="flex h-[var(--nav-height)] items-center justify-between">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="FOL Digital Library — Home"
                className="inline-flex h-[48px] shrink-0 items-center justify-center rounded-full bg-[var(--ink)] px-3.5"
              >
                <img
                  src={LOGO_SRC}
                  alt="FOL Digital Library"
                  className="h-[30px] w-auto object-contain select-none"
                  referrerPolicy="no-referrer"
                />
              </Link>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleCloseMenu}
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-[var(--ink)] px-3.5 text-[13px] font-heading font-bold text-[var(--white)] transition-[transform,opacity] duration-[var(--dur-fast)] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:transform-none cursor-pointer"
              >
                <span>Close</span>
                <X className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </button>
            </Container>
          </div>

          <Container className="flex flex-1 flex-col justify-between overflow-y-auto py-8">
            <nav aria-label="Mobile navigation">
              <ul className="flex flex-col border-t border-[var(--border-ink)]">
                {NAV_ITEMS.map((item) => {
                  const isActive = pathname === item.to;
                  return (
                    <li
                      key={item.label}
                      className="border-b border-[var(--border-ink)]"
                    >
                      <Link
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-[52px] w-full items-center justify-between px-2 py-3 font-heading text-[1.5rem] leading-tight transition-colors ${
                          isActive
                            ? 'font-extrabold text-[var(--ink)] underline decoration-[var(--ink)] underline-offset-8 decoration-2'
                            : 'font-bold text-[color-mix(in_srgb,var(--ink)_85%,transparent)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex flex-col gap-3 pt-8">
              <Button
                variant="primary"
                size="lg"
                to="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full"
              >
                <span>Sign Up</span>
                <ArrowRight className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full"
              >
                <span>Login</span>
                <ArrowRight className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
              </Button>
            </div>
          </Container>
        </div>
      )}
    </>
  );
}
