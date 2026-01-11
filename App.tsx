
import React, { useState, useEffect, lazy, Suspense } from 'react';
import MainLayout from './components/layout/MainLayout';
import LoginPage from './pages/LoginPage';

const CustomerMenuPage = lazy(() => import('./pages/CustomerMenuPage'));

const PageLoader: React.FC = () => (
    <div className="flex justify-center items-center w-full h-screen bg-light-bg dark:bg-dark-bg">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-500"></div>
    </div>
);


const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [path, setPath] = useState(window.location.pathname);

  // This simple router allows serving the customer menu or the main app
  useEffect(() => {
    const onLocationChange = () => {
      setPath(window.location.pathname);
    };
    window.addEventListener('popstate', onLocationChange);
    // Also handle manual URL changes for SPA-like behavior
    const originalPushState = history.pushState;
    history.pushState = function() {
      originalPushState.apply(this, arguments as any);
      onLocationChange();
    };

    return () => {
      window.removeEventListener('popstate', onLocationChange);
      history.pushState = originalPushState;
    };
  }, []);

  if (path.startsWith('/menu/')) {
    const tableId = path.split('/')[2];
    return (
        <Suspense fallback={<PageLoader />}>
            <CustomerMenuPage tableId={tableId} />
        </Suspense>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return <MainLayout onLogout={() => setIsAuthenticated(false)} />;
};

export default App;