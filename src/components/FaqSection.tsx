import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { Button } from './Button';
import { Container } from './Container';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  link?: {
    label: string;
    to: string;
  };
  mailto?: {
    prefix: string;
    email: string;
    suffix: string;
  };
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-fol',
    question: 'What is the FOL Digital Library?',
    answer:
      'A digital library of books, teachings, audio and courses, built to help you read, listen, study and grow.',
  },
  {
    id: 'what-can-i-find',
    question: 'What can I find here?',
    answer:
      'Books, teachings, audio and courses, with more being added over time.',
  },
  {
    id: 'use-on-phone',
    question: 'Can I use it on my phone?',
    answer:
      'Yes. The website works on phones, tablets and computers, and an Android app is on the way.',
  },
  {
    id: 'need-account',
    question: 'Do I need an account?',
    answer:
      'You can browse freely. An account lets you save your place, bookmark titles, keep a journal and track your learning progress with short quizzes and levels.',
  },
  {
    id: 'is-it-free',
    question: 'Is it free to use?',
    answer:
      'Many titles are free. Some titles are marked paid or for members and will be available later.',
  },
  {
    id: 'mentorship',
    question: 'How do I ask about mentorship?',
    answer: 'Send us a mentorship request using the request form.',
    link: {
      label: 'Open the request form →',
      to: '/mentorship',
    },
  },
  {
    id: 'contact-team',
    question: 'How do I contact the team?',
    answer: 'Email us at Support@foldigital.org.',
    mailto: {
      prefix: 'Email us at ',
      email: 'Support@foldigital.org',
      suffix: '.',
    },
  },
  {
    id: 'delete-account',
    question: 'How do I delete my account?',
    answer:
      'Sign in, open Account and choose Delete account. If you cannot sign in, email Support@foldigital.org.',
    mailto: {
      prefix: 'Sign in, open Account and choose Delete account. If you cannot sign in, email ',
      email: 'Support@foldigital.org',
      suffix: '.',
    },
    link: {
      label: 'Account deletion steps →',
      to: '/delete-account',
    },
  },
  {
    id: 'new-content',
    question: 'When is new content added?',
    answer: 'New content is added regularly.',
  },
];

