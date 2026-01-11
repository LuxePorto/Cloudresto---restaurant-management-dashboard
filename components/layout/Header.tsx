import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../../hooks/useTheme';
import Toggle from '../ui/Toggle';
import { Icons } from '../../constants';
import { Page, InventoryItem } from '../../types';
import { useData } from '../../hooks/useData';

interface HeaderProps {
  currentPage: Page;
  onLogout: () => void;
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentPage, onLogout, toggleSidebar }) => {
  const { theme, toggleTheme } = useTheme();
  const { lowStockItems } = useData();
  const [isNotificationsOpen, setNotificationsOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-light-card dark:bg-dark-card border-b border-light-border dark:border-dark-border shadow-md">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6">
        {/* Mobile menu button */}
        <button
          onClick={toggleSidebar}
          className="text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 lg:hidden"
        >
          <span className="sr-only">Open sidebar</span>
          <Icons.menuDots className="w-6 h-6" />
        </button>

        <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-100 hidden sm:block">{currentPage}</h1>

        <div className="flex items-center space-x-4">
          <Toggle
            checked={theme === 'dark'}
            onChange={toggleTheme}
            iconOn={<Icons.moon className="w-3 h-3" />}
            iconOff={<Icons.sun className="w-3 h-3" />}
            srText={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          />
          
          <div className="relative" ref={notificationRef}>
            <button 
              onClick={() => setNotificationsOpen(!isNotificationsOpen)} 
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 focus:outline-none"
              title="Notifications"
            >
              <Icons.bell className="w-6 h-6" />
              {lowStockItems.length > 0 && (
                 <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                  {lowStockItems.length}
                </span>
              )}
            </button>
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-72 origin-top-right rounded-md bg-light-card dark:bg-dark-card shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                <div className="py-1">
                  <div className="border-b border-light-border dark:border-dark-border px-4 py-2">
                     <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-100">Low Stock Alerts</h4>
                  </div>
                  <ul className="py-2 max-h-60 overflow-y-auto">
                    {lowStockItems.length > 0 ? (
                      lowStockItems.map((item: InventoryItem) => (
                        <li key={item.id} className="flex items-start px-4 py-2 text-sm text-gray-700 dark:text-gray-300">
                          <Icons.warning className="w-5 h-5 text-red-500 mr-3 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-medium">{item.name} is low</p>
                            <p className="text-xs text-gray-500">Only {item.stock} {item.unit} remaining.</p>
                          </div>
                        </li>
                      ))
                    ) : (
                      <li className="px-4 py-2 text-sm text-gray-500 italic">No low stock alerts.</li>
                    )}
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button className="flex items-center space-x-2">
              <img
                className="h-8 w-8 rounded-full"
                src="https://picsum.photos/seed/admin/100"
                alt="Admin User"
              />
              <span className="hidden md:inline text-sm font-medium text-gray-700 dark:text-gray-200">Admin</span>
            </button>
             {/* Dropdown can be implemented here */}
          </div>
           <button onClick={onLogout} title="Logout" className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
             <Icons.logout className="w-6 h-6"/>
           </button>
        </div>
      </div>
    </header>
  );
};

export default Header;