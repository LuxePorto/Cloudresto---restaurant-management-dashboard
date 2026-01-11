import React, { useState, lazy, Suspense } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { Page } from '../../types';
import { useData } from '../../hooks/useData';
import Toast from '../ui/Toast';

// Lazy load page components for code splitting
const DashboardPage = lazy(() => import('../../pages/DashboardPage'));
const POSPage = lazy(() => import('../../pages/POSPage'));
const OrdersPage = lazy(() => import('../../pages/OrdersPage'));
const MenuPage = lazy(() => import('../../pages/MenuPage'));
const InventoryPage = lazy(() => import('../../pages/InventoryPage'));
const StaffPage = lazy(() => import('../../pages/StaffPage'));
const TablesPage = lazy(() => import('../../pages/TablesPage'));
const KDSPage = lazy(() => import('../../pages/KDSPage'));
const LoyaltyPage = lazy(() => import('../../pages/LoyaltyPage'));
const ReservationsPage = lazy(() => import('../../pages/ReservationsPage'));
const ReportsPage = lazy(() => import('../../pages/ReportsPage'));
const SettingsPage = lazy(() => import('../../pages/SettingsPage'));


interface MainLayoutProps {
  onLogout: () => void;
}

const PageLoader: React.FC = () => (
    <div className="flex justify-center items-center w-full h-full min-h-[calc(100vh-12rem)]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-500"></div>
    </div>
);


const MainLayout: React.FC<MainLayoutProps> = ({ onLogout }) => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Dashboard);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const { toastMessage } = useData();

  const renderPage = () => {
    const pageProps = { setCurrentPage };
    switch (currentPage) {
      case Page.Dashboard:
        return <DashboardPage />;
      case Page.POS:
        return <POSPage {...pageProps} />;
      case Page.Orders:
        return <OrdersPage />;
      case Page.Menu:
        return <MenuPage />;
      case Page.Inventory:
          return <InventoryPage />;
      case Page.Staff:
          return <StaffPage />;
      case Page.Tables:
          return <TablesPage />;
      case Page.KDS:
          return <KDSPage {...pageProps}/>;
      case Page.Loyalty:
          return <LoyaltyPage />;
      case Page.Reservations:
          return <ReservationsPage />;
      case Page.Reports:
          return <ReportsPage />;
      case Page.Settings:
          return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen text-gray-800 dark:text-gray-200">
      <Toast toast={toastMessage} />
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        isOpen={isSidebarOpen}
        setIsOpen={setSidebarOpen}
      />
      <div className="lg:ml-64 flex flex-col flex-1">
        <Header 
          currentPage={currentPage} 
          onLogout={onLogout} 
          toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} 
        />
        <main className="flex-1 p-4 sm:p-6">
          <Suspense fallback={<PageLoader />}>
            <div className="animate-fade-in">
              {renderPage()}
            </div>
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;