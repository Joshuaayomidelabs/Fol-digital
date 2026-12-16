import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Loader2,
  LogOut,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { removeAvatar, uploadAvatar } from '../lib/avatar';
import { supabase } from '../lib/supabase';
import { AuthLayout, PasswordField } from './AuthLayout';
import { Button } from './Button';
import { UserAvatar } from './UserAvatar';

async function containsAdminProtectedCode(
  data: unknown,
  error: unknown
): Promise<boolean> {
  const checkRecord = (val: unknown): boolean => {
    if (!val) return false;
    if (typeof val === 'string') {
      return val.includes('admin_account_protected');
    }
    if (typeof val === 'object') {
      const rec = val as Record<string, unknown>;
      return (
        rec.code === 'admin_account_protected' ||
        rec.error === 'admin_account_protected' ||
        (typeof rec.message === 'string' &&
          rec.message.includes('admin_account_protected'))
      );
    }
    return false;
  };

  if (checkRecord(data) || checkRecord(error)) {
    return true;
  }

  if (error && typeof error === 'object' && 'context' in error) {
    const ctx = (error as { context?: unknown }).context;
    if (ctx && typeof ctx === 'object' && 'clone' in ctx) {
      try {
        const res = (ctx as Response).clone();
        const text = await res.text();
        if (text.includes('admin_account_protected')) {
          return true;
        }
      } catch {
        // ignore parse errors
      }
    }
  }

  return false;
}

