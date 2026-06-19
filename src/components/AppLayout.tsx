import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout() {
  const { pathname } = useLocation();
  const isOrdering = pathname === '/ordering';
  const isKDS = pathname === '/kds';
  if (isOrdering || isKDS) {
    return (
      <div className="h-screen w-screen overflow-hidden">
        {!isKDS && <Topbar />}
        <main className={`h-full ${!isKDS ? 'h-[calc(100vh-4rem)]' : ''}`}>
          <Outlet />
        </main>
      </div>
    );
  }
  return (
    <div className="h-screen w-screen flex overflow-hidden bg-ink-50 dark:bg-ink-950">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar />
        <main className="flex-1 min-h-0 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
