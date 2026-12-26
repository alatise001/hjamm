export default function DetailField({ label, value }) {
  return (
    <div className="flex flex-col gap-[3px]">
      <p className="font-switzer text-[12px] font-semibold tracking-[1.2px] text-admin-muted uppercase">
        {label}
      </p>
      <p className="font-switzer text-[14px] leading-[19px] text-admin-ink">
        {value}
      </p>
    </div>
  );
}
