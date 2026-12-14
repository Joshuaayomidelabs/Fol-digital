import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout, PasswordField } from './AuthLayout';
import { Button } from './Button';

function getSafeRedirectPath(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) {
    return null;
  }
  if (raw === '/login' || raw === '/signup') return '/dashboard';
  return raw;
}

export function SignInPage() {
  const { user, loading, isConfigured, signIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const redirectState = location.state as { from?: unknown } | null;
  const queryRedirect = new URLSearchParams(location.search).get('redirect');
  const safeFrom =
    getSafeRedirectPath(redirectState?.from) ??
    getSafeRedirectPath(queryRedirect);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to={safeFrom ?? '/dashboard'} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const trimmedEmail = email.trim();
    const errors: typeof fieldErrors = {};

    if (!trimmedEmail) {
      errors.email = 'Please enter your email address.';
    }
    if (!password) {
      errors.password = 'Please enter your password.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const { error, isEmailNotConfirmed } = await signIn(trimmedEmail, password);

      if (error) {
        setSubmitError(
          isEmailNotConfirmed
            ? 'Please confirm your email first.'
            : 'Invalid email or password.'
        );
        return;
      }

      navigate(safeFrom ?? '/dashboard', { replace: true });
    } catch {
      setSubmitError('Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      pageTitle="Sign in | FOL Digital Library"
      heading="Welcome back"
      subtitle="Sign in to access your reading progress, bookmarks and journal."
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
              htmlFor="signin-email"
              className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
            >
              Email
            </label>
            <input
              id="signin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              disabled={submitting}
              aria-invalid={fieldErrors.email ? true : undefined}
              aria-describedby={fieldErrors.email ? 'signin-email-error' : undefined}
              className={`mt-1.5 min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                fieldErrors.email
                  ? 'border-red-600'
                  : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
              }`}
            />
            {fieldErrors.email && (
              <p
                id="signin-email-error"
                role="alert"
                className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
              >
                {fieldErrors.email}
              </p>
            )}
          </div>

          <PasswordField
            id="signin-password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            placeholder="Your password"
            error={fieldErrors.password}
            disabled={submitting}
          />

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="inline-flex min-h-[44px] items-center font-sans text-[14px] font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
            >
              Forgot password?
            </Link>
          </div>

          <div>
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
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>

          <p className="pt-2 text-center font-sans text-[14px] text-[var(--ink-soft)]">
            New to FOL Digital Library?{' '}
            <Link
              to="/signup"
              className="inline-flex min-h-[44px] items-center font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
            >
              Sign up
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
