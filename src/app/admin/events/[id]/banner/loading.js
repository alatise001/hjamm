import AdminShell from '@/components/admin/adminShell';

function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[9px] bg-[#E8E3DD] ${className}`}
    />
  );
}

export default function EventBannerLoading() {
  return (
    <AdminShell submissionCount={0}>
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7" aria-busy="true">
        <div className="mx-auto max-w-[1020px]">
          <Skeleton className="h-[17px] w-[80px]" />
          <Skeleton className="mt-4 h-[49px] w-[320px] max-w-full" />
          <Skeleton className="mt-2 h-[19px] w-[420px] max-w-full" />
          <div className="mt-[19px] grid gap-[13px] xl:grid-cols-[minmax(0,713px)_292px]">
            <Skeleton className="h-[285px]" />
            <Skeleton className="h-[230px]" />
          </div>
        </div>
      </main>
    </AdminShell>
  );
}
