export default function EmptyState({ title, description }) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center px-6 text-center">
      <p className="font-switzer text-[13px] font-semibold text-admin-ink">
        {title}
      </p>
      <p className="mt-1 font-switzer text-[12px] leading-[17px] text-admin-muted">
        {description}
      </p>
    </div>
  );
}
