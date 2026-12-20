import React from 'react';

export interface BadgeProps {
  variant?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';
  children: React.ReactNode;
  className?: string;
}

const variantMap: Record<NonNullable<BadgeProps['variant']>, string> = {
  neutral: 'bg-subtle text-fg-secondary border-line',
  brand: 'bg-brand-subtle text-fg-brand border-fg-brand/20',
  success: 'bg-tint-success text-fg-success border-fg-success/20',
  warning: 'bg-highlight text-fg-onhighlight border-fg-warning/20',
  danger: 'bg-tint-danger text-fg-danger border-fg-danger/20',
  info: 'bg-tint-info text-fg-info border-fg-info/20',
};

export const Badge: React.FC<BadgeProps> = ({ variant = 'neutral', children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 px-2 py-0.5 text-label-sm rounded-full border font-medium ${variantMap[variant]} ${className}`}
  >
    {children}
  </span>
);