export function FaqSection() {
  const [sectionRef, isVisible] = useInViewOnce<HTMLElement>(0.15);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = useId();

  const toggleItem = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const lastIndex = FAQ_ITEMS.length - 1;
    let targetIndex: number | null = null;

    if (event.key === 'ArrowDown') {
      targetIndex = index === lastIndex ? 0 : index + 1;
    } else if (event.key === 'ArrowUp') {
      targetIndex = index === 0 ? lastIndex : index - 1;
    } else if (event.key === 'Home') {
      targetIndex = 0;
    } else if (event.key === 'End') {
      targetIndex = lastIndex;
    }

    if (targetIndex !== null) {
      event.preventDefault();
      buttonRefs.current[targetIndex]?.focus();
    }
  };

  return (
    <section
      ref={sectionRef}
      id="faq"
      aria-labelledby="faq-heading"
      className="relative scroll-mt-[var(--nav-height)] overflow-hidden bg-[var(--white)] text-[var(--ink)]"
    >
      {/* Soft --mint-tint circle cropped at corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="anim-drift-b absolute -left-28 -bottom-28 h-[320px] w-[320px] rounded-full bg-[var(--mint-tint)] opacity-70" />
      </div>

      <Container className="relative z-10 py-16 sm:py-20 lg:py-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12 xl:gap-16">
          {/* Left Column: Tag, Heading, Paragraph, Support CTA */}
          <div
            className={`lg:col-span-5 min-w-0 reveal-fade-up-28 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
            }`}
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-1.5">
              <span
                aria-hidden="true"
                className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] bg-[var(--mint-deep)]"
              >
                <svg
                  viewBox="0 0 12 12"
                  className="h-2.5 w-2.5 text-[var(--white)]"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect x="2" y="2" width="3" height="3" rx="0.75" fill="currentColor" />
                  <rect x="7" y="2" width="3" height="3" rx="0.75" fill="currentColor" />
                  <rect x="2" y="7" width="3" height="3" rx="0.75" fill="currentColor" />
                  <rect x="7" y="7" width="3" height="3" rx="0.75" fill="currentColor" />
                </svg>
              </span>
              <span className="font-heading text-[13px] font-bold leading-none text-[var(--ink)]">
                Frequently asked questions
              </span>
            </div>

            <h2
              id="faq-heading"
              className="mt-5 font-heading text-[2rem] leading-[1.1] sm:text-[2.5rem] lg:text-[2.85rem] font-bold tracking-[-0.02em]"
            >
              <span className="block text-[var(--ink)]">Frequently asked</span>
              <span className="block text-[var(--mint-deep)]">questions</span>
            </h2>

            <p className="mt-4 max-w-[440px] font-sans text-[16px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
              Everything you need to know about the library, accounts and getting in touch.
            </p>

            <div className="mt-7">
              <Button
                variant="primary"
                size="lg"
                href="mailto:Support@foldigital.org"
              >
                <span>Email support</span>
                <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* Right Column: Stack of 8 Accordion Cards */}
          <div className="lg:col-span-7 min-w-0">
            <div className="flex flex-col gap-3">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openIndex === index;
                const buttonId = `${baseId}-btn-${item.id}`;
                const panelId = `${baseId}-panel-${item.id}`;

                return (
                  <div
                    key={item.id}
                    className={`reveal-fade-up-28 ${
                      isVisible
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-7'
                    }`}
                    style={{
                      transitionDelay: isVisible ? `${index * 45}ms` : '0ms',
                    }}
                  >
                    <div
                      className={`rounded-[20px] border transition-colors duration-[300ms] ease-[var(--ease-out)] motion-reduce:transition-none ${
                        isOpen
                          ? 'bg-[var(--white)] border-[var(--mint)]'
                          : 'bg-[var(--mint-surface)] border-[color-mix(in_srgb,var(--ink)_8%,transparent)] hover:border-[color-mix(in_srgb,var(--ink)_20%,transparent)]'
                      }`}
                    >
                      <h3 className="m-0">
                        <button
                          ref={(el) => {
                            buttonRefs.current[index] = el;
                          }}
                          type="button"
                          id={buttonId}
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => toggleItem(index)}
                          onKeyDown={(event) => handleKeyDown(event, index)}
                          className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 rounded-[20px] px-6 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                        >
                          <span className="font-heading text-[17px] font-semibold leading-snug text-[var(--ink)]">
                            {item.question}
                          </span>
                          <span
                            aria-hidden="true"
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--mint)] text-[var(--ink)]"
                          >
                            <ChevronDown
                              className={`h-4 w-4 stroke-[2.25] transition-transform duration-[300ms] ease-[var(--ease-out)] motion-reduce:transition-none ${
                                isOpen ? 'rotate-180' : 'rotate-0'
                              }`}
                            />
                          </span>
                        </button>
                      </h3>

                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        aria-hidden={!isOpen}
                        className={`grid transition-[grid-template-rows,opacity] duration-[300ms] ease-[var(--ease-out)] motion-reduce:transition-none ${
                          isOpen
                            ? 'grid-rows-[1fr] opacity-100 visible'
                            : 'grid-rows-[0fr] opacity-0 invisible'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="px-6 pb-5 pt-0 font-sans text-[16px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
                            {item.mailto ? (
                              <p>
                                {item.mailto.prefix}
                                <a
                                  href={`mailto:${item.mailto.email}`}
                                  tabIndex={isOpen ? undefined : -1}
                                  className="font-semibold text-[var(--mint-deep)] underline underline-offset-4 transition-opacity duration-[var(--dur-fast)] hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                                >
                                  {item.mailto.email}
                                </a>
                                {item.mailto.suffix}
                                {item.link && (
                                  <>
                                    {' '}
                                    <Link
                                      to={item.link.to}
                                      tabIndex={isOpen ? undefined : -1}
                                      className="inline-flex items-center font-semibold text-[var(--mint-deep)] underline underline-offset-4 transition-opacity duration-[var(--dur-fast)] hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                                    >
                                      {item.link.label}
                                    </Link>
                                  </>
                                )}
                              </p>
                            ) : (
                              <p>
                                {item.answer}
                                {item.link && (
                                  <>
                                    {' '}
                                    <Link
                                      to={item.link.to}
                                      tabIndex={isOpen ? undefined : -1}
                                      className="inline-flex items-center font-semibold text-[var(--mint-deep)] underline underline-offset-4 transition-opacity duration-[var(--dur-fast)] hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                                    >
                                      {item.link.label}
                                    </Link>
                                  </>
                                )}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
