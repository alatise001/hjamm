function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[9px] bg-admin-panel ${className}`}
    />
  );
}

export default function SubmissionsLoading() {
  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7" aria-busy="true">
      <div className="mx-auto max-w-[1020px]">
        <Skeleton className="h-[54px] w-[260px]" />
        <Skeleton className="mt-2 h-[19px] w-[420px] max-w-full" />
        <div className="mt-5 overflow-hidden rounded-[9px] border border-admin-border bg-white">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="flex items-center gap-2 border-b border-admin-border px-4 py-[12px] last:border-b-0"
            >
              <Skeleton className="size-[33px]" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-[18px] w-[220px] max-w-full" />
                <Skeleton className="h-[17px] w-[130px]" />
              </div>
              <Skeleton className="h-[21px] w-[52px]" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
