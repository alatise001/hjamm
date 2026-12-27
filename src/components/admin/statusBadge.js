import { cn } from '@/lib/utils';

import { Badge } from '@/components/ui/badge';

export default function StatusBadge({ status, urgent }) {
  return (
    <Badge
      variant={urgent ? 'destructive' : 'outline'}
      className={cn(
        'rounded-full px-3 py-[3px] border-transparent font-switzer text-[11px] font-semibold leading-[15px]',
        urgent
          ? 'bg-admin-panel text-admin-red-dark'
          : 'bg-admin-new-bg text-admin-new-text',
      )}
    >
      {status}
    </Badge>
  );
}
