import Link from 'next/link';

import { routes } from '@/routes';
import SectionCard from '@/components/admin/sectionCard';
import { Button } from '@/components/ui/button';

export default function RestoreDeletedActionResult({ item }) {
  return (
    <main className="px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1020px]">
        <SectionCard className="gap-[18px] p-6">
          <section
            role="status"
            className="rounded-[7px] bg-admin-success-bg px-[14px] py-3 text-admin-success-text"
          >
            <h1 className="font-gambetta text-[24px] font-medium leading-[33px]">
              {item.typeLabel} restored
            </h1>
            <p className="mt-1 font-switzer text-[13px] leading-[18px]">
              This {item.typeLabel.toLowerCase()} is back in {item.module} and
              is no longer in Recently deleted. It was not republished.
            </p>
          </section>
          <dl className="grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="font-switzer text-[12px] font-semibold text-admin-muted">
                Record
              </dt>
              <dd className="mt-1 font-switzer text-[16px] font-semibold text-admin-ink">
                {item.title}
              </dd>
            </div>
            <div>
              <dt className="font-switzer text-[12px] font-semibold text-admin-muted">
                Status after action
              </dt>
              <dd className="mt-1 font-switzer text-[16px] font-semibold text-admin-ink">
                {statusLabel(item.status)}
              </dd>
            </div>
          </dl>
          <Button asChild variant="admin" size="sm" className="w-fit">
            <Link href={routes.adminDeleted}>Back to recently deleted</Link>
          </Button>
        </SectionCard>
        <p className="mt-[19px] rounded-[7px] bg-admin-panel px-[14px] py-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
          Restored records are removed from the deleted list immediately.
        </p>
      </div>
    </main>
  );
}

function statusLabel(status) {
  return {
    DRAFT: 'Draft',
    PUBLISHED: 'Published',
    PENDING: 'Pending',
    APPROVED: 'Approved',
  }[status] || status || 'Restored';
}
