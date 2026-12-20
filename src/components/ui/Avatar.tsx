import React from 'react';
import { cn } from '@/lib/cn';

export interface AvatarProps {
  name?: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'w-7 h-7 text-[11px]',
  md: 'w-9 h-9 text-label-sm',
  lg: 'w-11 h-11 text-label-lg',
};

export const Avatar: React.FC<AvatarProps> = ({ name = 'Student', src, size = 'md', className }) => {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn('rounded-full object-cover border border-line shrink-0', sizeMap[size], className)}
      />
    );
  }

  return (
    <div
      className={cn(
        'rounded-full bg-brand-subtle text-fg-brand border border-fg-brand/20 font-semibold flex items-center justify-center shrink-0',
        sizeMap[size],
        className,
      )}
    >
      {initials || 'S'}
    </div>
  );
};
