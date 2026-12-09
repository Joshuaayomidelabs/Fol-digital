// TEMPORARY: delete this page and its route before launch.
import { useEffect, useState } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Container } from './Container';

type CheckStatus = 'checking' | 'pass' | 'fail';

interface DiagnosticCheck {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
  critical?: boolean;
}

function decodeJwtRole(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) {
    return null;
  }

  try {
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const jsonString = atob(padded);
    const payload = JSON.parse(jsonString) as { role?: unknown };
    return typeof payload?.role === 'string' ? payload.role : null;
  } catch {
    return null;
  }
}

function isSecretLikeValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('sb_secret_')) return true;
  if (trimmed.split('.').length === 3) {
    return decodeJwtRole(trimmed) === 'service_role';
  }
  return false;
}

function inspectUrl(rawUrl: unknown): {
  check: DiagnosticCheck;
  validHttpUrl: string | null;
} {
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    return {
      check: {
        id: 'url',
        label: 'VITE_SUPABASE_URL',
        status: 'fail',
        detail: 'Missing',
      },
      validHttpUrl: null,
    };
  }

  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    const isHttp = parsed.protocol === 'https:' || parsed.protocol === 'http:';
    if (!isHttp || !parsed.host) {
      return {
        check: {
          id: 'url',
          label: 'VITE_SUPABASE_URL',
          status: 'fail',
          detail: 'Invalid URL protocol or host',
        },
        validHttpUrl: null,
      };
    }

    const endsWithSlash = trimmed.endsWith('/');
    const hasRestPath = trimmed.toLowerCase().includes('/rest/v1');
    const hasAnyPath = parsed.pathname !== '/' && parsed.pathname !== '';
    const hasQueryOrHash = parsed.search !== '' || parsed.hash !== '';

    if (endsWithSlash || hasRestPath || hasAnyPath || hasQueryOrHash) {
      return {
        check: {
          id: 'url',
          label: 'VITE_SUPABASE_URL',
          status: 'fail',
          detail: `${parsed.host} — must not end with "/" or include "/rest/v1" or any path`,
        },
        validHttpUrl: trimmed,
      };
    }

    return {
      check: {
        id: 'url',
        label: 'VITE_SUPABASE_URL',
        status: 'pass',
        detail: parsed.host,
      },
      validHttpUrl: trimmed,
    };
  } catch {
    return {
      check: {
        id: 'url',
        label: 'VITE_SUPABASE_URL',
        status: 'fail',
        detail: 'Invalid URL format',
      },
      validHttpUrl: null,
    };
  }
}

function inspectAnonKey(rawKey: unknown): {
  check: DiagnosticCheck;
  keyValue: string | null;
  isSecret: boolean;
} {
  if (typeof rawKey !== 'string' || rawKey.trim() === '') {
    return {
      check: {
        id: 'anon-key',
        label: 'VITE_SUPABASE_ANON_KEY',
        status: 'fail',
        detail: 'Missing',
      },
      keyValue: null,
      isSecret: false,
    };
  }

  const key = rawKey.trim();
  const len = key.length;

  if (key.startsWith('sb_publishable_')) {
    return {
      check: {
        id: 'anon-key',
        label: 'VITE_SUPABASE_ANON_KEY',
        status: 'pass',
        detail: `publishable key (correct), length ${len}`,
      },
      keyValue: key,
      isSecret: false,
    };
  }

  if (key.startsWith('sb_secret_')) {
    return {
      check: {
        id: 'anon-key',
        label: 'VITE_SUPABASE_ANON_KEY',
        status: 'fail',
        detail: `SECRET KEY DETECTED - remove it immediately (length ${len})`,
        critical: true,
      },
      keyValue: key,
      isSecret: true,
    };
  }

  if (key.split('.').length === 3) {
    const role = decodeJwtRole(key);
    if (role === 'anon') {
      return {
        check: {
          id: 'anon-key',
          label: 'VITE_SUPABASE_ANON_KEY',
          status: 'pass',
          detail: `legacy anon key (correct), length ${len}`,
        },
        keyValue: key,
        isSecret: false,
      };
    }
    if (role === 'service_role') {
      return {
        check: {
          id: 'anon-key',
          label: 'VITE_SUPABASE_ANON_KEY',
          status: 'fail',
          detail: `SERVICE ROLE KEY DETECTED - remove it immediately (length ${len})`,
          critical: true,
        },
        keyValue: key,
        isSecret: true,
      };
    }

    return {
      check: {
        id: 'anon-key',
        label: 'VITE_SUPABASE_ANON_KEY',
        status: 'fail',
        detail: `unexpected JWT role (length ${len})`,
      },
      keyValue: key,
      isSecret: false,
    };
  }

  return {
    check: {
      id: 'anon-key',
      label: 'VITE_SUPABASE_ANON_KEY',
      status: 'fail',
      detail: `unrecognized key format (length ${len})`,
    },
    keyValue: key,
    isSecret: false,
  };
}

