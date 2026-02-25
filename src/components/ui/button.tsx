import * as React from 'react';

type ButtonVariant = 'default' | 'destructive' | 'outline' | 'secondary' | 'link';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const Button = ({
  children,
  className = '',
  onClick,
  type = 'button',
  variant = 'default',
  ...rest
}: ButtonProps) => {
  const baseClass =
    'inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition duration-200';

  const variants: Record<ButtonVariant, string> = {
    default: 'bg-green-500 text-white hover:bg-green-600',
    destructive: 'bg-red-500 text-white hover:bg-red-600',
    outline: 'border border-gray-300 text-gray-800 bg-white hover:bg-gray-100',
    secondary: 'bg-pink-100 text-black hover:bg-pink-200',
    link: 'text-blue-600 underline hover:text-blue-800',
  };

  return (
    <button
      onClick={onClick}
      type={type}
      className={`${baseClass} ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
