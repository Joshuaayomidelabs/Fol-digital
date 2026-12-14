import { lazy, Suspense, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppPreviewSection } from './components/AppPreviewSection';
import { CinematicHero } from './components/CinematicHero';
import { ComingSoonPage } from './components/ComingSoonPage';
import { DashboardSkeleton } from './components/DashboardSkeleton';
import { FaqSection } from './components/FaqSection';
import { FeaturedShelfSection } from './components/FeaturedShelfSection';
import { FeaturesSection } from './components/FeaturesSection';
import { Footer } from './components/Footer';
import { LibraryOverviewSection } from './components/LibraryOverviewSection';
import { MeetTheGuideSection } from './components/MeetTheGuideSection';
import { NavBar } from './components/NavBar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { WordMarqueeBand } from './components/WordMarqueeBand';
import { AdminGuard } from './components/admin/AdminGuard';
import {
  LEGAL_UPDATED,
  PRIVACY_SECTIONS,
  TERMS_SECTIONS,
} from './config/legalContent';

const LibraryPage = lazy(() =>
  import('./components/LibraryPage').then((m) => ({ default: m.LibraryPage }))
);
const TitleDetailPage = lazy(() =>
  import('./components/TitleDetailPage').then((m) => ({
    default: m.TitleDetailPage,
  }))
);
const AboutPage = lazy(() =>
  import('./components/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const MentorshipPage = lazy(() =>
  import('./components/MentorshipPage').then((m) => ({
    default: m.MentorshipPage,
  }))
);
const LegalPage = lazy(() =>
  import('./components/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const DeleteAccountPage = lazy(() =>
  import('./components/DeleteAccountPage').then((m) => ({
    default: m.DeleteAccountPage,
  }))
);
const SignInPage = lazy(() =>
  import('./components/SignInPage').then((m) => ({ default: m.SignInPage }))
);
const SignUpPage = lazy(() =>
  import('./components/SignUpPage').then((m) => ({ default: m.SignUpPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./components/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const ResetPasswordPage = lazy(() =>
  import('./components/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  }))
);
const DashboardLayout = lazy(() =>
  import('./components/dashboard/DashboardLayout').then((m) => ({
    default: m.DashboardLayout,
  }))
);
const DashboardPage = lazy(() =>
  import('./components/DashboardPage').then((m) => ({
    default: m.DashboardPage,
  }))
);
const SavedPage = lazy(() =>
  import('./components/dashboard/SavedPage').then((m) => ({
    default: m.SavedPage,
  }))
);
const JournalPage = lazy(() =>
  import('./components/dashboard/JournalPage').then((m) => ({
    default: m.JournalPage,
  }))
);
const AccountPage = lazy(() =>
  import('./components/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const AdminPage = lazy(() =>
  import('./components/admin/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const AdminTitleFormPage = lazy(() =>
  import('./components/admin/AdminTitleFormPage').then((m) => ({
    default: m.AdminTitleFormPage,
  }))
);

const HOME_TITLE = 'FOL Digital Library — Timeless Wisdom for the Modern Mind';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }

    const targetId = hash.slice(1);
    const tryScroll = () => {
      const el = document.getElementById(targetId);
      if (!el) return false;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return true;
    };

    if (tryScroll()) return;

    const observer = new MutationObserver(() => {
      if (tryScroll()) {
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const timeout = window.setTimeout(() => {
      observer.disconnect();
    }, 2500);

    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, [pathname, hash]);

  return null;
}

function PageFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="flex min-h-[60vh] items-center justify-center"
    >
      <Loader2
        className="h-7 w-7 animate-spin text-[var(--mint-deep)] motion-reduce:animate-none"
        aria-hidden="true"
      />
      <span className="sr-only">Loading page...</span>
    </div>
  );
}

function HomePage() {
  useEffect(() => {
    document.title = HOME_TITLE;
    const robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    if (robotsMeta?.getAttribute('content') === 'noindex') {
      robotsMeta.remove();
    }
  }, []);

  return (
    <>
      <CinematicHero />
      <WordMarqueeBand />
      <LibraryOverviewSection />
      <FeaturedShelfSection />
      <MeetTheGuideSection />
      <FeaturesSection />
      <FaqSection />
      <AppPreviewSection />
    </>
  );
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const [accountDeletedNotice, setAccountDeletedNotice] = useState(false);

  useEffect(() => {
    const state = location.state as { accountDeleted?: boolean } | null;
    if (!state?.accountDeleted) return;
    setAccountDeletedNotice(true);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  return (
    <div
      id="top"
      className="flex min-h-screen flex-col overflow-x-clip bg-[var(--page)] text-[var(--ink)]"
    >
      <ScrollToTop />
      <NavBar variant={isHome ? 'hero' : 'solid'} />

      {accountDeletedNotice && (
        <div
          role="status"
          className="fixed left-1/2 top-[calc(var(--nav-height)+12px)] z-50 flex w-[min(420px,calc(100vw-2rem))] -translate-x-1/2 items-center justify-between gap-3 rounded-full border border-[var(--mint-deep)] bg-[var(--white)] py-2.5 pl-4 pr-2.5 text-[var(--ink)] shadow-[0_12px_32px_color-mix(in_srgb,var(--ink)_18%,transparent)]"
        >
          <span className="flex items-center gap-2 font-sans text-[14px] font-semibold">
            <CheckCircle2
              className="h-4 w-4 shrink-0 stroke-[2.2] text-[var(--mint-deep)]"
              aria-hidden="true"
            />
            <span>Your account has been deleted.</span>
          </span>
          <button
            type="button"
            onClick={() => setAccountDeletedNotice(false)}
            aria-label="Dismiss notification"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-soft)] hover:bg-[var(--mint-surface)] hover:text-[var(--ink)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
          >
            <X className="h-4 w-4 stroke-[2]" aria-hidden="true" />
          </button>
        </div>
      )}

      <main className={`flex-1 ${isHome ? '' : 'pt-[var(--nav-height)]'}`}>
        <div
          key={
            location.pathname.startsWith('/dashboard')
              ? 'dashboard'
              : location.pathname
          }
          className="anim-route-fade"
        >
          <Suspense fallback={<PageFallback />}>
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/library/:slug" element={<TitleDetailPage />} />
              <Route
                path="/books"
                element={
                  <LibraryPage
                    fixedType="book"
                    heading="Ebooks"
                    subtitle="Read and study ebooks at your own pace."
                    pageTitle="Ebooks | FOL Digital Library"
                  />
                }
              />
              <Route
                path="/media"
                element={
                  <LibraryPage
                    fixedType="audio"
                    heading="Audio"
                    subtitle="Listen wherever you are."
                    pageTitle="Audio | FOL Digital Library"
                  />
                }
              />
              <Route
                path="/courses"
                element={
                  <LibraryPage
                    fixedType="course"
                    heading="Courses"
                    subtitle="Structured learning, step by step."
                    pageTitle="Courses | FOL Digital Library"
                  />
                }
              />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/mentorship" element={<MentorshipPage />} />
              <Route
                path="/terms"
                element={
                  <LegalPage
                    title="Terms of Use"
                    updated={LEGAL_UPDATED}
                    sections={TERMS_SECTIONS}
                    pageTitle="Terms of Use | FOL Digital Library"
                    description="Terms of Use for the FOL Digital Library at foldigital.org."
                  />
                }
              />
              <Route
                path="/privacy"
                element={
                  <LegalPage
                    title="Privacy Policy"
                    updated={LEGAL_UPDATED}
                    sections={PRIVACY_SECTIONS}
                    pageTitle="Privacy Policy | FOL Digital Library"
                    description="Privacy Policy for the FOL Digital Library at foldigital.org."
                  />
                }
              />
              <Route path="/delete-account" element={<DeleteAccountPage />} />
              <Route path="/login" element={<SignInPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute fallback={<DashboardSkeleton />}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="library" element={<LibraryPage embedded />} />
                <Route path="library/:slug" element={<TitleDetailPage embedded />} />
                <Route
                  path="books"
                  element={
                    <LibraryPage
                      embedded
                      fixedType="book"
                      heading="Ebooks"
                      subtitle="Read and study ebooks at your own pace."
                      pageTitle="Ebooks | FOL Digital Library"
                    />
                  }
                />
                <Route
                  path="media"
                  element={
                    <LibraryPage
                      embedded
                      fixedType="audio"
                      heading="Audio"
                      subtitle="Listen wherever you are."
                      pageTitle="Audio | FOL Digital Library"
                    />
                  }
                />
                <Route
                  path="courses"
                  element={
                    <LibraryPage
                      embedded
                      fixedType="course"
                      heading="Courses"
                      subtitle="Structured learning, step by step."
                      pageTitle="Courses | FOL Digital Library"
                    />
                  }
                />
                <Route path="saved" element={<SavedPage />} />
                <Route path="journal" element={<JournalPage />} />
                <Route path="account" element={<AccountPage embedded />} />
              </Route>
              <Route
                path="/account"
                element={
                  <ProtectedRoute>
                    <AccountPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminGuard>
                    <AdminPage />
                  </AdminGuard>
                }
              />
              <Route
                path="/admin/titles/new"
                element={
                  <AdminGuard>
                    <AdminTitleFormPage />
                  </AdminGuard>
                }
              />
              <Route
                path="/admin/titles/:id"
                element={
                  <AdminGuard>
                    <AdminTitleFormPage />
                  </AdminGuard>
                }
              />
              <Route
                path="*"
                element={
                  <ComingSoonPage
                    title="Page not found"
                    message="This page doesn't exist."
                    isNotFound
                  />
                }
              />
            </Routes>
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
