import { useEffect } from 'react';
import {
  ArrowRight,
  Globe,
  Mail,
  ShieldAlert,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { LEGAL } from '../config/legalContent';
import { SUPPORT_EMAIL } from '../config/site';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';

const WEBSITE_STEPS = [
  'Sign in to your FOL Digital Library account.',
  'Open Account from the top menu or your dashboard.',
  'Scroll down to the Delete account section.',
  'Type DELETE in the confirmation box and select Delete my account.',
];

const DELETED_ITEMS = [
  'Your profile and account credentials',
  'Your profile photo',
  'Saved titles in Your Library',
  'Reading and listening activity history',
  'Quiz attempts, results, Growth Points and badges',
  'Private Study Journal notes',
  'Mentorship requests linked to your account',
];

export function DeleteAccountPage() {
  const { user, loading } = useAuth();

  useEffect(() => {
    document.title = 'Delete your account | FOL Digital Library';

    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }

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
    meta.content =
      'How to permanently delete your FOL Digital Library account and personal data on the website, in the Android app, or by contacting support.';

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
  }, []);

  return (
    <article className="bg-[var(--page)] text-[var(--ink)]">
      {/* Header Band */}
      <header className="border-b border-[var(--border-ink)] bg-[var(--mint-tint)] py-12 sm:py-16">
        <div className="mx-auto w-full max-w-[920px] px-5 sm:px-8">
          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--mint-deep)]">
            ACCOUNT &amp; DATA
          </p>

          <h1 className="mt-3 font-heading text-[clamp(2.25rem,5vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink)] text-balance">
            Delete your account
          </h1>

          <p className="mt-4 max-w-[60ch] font-sans text-[1.0625rem] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_82%,transparent)]">
            You can permanently delete your {LEGAL.entityName} account and
            associated personal data at any time.
          </p>

          <div className="mt-6">
            {loading ? (
              <div
                aria-hidden="true"
                className="h-[48px] w-48 rounded-full bg-[color-mix(in_srgb,var(--white)_70%,transparent)] animate-pulse motion-reduce:animate-none"
              />
            ) : user ? (
              <Button variant="primary" size="lg" to="/account">
                <span>Go to my account</span>
                <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                variant="primary"
                size="lg"
                to="/login?redirect=%2Faccount"
                state={{ from: '/account' }}
              >
                <span>Sign in to delete</span>
                <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-[920px] space-y-6 px-5 py-10 sm:px-8 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* In the website */}
          <section
            aria-labelledby="delete-website-heading"
            className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_5%,transparent)]"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--mint-tint)] text-[var(--mint-deep)]"
              >
                <Globe className="h-5 w-5 stroke-[1.85]" />
              </span>
              <h2
                id="delete-website-heading"
                className="font-heading text-[1.25rem] font-bold tracking-[-0.015em] text-[var(--ink)]"
              >
                In the website
              </h2>
            </div>

            <ol className="mt-4 list-decimal space-y-2.5 pl-5 font-sans text-[1rem] leading-[1.65] text-[color-mix(in_srgb,var(--ink)_85%,transparent)] marker:font-bold marker:text-[var(--mint-deep)]">
              {WEBSITE_STEPS.map((step) => (
                <li key={step} className="pl-1">
                  {step}
                </li>
              ))}
            </ol>
          </section>

          {/* In the Android app */}
          <section
            aria-labelledby="delete-android-heading"
            className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_5%,transparent)]"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--mint-tint)] text-[var(--mint-deep)]"
              >
                <Smartphone className="h-5 w-5 stroke-[1.85]" />
              </span>
              <h2
                id="delete-android-heading"
                className="font-heading text-[1.25rem] font-bold tracking-[-0.015em] text-[var(--ink)]"
              >
                In the Android app
              </h2>
            </div>

            <p className="mt-4 font-sans text-[1rem] leading-[1.7] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
              Open <strong className="font-bold text-[var(--ink)]">Account</strong>,
              then choose{' '}
              <strong className="font-bold text-[var(--ink)]">
                Delete account
              </strong>{' '}
              and confirm to permanently remove your account and data.
            </p>
          </section>
        </div>

        {/* Can't sign in? */}
        <section
          aria-labelledby="delete-cant-signin-heading"
          className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_5%,transparent)]"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--mint-tint)] text-[var(--mint-deep)]"
            >
              <Mail className="h-5 w-5 stroke-[1.85]" />
            </span>
            <h2
              id="delete-cant-signin-heading"
              className="font-heading text-[1.25rem] font-bold tracking-[-0.015em] text-[var(--ink)]"
            >
              Can&apos;t sign in?
            </h2>
          </div>

          <p className="mt-4 font-sans text-[1rem] leading-[1.7] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
            Email{' '}
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                'Delete my account'
              )}`}
              className="font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
            >
              {SUPPORT_EMAIL}
            </a>{' '}
            from the email address on your account with the subject{' '}
            <strong className="font-bold text-[var(--ink)]">
              &ldquo;Delete my account&rdquo;
            </strong>
            . We will respond and complete the deletion.
          </p>
        </section>

        {/* What is deleted */}
        <section
          aria-labelledby="delete-what-deleted-heading"
          className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_5%,transparent)]"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--mint-tint)] text-[var(--mint-deep)]"
            >
              <Trash2 className="h-5 w-5 stroke-[1.85]" />
            </span>
            <h2
              id="delete-what-deleted-heading"
              className="font-heading text-[1.25rem] font-bold tracking-[-0.015em] text-[var(--ink)]"
            >
              What is deleted
            </h2>
          </div>

          <ul className="mt-4 list-disc space-y-2.5 pl-6 font-sans text-[1rem] leading-[1.65] text-[color-mix(in_srgb,var(--ink)_85%,transparent)] marker:text-[var(--mint-deep)]">
            {DELETED_ITEMS.map((item) => (
              <li key={item} className="pl-1">
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* What we keep */}
        <section
          aria-labelledby="delete-what-kept-heading"
          className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-6"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--white)] border border-[var(--border-ink)] text-[var(--mint-deep)]"
            >
              <ShieldAlert className="h-5 w-5 stroke-[1.85]" />
            </span>
            <h2
              id="delete-what-kept-heading"
              className="font-heading text-[1.25rem] font-bold tracking-[-0.015em] text-[var(--ink)]"
            >
              What we keep
            </h2>
          </div>

          <p className="mt-4 font-sans text-[1rem] leading-[1.7] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
            {LEGAL.retentionPeriod}
          </p>
        </section>
      </div>
    </article>
  );
}
