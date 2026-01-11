
import React from 'react';

interface ToggleProps {
  checked: boolean;
  onChange: () => void;
  iconOn: React.ReactNode;
  iconOff: React.ReactNode;
  srText: string;
}

const Toggle: React.FC<ToggleProps> = ({ checked, onChange, iconOn, iconOff, srText }) => {
  return (
    <button
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
        checked ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'
      }`}
    >
      <span className="sr-only">{srText}</span>
      <span
        aria-hidden="true"
        className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
       <span aria-hidden="true" className="absolute left-1.5 text-yellow-400">{iconOff}</span>
      <span aria-hidden="true" className="absolute right-1.5 text-white">{iconOn}</span>
    </button>
  );
};

export default Toggle;