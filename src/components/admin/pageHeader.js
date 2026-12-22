export default function PageHeader({ title, description, action }) {
  return (
    <section className="flex items-center justify-between gap-12">
      <div className="flex flex-col gap-4">
        <h1 className="font-gambetta text-[38px] font-medium leading-[52px] text-admin-ink">
          {title}
        </h1>
        {description && (
          <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
            {description}
          </p>
        )}
      </div>
      {action}
    </section>
  );
}
