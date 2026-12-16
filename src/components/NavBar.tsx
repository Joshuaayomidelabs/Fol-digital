import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import folDarkLogo from '../assets/fol-logo-dark-transparent.png';
import folLogo from '../assets/fol-logo-transparent.png';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';
import { Container } from './Container';
import { UserAvatar } from './UserAvatar';

export interface NavItem {
  label: string;
  to: string;
  hideOnCompactSignedIn?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Library', to: '/library' },
  { label: 'Books', to: '/books' },
  { label: 'Media', to: '/media' },
  { label: 'Courses', to: '/courses' },
  { label: 'About', to: '/about' },
];

const SIGNED_IN_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Home', to: '/', hideOnCompactSignedIn: true },
  { label: 'Library', to: '/library' },
  { label: 'Books', to: '/books' },
  { label: 'Media', to: '/media' },
  { label: 'Courses', to: '/courses' },
  { label: 'About', to: '/about', hideOnCompactSignedIn: true },
];

export interface NavBarProps {
  variant?: 'hero' | 'solid';
}

export function NavBar({ variant = 'solid' }: NavBarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, profile, avatarUrl, isAdmin, loading, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPastForty, setIsPastForty] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isOverHero = variant === 'hero' && !isPastForty;

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const accountContainerRef = useRef<HTMLDivElement>(null);
  const accountTriggerRef = useRef<HTMLButtonElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const accountTriggerId = useId();
  const accountMenuId = useId();

  const activeNavItems = user ? SIGNED_IN_NAV_ITEMS : NAV_ITEMS;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setAccountMenuOpen(false);
      setMobileMenuOpen(false);
      navigate('/', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
      setIsPastForty(window.scrollY >= 40);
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

  useEffect(() => {
    if (!accountMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        accountContainerRef.current &&
        !accountContainerRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };

    const handleWindowKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setAccountMenuOpen(false);
        accountTriggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleWindowKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleWindowKeyDown);
    };
  }, [accountMenuOpen]);

  const focusAccountMenuItem = (target: 'first' | 'last') => {
    requestAnimationFrame(() => {
      const items = accountMenuRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]'
      );
      if (!items || items.length === 0) return;
      const el = target === 'first' ? items[0] : items[items.length - 1];
      el?.focus();
    });
  };

  const handleAccountTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!accountMenuOpen) {
        setAccountMenuOpen(true);
      }
      focusAccountMenuItem('first');
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!accountMenuOpen) {
        setAccountMenuOpen(true);
      }
      focusAccountMenuItem('last');
    }
  };

  const handleAccountMenuKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>
  ) => {
    const items = Array.from(
      accountMenuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ??
        []
    );
    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % items.length : 0;
      items[nextIndex]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex =
        currentIndex >= 0
          ? (currentIndex - 1 + items.length) % items.length
          : items.length - 1;
      items[prevIndex]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === 'Tab') {
      setAccountMenuOpen(false);
    }
  };

  const handleCloseMenu = () => {
    setMobileMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-[background-color,border-color,box-shadow] duration-200 ease-[var(--ease-out)] ${
          isOverHero
            ? 'border-b border-transparent bg-transparent shadow-none'
            : isScrolled
              ? 'nav-bar-scrolled'
              : 'nav-bar-top'
        }`}
      >
        <Container
          className={`flex items-center justify-between gap-4 ${
            isScrolled ? 'nav-inner-height-scrolled' : 'nav-inner-height'
          }`}
        >
          {/* Zone 1: FOL Logo (white over dark hero, dark on solid white navbar) */}
          <Link
            to="/"
            aria-label="FOL Digital Library — Home"
            className={`inline-flex min-h-[44px] shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-3 ${
              isOverHero
                ? 'focus-visible:outline-[var(--white)]'
                : 'focus-visible:outline-[var(--ink)]'
            }`}
          >
            <img
              src={isOverHero ? folLogo : folDarkLogo}
              alt="FOL Digital Library"
              width={844}
              height={445}
              className="h-[40px] md:h-[52px] w-auto object-contain select-none"
              referrerPolicy="no-referrer"
            />
          </Link>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7"
          >
            {activeNavItems.map((item) => {
              const isActive = pathname === item.to;
              const visibilityClass = item.hideOnCompactSignedIn
                ? 'hidden xl:inline-flex'
                : 'inline-flex';
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative ${visibilityClass} min-h-[44px] items-center whitespace-nowrap shrink-0 font-heading text-[14px] font-semibold uppercase tracking-[0.08em] transition-colors duration-200 ease-[var(--ease-out)] after:absolute after:bottom-2.5 after:left-0 after:h-[2px] after:w-full after:origin-left after:bg-[var(--mint)] after:transition-transform after:duration-[var(--dur-fast)] after:ease-[var(--ease-out)] motion-reduce:after:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 ${
                    isOverHero
                      ? `focus-visible:outline-[var(--white)] ${
                          isActive
                            ? 'text-[var(--mint)] after:scale-x-100'
                            : 'text-[var(--white)] hover:text-[var(--mint)] after:scale-x-0 hover:after:scale-x-100'
                        }`
                      : `focus-visible:outline-[var(--ink)] ${
                          isActive
                            ? 'text-[var(--mint-deep)] after:scale-x-100'
                            : 'text-[var(--ink)] hover:text-[var(--mint-deep)] after:scale-x-0 hover:after:scale-x-100'
                        }`
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Auth actions (loading placeholder / Account dropdown / Login + Sign Up) & Mobile Menu trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden lg:flex items-center gap-2.5">
              {loading ? (
                <div aria-hidden="true" className="flex items-center gap-2.5">
                  <span
                    className={`h-[44px] w-[112px] rounded-full animate-pulse motion-reduce:animate-none ${
                      isOverHero
                        ? 'bg-[rgba(255,255,255,0.16)]'
                        : 'bg-[var(--mint-surface)]'
                    }`}
                  />
                </div>
              ) : user ? (
                <div ref={accountContainerRef} className="relative">
                  <button
                    ref={accountTriggerRef}
                    id={accountTriggerId}
                    type="button"
                    aria-expanded={accountMenuOpen}
                    aria-haspopup="menu"
                    aria-controls={accountMenuId}
                    onClick={() => setAccountMenuOpen((prev) => !prev)}
                    onKeyDown={handleAccountTriggerKeyDown}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border pl-1.5 pr-3.5 py-1.5 font-heading text-[13px] font-semibold tracking-[0.02em] whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color] duration-200 ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:transform-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 ${
                      isOverHero
                        ? 'border-[var(--white)] bg-transparent text-[var(--white)] hover:bg-[color-mix(in_srgb,var(--white)_12%,transparent)] focus-visible:outline-[var(--white)]'
                        : 'border-[var(--ink)] bg-transparent text-[var(--ink)] hover:bg-[var(--mint-tint)] focus-visible:outline-[var(--ink)]'
                    }`}
                  >
                    <UserAvatar
                      src={avatarUrl}
                      name={
                        profile?.full_name ||
                        (typeof user.user_metadata?.full_name === 'string'
                          ? user.user_metadata.full_name
                          : '')
                      }
                      email={user.email}
                      size={32}
                      decorative
                      className={
                        isOverHero
                          ? 'ring-1 ring-[rgba(255,255,255,0.45)]'
                          : 'ring-1 ring-[var(--border-ink)]'
                      }
                    />
                    <span>Account</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 stroke-[2.25] transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] motion-reduce:transition-none ${
                        accountMenuOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {accountMenuOpen && (
                    <div
                      ref={accountMenuRef}
                      id={accountMenuId}
                      role="menu"
                      aria-labelledby={accountTriggerId}
                      onKeyDown={handleAccountMenuKeyDown}
                      className="absolute right-0 top-[calc(100%+8px)] z-50 min-w-[210px] rounded-[16px] border border-[var(--border-ink)] bg-[var(--white)] p-2 shadow-[0_12px_32px_color-mix(in_srgb,var(--ink)_12%,transparent)]"
                    >
                      <Link
                        role="menuitem"
                        to="/dashboard"
                        onClick={() => setAccountMenuOpen(false)}
                        className={`flex min-h-[44px] w-full items-center rounded-[10px] px-3.5 py-2 font-sans text-[14px] whitespace-nowrap transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
                          pathname === '/dashboard'
                            ? 'bg-[var(--mint-tint)] font-bold text-[var(--ink)]'
                            : 'font-semibold text-[var(--ink)] hover:bg-[var(--mint-surface)]'
                        }`}
                      >
                        Dashboard
                      </Link>
                      <Link
                        role="menuitem"
                        to="/account"
                        onClick={() => setAccountMenuOpen(false)}
                        className={`flex min-h-[44px] w-full items-center rounded-[10px] px-3.5 py-2 font-sans text-[14px] whitespace-nowrap transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
                          pathname === '/account'
                            ? 'bg-[var(--mint-tint)] font-bold text-[var(--ink)]'
                            : 'font-semibold text-[var(--ink)] hover:bg-[var(--mint-surface)]'
                        }`}
                      >
                        Account settings
                      </Link>
                      {isAdmin && (
                        <Link
                          role="menuitem"
                          to="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className={`flex min-h-[44px] w-full items-center rounded-[10px] px-3.5 py-2 font-sans text-[14px] whitespace-nowrap transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
                            pathname === '/admin' || pathname.startsWith('/admin/')
                              ? 'bg-[var(--mint-tint)] font-bold text-[var(--ink)]'
                              : 'font-semibold text-[var(--ink)] hover:bg-[var(--mint-surface)]'
                          }`}
                        >
                          Admin
                        </Link>
                      )}
                      <div className="my-1 border-t border-[var(--border-ink)]" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="flex min-h-[44px] w-full items-center rounded-[10px] px-3.5 py-2 text-left font-sans text-[14px] font-semibold text-[var(--ink)] whitespace-nowrap transition-colors duration-[var(--dur-fast)] hover:bg-[var(--mint-surface)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                      >
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Button
                    variant={isOverHero ? 'secondaryOnInk' : 'secondary'}
                    size="md"
                    to="/login"
                    className={
                      isOverHero ? 'focus-visible:!outline-[var(--white)]' : ''
                    }
                  >
                    <span>Login</span>
                    <ArrowRight className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
                  </Button>
                  <Button variant="primary" size="md" to="/signup">
                    <span>Sign Up</span>
                    <ArrowRight className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
                  </Button>
                </>
              )}
            </div>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-menu"
              aria-label="Open navigation menu"
              className={`inline-flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border px-3.5 text-[13px] font-heading font-semibold transition-[transform,background-color,border-color,color] duration-200 ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:transform-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 ${
                isOverHero
                  ? 'border-[var(--white)] bg-transparent text-[var(--white)] hover:bg-[color-mix(in_srgb,var(--white)_12%,transparent)] focus-visible:outline-[var(--white)]'
                  : 'border-[var(--ink)] bg-transparent text-[var(--ink)] hover:bg-[var(--mint-tint)] focus-visible:outline-[var(--ink)]'
              }`}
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
          className="fixed inset-0 z-50 flex flex-col bg-[var(--white)] text-[var(--ink)] lg:hidden anim-route-fade"
        >
          <div className="border-b border-[var(--border-ink)]">
            <Container className="flex h-[var(--nav-height)] items-center justify-between">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="FOL Digital Library — Home"
                className="inline-flex min-h-[44px] shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
              >
                <img
                  src={folDarkLogo}
                  alt="FOL Digital Library"
                  width={844}
                  height={445}
                  loading="lazy"
                  className="h-[40px] w-auto object-contain select-none"
                  referrerPolicy="no-referrer"
                />
              </Link>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleCloseMenu}
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--ink)] bg-transparent px-3.5 text-[13px] font-heading font-semibold text-[var(--ink)] transition-[transform,background-color] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:bg-[var(--mint-tint)] active:scale-[0.97] motion-reduce:transform-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
              >
                <span>Close</span>
                <X className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </button>
            </Container>
          </div>

          <Container className="flex flex-1 flex-col justify-between overflow-y-auto py-8">
            <nav aria-label="Mobile navigation">
              <ul className="flex flex-col border-t border-[var(--border-ink)]">
                {activeNavItems.map((item) => {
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
                        className={`flex min-h-[52px] w-full items-center justify-between px-2 py-3 font-heading text-[1.5rem] leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] ${
                          isActive
                            ? 'font-bold text-[var(--mint-deep)] underline decoration-[var(--mint)] underline-offset-8 decoration-2'
                            : 'font-semibold text-[var(--ink)] hover:text-[var(--mint-deep)]'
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
              {loading ? (
                <div aria-hidden="true" className="flex flex-col gap-3">
                  <div className="h-[48px] w-full rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                  <div className="h-[48px] w-full rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
                </div>
              ) : user ? (
                <>
                  <Button
                    variant={pathname === '/dashboard' ? 'primary' : 'secondary'}
                    size="lg"
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full"
                  >
                    <span>Dashboard</span>
                  </Button>
                  <Button
                    variant={
                      pathname.startsWith('/dashboard/saved')
                        ? 'primary'
                        : 'secondary'
                    }
                    size="lg"
                    to="/dashboard/saved"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full"
                  >
                    <span>Saved</span>
                  </Button>
                  <Button
                    variant={
                      pathname.startsWith('/dashboard/journal')
                        ? 'primary'
                        : 'secondary'
                    }
                    size="lg"
                    to="/dashboard/journal"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full"
                  >
                    <span>Journal</span>
                  </Button>
                  <Button
                    variant={
                      pathname === '/account' ||
                      pathname.startsWith('/dashboard/account')
                        ? 'primary'
                        : 'secondary'
                    }
                    size="lg"
                    to={
                      pathname.startsWith('/dashboard')
                        ? '/dashboard/account'
                        : '/account'
                    }
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full"
                  >
                    <span>Account settings</span>
                  </Button>
                  {isAdmin && (
                    <Button
                      variant={
                        pathname === '/admin' || pathname.startsWith('/admin/')
                          ? 'primary'
                          : 'secondary'
                      }
                      size="lg"
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full"
                    >
                      <span>Admin</span>
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full px-4 font-heading text-sm font-semibold text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:text-[var(--mint-deep)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Button
                    variant="primary"
                    size="lg"
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full"
                  >
                    <span>Sign Up</span>
                    <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full"
                  >
                    <span>Login</span>
                    <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </>
  );
}
