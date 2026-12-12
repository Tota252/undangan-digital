import { useCallback, useEffect, useState } from 'react';
import { ToastContainer, type ToastMessage } from './components/Toast';
import { AdminDashboard } from './pages/AdminDashboard';
import { ClientWorkspace } from './pages/ClientWorkspace';
import { GuestInvitation } from './pages/GuestInvitation';

type RouteMatch =
  | { view: 'admin' }
  | { view: 'client'; slug: string }
  | { view: 'guest'; slug: string };

function parseRouteFromLocation(): RouteMatch {
  const hash = window.location.hash;
  if (hash && hash.startsWith('#/')) {
    const hashPath = hash.slice(1).split('?')[0].replace(/\/+$/, '') || '/';
    const clientMatch = hashPath.match(/^\/klien\/([^/]+)$/);
    if (clientMatch) {
      return { view: 'client', slug: decodeURIComponent(clientMatch[1]) };
    }
    const guestMatch = hashPath.match(/^\/undangan\/([^/]+)$/);
    if (guestMatch) {
      return { view: 'guest', slug: decodeURIComponent(guestMatch[1]) };
    }
    return { view: 'admin' };
  }

  const clean = window.location.pathname.replace(/\/+$/, '') || '/';
  const clientMatch = clean.match(/^\/klien\/([^/]+)$/);
  if (clientMatch) {
    return { view: 'client', slug: decodeURIComponent(clientMatch[1]) };
  }
  const guestMatch = clean.match(/^\/undangan\/([^/]+)$/);
  if (guestMatch) {
    return { view: 'guest', slug: decodeURIComponent(guestMatch[1]) };
  }
  return { view: 'admin' };
}

export default function App() {
  const [route, setRoute] = useState<RouteMatch>(() => parseRouteFromLocation());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const syncRoute = () => {
      const hash = window.location.hash;
      if (hash && !hash.startsWith('#/')) {
        return;
      }
      setRoute(parseRouteFromLocation());
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const navigate = useCallback((nextPath: string) => {
    const normalized = nextPath.startsWith('/') ? nextPath : `/${nextPath}`;
    window.location.hash = normalized === '/' ? '#/' : `#${normalized}`;
    setRoute(parseRouteFromLocation());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      {route.view === 'admin' && <AdminDashboard onNavigate={navigate} onNotify={notify} />}
      {route.view === 'client' && (
        <ClientWorkspace slug={route.slug} onNavigate={navigate} onNotify={notify} />
      )}
      {route.view === 'guest' && <GuestInvitation slug={route.slug} onNotify={notify} />}
    </>
  );
}
