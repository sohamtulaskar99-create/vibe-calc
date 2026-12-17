import React from 'react';
import './Button.css';

interface ButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
  'data-key'?: string;
}

export const Button: React.FC<ButtonProps> = ({ label, onClick, className = '', 'data-key': dataKey }) => {
  return (
    <button
      className={`calc-button ${className}`}
      onClick={onClick}
      data-key={dataKey}
    >
      {label}
    </button>
  );
};