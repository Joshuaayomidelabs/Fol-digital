import { useSearchParams } from 'react-router-dom';
import { Container } from '../Container';
import { AdminCategoriesTab } from './AdminCategoriesTab';
import { AdminMentorshipTab } from './AdminMentorshipTab';
import { AdminTitlesTab } from './AdminTitlesTab';
import { useAdminPageMeta } from './useAdminPageMeta';

type AdminTabId = 'titles' | 'categories' | 'mentorship';

const TABS: Array<{ id: AdminTabId; label: string }> = [
  { id: 'titles', label: 'Titles' },
  { id: 'categories', label: 'Categories' },
  { id: 'mentorship', label: 'Mentorship requests' },
];

export function AdminPage() {
  useAdminPageMeta('Admin | FOL Digital Library');

  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const activeTab: AdminTabId =
    rawTab === 'categories' || rawTab === 'mentorship' ? rawTab : 'titles';

  const handleSelectTab = (tabId: AdminTabId) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (tabId === 'titles') {
          next.delete('tab');
        } else {
          next.set('tab', tabId);
        }
        return next;
      },
      { replace: true }
    );
  };

  return (
    <section
      aria-labelledby="admin-heading"
      className="min-h-[calc(100vh-var(--nav-height))] bg-[var(--white)] py-10 sm:py-14 text-[var(--ink)]"
    >
      <Container>
        <div>
          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
            ADMIN
          </p>
          <h1
            id="admin-heading"
            className="mt-2 font-heading text-[2rem] leading-[1.1] sm:text-[2.35rem] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance"
          >
            Library management
          </h1>
        </div>

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="mt-7 flex flex-wrap items-center gap-2 border-b border-[var(--border-ink)] pb-4"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`admin-tab-${tab.id}`}
                role="tab"
                type="button"
                aria-selected={isActive}
                aria-controls={`admin-panel-${tab.id}`}
                onClick={() => handleSelectTab(tab.id)}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-full px-4 py-2 font-heading text-[14px] font-bold whitespace-nowrap transition-[background-color,border-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:transform-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] ${
                  isActive
                    ? 'border border-[var(--mint)] bg-[var(--mint)] text-[var(--ink)]'
                    : 'border border-[var(--border-ink)] bg-[var(--white)] text-[var(--ink)] hover:bg-[var(--mint-tint)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          id={`admin-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`admin-tab-${activeTab}`}
          className="mt-7"
        >
          {activeTab === 'titles' && <AdminTitlesTab />}
          {activeTab === 'categories' && <AdminCategoriesTab />}
          {activeTab === 'mentorship' && <AdminMentorshipTab />}
        </div>
      </Container>
    </section>
  );
}
