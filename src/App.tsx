import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AccountPage } from './components/AccountPage';
import { AboutPage } from './components/AboutPage';
import { AppPreviewSection } from './components/AppPreviewSection';
import { ComingSoonPage } from './components/ComingSoonPage';
import { DashboardPage, DashboardSkeleton } from './components/DashboardPage';
// TEMPORARY: delete this page and its route before launch.
import { DebugSupabasePage } from './components/DebugSupabasePage';
import { FaqSection } from './components/FaqSection';
import { FeaturedShelfSection } from './components/FeaturedShelfSection';
import { FeaturesSection } from './components/FeaturesSection';
import { Footer } from './components/Footer';
import { ForgotPasswordPage } from './components/ForgotPasswordPage';
import { HeroSection } from './components/HeroSection';
import { LibraryOverviewSection } from './components/LibraryOverviewSection';
import { LibraryPage } from './components/LibraryPage';
import { MeetTheGuideSection } from './components/MeetTheGuideSection';
import { MentorshipPage } from './components/MentorshipPage';
import { NavBar } from './components/NavBar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ResetPasswordPage } from './components/ResetPasswordPage';
import { SignInPage } from './components/SignInPage';
import { SignUpPage } from './components/SignUpPage';
import { TitleDetailPage } from './components/TitleDetailPage';
import { WordMarqueeBand } from './components/WordMarqueeBand';
import { AdminGuard } from './components/admin/AdminGuard';
import { AdminPage } from './components/admin/AdminPage';
import { AdminTitleFormPage } from './components/admin/AdminTitleFormPage';

const HOME_TITLE = 'FOL Digital Library — Timeless Wisdom for the Modern Mind';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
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
      <HeroSection />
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

  return (
    <div id="top" className="flex min-h-screen flex-col overflow-x-clip bg-[var(--page)] text-[var(--ink)]">
      <ScrollToTop />
      <NavBar />

      <main className="flex-1 pt-[var(--nav-height)]">
        <div key={location.pathname} className="anim-route-fade">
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
            <Route path="/terms" element={<ComingSoonPage title="Terms" />} />
            <Route
              path="/privacy"
              element={<ComingSoonPage title="Privacy Policy" />}
            />
            <Route path="/login" element={<SignInPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute fallback={<DashboardSkeleton />}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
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
            {/* TEMPORARY: delete this page and its route before launch. */}
            <Route path="/debug-supabase" element={<DebugSupabasePage />} />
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
        </div>
      </main>

      <Footer />
    </div>
  );
}
