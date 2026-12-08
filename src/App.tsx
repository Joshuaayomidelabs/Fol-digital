import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AccountPage } from './components/AccountPage';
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
import { MentorshipPage } from './components/MentorshipPage';
import { NavBar } from './components/NavBar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ResetPasswordPage } from './components/ResetPasswordPage';
import { SignInPage } from './components/SignInPage';
import { SignUpPage } from './components/SignUpPage';
import { WordMarqueeBand } from './components/WordMarqueeBand';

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
      <FeaturesSection />
      <FaqSection />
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
            <Route path="/library" element={<ComingSoonPage title="Library" />} />
            <Route path="/books" element={<ComingSoonPage title="Books" />} />
            <Route path="/media" element={<ComingSoonPage title="Media" />} />
            <Route path="/courses" element={<ComingSoonPage title="Courses" />} />
            <Route path="/about" element={<ComingSoonPage title="About" />} />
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
            <Route path="/admin" element={<ComingSoonPage title="Admin" />} />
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
