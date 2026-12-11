import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import { DashboardSidebar } from './DashboardSidebar';

function DashboardOutletFallback() {
  return (
    <div
      role="status"
      aria-label="Loading view"
      className="flex min-h-[50vh] items-center justify-center"
    >
      <Loader2
        className="h-7 w-7 animate-spin text-[var(--mint-deep)] motion-reduce:animate-none"
        aria-hidden="true"
      />
      <span className="sr-only">Loading...</span>
    </div>
  );
}

export function DashboardLayout() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-[calc(100vh-var(--nav-height))] bg-[var(--page)] text-[var(--ink)]">
      <div className="flex flex-col md:flex-row">
        <DashboardSidebar />

        <div className="min-w-0 flex-1 px-4 pt-4 pb-[calc(88px+env(safe-area-inset-bottom))] md:px-6 md:py-8 lg:px-8 xl:px-10">
          <div className="mx-auto max-w-[1240px]">
            <div key={pathname} className="anim-route-fade">
              <Suspense fallback={<DashboardOutletFallback />}>
                <Outlet />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
