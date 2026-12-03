import { useState } from 'react';
import { HeroSection } from './components/HeroSection';
import { LibraryOverviewSection } from './components/LibraryOverviewSection';
import { NavBar } from './components/NavBar';
import { SignInDialog } from './components/SignInDialog';
import { WordMarqueeBand } from './components/WordMarqueeBand';

export default function App() {
  const [activeSection, setActiveSection] = useState<string>('Home');
  const [authDialog, setAuthDialog] = useState<{
    open: boolean;
    mode: 'login' | 'signup';
  }>({ open: false, mode: 'login' });

  const handleSelectSection = (label: string) => {
    setActiveSection(label);
  };

  return (
    <div id="top" className="min-h-screen overflow-x-clip bg-[var(--ink)] text-[var(--cream)]">
      <NavBar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onAuthClick={(mode) => setAuthDialog({ open: true, mode })}
      />

      <main className="pt-[var(--nav-height)]">
        <HeroSection
          onExploreLibrary={() => {
            setActiveSection('Library');
            const prefersReducedMotion = window.matchMedia(
              '(prefers-reduced-motion: reduce)'
            ).matches;
            document
              .getElementById('library-overview')
              ?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
          }}
          onGetStarted={() => setAuthDialog({ open: true, mode: 'signup' })}
        />
        <WordMarqueeBand />
        <LibraryOverviewSection
          onSelectCategory={(category) => setActiveSection(category)}
        />
      </main>

      <SignInDialog
        open={authDialog.open}
        mode={authDialog.mode}
        onClose={() => setAuthDialog((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
