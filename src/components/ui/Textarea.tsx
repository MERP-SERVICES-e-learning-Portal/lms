import React from 'react';
import { cn } from '@/lib/cn';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const textareaId = id || props.name;
    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label htmlFor={textareaId} className="block text-label-md text-fg">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            'w-full p-3 rounded-md bg-canvas border text-body-md text-fg placeholder:text-fg-tertiary transition-colors focus:outline-none',
            error
              ? 'border-fg-danger focus:border-fg-danger'
              : 'border-line focus:border-line-focus focus:shadow-focus',
            className,
          )}
          {...props}
        />
        {error && <p className="text-caption text-fg-danger">{error}</p>}
      </div>
    );
  },
);
Textarea.displayName = 'Textarea';
