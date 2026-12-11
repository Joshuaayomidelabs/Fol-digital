import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout, PasswordField } from './AuthLayout';
import { Button } from './Button';

export function AccountPage({ embedded = false }: { embedded?: boolean }) {
  const { user, profile, updateProfile, updatePassword, signOut } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [profileStatus, setProfileStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState<{
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [passwordStatus, setPasswordStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (profile?.full_name !== undefined) {
      setFullName(profile.full_name);
    }
  }, [profile?.full_name]);

  useEffect(() => {
    if (!embedded) return;
    document.title = 'Account settings | FOL Digital Library';
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }
  }, [embedded]);

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileStatus(null);

    const trimmed = fullName.trim();
    if (!trimmed) {
      setNameError('Please enter your full name.');
      return;
    }

    setNameError(undefined);
    setSavingProfile(true);
    try {
      const { error } = await updateProfile(trimmed);
      if (error) {
        setProfileStatus({
          type: 'error',
          message: error.message || 'Could not save your profile changes.',
        });
        return;
      }

      setProfileStatus({
        type: 'success',
        message: 'Changes saved.',
      });
    } catch {
      setProfileStatus({
        type: 'error',
        message: 'Could not save your profile changes.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordStatus(null);

    const errors: typeof passwordErrors = {};
    if (newPassword.length < 8) {
      errors.newPassword = 'Password must be at least 8 characters.';
    }
    if (confirmPassword.length < 8) {
      errors.confirmPassword = 'Password must be at least 8 characters.';
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSavingPassword(true);
    try {
      const { error } = await updatePassword(newPassword);
      if (error) {
        setPasswordStatus({
          type: 'error',
          message: error.message || 'Could not update your password.',
        });
        return;
      }

      setNewPassword('');
      setConfirmPassword('');
      setPasswordStatus({
        type: 'success',
        message: 'Password updated.',
      });
    } catch {
      setPasswordStatus({
        type: 'error',
        message: 'Could not update your password.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      navigate('/', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const accountBody = (
    <div className="space-y-8">
        <div className="-mt-2 flex justify-start">
          <Link
            to="/dashboard"
            className="inline-flex min-h-[44px] items-center gap-2 font-sans text-[14px] font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            <span>Back to dashboard</span>
          </Link>
        </div>

        {/* Profile Details */}
        <form onSubmit={handleProfileSubmit} noValidate className="space-y-4">
          {profileStatus && (
            <div
              role={profileStatus.type === 'error' ? 'alert' : 'status'}
              className={`rounded-[12px] border px-4 py-3 font-sans text-[14px] font-semibold ${
                profileStatus.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-[var(--mint)] bg-[var(--mint-tint)] text-[var(--ink)]'
              }`}
            >
              {profileStatus.message}
            </div>
          )}

          <div>
            <label
              htmlFor="account-name"
              className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
            >
              Full name
            </label>
            <input
              id="account-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              disabled={savingProfile}
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? 'account-name-error' : undefined}
              className={`mt-1.5 min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                nameError
                  ? 'border-red-600'
                  : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
              }`}
            />
            {nameError && (
              <p
                id="account-name-error"
                role="alert"
                className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
              >
                {nameError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="account-email"
              className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
            >
              Email
            </label>
            <input
              id="account-email"
              type="email"
              value={user?.email ?? ''}
              readOnly
              disabled
              autoComplete="email"
              className="mt-1.5 min-h-[44px] w-full cursor-not-allowed rounded-[12px] border border-[var(--border-ink)] bg-[var(--mint-surface)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink-soft)]"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={savingProfile}
            className={`${
              embedded ? 'w-full md:w-auto' : 'w-full sm:w-auto'
            } disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0`}
          >
            {savingProfile ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Save changes</span>
            )}
          </Button>
        </form>

        {/* Change Password */}
        <div className="border-t border-[var(--border-ink)] pt-6">
          <h2 className="font-heading text-[18px] font-bold text-[var(--ink)]">
            Change password
          </h2>

          <form onSubmit={handlePasswordSubmit} noValidate className="mt-4 space-y-4">
            {passwordStatus && (
              <div
                role={passwordStatus.type === 'error' ? 'alert' : 'status'}
                className={`rounded-[12px] border px-4 py-3 font-sans text-[14px] font-semibold ${
                  passwordStatus.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-700'
                    : 'border-[var(--mint)] bg-[var(--mint-tint)] text-[var(--ink)]'
                }`}
              >
                {passwordStatus.message}
              </div>
            )}

            <PasswordField
              id="account-new-password"
              label="New password"
              value={newPassword}
              onChange={setNewPassword}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              error={passwordErrors.newPassword}
              disabled={savingPassword}
            />

            <PasswordField
              id="account-confirm-password"
              label="Confirm password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
              placeholder="Re-enter new password"
              error={passwordErrors.confirmPassword}
              disabled={savingPassword}
            />

            <Button
              type="submit"
              variant="secondary"
              size="md"
              disabled={savingPassword}
              className={`${
                embedded ? 'w-full md:w-auto' : 'w-full sm:w-auto'
              } disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0`}
            >
              {savingPassword ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  <span>Updating...</span>
                </>
              ) : (
                <span>Update password</span>
              )}
            </Button>
          </form>
        </div>

        {/* Sign Out */}
        <div className="border-t border-[var(--border-ink)] pt-6 flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleSignOut}
            disabled={signingOut}
            className={`${
              embedded ? 'w-full md:w-auto' : 'w-full sm:w-auto'
            } hover:[&_svg]:translate-x-0 disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {signingOut ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                <span>Signing out...</span>
              </>
            ) : (
              <>
                <LogOut className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                <span>Sign out</span>
              </>
            )}
          </Button>
        </div>
    </div>
  );

  if (embedded) {
    return (
      <section
        aria-labelledby="account-embedded-heading"
        className="text-[var(--ink)]"
      >
        <div className="max-w-[640px]">
          <p className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
            ACCOUNT
          </p>
          <h1
            id="account-embedded-heading"
            className="mt-2 font-heading text-[1.85rem] leading-[1.1] sm:text-[2.25rem] lg:text-[2.5rem] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance"
          >
            Account settings
          </h1>
          <p className="mt-2.5 font-sans text-[15px] sm:text-[16px] leading-[1.6] text-[var(--ink-soft)]">
            Manage your profile details and password.
          </p>
        </div>

        <div className="mt-6 md:mt-8 max-w-[560px] rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 md:p-8 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_6%,transparent)]">
          {accountBody}
        </div>
      </section>
    );
  }

  return (
    <AuthLayout
      pageTitle="Account settings | FOL Digital Library"
      heading="Account settings"
      subtitle="Manage your profile details and password."
      maxWidthClass="max-w-[520px]"
    >
      {accountBody}
    </AuthLayout>
  );
}
