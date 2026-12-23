import { createRootRoute, Outlet } from '@tanstack/react-router';

export const Route = createRootRoute({ component: Site });

function Site() {
  return (
    <div className="site">
      <Outlet />
    </div>
  );
}
