import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout, PasswordField } from './AuthLayout';
import { Button } from './Button';

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function SignUpPage() {
  const { user, loading, isConfigured, signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const errors: typeof fieldErrors = {};

    if (!trimmedName) {
      errors.fullName = 'Please enter your full name.';
    }
    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const { error, needsEmailConfirmation } = await signUp(
        trimmedName,
        trimmedEmail,
        password
      );

      if (error) {
        setSubmitError(error.message || 'Unable to create your account right now.');
        return;
      }

      if (needsEmailConfirmation) {
        setSubmittedEmail(trimmedEmail);
      }
    } catch {
      setSubmitError('Unable to create your account right now.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedEmail) {
    return (
      <AuthLayout
        pageTitle="Check your email | FOL Digital Library"
        heading="Check your email to confirm your account"
      >
        <div className="rounded-[16px] border border-[var(--mint)] bg-[var(--mint-tint)] p-5 text-center">
          <span
            aria-hidden="true"
            className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--white)] text-[var(--mint-deep)]"
          >
            <CheckCircle2 className="h-6 w-6 stroke-[2]" />
          </span>
          <p className="mt-3 font-sans text-[15px] leading-[1.6] text-[var(--ink)]">
            We sent a confirmation link to{' '}
            <span className="font-bold break-all">{submittedEmail}</span>.
          </p>
        </div>

        <div className="mt-6">
          <Button variant="primary" size="lg" to="/login" className="w-full">
            <span>Back to sign in</span>
            <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      pageTitle="Sign up | FOL Digital Library"
      heading="Create your account"
      subtitle="Save your place, bookmark titles and keep a study journal."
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
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {submitError && (
            <div
              role="alert"
              className="rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
            >
              {submitError}
            </div>
          )}

          <div>
            <label
              htmlFor="signup-name"
              className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
            >
              Full name
            </label>
            <input
              id="signup-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              placeholder="Your name"
              disabled={submitting}
              aria-invalid={fieldErrors.fullName ? true : undefined}
              aria-describedby={fieldErrors.fullName ? 'signup-name-error' : undefined}
              className={`mt-1.5 min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                fieldErrors.fullName
                  ? 'border-red-600'
                  : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
              }`}
            />
            {fieldErrors.fullName && (
              <p
                id="signup-name-error"
                role="alert"
                className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
              >
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
            >
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              disabled={submitting}
              aria-invalid={fieldErrors.email ? true : undefined}
              aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
              className={`mt-1.5 min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                fieldErrors.email
                  ? 'border-red-600'
                  : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
              }`}
            />
            {fieldErrors.email && (
              <p
                id="signup-email-error"
                role="alert"
                className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
              >
                {fieldErrors.email}
              </p>
            )}
          </div>

          <PasswordField
            id="signup-password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            hint="Must be at least 8 characters."
            error={fieldErrors.password}
            disabled={submitting}
          />

          <p className="pt-1 font-sans text-[13px] leading-[1.55] text-[var(--ink-soft)]">
            By creating an account you agree to the{' '}
            <Link
              to="/terms"
              className="font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
            >
              Terms
            </Link>{' '}
            and{' '}
            <Link
              to="/privacy"
              className="font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
            >
              Privacy Policy
            </Link>
            .
          </p>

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
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create account</span>
                  <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>

          <p className="pt-2 text-center font-sans text-[14px] text-[var(--ink-soft)]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="inline-flex min-h-[44px] items-center font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
            >
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
