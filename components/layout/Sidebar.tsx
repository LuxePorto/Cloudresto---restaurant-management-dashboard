
import React from 'react';
import { Page } from '../../types';
import { PAGE_CONFIG, Icons } from '../../constants';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, isOpen, setIsOpen }) => {
  const NavLink: React.FC<{ page: Page }> = ({ page }) => {
    const config = PAGE_CONFIG[page];
    const isActive = currentPage === page;
    return (
      <li>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setCurrentPage(page);
            if (window.innerWidth < 1024) setIsOpen(false);
          }}
          className={`relative flex items-center p-2 text-base font-normal rounded-lg transition-all duration-300 group ${
            isActive
              ? 'text-white shadow-lg'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-500/10'
          }`}
        >
          {isActive && <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-primary-400 rounded-lg opacity-90 transition-all duration-300"></div>}
          <div className="relative z-10 flex items-center">
            <config.icon className={`w-6 h-6 transition-all duration-200 ${isActive ? 'text-white' : 'text-gray-500 dark:text-gray-400 group-hover:text-primary-500'}`} />
            <span className="ml-3">{config.name}</span>
          </div>
        </a>
      </li>
    );
  };
  
  return (
    <>
      <aside
        className={`fixed top-0 left-0 z-40 w-64 h-screen transition-transform transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 bg-light-card dark:bg-dark-card border-r border-light-border dark:border-dark-border`}
        aria-label="Sidebar"
      >
        <div className="h-full px-3 py-4 overflow-y-auto">
          <div className="flex items-center pl-2.5 mb-5">
            <Icons.logo className="h-8 w-8 mr-3 text-primary-500"/>
            <span className="self-center text-xl font-semibold whitespace-nowrap text-gray-900 dark:text-white">CloudResto</span>
          </div>
          <ul className="space-y-2">
            {Object.values(Page).map((page) => (
              <NavLink key={page} page={page} />
            ))}
          </ul>
        </div>
      </aside>
      {isOpen && (
         <div 
            className="fixed inset-0 z-30 bg-black opacity-50 lg:hidden" 
            onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
};

export default Sidebar;