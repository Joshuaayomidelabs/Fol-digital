import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useGrowth } from '../context/GrowthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Button } from './Button';
import { Container } from './Container';

const COOLDOWN_STORAGE_KEY = 'fol_mentorship_cooldown_until';
const COOLDOWN_MS = 60_000;

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function readCooldownRemainingSeconds(): number {
  try {
    const raw = sessionStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (!raw) return 0;
    const until = Number(raw);
    if (!Number.isFinite(until)) return 0;
    const diff = Math.ceil((until - Date.now()) / 1000);
    if (diff <= 0) {
      sessionStorage.removeItem(COOLDOWN_STORAGE_KEY);
      return 0;
    }
    return diff;
  } catch {
    return 0;
  }
}

function writeCooldownUntil(untilMs: number): void {
  try {
    sessionStorage.setItem(COOLDOWN_STORAGE_KEY, String(untilMs));
  } catch {
    // Ignore storage access errors in restricted browser contexts.
  }
}

export function MentorshipPage() {
  const { user, profile } = useAuth();
  const { progress, loading: growthLoading } = useGrowth();

  const [fullName, setFullName] = useState('');
  const [fullNameEdited, setFullNameEdited] = useState(false);
  const [email, setEmail] = useState('');
  const [emailEdited, setEmailEdited] = useState(false);
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    message?: string;
    consent?: string;
  }>({});
  const [submitErrorType, setSubmitErrorType] = useState<
    'rate_limited' | 'generic' | null
  >(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(() =>
    readCooldownRemainingSeconds()
  );

  useEffect(() => {
    document.title = 'Request mentorship | FOL Digital Library';
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }
  }, []);

  useEffect(() => {
    if (fullNameEdited || submitted) return;
    const profileName = (
      profile?.full_name ||
      (typeof user?.user_metadata?.full_name === 'string'
        ? user.user_metadata.full_name
        : '')
    ).trim();
    if (profileName && !fullName) {
      setFullName(profileName);
    }
  }, [profile?.full_name, user?.user_metadata?.full_name, fullNameEdited, fullName, submitted]);

  useEffect(() => {
    if (emailEdited || submitted) return;
    const userEmail = (user?.email ?? '').trim();
    if (userEmail && !email) {
      setEmail(userEmail);
    }
  }, [user?.email, emailEdited, email, submitted]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;

    const timer = window.setInterval(() => {
      const remaining = readCooldownRemainingSeconds();
      setCooldownSeconds(remaining);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const clearFormState = () => {
    setFullName('');
    setFullNameEdited(true);
    setEmail('');
    setEmailEdited(true);
    setPhone('');
    setMessage('');
    setConsent(false);
    setHoneypot('');
    setFieldErrors({});
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || cooldownSeconds > 0) return;

    setSubmitErrorType(null);

    // Honeypot triggered: pretend submission succeeded without sending anything.
    if (honeypot.trim().length > 0) {
      clearFormState();
      setSubmitted(true);
      return;
    }

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedMessage = message.trim();

    const errors: typeof fieldErrors = {};

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      errors.fullName = 'Please enter your full name (2 to 120 characters).';
    }
    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (trimmedPhone.length > 30) {
      errors.phone = 'Phone number must be 30 characters or fewer.';
    }
    if (trimmedMessage.length < 10 || trimmedMessage.length > 2000) {
      errors.message = 'Please enter between 10 and 2000 characters.';
    }
    if (!consent) {
      errors.consent =
        'Please agree to the Privacy Policy and to be contacted about this request.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    if (!supabase || !isSupabaseConfigured) {
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from('mentorship_requests').insert({
        full_name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone || null,
        message: trimmedMessage,
        consent: true,
        user_id: user?.id ?? null,
      });

      if (error) {
        const msg = (error.message ?? '').toLowerCase();
        const code = (error as { code?: string }).code ?? '';
        if (msg.includes('rate_limited') || code === 'rate_limited') {
          setSubmitErrorType('rate_limited');
        } else {
          setSubmitErrorType('generic');
        }
        return;
      }

      const until = Date.now() + COOLDOWN_MS;
      writeCooldownUntil(until);
      setCooldownSeconds(Math.ceil(COOLDOWN_MS / 1000));
      clearFormState();
      setSubmitted(true);
    } catch {
      setSubmitErrorType('generic');
    } finally {
      setSubmitting(false);
    }
  };

  const isFormDisabled = submitting || cooldownSeconds > 0;

  return (
    <section
      aria-labelledby="mentorship-heading"
      className="relative flex min-h-[calc(100vh-var(--nav-height))] items-center overflow-hidden bg-[var(--white)] py-12 sm:py-16 lg:py-24 text-[var(--ink)]"
    >
      {/* Soft --mint-tint circle cropped at one corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="anim-drift-b absolute -left-24 -bottom-24 h-[340px] w-[340px] rounded-full bg-[var(--mint-tint)] opacity-65" />
      </div>

      <Container className="relative z-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12 xl:gap-16">
          {/* Left Column */}
          <div className="lg:col-span-5 min-w-0 lg:pt-4">
            <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
              MENTORSHIP
            </p>
            <h1
              id="mentorship-heading"
              className="mt-4 font-heading text-[2rem] leading-[1.08] sm:text-[2.5rem] lg:text-[2.85rem] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance"
            >
              Request mentorship.
            </h1>
            <p className="mt-4 max-w-[440px] font-sans text-[16px] sm:text-[17px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
              Tell us a little about what you are looking for and our team will review your request.
            </p>
            <p className="mt-3 max-w-[440px] font-sans text-[14px] leading-[1.55] text-[var(--ink-soft)]">
              We use your details only to respond to your request.
            </p>
          </div>

          {/* Right Column: White Card (24px radius, soft shadow) */}
          <div className="lg:col-span-7 min-w-0">
            <div className="rounded-[24px] border border-[var(--border-ink)] bg-[var(--white)] p-6 sm:p-8 lg:p-9 shadow-[0_12px_36px_color-mix(in_srgb,var(--ink)_10%,transparent)]">
              {!isSupabaseConfigured ? (
                <div
                  role="status"
                  className="rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-6 text-center"
                >
                  <p className="font-sans text-[16px] leading-[1.6] text-[var(--ink)]">
                    This form is not available right now. Please email{' '}
                    <a
                      href="mailto:Support@foldigital.org"
                      className="font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                    >
                      Support@foldigital.org
                    </a>
                    .
                  </p>
                </div>
              ) : submitted ? (
                <div className="py-4 text-center">
                  <div className="rounded-[16px] border border-[var(--mint)] bg-[var(--mint-tint)] p-6">
                    <span
                      aria-hidden="true"
                      className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--white)] text-[var(--mint-deep)]"
                    >
                      <CheckCircle2 className="h-6 w-6 stroke-[2]" />
                    </span>
                    <h2 className="mt-4 font-heading text-[20px] sm:text-[22px] font-bold text-[var(--ink)]">
                      Thank you. Your request has been received.
                    </h2>
                  </div>

                  <div className="mt-6 flex justify-center">
                    <Button
                      variant="primary"
                      size="lg"
                      to="/"
                      className="hover:[&_svg]:-translate-x-1"
                    >
                      <ArrowLeft className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                      <span>Back to home</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  {progress?.level.key === 'mentor' ? (
                    <div
                      role="status"
                      className="mb-5 flex items-start gap-2.5 rounded-[14px] border border-[#E0A91F] bg-[color-mix(in_srgb,#E0A91F_12%,var(--white))] px-4 py-3 font-sans text-[14px] font-semibold text-[var(--ink)]"
                    >
                      <Sparkles
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6F05]"
                        aria-hidden="true"
                      />
                      <span>
                        Priority access unlocked. Your request will be reviewed first.
                      </span>
                    </div>
                  ) : (
                    (!user || !growthLoading) && (
                      <p className="mb-5 rounded-[12px] border border-[var(--border-ink)] bg-[var(--mint-surface)] px-4 py-3 font-sans text-[13px] leading-[1.55] text-[var(--ink-soft)]">
                        Reach the Mentor level in your{' '}
                        <Link
                          to="/dashboard"
                          className="font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                        >
                          Growth Journey
                        </Link>{' '}
                        to unlock priority access.
                      </p>
                    )
                  )}

                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {cooldownSeconds > 0 && (
                    <div
                      role="status"
                      className="rounded-[12px] border border-[var(--mint)] bg-[var(--mint-tint)] px-4 py-3 font-sans text-[14px] font-semibold text-[var(--ink)]"
                    >
                      Your request was sent recently. Please wait {cooldownSeconds}s before sending another.
                    </div>
                  )}

                  {submitErrorType === 'rate_limited' && (
                    <div
                      role="alert"
                      className="rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
                    >
                      You have sent several requests recently. Please try again later.
                    </div>
                  )}

                  {submitErrorType === 'generic' && (
                    <div
                      role="alert"
                      className="rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
                    >
                      Something went wrong. Please try again, or email{' '}
                      <a
                        href="mailto:Support@foldigital.org"
                        className="underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                      >
                        Support@foldigital.org
                      </a>
                      .
                    </div>
                  )}

                  {/* Hidden honeypot field */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                  >
                    <label htmlFor="mentorship-website">Website</label>
                    <input
                      id="mentorship-website"
                      name="website"
                      type="text"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mentorship-name"
                      className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                    >
                      Full name
                    </label>
                    <input
                      id="mentorship-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setFullNameEdited(true);
                      }}
                      autoComplete="name"
                      maxLength={120}
                      disabled={isFormDisabled}
                      aria-invalid={fieldErrors.fullName ? true : undefined}
                      aria-describedby={
                        fieldErrors.fullName ? 'mentorship-name-error' : undefined
                      }
                      className={`mt-1.5 min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                        fieldErrors.fullName
                          ? 'border-red-600'
                          : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
                      }`}
                    />
                    {fieldErrors.fullName && (
                      <p
                        id="mentorship-name-error"
                        role="alert"
                        className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
                      >
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="mentorship-email"
                        className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                      >
                        Email
                      </label>
                      <input
                        id="mentorship-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setEmailEdited(true);
                        }}
                        autoComplete="email"
                        disabled={isFormDisabled}
                        aria-invalid={fieldErrors.email ? true : undefined}
                        aria-describedby={
                          fieldErrors.email ? 'mentorship-email-error' : undefined
                        }
                        className={`mt-1.5 min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                          fieldErrors.email
                            ? 'border-red-600'
                            : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p
                          id="mentorship-email-error"
                          role="alert"
                          className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
                        >
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="mentorship-phone"
                        className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                      >
                        Phone{' '}
                        <span className="font-sans font-normal text-[var(--ink-soft)]">
                          (optional)
                        </span>
                      </label>
                      <input
                        id="mentorship-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        autoComplete="tel"
                        maxLength={30}
                        disabled={isFormDisabled}
                        aria-invalid={fieldErrors.phone ? true : undefined}
                        aria-describedby={
                          fieldErrors.phone ? 'mentorship-phone-error' : undefined
                        }
                        className={`mt-1.5 min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                          fieldErrors.phone
                            ? 'border-red-600'
                            : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
                        }`}
                      />
                      {fieldErrors.phone && (
                        <p
                          id="mentorship-phone-error"
                          role="alert"
                          className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
                        >
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <label
                        htmlFor="mentorship-message"
                        className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                      >
                        What are you looking for?
                      </label>
                      <span
                        aria-live="polite"
                        className={`font-sans text-[12px] font-semibold tabular-nums ${
                          message.trim().length > 2000
                            ? 'text-red-700'
                            : 'text-[var(--ink-soft)]'
                        }`}
                      >
                        {message.length} / 2000
                      </span>
                    </div>
                    <textarea
                      id="mentorship-message"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={2000}
                      disabled={isFormDisabled}
                      aria-invalid={fieldErrors.message ? true : undefined}
                      aria-describedby={
                        fieldErrors.message ? 'mentorship-message-error' : undefined
                      }
                      className={`mt-1.5 min-h-[132px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] leading-[1.6] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                        fieldErrors.message
                          ? 'border-red-600'
                          : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
                      }`}
                    />
                    {fieldErrors.message && (
                      <p
                        id="mentorship-message-error"
                        role="alert"
                        className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
                      >
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="mentorship-consent"
                      className="flex min-h-[44px] cursor-pointer items-start gap-3 py-1"
                    >
                      <input
                        id="mentorship-consent"
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        disabled={isFormDisabled}
                        aria-invalid={fieldErrors.consent ? true : undefined}
                        aria-describedby={
                          fieldErrors.consent ? 'mentorship-consent-error' : undefined
                        }
                        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border border-[var(--ink)] accent-[var(--mint-deep)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
                      />
                      <span className="font-sans text-[14px] leading-[1.55] text-[color-mix(in_srgb,var(--ink)_85%,transparent)]">
                        I agree to the{' '}
                        <Link
                          to="/privacy"
                          className="font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                        >
                          Privacy Policy
                        </Link>{' '}
                        and to be contacted about this request.
                      </span>
                    </label>
                    {fieldErrors.consent && (
                      <p
                        id="mentorship-consent-error"
                        role="alert"
                        className="mt-1 font-sans text-[13px] font-semibold text-red-700"
                      >
                        {fieldErrors.consent}
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={isFormDisabled}
                      className="w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                    >
                      {submitting ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin motion-reduce:animate-none"
                            aria-hidden="true"
                          />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <span>Send request</span>
                          <ArrowRight
                            className="h-4 w-4 stroke-[2]"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
                </>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
