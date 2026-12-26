import { cn } from '@/lib/utils';

import { Card } from '@/components/ui/card';

export default function SectionCard({ className, children }) {
  return (
    <Card
      className={cn(
        'rounded-[9px] border border-admin-border bg-white py-0',
        className,
      )}
    >
      {children}
    </Card>
  );
}
