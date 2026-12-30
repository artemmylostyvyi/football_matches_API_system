import React from 'react';

interface TeamBadgeProps {
  shortName?: string | null;
  color?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

export function TeamBadge({ shortName, color, size = 'md' }: TeamBadgeProps) {
  const sizeClass =
    size === 'sm'
      ? 'h-6 w-8 text-[10px]'
      : size === 'lg'
        ? 'h-12 w-14 text-sm'
        : 'h-8 w-10 text-xs';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-md font-bold tracking-wider text-white shadow-xs ${sizeClass}`}
      style={{ backgroundColor: color || '#64748B' }}
    >
      {shortName || 'TBD'}
    </span>
  );
}
