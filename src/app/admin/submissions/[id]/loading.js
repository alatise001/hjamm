import AdminShell from '@/components/admin/adminShell';

function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[9px] bg-[#E8E3DD] ${className}`}
    />
  );
}

export default function SubmissionsDetailLoading({ params }) {
  return (
    <AdminShell submissionCount={0}>
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7" aria-busy="true">
        <div className="mx-auto max-w-[1020px]">
          <Skeleton className="h-[20px] w-[200px]" />
          <div className="mt-4 flex gap-[15px]">
            <div className="min-w-0 flex-1 flex-col gap-[13px]">
              <Skeleton className="h-[60px] w-full" />
              <Skeleton className="h-[40px] w-full" />
              <Skeleton className="h-[120px] w-full" />
              <Skeleton className="h-[120px] w-full" />
            </div>
            <aside className="shrink-0 flex-col gap-[13px] w-[310px]">
              <Skeleton className="h-[200px] w-full" />
            </aside>
          </div>
        </div>
      </main>
    </AdminShell>
  );
}
