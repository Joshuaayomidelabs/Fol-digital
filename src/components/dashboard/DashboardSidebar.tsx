import type { ComponentType } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Library,
  NotebookPen,
  PlayCircle,
  Settings,
} from 'lucide-react';
import folWhiteLogo from '../../assets/fol-logo-transparent.png';
import { GUIDE_NAME, SUPPORT_EMAIL } from '../../config/site';

interface SidebarNavItem {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  to?: string;
  end?: boolean;
  href?: string;
  comingSoon?: boolean;
}

const PRIMARY_ITEMS: SidebarNavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    to: '/dashboard',
    end: true,
  },
  { id: 'library', label: 'Library', icon: Library, to: '/dashboard/library' },
  { id: 'books', label: 'Books', icon: BookOpen, to: '/dashboard/books' },
  { id: 'media', label: 'Media', icon: PlayCircle, to: '/dashboard/media' },
  {
    id: 'courses',
    label: 'Courses',
    icon: GraduationCap,
    to: '/dashboard/courses',
  },
  { id: 'saved', label: 'Saved', icon: Bookmark, to: '/dashboard/saved' },
  {
    id: 'study-journal',
    label: 'Study Journal',
    icon: NotebookPen,
    comingSoon: true,
  },
];

const SECONDARY_ITEMS: SidebarNavItem[] = [
  {
    id: 'account',
    label: 'Account settings',
    icon: Settings,
    to: '/dashboard/account',
  },
  {
    id: 'support',
    label: 'Help & Support',
    icon: HelpCircle,
    href: `mailto:${SUPPORT_EMAIL}`,
  },
];

