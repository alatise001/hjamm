import Link from 'next/link';

import AdminShell from '@/components/admin/adminShell';
import { routes } from '@/routes';

function statusLabelFor(status, contentType) {
  if (!status) return 'Restored';
  const map = {
    DRAFT: 'Draft',
    PUBLISHED: 'Published',
    ARCHIVED: 'Archived',
    ACTIVE: 'Active',
    INACTIVE: 'Inactive',
    PENDING: 'Pending',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
  };
  if (map[status]) return map[status];
  return status;
}

export default function RestoreDeletedActionResult({ item }) {
  const heading = `${item.typeLabel} restored`;
  const description = `This ${item.typeLabel.toLowerCase()} is back in ${item.module} and is no longer in Recently deleted. It was not republished.`;
  const statusLabel = statusLabelFor(item.status, item.contentType);

  return (
    <AdminShell>
      <main className="px-[30px] py-[27px]">
        <div className="mx-auto max-w-[1020px]">
          <section className="flex flex-col gap-[18px] rounded-[9px] border border-admin-border bg-white px-6 py-[21px]">
            <div
              role="status"
              className="flex flex-col gap-[5px] rounded-[7px] bg-[#E5F1E9] px-[14px] py-3 text-[#225943]"
            >
              <h1 className="font-lora text-[24px] font-medium leading-[33px]">
                {heading}
              </h1>
              <p className="font-switzer text-[13px] leading-[18px]">
                {description}
              </p>
            </div>

            <div className="flex items-center gap-[24px]">
              <div className="flex flex-col gap-[5px]">
                <dt className="font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                  Record
                </dt>
                <dd className="font-switzer text-[16px] font-semibold leading-[22px] text-[#2C2C2C]">
                  {item.title}
                </dd>
              </div>
              <div className="flex flex-col gap-[5px]">
                <dt className="font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                  Status after action
                </dt>
                <dd className="font-switzer text-[16px] font-semibold leading-[22px] text-[#2C2C2C]">
                  {statusLabel}
                </dd>
              </div>
            </div>

            <div className="flex items-center gap-[12px]">
              <Link
                href={routes.adminDeleted}
                className="inline-flex items-center rounded-[7px] bg-[#8B3A3A] px-[14px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
              >
                Back to recently deleted
              </Link>
            </div>
          </section>

          <p className="mt-[19px] rounded-[7px] bg-[#F5F1ED] px-[14px] py-3 font-switzer text-[12px] leading-[17px] text-[#4B5563]">
            Restored sample records are removed from the deleted list during this
            prototype session.
          </p>
        </div>
      </main>
    </AdminShell>
  );
}
