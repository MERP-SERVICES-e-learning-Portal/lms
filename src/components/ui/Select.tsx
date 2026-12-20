import React from 'react';
import { cn } from '@/lib/cn';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className, id, children, ...props }, ref) => {
    const selectId = id || props.name;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={selectId} className="block text-label-md text-fg">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'h-9 px-3 rounded-md bg-surface border text-label-md text-fg transition-colors focus:outline-none',
            error
              ? 'border-fg-danger focus:border-fg-danger'
              : 'border-line focus:border-line-focus focus:shadow-focus',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {error && <p className="text-caption text-fg-danger">{error}</p>}
      </div>
    );
  },
);
Select.displayName = 'Select';
