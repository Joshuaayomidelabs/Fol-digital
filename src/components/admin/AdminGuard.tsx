import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Container } from '../Container';
import { useAdminPageMeta } from './useAdminPageMeta';

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading, roleLoading, isConfigured } = useAuth();
  const location = useLocation();

  useAdminPageMeta('Admin | FOL Digital Library');

  if (!isConfigured) {
    return (
      <section className="min-h-[calc(100vh-var(--nav-height))] bg-[var(--white)] py-16 text-[var(--ink)]">
        <Container>
          <p
            role="alert"
            className="font-sans text-[16px] font-semibold text-[var(--ink)]"
          >
            The database is not connected.
          </p>
        </Container>
      </section>
    );
  }

  if (loading || (user && roleLoading)) {
    return (
      <section
        aria-busy="true"
        aria-label="Loading admin"
        className="min-h-[calc(100vh-var(--nav-height))] bg-[var(--white)] py-12 sm:py-16"
      >
        <Container>
          <div className="h-5 w-24 rounded bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-3 h-10 w-56 rounded-xl bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          <div className="mt-8 flex gap-3">
            <div className="h-11 w-28 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-11 w-28 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-11 w-40 rounded-full bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          </div>
          <div className="mt-8 space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-16 w-full rounded-[16px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
              />
            ))}
          </div>
        </Container>
      </section>
    );
  }

  if (!user) {
    const requestedPath = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{ from: requestedPath }} />;
  }

  if (!isAdmin) {
    return (
      <section className="min-h-[calc(100vh-var(--nav-height))] bg-[var(--white)] py-16 text-[var(--ink)]">
        <Container>
          <p className="font-sans text-[16px] text-[var(--ink)]">
            You don&apos;t have access to this page.
          </p>
        </Container>
      </section>
    );
  }

  return <>{children}</>;
}
