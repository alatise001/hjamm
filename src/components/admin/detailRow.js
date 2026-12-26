export default function DetailRow({ label, value }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="font-switzer text-[12px] text-admin-muted">
        {label}
      </span>
      <span className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink truncate">
        {value}
      </span>
    </div>
  );
}
