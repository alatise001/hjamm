import AdminShell from '@/components/admin/adminShell';

function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[9px] bg-[#E8E3DD] ${className}`}
    />
  );
}

export default function EditEventLoading() {
  return (
    <AdminShell submissionCount={0}>
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7" aria-busy="true">
        <div className="mx-auto max-w-[1020px]">
          <Skeleton className="h-[17px] w-[80px]" />
          <Skeleton className="mt-4 h-[49px] w-[220px]" />
          <Skeleton className="mt-2 h-[19px] w-[390px] max-w-full" />
          <div className="mt-[19px] grid gap-[13px] xl:grid-cols-[minmax(0,713px)_292px]">
            <div className="space-y-[13px]">
              <Skeleton className="h-[390px]" />
              <Skeleton className="h-[235px]" />
            </div>
            <div className="space-y-[13px]">
              <Skeleton className="h-[180px]" />
              <Skeleton className="h-[170px]" />
            </div>
          </div>
        </div>
      </main>
    </AdminShell>
  );
}