function scanOtherEnvSecrets(): DiagnosticCheck {
  const offendingNames: string[] = [];
  const envEntries = Object.entries(import.meta.env as Record<string, unknown>);

  for (const [envName, envVal] of envEntries) {
    if (envName === 'VITE_SUPABASE_ANON_KEY') continue;
    if (typeof envVal === 'string' && isSecretLikeValue(envVal)) {
      offendingNames.push(envName);
    }
  }

  if (offendingNames.length === 0) {
    return {
      id: 'secret-scan',
      label: 'Secret key scan',
      status: 'pass',
      detail: 'none found',
    };
  }

  return {
    id: 'secret-scan',
    label: 'Secret key scan',
    status: 'fail',
    detail: offendingNames.join(', '),
    critical: true,
  };
}

export function DebugSupabasePage() {
  const urlInspection = inspectUrl(import.meta.env.VITE_SUPABASE_URL);
  const keyInspection = inspectAnonKey(import.meta.env.VITE_SUPABASE_ANON_KEY);
  const secretScanCheck = scanOtherEnvSecrets();

  const [asyncChecks, setAsyncChecks] = useState<{
    connection: DiagnosticCheck;
    auth: DiagnosticCheck;
  }>({
    connection: {
      id: 'connection',
      label: 'Connection test',
      status: 'checking',
      detail: 'Checking...',
    },
    auth: {
      id: 'auth',
      label: 'Auth settings test',
      status: 'checking',
      detail: 'Checking...',
    },
  });

  useEffect(() => {
    document.title = 'Supabase Diagnostics | FOL Digital Library';

    let robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    const created = !robotsMeta;
    const previousContent = robotsMeta?.getAttribute('content') ?? null;

    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = 'noindex';

    return () => {
      if (!robotsMeta) return;
      if (created) {
        robotsMeta.remove();
      } else if (previousContent !== null) {
        robotsMeta.content = previousContent;
      } else {
        robotsMeta.removeAttribute('content');
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function runConnectionChecks() {
      const { validHttpUrl } = urlInspection;
      const { keyValue, isSecret } = keyInspection;

      if (!validHttpUrl || !keyValue) {
        if (!cancelled) {
          setAsyncChecks({
            connection: {
              id: 'connection',
              label: 'Connection test',
              status: 'fail',
              detail: 'Missing or invalid Supabase URL or anon key',
            },
            auth: {
              id: 'auth',
              label: 'Auth settings test',
              status: 'fail',
              detail: 'Session exists: no',
            },
          });
        }
        return;
      }

      if (isSecret) {
        if (!cancelled) {
          setAsyncChecks({
            connection: {
              id: 'connection',
              label: 'Connection test',
              status: 'fail',
              detail: 'Skipped while a secret key is configured in VITE_SUPABASE_ANON_KEY',
              critical: true,
            },
            auth: {
              id: 'auth',
              label: 'Auth settings test',
              status: 'fail',
              detail: 'Session exists: no',
            },
          });
        }
        return;
      }

      try {
        if (!supabase) {
          throw new Error('Supabase client is not configured');
        }

        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();

        if (sessionError) {
          const safeMessage = sessionError.message.split(keyValue).join('[redacted]');
          if (!cancelled) {
            setAsyncChecks({
              connection: {
                id: 'connection',
                label: 'Connection test',
                status: 'fail',
                detail: safeMessage,
              },
              auth: {
                id: 'auth',
                label: 'Auth settings test',
                status: 'fail',
                detail: 'Session exists: no',
              },
            });
          }
          return;
        }

        const hasSession = Boolean(sessionData?.session);
        const { error: queryError } = await supabase
          .from('profiles')
          .select('id')
          .limit(1);

        if (queryError) {
          const safeMessage = queryError.message.split(keyValue).join('[redacted]');
          if (!cancelled) {
            setAsyncChecks({
              connection: {
                id: 'connection',
                label: 'Connection test',
                status: 'fail',
                detail: safeMessage,
              },
              auth: {
                id: 'auth',
                label: 'Auth settings test',
                status: 'pass',
                detail: `Session exists: ${hasSession ? 'yes' : 'no'}`,
              },
            });
          }
          return;
        }

        if (!cancelled) {
          setAsyncChecks({
            connection: {
              id: 'connection',
              label: 'Connection test',
              status: 'pass',
              detail: 'Connected',
            },
            auth: {
              id: 'auth',
              label: 'Auth settings test',
              status: 'pass',
              detail: `Session exists: ${hasSession ? 'yes' : 'no'}`,
            },
          });
        }
      } catch (err) {
        const rawMessage = err instanceof Error ? err.message : 'Connection failed';
        const safeMessage = keyValue
          ? rawMessage.split(keyValue).join('[redacted]')
          : rawMessage;
        if (!cancelled) {
          setAsyncChecks({
            connection: {
              id: 'connection',
              label: 'Connection test',
              status: 'fail',
              detail: safeMessage,
            },
            auth: {
              id: 'auth',
              label: 'Auth settings test',
              status: 'fail',
              detail: 'Session exists: no',
            },
          });
        }
      }
    }

    void runConnectionChecks();

    return () => {
      cancelled = true;
    };
  }, [
    urlInspection.validHttpUrl,
    keyInspection.keyValue,
    keyInspection.isSecret,
  ]);

  const allChecks: DiagnosticCheck[] = [
    urlInspection.check,
    keyInspection.check,
    secretScanCheck,
    asyncChecks.connection,
    asyncChecks.auth,
  ];

  const isChecking = allChecks.some((c) => c.status === 'checking');
  const allPassed = allChecks.every((c) => c.status === 'pass');

  const buildInfo =
    typeof __BUILD_INFO__ !== 'undefined'
      ? __BUILD_INFO__
      : { vercelEnv: 'local', branch: '', sha: '', builtAt: '' };
  const builtAs = buildInfo.vercelEnv || 'local';
  const builtTime = (() => {
    if (!buildInfo.builtAt) return '—';
    const d = new Date(buildInfo.builtAt);
    if (Number.isNaN(d.getTime())) return buildInfo.builtAt;
    return d.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  })();

  const buildSummaryParts = [
    `Built as ${builtAs}`,
    buildInfo.branch ? `branch ${buildInfo.branch}` : null,
    buildInfo.sha ? `commit ${buildInfo.sha}` : null,
    `built ${builtTime}`,
  ].filter(Boolean);

  return (
    <section
      aria-labelledby="debug-supabase-heading"
      className="flex min-h-[calc(100vh-var(--nav-height))] items-center bg-[var(--page)] py-12 sm:py-16 text-[var(--ink)]"
    >
      <Container>
        <div className="mx-auto w-full max-w-[600px] rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-6 sm:p-8 shadow-[0_8px_24px_color-mix(in_srgb,var(--ink)_8%,transparent)]">
          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--mint-deep)]">
            Diagnostics
          </p>
          <h1
            id="debug-supabase-heading"
            className="mt-2 font-heading text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[var(--ink)]"
          >
            Supabase setup check
          </h1>

          <div className="mt-5 rounded-[14px] border border-[var(--border-ink)] bg-[var(--mint-surface)] px-4 py-3">
            <p className="font-heading text-[14px] font-semibold text-[var(--ink)]">
              Build info
            </p>
            <p className="mt-0.5 font-sans text-[13px] leading-snug text-[var(--ink-soft)] tabular-nums">
              {buildSummaryParts.join(' · ')}
            </p>
          </div>

          {builtAs === 'preview' && (
            <div
              role="note"
              className="mt-3 rounded-[12px] border border-amber-300 bg-amber-50 px-4 py-3 font-sans text-[13px] font-semibold text-amber-900"
            >
              This site was built as a Preview. Production-only environment
              variables are not included.
            </div>
          )}

          <ul className="mt-6 divide-y divide-[var(--border-ink)]">
            {allChecks.map((check) => (
              <li
                key={check.id}
                className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    check.status === 'pass'
                      ? 'bg-[var(--mint-tint)] text-[var(--mint-deep)]'
                      : check.status === 'fail'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-[var(--mint-surface)] text-[var(--ink-soft)]'
                  }`}
                >
                  {check.status === 'pass' ? (
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  ) : check.status === 'fail' ? (
                    <X className="h-3.5 w-3.5 stroke-[2.5]" />
                  ) : (
                    <Loader2 className="h-3.5 w-3.5 animate-spin stroke-[2.25]" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-heading text-[15px] font-semibold text-[var(--ink)]">
                    {check.label}
                  </p>
                  <p
                    className={`mt-0.5 break-words font-sans text-[14px] leading-snug ${
                      check.status === 'fail'
                        ? 'font-semibold text-red-700'
                        : 'text-[var(--ink-soft)]'
                    }`}
                  >
                    {check.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div
            role="status"
            className={`mt-6 flex items-center gap-2.5 rounded-[14px] border px-4 py-3 font-heading text-[15px] font-bold ${
              isChecking
                ? 'border-[var(--border-ink)] bg-[var(--mint-surface)] text-[var(--ink)]'
                : allPassed
                  ? 'border-[var(--mint)] bg-[var(--mint-tint)] text-[var(--ink)]'
                  : 'border-red-300 bg-red-50 text-red-700'
            }`}
          >
            {!isChecking && (
              <span aria-hidden="true" className="shrink-0">
                {allPassed ? (
                  <Check className="h-4 w-4 stroke-[2.5] text-[var(--mint-deep)]" />
                ) : (
                  <X className="h-4 w-4 stroke-[2.5] text-red-700" />
                )}
              </span>
            )}
            <span>
              {isChecking
                ? 'Running checks...'
                : allPassed
                  ? 'All checks passed'
                  : 'Fix the items marked in red'}
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}
