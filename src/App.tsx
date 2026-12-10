import { lazy, Suspense, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Route, Routes, useLocation } from 'react-router-dom';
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
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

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
  const isHome = location.pathname === '/';

  return (
    <div
      id="top"
      className="flex min-h-screen flex-col overflow-x-clip bg-[var(--page)] text-[var(--ink)]"
    >
      <ScrollToTop />
      <NavBar variant={isHome ? 'hero' : 'solid'} />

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
