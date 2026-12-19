function AnalyticsCard({ title, subtitle, badge, action, children, className = '' }) {
  return (
    <section
      className={`flex flex-col rounded-xl border border-[#29292D] bg-[#171719] p-5 ${className}`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-[#F5F5F5]">{title}</h2>
            {badge}
          </div>
          {subtitle && (
            <p className="mt-0.5 text-xs text-[#9999A1]">{subtitle}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </section>
  );
}

export default AnalyticsCard;
