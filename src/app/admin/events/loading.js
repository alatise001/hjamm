import AdminShell from '@/components/admin/adminShell';

function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[9px] bg-[#E8E3DD] ${className}`}
    />
  );
}

export default function EventsLoading() {
  return (
    <AdminShell submissionCount={0}>
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7" aria-busy="true">
        <div className="mx-auto max-w-[1020px]">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-[54px] w-[150px]" />
              <Skeleton className="h-[19px] w-[430px] max-w-full" />
            </div>
            <Skeleton className="h-[34px] w-[112px]" />
          </div>
          <Skeleton className="mt-5 h-8 w-[330px] max-w-full" />
          <div className="mt-[19px] grid gap-2 md:grid-cols-[minmax(0,1fr)_148px_156px]">
            <Skeleton className="h-[38px]" />
            <Skeleton className="h-[38px]" />
            <Skeleton className="h-[38px]" />
          </div>
          <Skeleton className="mt-3 h-[392px] w-full" />
          <Skeleton className="mt-4 h-[58px] w-full" />
        </div>
      </main>
    </AdminShell>
  );
}
