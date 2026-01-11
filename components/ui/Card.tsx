import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

const Card: React.FC<CardProps> = ({ children, className = '', title, onClick, style }) => {
  const isClickable = !!onClick;

  return (
    <div
      className={`bg-light-card dark:bg-dark-card rounded-2xl shadow-lg border border-light-border dark:border-dark-border animate-slide-in-up transition-all duration-300 ${isClickable ? 'cursor-pointer hover:shadow-xl hover:-translate-y-1' : ''} ${className}`}
      style={{ animationDelay: '100ms', animationFillMode: 'backwards', ...style }}
      onClick={onClick}
    >
      {title && (
        <div className="p-4 border-b border-light-border dark:border-dark-border">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{title}</h3>
        </div>
      )}
      <div className="p-4">
        {children}
      </div>
    </div>
  );
};

export default Card;