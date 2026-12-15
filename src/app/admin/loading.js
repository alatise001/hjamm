import AdminShell from '@/components/admin/adminShell';

function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[9px] bg-[#E8E3DD] ${className}`}
    />
  );
}

export default function AdminLoading() {
  return (
    <AdminShell submissionCount={0}>
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7" aria-busy="true">
        <div className="mx-auto max-w-[1020px]">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-[54px] w-[180px]" />
              <Skeleton className="h-[19px] w-[360px] max-w-full" />
            </div>
            <Skeleton className="h-9 w-[117px]" />
          </div>
          <Skeleton className="mt-5 h-[126px] w-full" />
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-[118px]" />
            ))}
          </div>
          <div className="mt-5 grid gap-[14px] xl:grid-cols-2">
            <Skeleton className="h-[269px]" />
            <Skeleton className="h-[269px]" />
          </div>
        </div>
      </main>
    </AdminShell>
  );
}
