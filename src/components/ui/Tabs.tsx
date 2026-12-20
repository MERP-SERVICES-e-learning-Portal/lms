import React from 'react';
import { cn } from '@/lib/cn';

export interface TabOption<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
}

export interface TabsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: Array<TabOption<T>>;
  className?: string;
}

export function Tabs<T extends string>({ value, onChange, options, className }: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn('inline-flex items-center gap-1 p-1 rounded-lg bg-subtle border border-line', className)}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onChange(opt.id)}
            className={cn(
              'flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-label-sm transition-all duration-150',
              active ? 'bg-surface text-fg shadow-sm' : 'text-fg-secondary hover:text-fg',
            )}
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
