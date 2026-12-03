import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from './Button';
import { Container } from './Container';

export interface NavItem {
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Library', href: '#library' },
  { label: 'Books', href: '#books' },
  { label: 'Media', href: '#media' },
  { label: 'Courses', href: '#courses' },
  { label: 'About', href: '#about' },
];

const LOGO_SRC = '/assets/aistudio/fol-logo-transparent_fdd00e78.png';

interface NavBarProps {
  activeSection?: string;
  onSelectSection?: (label: string, href: string) => void;
  onAuthClick?: (mode: 'login' | 'signup') => void;
}

export function NavBar({
  activeSection,
  onSelectSection,
  onAuthClick,
}: NavBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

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

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    event.preventDefault();
    onSelectSection?.(item.label, item.href);
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  };

  const handleAuth = (mode: 'login' | 'signup') => {
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
    onAuthClick?.(mode);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 ${
          isScrolled ? 'nav-glass-scrolled' : 'nav-glass-top'
        }`}
      >
        <Container className="flex h-[var(--nav-height)] items-center justify-between gap-4">
          {/* Zone 1: Uploaded FOL Logo (left) */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection?.('Home', '#home');
            }}
            aria-label="FOL Digital Library — Home"
            className="inline-flex min-h-[44px] shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--cream)]"
          >
            <img
              src={LOGO_SRC}
              alt="FOL Digital Library"
              className="h-[40px] md:h-[48px] w-auto object-contain select-none"
              referrerPolicy="no-referrer"
            />
          </a>

          {/* Zone 2: Wide-tracked Desktop Navigation Links (center) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.label;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap shrink-0 font-sans text-[12px] lg:text-[13px] font-medium uppercase tracking-[0.14em] transition-colors duration-[180ms] ease-[var(--ease-editorial)] after:absolute after:bottom-2.5 after:left-0 after:h-[1px] after:w-full after:bg-[var(--cream)] after:transition-opacity after:duration-[180ms] ${
                    isActive
                      ? 'text-[var(--cream)] after:opacity-100'
                      : 'text-[var(--muted)] hover:text-[var(--cream)] after:opacity-0 hover:after:opacity-60'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Login & Sign Up pills (desktop) / Menu trigger (mobile & tablet) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden lg:flex items-center gap-2.5">
              <Button variant="outline" size="md" onClick={() => handleAuth('login')}>
                Login
              </Button>
              <Button variant="primary" size="md" onClick={() => handleAuth('signup')}>
                Sign Up
              </Button>
            </div>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-menu"
              aria-label="Open navigation menu"
              className="inline-flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--cream)_40%,transparent)] px-3.5 text-[13px] font-medium text-[var(--cream)] hover:bg-[var(--surface)] transition-colors duration-[180ms] cursor-pointer"
            >
              <span>Menu</span>
              <Menu className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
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
          className="fixed inset-0 z-50 flex flex-col bg-[var(--ink)] text-[var(--cream)] lg:hidden fade-in-editorial"
        >
          <div className="border-b border-[var(--border)]">
            <Container className="flex h-[var(--nav-height)] items-center justify-between">
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  onSelectSection?.('Home', '#home');
                  setMobileMenuOpen(false);
                }}
                aria-label="FOL Digital Library — Home"
                className="inline-flex min-h-[44px] shrink-0 items-center"
              >
                <img
                  src={LOGO_SRC}
                  alt="FOL Digital Library"
                  className="h-[40px] w-auto object-contain select-none"
                  referrerPolicy="no-referrer"
                />
              </a>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleCloseMenu}
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--cream)_40%,transparent)] px-3.5 text-[13px] font-medium text-[var(--cream)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
              >
                <span>Close</span>
                <X className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </Container>
          </div>

          <Container className="flex flex-1 flex-col justify-between overflow-y-auto py-8">
            <nav aria-label="Mobile navigation">
              <ul className="flex flex-col border-t border-[var(--border)]">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.label;
                  return (
                    <li
                      key={item.label}
                      className="border-b border-[var(--border)]"
                    >
                      <a
                        href={item.href}
                        onClick={(e) => handleLinkClick(e, item)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-[52px] w-full items-center justify-between px-2 py-3 font-serif text-[1.75rem] leading-tight transition-colors ${
                          isActive
                            ? 'text-[var(--cream)] underline decoration-[var(--cream)] underline-offset-8 decoration-1'
                            : 'text-[var(--muted)] hover:text-[var(--cream)]'
                        }`}
                      >
                        <span>{item.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex flex-col gap-3 pt-8">
              <Button
                variant="primary"
                size="lg"
                onClick={() => handleAuth('signup')}
                className="w-full"
              >
                Sign Up
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => handleAuth('login')}
                className="w-full"
              >
                Login
              </Button>
            </div>
          </Container>
        </div>
      )}
    </>
  );
}
