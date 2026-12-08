import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout, PasswordField } from './AuthLayout';
import { Button } from './Button';

export function ResetPasswordPage() {
  const { loading, isConfigured, isRecoverySession, updatePassword, signOut } =
    useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const errors: typeof fieldErrors = {};
    if (newPassword.length < 8) {
      errors.newPassword = 'Password must be at least 8 characters.';
    }
    if (confirmPassword.length < 8) {
      errors.confirmPassword = 'Password must be at least 8 characters.';
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await updatePassword(newPassword);
      if (error) {
        setSubmitError(error.message || 'Unable to update your password.');
        return;
      }

      await signOut();
      setCompleted(true);
    } catch {
      setSubmitError('Unable to update your password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      pageTitle="Reset password | FOL Digital Library"
      heading={completed ? 'Password updated' : 'Choose a new password'}
      subtitle={
        completed
          ? 'You can now sign in with your new password.'
          : undefined
      }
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
      ) : loading ? (
        <div aria-busy="true" className="space-y-4">
          <div className="h-[44px] w-full rounded-[12px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="h-[44px] w-full rounded-[12px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="h-[48px] w-full rounded-full bg-[var(--mint-tint)] animate-pulse motion-reduce:animate-none" />
        </div>
      ) : completed ? (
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
            <p className="mt-3 font-sans text-[15px] font-semibold text-[var(--ink)]">
              Your password has been updated.
            </p>
          </div>

          <Button variant="primary" size="lg" to="/login" className="w-full">
            <span>Sign in</span>
            <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
          </Button>
        </div>
      ) : !isRecoverySession ? (
        <div className="space-y-6 text-center">
          <div
            role="alert"
            className="rounded-[16px] border border-red-200 bg-red-50 p-5"
          >
            <p className="font-sans text-[15px] font-semibold text-red-700">
              This link is invalid or has expired
            </p>
          </div>

          <Button
            variant="primary"
            size="lg"
            to="/forgot-password"
            className="w-full"
          >
            <span>Request a new link</span>
            <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
          </Button>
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

          <PasswordField
            id="reset-new-password"
            label="New password"
            value={newPassword}
            onChange={setNewPassword}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            hint="Must be at least 8 characters."
            error={fieldErrors.newPassword}
            disabled={submitting}
          />

          <PasswordField
            id="reset-confirm-password"
            label="Confirm password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            error={fieldErrors.confirmPassword}
            disabled={submitting}
          />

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
                  <span>Updating password...</span>
                </>
              ) : (
                <>
                  <span>Update password</span>
                  <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
