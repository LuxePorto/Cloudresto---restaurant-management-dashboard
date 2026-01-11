
import React, { useEffect, useState } from 'react';
import { ToastMessage } from '../../hooks/useData';

interface ToastProps {
  toast: ToastMessage | null;
}

const Toast: React.FC<ToastProps> = ({ toast }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (toast) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
      }, 2800); 
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const toastStyles = {
    success: 'bg-primary-600',
    error: 'bg-red-600',
    info: 'bg-blue-600',
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`fixed top-5 right-5 z-50 px-4 py-2 rounded-md shadow-lg text-white transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'
      } ${toast ? toastStyles[toast.type] : 'bg-primary-600'}`}
    >
      {toast?.message}
    </div>
  );
};

export default Toast;