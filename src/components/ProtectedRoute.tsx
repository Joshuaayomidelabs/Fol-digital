import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Container } from './Container';

export function ProtectedRoute({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return (
      <section
        aria-busy="true"
        aria-label="Loading account"
        className="flex min-h-[calc(100vh-var(--nav-height))] items-center bg-[var(--mint-tint)] py-12 sm:py-16"
      >
        <Container>
          <div className="mx-auto w-full max-w-[480px] rounded-[24px] border border-[var(--border-ink)] bg-[var(--white)] p-7 sm:p-9 shadow-[0_12px_36px_color-mix(in_srgb,var(--ink)_10%,transparent)]">
            <div className="mx-auto h-9 w-24 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="mt-6 h-7 w-48 rounded-lg bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="mt-3 h-4 w-64 rounded-lg bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="mt-8 space-y-4">
              <div className="h-[44px] w-full rounded-[12px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
              <div className="h-[44px] w-full rounded-[12px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
              <div className="h-[48px] w-full rounded-full bg-[var(--mint-tint)] animate-pulse motion-reduce:animate-none" />
            </div>
          </div>
        </Container>
      </section>
    );
  }

  if (!user) {
    const requestedPath = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{ from: requestedPath }} />;
  }

  return <>{children}</>;
}
