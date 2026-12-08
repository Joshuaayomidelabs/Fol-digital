import { useEffect, useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Container } from './Container';

// TODO: Swap this white transparent logo file with a dedicated dark transparent FOL logo asset once provided.
const LOGO_SRC = '/assets/aistudio/fol-logo-transparent_fdd00e78.png';

interface AuthLayoutProps {
  pageTitle: string;
  heading: string;
  subtitle?: string;
  headingId?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function AuthLayout({
  pageTitle,
  heading,
  subtitle,
  headingId = 'auth-heading',
  maxWidthClass = 'max-w-[460px]',
  children,
}: AuthLayoutProps) {
  useEffect(() => {
    document.title = pageTitle;
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }
  }, [pageTitle]);

  return (
    <section
      aria-labelledby={headingId}
      className="relative flex min-h-[calc(100vh-var(--nav-height))] items-center overflow-hidden bg-[var(--mint-tint)] py-10 sm:py-16 text-[var(--ink)]"
    >
      {/* One cropped decorative circle (aria-hidden) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="anim-drift-a absolute -right-24 -top-24 h-[320px] w-[320px] sm:h-[400px] sm:w-[400px] rounded-full bg-[color-mix(in_srgb,var(--mint)_22%,transparent)]" />
      </div>

      <Container className="relative z-10">
        <div
          className={`mx-auto w-full ${maxWidthClass} rounded-[24px] border border-[var(--border-ink)] bg-[var(--white)] p-6 sm:p-9 shadow-[0_12px_36px_color-mix(in_srgb,var(--ink)_10%,transparent)]`}
        >
          <div className="flex justify-center">
            <Link
              to="/"
              aria-label="FOL Digital Library — Home"
              className="inline-flex min-h-[44px] items-center rounded-lg px-2 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
            >
              <img
                src={LOGO_SRC}
                alt="FOL Digital Library"
                className="h-[40px] w-auto object-contain brightness-0 select-none"
                referrerPolicy="no-referrer"
              />
            </Link>
          </div>

          <div className="mt-6 text-center">
            <h1
              id={headingId}
              className="font-heading text-[26px] sm:text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[var(--ink)] text-balance"
            >
              {heading}
            </h1>
            {subtitle && (
              <p className="mt-2 font-sans text-[15px] sm:text-[16px] leading-[1.55] text-[var(--ink-soft)]">
                {subtitle}
              </p>
            )}
          </div>

          <div className="mt-7">{children}</div>
        </div>
      </Container>
    </section>
  );
}

interface PasswordFieldProps {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  hint?: string;
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  error,
  disabled = false,
  hint,
}: PasswordFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const [visible, setVisible] = useState(false);

  const describedBy = [
    hint ? hintId : null,
    error ? errorId : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div>
      <label
        htmlFor={inputId}
        className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
      >
        {label}
      </label>

      <div className="relative mt-1.5">
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={`min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] pl-3.5 pr-12 py-2.5 font-sans text-[16px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? 'border-red-600'
              : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
          }`}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          disabled={disabled}
          className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {visible ? (
            <EyeOff className="h-[18px] w-[18px] stroke-[2]" aria-hidden="true" />
          ) : (
            <Eye className="h-[18px] w-[18px] stroke-[2]" aria-hidden="true" />
          )}
        </button>
      </div>

      {hint && !error && (
        <p id={hintId} className="mt-1.5 font-sans text-[13px] text-[var(--ink-soft)]">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 font-sans text-[13px] font-semibold text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
