import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-action-primary text-fg-onbrand hover:bg-action-primary-hover shadow-sm focus-visible:shadow-focus',
  secondary:
    'bg-action-secondary text-fg border border-line hover:bg-action-secondary-hover focus-visible:shadow-focus',
  ghost: 'bg-transparent text-fg-secondary hover:bg-surface-hover hover:text-fg',
  danger: 'bg-tint-danger text-fg-danger border border-fg-danger/20 hover:bg-fg-danger/10',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-8 px-3 text-label-sm rounded-sm gap-1.5',
  md: 'h-9 px-4 text-label-md rounded-md gap-2',
  lg: 'h-11 px-5 text-label-lg rounded-md gap-2',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, icon, children, className = '', disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center font-medium transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';
