import { Fragment, useEffect, useState, type MouseEvent } from 'react';
import { ArrowUp, ChevronDown } from 'lucide-react';
import type { LegalSection } from '../config/legalContent';
import { SUPPORT_EMAIL } from '../config/site';

interface LegalPageProps {
  title: string;
  updated: string;
  sections: LegalSection[];
  pageTitle?: string;
  description?: string;
}

const TOKEN_REGEX = /(\[[^[\]]+\]|Support@foldigital\.org)/g;

function renderLegalText(
  text: string,
  options?: { onMintTintSurface?: boolean }
) {
  const parts = text.split(TOKEN_REGEX);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith('[') && part.endsWith(']')) {
      return (
        <span
          key={index}
          className={`rounded-[4px] bg-[var(--mint-tint)] px-[4px] py-[1px] font-semibold text-[var(--ink)] ${
            options?.onMintTintSurface ? 'ring-1 ring-[var(--border-ink)]' : ''
          }`}
        >
          {part}
        </span>
      );
    }

    if (part === SUPPORT_EMAIL) {
      return (
        <a
          key={index}
          href={`mailto:${SUPPORT_EMAIL}`}
          className="font-semibold text-[var(--mint-deep)] underline underline-offset-4 transition-opacity duration-200 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
        >
          {SUPPORT_EMAIL}
        </a>
      );
    }

    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function LegalPage({
  title,
  updated,
  sections,
  pageTitle,
  description,
}: LegalPageProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  useEffect(() => {
    setActiveId(sections[0]?.id ?? '');
    setMobileTocOpen(false);
  }, [sections]);

  useEffect(() => {
    document.title = pageTitle ?? `${title} | FOL Digital Library`;

    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }

    if (!description) return;

    const existingDesc = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    const createdDesc = !existingDesc;
    const previousDesc = existingDesc?.getAttribute('content') ?? null;

    let meta = existingDesc;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = description;

    return () => {
      const currentDesc = document.querySelector<HTMLMetaElement>(
        'meta[name="description"]'
      );
      if (!currentDesc) return;
      if (createdDesc) {
        currentDesc.remove();
      } else if (previousDesc !== null) {
        currentDesc.content = previousDesc;
      }
    };
  }, [title, pageTitle, description]);

  useEffect(() => {
    if (sections.length === 0) return;

    const headingElements = sections
      .map((section) => document.getElementById(section.id))
      .filter((el): el is HTMLElement => el !== null);

    if (headingElements.length === 0) return;

    const updateActiveFromScroll = () => {
      const navOffset = window.innerWidth >= 768 ? 116 : 104;
      let currentId = headingElements[0].id;

      for (const element of headingElements) {
        const rect = element.getBoundingClientRect();
        if (rect.top <= navOffset) {
          currentId = element.id;
        } else {
          break;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        currentId = headingElements[headingElements.length - 1].id;
      }

      setActiveId(currentId);
    };

    const observer = new IntersectionObserver(
      () => {
        updateActiveFromScroll();
      },
      {
        rootMargin: '-100px 0px -65% 0px',
        threshold: [0, 1],
      }
    );

    for (const element of headingElements) {
      observer.observe(element);
    }

    window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
    updateActiveFromScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateActiveFromScroll);
    };
  }, [sections]);

  const handleAnchorClick = (
    event: MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    closeMobile = false
  ) => {
    const target = document.getElementById(sectionId);
    if (!target) return;

    event.preventDefault();
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    setActiveId(sectionId);

    if (closeMobile) {
      setMobileTocOpen(false);
    }
  };

  const handleBackToTop = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <article className="bg-[var(--page)] text-[var(--ink)]">
      {/* Header Band */}
      <header className="border-b border-[var(--border-ink)] bg-[var(--mint-tint)] py-12 sm:py-16">
        <div className="mx-auto w-full max-w-[1100px] px-5 sm:px-8">
          {import.meta.env.DEV && (
            <p
              role="note"
              className="mb-6 w-fit rounded-[10px] border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-2 font-sans text-[0.875rem] font-semibold text-[var(--ink)]"
            >
              Draft: complete the highlighted [bracketed] placeholders before
              launch
            </p>
          )}

          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--mint-deep)]">
            LEGAL
          </p>

          <h1 className="mt-3 font-heading text-[clamp(2.25rem,5vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink)] text-balance">
            {title}
          </h1>

          <p className="mt-4 font-sans text-[1rem] text-[color-mix(in_srgb,var(--ink)_74%,transparent)]">
            Last updated:{' '}
            {renderLegalText(updated, { onMintTintSurface: true })}
          </p>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="mx-auto w-full max-w-[1100px] px-5 py-10 sm:px-8 sm:py-14 lg:py-16">
        {/* Mobile Collapsible "On this page" TOC */}
        <div className="mb-8 rounded-[16px] border border-[var(--border-ink)] bg-[var(--white)] lg:hidden">
          <button
            type="button"
            aria-expanded={mobileTocOpen}
            aria-controls="mobile-legal-toc"
            onClick={() => setMobileTocOpen((prev) => !prev)}
            className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left font-heading text-[0.9375rem] font-bold text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ink)]"
          >
            <span>On this page</span>
            <ChevronDown
              aria-hidden="true"
              className={`h-5 w-5 shrink-0 text-[var(--ink)] transition-transform duration-200 motion-reduce:transition-none ${
                mobileTocOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {mobileTocOpen && (
            <nav
              id="mobile-legal-toc"
              aria-label="On this page"
              className="border-t border-[var(--border-ink)] px-4 py-3"
            >
              <ul className="space-y-1">
                {sections.map((section) => {
                  const isActive = activeId === section.id;
                  return (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        onClick={(e) => handleAnchorClick(e, section.id, true)}
                        className={`flex min-h-[40px] items-center rounded-[8px] px-2.5 py-1.5 font-sans text-[0.9375rem] leading-[1.4] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
                          isActive
                            ? 'font-semibold text-[var(--mint-deep)]'
                            : 'text-[color-mix(in_srgb,var(--ink)_78%,transparent)] hover:text-[var(--mint-deep)]'
                        }`}
                      >
                        {section.heading}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>

        <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start lg:gap-14">
          {/* Desktop Sticky Table of Contents */}
          <aside className="hidden lg:sticky lg:top-[calc(var(--nav-height)+28px)] lg:block">
            <nav aria-label="On this page">
              <p className="font-heading text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-[color-mix(in_srgb,var(--ink)_70%,transparent)]">
                On this page
              </p>
              <ul className="mt-4 space-y-1.5 border-l border-[var(--border-ink)] pl-4">
                {sections.map((section) => {
                  const isActive = activeId === section.id;
                  return (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={(e) => handleAnchorClick(e, section.id)}
                        className={`block py-1 font-sans text-[0.9375rem] leading-[1.45] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] ${
                          isActive
                            ? 'font-bold text-[var(--mint-deep)]'
                            : 'text-[color-mix(in_srgb,var(--ink)_72%,transparent)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {section.heading}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Right Column: Legal Prose */}
          <div className="max-w-[720px]">
            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-heading`}
                style={{ scrollMarginTop: 'calc(var(--nav-height) + 28px)' }}
                className={index === 0 ? 'mt-0' : 'mt-[48px]'}
              >
                <h2
                  id={`${section.id}-heading`}
                  className="font-heading text-[1.5rem] font-bold leading-[1.25] tracking-[-0.015em] text-[var(--ink)]"
                >
                  {section.heading}
                </h2>

                {section.paragraphs?.map((paragraph, pIndex) => (
                  <p
                    key={pIndex}
                    className="mt-3.5 font-sans text-[1.0625rem] leading-[1.75] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]"
                  >
                    {renderLegalText(paragraph)}
                  </p>
                ))}

                {section.listItems && section.listItems.length > 0 && (
                  <ul className="mt-4 list-disc space-y-3 pl-6 font-sans text-[1.0625rem] leading-[1.75] text-[color-mix(in_srgb,var(--ink)_85%,transparent)] marker:text-[var(--mint-deep)]">
                    {section.listItems.map((item, itemIndex) => (
                      <li key={itemIndex} className="pl-1">
                        {renderLegalText(item)}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <div className="mt-12 border-t border-[var(--border-ink)] pt-8">
              <a
                href="#top"
                onClick={handleBackToTop}
                className="inline-flex min-h-[44px] items-center gap-2 font-heading text-[0.9375rem] font-semibold text-[var(--mint-deep)] transition-opacity duration-200 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
              >
                <ArrowUp className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                <span>Back to top</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
