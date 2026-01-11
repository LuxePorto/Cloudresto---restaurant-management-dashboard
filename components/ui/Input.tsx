
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  containerClassName?: string;
  error?: string;
}

const Input: React.FC<InputProps> = ({ label, id, containerClassName = '', className = '', error, ...props }) => {
  const errorStyles = 'border-red-500 focus:ring-red-500 focus:border-red-500';
  const defaultStyles = 'border-light-border dark:border-dark-border focus:ring-primary-500 focus:border-primary-500';

  return (
    <div className={containerClassName}>
      <div className="flex justify-between items-baseline">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {label}
          </label>
        )}
        {error && <p className="text-sm text-red-500" id={`${id}-error`}>{error}</p>}
      </div>
      <input
        id={id}
        className={`block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none sm:text-sm bg-light-card dark:bg-dark-card text-gray-900 dark:text-gray-100 ${error ? errorStyles : defaultStyles} ${className}`}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
    </div>
  );
};

export default Input;