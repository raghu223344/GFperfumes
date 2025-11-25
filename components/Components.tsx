import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'gold';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  isLoading,
  ...props 
}) => {
  const baseStyles = "px-6 py-2 transition-all duration-300 font-serif tracking-wider uppercase text-sm disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-wine text-white hover:bg-wine-dark hover:shadow-[0_0_15px_rgba(114,47,55,0.5)]",
    secondary: "bg-rich-black border border-gray-800 text-gray-300 hover:border-wine hover:text-wine",
    outline: "border border-gold text-gold hover:bg-gold hover:text-black",
    gold: "bg-gradient-to-r from-gold-light to-gold text-black font-bold hover:shadow-[0_0_20px_rgba(212,175,55,0.6)] transform hover:-translate-y-0.5"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? "Processing..." : children}
    </button>
  );
};

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-off-black border border-gold/30 p-8 max-w-md w-full shadow-2xl animate-[float_0.3s_ease-out]">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gold transition-colors">
          <X size={24} />
        </button>
        <h2 className="text-2xl font-serif text-gold mb-6 border-b border-white/10 pb-2">{title}</h2>
        {children}
      </div>
    </div>
  );
};
