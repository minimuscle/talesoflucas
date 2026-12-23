import { createRootRoute, Link, Outlet } from '@tanstack/react-router';
import { AccessGate } from '@/components/AccessGate';
import { LibraryFilters } from '@/components/LibraryFilters';
export const Route = createRootRoute({
  component: Site,
  notFoundComponent: () => (
    <main className="notice">
      Page not found. <Link to="/">Story library</Link>
    </main>
  ),
});
function Site() {
  return (
    <AccessGate>
      <LibraryFilters>
        <Outlet />
      </LibraryFilters>
    </AccessGate>
  );
}