export function AccountPage({ embedded = false }: { embedded?: boolean }) {
  const {
    user,
    profile,
    avatarUrl,
    updateProfile,
    updatePassword,
    refreshProfile,
    signOut,
  } = useAuth();
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [removingPhoto, setRemovingPhoto] = useState(false);
  const [confirmRemovePhoto, setConfirmRemovePhoto] = useState(false);
  const [photoStatus, setPhotoStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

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

  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<{
    message: string;
    retryable: boolean;
  } | null>(null);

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

  const handlePhotoFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !user) return;

    setPhotoStatus(null);
    setConfirmRemovePhoto(false);
    setUploadingPhoto(true);
    try {
      await uploadAvatar(user.id, file);
      await refreshProfile();
      setPhotoStatus({
        type: 'success',
        message: 'Photo updated',
      });
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Unable to upload your photo right now. Please try again.';
      setPhotoStatus({
        type: 'error',
        message,
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!user || removingPhoto) return;

    setPhotoStatus(null);
    setRemovingPhoto(true);
    try {
      await removeAvatar(user.id, profile?.avatar_path);
      await refreshProfile();
      setConfirmRemovePhoto(false);
      setPhotoStatus({
        type: 'success',
        message: 'Photo removed.',
      });
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Unable to remove your photo right now. Please try again.';
      setPhotoStatus({
        type: 'error',
        message,
      });
    } finally {
      setRemovingPhoto(false);
    }
  };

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

  const handleDeleteAccount = async () => {
    if (deleteConfirmInput !== 'DELETE' || deletingAccount) return;

    if (!supabase) {
      setDeleteError({
        message: 'Account deletion is not available right now. Please try again.',
        retryable: true,
      });
      return;
    }

    setDeleteError(null);
    setDeletingAccount(true);

    try {
      const { data, error } = await supabase.functions.invoke('delete-account', {
        body: { confirm: 'DELETE' },
      });

      const hasErrorPayload =
        Boolean(error) ||
        Boolean(
          data &&
            typeof data === 'object' &&
            ('error' in (data as Record<string, unknown>) ||
              (data as Record<string, unknown>).ok === false)
        );

      if (hasErrorPayload) {
        const isProtectedAdmin = await containsAdminProtectedCode(data, error);
        if (isProtectedAdmin) {
          setDeleteError({
            message:
              'This is an administrator account and cannot be deleted from the app. Please contact support.',
            retryable: false,
          });
        } else {
          setDeleteError({
            message:
              'Unable to delete your account right now. Please check your connection and try again.',
            retryable: true,
          });
        }
        return;
      }

      setFullName('');
      setNewPassword('');
      setConfirmPassword('');
      setDeleteConfirmInput('');
      setProfileStatus(null);
      setPasswordStatus(null);

      try {
        sessionStorage.removeItem('fol_mentorship_cooldown_until');
      } catch {
        // ignore storage errors
      }

      await signOut();
      navigate('/', { replace: true, state: { accountDeleted: true } });
    } catch {
      setDeleteError({
        message:
          'Unable to delete your account right now. Please check your connection and try again.',
        retryable: true,
      });
    } finally {
      setDeletingAccount(false);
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

        {/* Profile Photo */}
        <section
          aria-labelledby="profile-photo-heading"
          className="border-b border-[var(--border-ink)] pb-6"
        >
          <h2
            id="profile-photo-heading"
            className="font-heading text-[16px] font-bold text-[var(--ink)]"
          >
            Profile photo
          </h2>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
            <UserAvatar
              src={avatarUrl}
              name={
                profile?.full_name ||
                (typeof user?.user_metadata?.full_name === 'string'
                  ? user.user_metadata.full_name
                  : '')
              }
              email={user?.email}
              size={96}
              alt="Your profile photo"
              className="ring-1 ring-[var(--border-ink)]"
            />

            <div className="min-w-0 flex-1 space-y-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label="Choose a profile photo"
                disabled={uploadingPhoto || removingPhoto || deletingAccount}
                onChange={handlePhotoFileChange}
                className="sr-only"
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  disabled={uploadingPhoto || removingPhoto || deletingAccount}
                  aria-label={
                    profile?.avatar_path
                      ? 'Change profile photo'
                      : 'Upload profile photo'
                  }
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {uploadingPhoto ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin motion-reduce:animate-none"
                        aria-hidden="true"
                      />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Camera className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                      <span>
                        {profile?.avatar_path ? 'Change photo' : 'Upload photo'}
                      </span>
                    </>
                  )}
                </Button>

                {profile?.avatar_path && !confirmRemovePhoto && (
                  <button
                    type="button"
                    disabled={uploadingPhoto || removingPhoto || deletingAccount}
                    aria-label="Remove profile photo"
                    onClick={() => {
                      setPhotoStatus(null);
                      setConfirmRemovePhoto(true);
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full px-3.5 py-2 font-heading text-[13px] font-semibold text-[var(--ink-soft)] transition-colors duration-[var(--dur-fast)] hover:bg-[var(--mint-surface)] hover:text-[var(--ink)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                  >
                    Remove photo
                  </button>
                )}
              </div>

              {confirmRemovePhoto && profile?.avatar_path && (
                <div
                  role="region"
                  aria-label="Confirm photo removal"
                  className="flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--border-ink)] bg-[var(--mint-surface)] px-3.5 py-2"
                >
                  <span className="font-sans text-[13px] font-semibold text-[var(--ink)]">
                    Remove your profile photo?
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={removingPhoto}
                      aria-label="Confirm removing profile photo"
                      onClick={() => void handleRemovePhoto()}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full px-3 py-1.5 font-heading text-[13px] font-bold text-red-700 hover:bg-red-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                    >
                      {removingPhoto ? 'Removing...' : 'Yes, remove'}
                    </button>
                    <button
                      type="button"
                      disabled={removingPhoto}
                      aria-label="Cancel removing profile photo"
                      onClick={() => setConfirmRemovePhoto(false)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full px-3 py-1.5 font-heading text-[13px] font-semibold text-[var(--ink-soft)] hover:bg-[var(--white)] hover:text-[var(--ink)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <p className="font-sans text-[13px] leading-[1.5] text-[var(--ink-soft)]">
                JPG, PNG or WebP up to 10 MB. We resize it for you. Only you can
                see your photo.
              </p>
            </div>
          </div>

          {photoStatus && (
            <div
              role={photoStatus.type === 'error' ? 'alert' : 'status'}
              className={`mt-4 rounded-[12px] border px-4 py-3 font-sans text-[14px] font-semibold ${
                photoStatus.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-[var(--mint)] bg-[var(--mint-tint)] text-[var(--ink)]'
              }`}
            >
              {photoStatus.message}
            </div>
          )}
        </section>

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
            disabled={signingOut || deletingAccount}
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

        {/* Danger Zone: Delete account */}
        <section
          aria-labelledby="delete-account-heading"
          className="rounded-[16px] border border-red-300 bg-red-50/70 p-5"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 stroke-[2] text-red-700"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2
                id="delete-account-heading"
                className="font-heading text-[18px] font-bold text-red-900"
              >
                Delete account
              </h2>
              <p className="mt-1.5 font-sans text-[14px] leading-[1.6] text-red-900/85">
                Deleting your account permanently removes your profile, your
                profile photo, saved titles, reading and listening activity,
                quiz results, points, badges and journal notes. This cannot be
                undone.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {deleteError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-red-300 bg-[var(--white)] px-3.5 py-2.5 font-sans text-[13px] font-semibold text-red-700"
              >
                <span>{deleteError.message}</span>
                {deleteError.retryable && (
                  <button
                    type="button"
                    disabled={deletingAccount}
                    onClick={() => void handleDeleteAccount()}
                    className="font-heading text-[13px] font-bold text-red-800 underline underline-offset-4 hover:opacity-80 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="delete-account-confirm"
                className="block font-heading text-[13px] font-semibold text-red-950"
              >
                Type <span className="font-bold">DELETE</span> to confirm
              </label>
              <input
                id="delete-account-confirm"
                type="text"
                value={deleteConfirmInput}
                onChange={(e) => setDeleteConfirmInput(e.target.value)}
                placeholder="DELETE"
                autoComplete="off"
                spellCheck={false}
                disabled={deletingAccount}
                className="mt-1.5 min-h-[44px] w-full rounded-[12px] border border-red-300 bg-[var(--white)] px-3.5 py-2 font-sans text-[15px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_40%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <button
              type="button"
              disabled={deleteConfirmInput !== 'DELETE' || deletingAccount}
              onClick={() => void handleDeleteAccount()}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-red-700 px-5 py-2.5 font-heading text-[14px] font-bold text-[var(--white)] transition-colors duration-[var(--dur-fast)] hover:bg-red-800 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-red-700 ${
                embedded ? 'w-full md:w-auto' : 'w-full sm:w-auto'
              }`}
            >
              {deletingAccount ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <span>Deleting account...</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                  <span>Delete my account</span>
                </>
              )}
            </button>
          </div>
        </section>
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
