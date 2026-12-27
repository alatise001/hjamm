import AdminShell from '@/components/admin/adminShell';

function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[7px] bg-[#E8E3DD] ${className}`}
    />
  );
}

export default function ArchiveEventSuccessLoading() {
  return (
    <AdminShell showNavigation={false}>
      <main className="px-[30px] py-[27px]" aria-busy="true">
        <div className="mx-auto max-w-[1020px]">
          <div className="flex flex-col gap-[18px] rounded-[9px] border border-[#E8E3DD] bg-white px-6 py-[21px]">
            <Skeleton className="h-[76px] w-full" />
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-6">
              <Skeleton className="h-[39px] w-full" />
              <Skeleton className="h-[39px] w-full" />
            </div>
            <Skeleton className="h-[36px] w-[114px]" />
          </div>
          <Skeleton className="mt-[19px] h-[39px] w-full" />
        </div>
      </main>
    </AdminShell>
  );
}
