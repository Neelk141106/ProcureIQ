function Tabs({ items = [], activeKey, onChange, className = '' }) {
  return (
    <div
      role="tablist"
      className={`flex gap-1 overflow-x-auto rounded-xl border border-[#29292D] bg-[#101012] p-1 ${className}`}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = item.key === activeKey;
        const isDisabled = Boolean(item.disabled);
        return (
          <button
            key={item.key}
            role="tab"
            type="button"
            disabled={isDisabled}
            aria-selected={isActive}
            aria-disabled={isDisabled}
            title={item.title}
            onClick={() => {
              if (!isDisabled) onChange(item.key);
            }}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:outline-hidden ${
              isDisabled
                ? 'cursor-not-allowed text-[#686872] opacity-60'
                : isActive
                  ? 'bg-[#8B5CF6]/18 text-[#F5F5F5] ring-1 ring-[#8B5CF6]/40'
                  : 'text-[#9999A1] hover:bg-[#1D1D20] hover:text-[#F5F5F5]'
            }`}
          >
            {Icon && (
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  isDisabled
                    ? 'text-[#686872]'
                    : isActive
                      ? 'text-[#A78BFA]'
                      : 'text-[#686872]'
                }`}
                aria-hidden="true"
              />
            )}
            <span>{item.label}</span>
            {item.step && (
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  isDisabled
                    ? 'bg-[#171719] text-[#686872]'
                    : isActive
                      ? 'bg-[#8B5CF6] text-[#09090B]'
                      : 'bg-[#1D1D20] text-[#686872]'
                }`}
              >
                {item.step}
              </span>
            )}
            {item.count !== undefined && (
              <span className="rounded-full bg-[#1D1D20] px-1.5 py-0.5 text-[10px] text-[#9999A1]">
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
