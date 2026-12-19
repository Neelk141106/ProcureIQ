function ChartContainer({ title, description, badge, children, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-[#29292D] bg-[#171719] p-5 ${className}`}
    >
      {(title || description || badge) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            {title && (
              <h3 className="text-xs font-semibold text-[#F5F5F5]">{title}</h3>
            )}
            {description && (
              <p className="mt-0.5 text-[11px] text-[#9999A1]">{description}</p>
            )}
          </div>
          {badge}
        </div>
      )}
      <div className="w-full min-w-0">{children}</div>
    </div>
  );
}

export default ChartContainer;
