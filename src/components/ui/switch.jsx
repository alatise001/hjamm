'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

function Switch({
  className,
  checked,
  onCheckedChange,
  disabled,
  ...props
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-disabled={disabled}
      data-state={checked ? 'on' : 'off'}
      disabled={disabled}
      onClick={() => onCheckedChange?.(!checked)}
      className={cn(
        'relative inline-flex h-[25px] w-[40px] shrink-0 cursor-pointer items-center rounded-[15px] border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-[#8B3A3A]' : 'bg-[#E8E3DD]',
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          'pointer-events-none block h-[15px] w-[15px] rounded-[9px] bg-white shadow-[0_2px_4px_rgba(0,0,0,0.1)] transition-transform',
          checked ? 'translate-x-[20px]' : 'translate-x-0',
        )}
        aria-hidden="true"
      />
    </button>
  );
}

export { Switch };
