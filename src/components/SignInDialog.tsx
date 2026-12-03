import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

interface SignInDialogProps {
  open: boolean;
  mode: 'login' | 'signup';
  onClose: () => void;
}

export function SignInDialog({ open, mode, onClose }: SignInDialogProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    inputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, mode, onClose]);

  if (!open) return null;

  const isSignUp = mode === 'signup';
  const heading = isSignUp ? 'Create Account' : 'Login';
  const buttonLabel = isSignUp ? 'Get Started' : 'Continue';

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[color-mix(in_srgb,var(--ink)_88%,transparent)] p-5 fade-in-editorial"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 text-[var(--cream)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
          <div>
            <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">
              FOL Digital Library
            </p>
            <h2
              id="auth-dialog-title"
              className="mt-1.5 font-serif text-2xl sm:text-3xl font-normal text-[var(--cream)]"
            >
              {heading}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--ink)] hover:text-[var(--cream)] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5 stroke-[1.5]" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="pt-6">
            <p className="font-sans text-sm leading-relaxed text-[var(--muted)]">
              Request noted for <span className="text-[var(--cream)]">{email}</span>. Member access will connect once library accounts are enabled.
            </p>
            <div className="mt-6">
              <Button variant="primary" size="md" onClick={onClose} className="w-full">
                Return to Library
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="auth-email"
                className="block font-sans text-xs uppercase tracking-[0.14em] text-[var(--muted)]"
              >
                Email Address
              </label>
              <input
                ref={inputRef}
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reader@example.com"
                className="mt-2 min-h-[44px] w-full rounded-full border border-[var(--border)] bg-[var(--ink)] px-4 py-2.5 font-sans text-sm text-[var(--cream)] placeholder:text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cream)]"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full">
              {buttonLabel}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
