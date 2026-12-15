import Image from 'next/image';

import AdminShell from '@/components/admin/adminShell';
import { getAdminDashboardData } from '@/lib/adminDashboard';

export const metadata = {
  title: 'Submissions inbox | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function SubmissionsPage() {
  const data = await getAdminDashboardData();

  return (
    <AdminShell submissionCount={data.metrics.newSubmissions}>
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1020px]">
          <h1 className="font-gambetta text-[40px] font-medium leading-[54px] text-[#2C2C2C]">
            Submissions inbox
          </h1>
          <p className="font-switzer text-[14px] leading-[19px] text-[#4B5563]">
            Private submissions that need review from authorised staff.
          </p>

          <section className="mt-5 overflow-hidden rounded-[9px] border border-[#E8E3DD] bg-white">
            {data.submissions.length === 0 ? (
              <div className="flex min-h-[280px] flex-col items-center justify-center px-6 text-center">
                <p className="font-switzer text-[13px] font-semibold text-[#2C2C2C]">
                  No submissions yet
                </p>
                <p className="mt-1 font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                  New submissions will appear here automatically.
                </p>
              </div>
            ) : (
              data.submissions.map((submission, index) => (
                <div key={`${submission.type}-${submission.id}`}>
                  <div className="flex items-center gap-3 px-4 py-[14px]">
                    <span className="rounded-[7px] bg-[#F5F1ED] p-2">
                      <Image
                        src="/admin-assets/submissions-list.svg"
                        alt=""
                        width={17}
                        height={17}
                        className="size-[17px]"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-switzer text-[13px] font-semibold leading-[18px] text-[#2C2C2C]">
                        {submission.title}
                      </p>
                      <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                        {submission.date}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] ${
                        submission.urgent
                          ? 'bg-[#F9E6E3] text-[#8B3A3A]'
                          : 'bg-[#F5F1ED] text-[#4B5563]'
                      }`}
                    >
                      {submission.tag}
                    </span>
                  </div>
                  {index < data.submissions.length - 1 && (
                    <div className="h-px bg-[#E8E3DD]" />
                  )}
                </div>
              ))
            )}
          </section>
        </div>
      </main>
    </AdminShell>
  );
}