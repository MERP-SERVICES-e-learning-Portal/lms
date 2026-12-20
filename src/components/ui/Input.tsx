import React from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, className, id, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label htmlFor={inputId} className="block text-label-md text-fg">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-tertiary pointer-events-none">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full h-10 rounded-md bg-canvas border text-body-md text-fg placeholder:text-fg-tertiary transition-colors focus:outline-none',
              leftIcon ? 'pl-9 pr-3' : 'px-3',
              error
                ? 'border-fg-danger focus:border-fg-danger'
                : 'border-line focus:border-line-focus focus:shadow-focus',
              className,
            )}
            {...props}
          />
        </div>
        {error ? (
          <p className="text-caption text-fg-danger">{error}</p>
        ) : hint ? (
          <p className="text-caption text-fg-tertiary">{hint}</p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = 'Input';
