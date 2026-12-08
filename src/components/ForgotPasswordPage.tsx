import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from './AuthLayout';
import { Button } from './Button';

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function ForgotPasswordPage() {
  const { isConfigured, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    setEmailError(undefined);
    setSubmitting(true);
    try {
      await resetPassword(trimmedEmail);
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  return (
    <AuthLayout
      pageTitle="Forgot password | FOL Digital Library"
      heading="Reset your password"
      subtitle="Enter your email address and we'll send you a reset link."
    >
      {!isConfigured ? (
        <div
          role="status"
          className="rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-5 text-center"
        >
          <p className="font-sans text-[15px] font-semibold text-[var(--ink)]">
            Sign-in is not available right now.
          </p>
          <div className="mt-5">
            <Button variant="secondary" size="md" to="/">
              <span>Back to home</span>
            </Button>
          </div>
        </div>
      ) : submitted ? (
        <div className="space-y-6">
          <div
            role="status"
            className="rounded-[16px] border border-[var(--mint)] bg-[var(--mint-tint)] p-5 text-center"
          >
            <span
              aria-hidden="true"
              className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--white)] text-[var(--mint-deep)]"
            >
              <CheckCircle2 className="h-6 w-6 stroke-[2]" />
            </span>
            <p className="mt-3 font-sans text-[15px] font-semibold leading-[1.6] text-[var(--ink)]">
              If an account exists for that email, we have sent a reset link.
            </p>
          </div>

          <Button variant="primary" size="lg" to="/login" className="w-full">
            <span>Back to sign in</span>
            <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
            >
              Email
            </label>
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              disabled={submitting}
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? 'forgot-email-error' : undefined}
              className={`mt-1.5 min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                emailError
                  ? 'border-red-600'
                  : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
              }`}
            />
            {emailError && (
              <p
                id="forgot-email-error"
                role="alert"
                className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
              >
                {emailError}
              </p>
            )}
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  <span>Sending link...</span>
                </>
              ) : (
                <>
                  <span>Send reset link</span>
                  <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>

          <p className="pt-2 text-center font-sans text-[14px] text-[var(--ink-soft)]">
            <Link
              to="/login"
              className="inline-flex min-h-[44px] items-center font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
            >
              Back to sign in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
