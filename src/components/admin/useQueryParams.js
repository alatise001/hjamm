'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

export function useQueryUpdater(params) {
  const router = useRouter();

  return useCallback(
    (updates) => {
      const next = new URLSearchParams(params);

      for (const [key, value] of Object.entries(updates)) {
        if (value === 'all' || value === '') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }

      next.delete('page');
      router.push(`?${next.toString()}`, { scroll: false });
    },
    [router, params],
  );
}
