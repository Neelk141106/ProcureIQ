function SectionCard({
  title,
  description,
  actions,
  children,
  className = '',
  contentClassName = 'p-5',
}) {
  return (
    <section
      className={`rounded-xl border border-[#29292D] bg-[#171719] ${className}`}
    >
      {(title || description || actions) && (
        <div className="flex flex-col gap-2 border-b border-[#29292D] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            {title && (
              <h2 className="text-sm font-semibold text-[#F5F5F5]">{title}</h2>
            )}
            {description && (
              <p className="mt-0.5 text-xs leading-relaxed text-[#9999A1]">
                {description}
              </p>
            )}
          </div>
          {actions && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {actions}
            </div>
          )}
        </div>
      )}
      <div className={contentClassName}>{children}</div>
    </section>
  );
}

export default SectionCard;