export function DashboardSidebar() {
  const desktopItemClass = (isActive: boolean) =>
    `group relative flex min-h-[44px] w-full items-center justify-center lg:justify-start gap-3 rounded-[12px] px-3 py-2.5 font-sans text-[14px] transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)] ${
      isActive
        ? 'bg-[var(--mint)] font-bold text-[var(--ink)]'
        : 'font-semibold text-[rgba(255,255,255,0.82)] hover:bg-[rgba(255,255,255,0.09)] hover:text-[var(--white)]'
    }`;

  const mobilePillClass = (isActive: boolean) =>
    `inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-sans text-[13px] whitespace-nowrap transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
      isActive
        ? 'border border-[var(--mint)] bg-[var(--mint)] font-bold text-[var(--ink)]'
        : 'border border-[var(--border-ink)] bg-[var(--white)] font-semibold text-[var(--ink)] hover:bg-[var(--mint-tint)]'
    }`;

  const renderDesktopItem = (item: SidebarNavItem) => {
    const Icon = item.icon;

    if (item.comingSoon) {
      return (
        <div
          key={item.id}
          title={`${item.label} — Soon`}
          aria-label={`${item.label}, coming soon`}
          className="group relative flex min-h-[44px] items-center justify-center lg:justify-between gap-2 rounded-[12px] px-3 py-2.5 text-[rgba(255,255,255,0.58)] cursor-default select-none"
        >
          <span className="flex items-center gap-3 min-w-0">
            <Icon className="h-[18px] w-[18px] shrink-0 stroke-[1.75]" aria-hidden="true" />
            <span className="hidden lg:inline whitespace-nowrap font-sans text-[14px] font-semibold">
              {item.label}
            </span>
          </span>
          <span className="hidden lg:inline-flex shrink-0 rounded-full border border-[rgba(255,255,255,0.18)] bg-[rgba(255,255,255,0.08)] px-2 py-0.5 font-heading text-[10px] font-bold tracking-[0.04em] text-[rgba(255,255,255,0.85)]">
            Soon
          </span>
        </div>
      );
    }

    if (item.href) {
      return (
        <a
          key={item.id}
          href={item.href}
          title={item.label}
          aria-label={item.label}
          className={desktopItemClass(false)}
        >
          <Icon className="h-[18px] w-[18px] shrink-0 stroke-[1.75]" aria-hidden="true" />
          <span className="hidden lg:inline truncate">{item.label}</span>
        </a>
      );
    }

    return (
      <NavLink
        key={item.id}
        to={item.to ?? '/dashboard'}
        end={item.end}
        title={item.label}
        aria-label={item.label}
        className={({ isActive }) => desktopItemClass(isActive)}
      >
        <Icon className="h-[18px] w-[18px] shrink-0 stroke-[1.75]" aria-hidden="true" />
        <span className="hidden lg:inline truncate">{item.label}</span>
      </NavLink>
    );
  };

  return (
    <>
      {/* Mobile (< md): Horizontally scrollable pill row under NavBar */}
      <nav
        aria-label="Dashboard quick navigation"
        className="flex items-center gap-2 overflow-x-auto border-b border-[var(--border-ink)] bg-[var(--white)] px-4 py-3 md:hidden"
      >
        {[...PRIMARY_ITEMS, ...SECONDARY_ITEMS].map((item) => {
          const Icon = item.icon;

          if (item.comingSoon) {
            return (
              <span
                key={item.id}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-ink)] bg-[var(--mint-surface)] px-3.5 py-1.5 font-sans text-[13px] font-semibold text-[var(--ink-soft)] whitespace-nowrap"
              >
                <Icon className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>{item.label}</span>
                <span className="rounded-full bg-[var(--mint-tint)] px-1.5 py-0.5 font-heading text-[10px] font-bold text-[var(--mint-deep)]">
                  Soon
                </span>
              </span>
            );
          }

          if (item.href) {
            return (
              <a
                key={item.id}
                href={item.href}
                className={mobilePillClass(false)}
              >
                <Icon className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            );
          }

          return (
            <NavLink
              key={item.id}
              to={item.to ?? '/dashboard'}
              end={item.end}
              className={({ isActive }) => mobilePillClass(isActive)}
            >
              <Icon className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Tablet (md icon rail) & Desktop (lg+ full sidebar) */}
      <aside
        aria-label="Learning Hub sidebar"
        className="relative hidden md:flex md:w-[76px] lg:w-[252px] shrink-0 flex-col justify-between overflow-hidden text-[var(--white)] md:sticky md:top-[var(--nav-height)] md:h-[calc(100vh-var(--nav-height))]"
        style={{
          background:
            'linear-gradient(180deg, color-mix(in srgb, var(--mint-deep) 34%, var(--ink)) 0%, color-mix(in srgb, var(--mint-deep) 14%, var(--ink)) 55%, var(--ink) 100%)',
        }}
      >
        {/* Subtle bookshelf ambient depth at bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse at 50% 100%, color-mix(in srgb, var(--mint) 16%, transparent) 0%, transparent 72%)',
          }}
        >
          <div className="hidden lg:flex h-full items-end justify-center gap-1.5 px-4 opacity-[0.12]">
            <span className="h-24 w-4 rounded-t bg-[var(--mint)]" />
            <span className="h-32 w-5 rounded-t bg-[var(--white)]" />
            <span className="h-20 w-3.5 rounded-t bg-[var(--mint-deep)]" />
            <span className="h-28 w-4 rounded-t bg-[var(--mint)]" />
            <span className="h-36 w-5 rounded-t bg-[var(--white)]" />
            <span className="h-24 w-4 rounded-t bg-[var(--mint)]" />
            <span className="h-28 w-3.5 rounded-t bg-[var(--white)]" />
            <span className="h-20 w-4 rounded-t bg-[var(--mint-deep)]" />
            <span className="h-32 w-5 rounded-t bg-[var(--mint)]" />
          </div>
        </div>

        {/* Top Logo + Navigation */}
        <div className="relative z-10 flex flex-1 flex-col overflow-y-auto px-3 py-5 lg:px-5 lg:py-6">
          <Link
            to="/"
            aria-label="FOL Digital Library — Home"
            className="mx-auto lg:mx-0 inline-flex min-h-[44px] w-fit items-center px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mint)]"
          >
            <img
              src={folWhiteLogo}
              alt="FOL Digital Library"
              width={844}
              height={445}
              referrerPolicy="no-referrer"
              className="h-8 lg:h-10 w-auto object-contain select-none"
            />
          </Link>

          <nav aria-label="Learning Hub navigation" className="mt-6 space-y-1.5">
            {PRIMARY_ITEMS.map(renderDesktopItem)}

            <div
              aria-hidden="true"
              className="my-4 border-t border-[rgba(255,255,255,0.12)]"
            />

            {SECONDARY_ITEMS.map(renderDesktopItem)}
          </nav>
        </div>

        {/* Bottom Quote (desktop lg+ only) */}
        <div className="relative z-10 hidden lg:block border-t border-[rgba(255,255,255,0.1)] px-5 py-5">
          <blockquote className="font-sans text-[13px] italic leading-[1.55] text-[rgba(255,255,255,0.88)]">
            &ldquo;Every leader today was formerly a mentor.&rdquo;
          </blockquote>
          <p className="mt-2 font-heading text-[12px] font-semibold tracking-[0.02em] text-[var(--mint)]">
            {GUIDE_NAME}
          </p>
        </div>
      </aside>
    </>
  );
}
