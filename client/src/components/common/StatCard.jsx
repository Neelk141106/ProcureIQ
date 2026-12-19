function StatCard({ icon: Icon, label, value, hint, badge, tone = 'default' }) {
  const iconStyles = {
    default: 'border-[#8B5CF6]/25 bg-[#8B5CF6]/12 text-[#A78BFA]',
    success: 'border-[#10B981]/25 bg-[#10B981]/12 text-[#34D399]',
    warning: 'border-[#F59E0B]/25 bg-[#F59E0B]/12 text-[#FBBF24]',
    danger: 'border-[#EF4444]/25 bg-[#EF4444]/12 text-[#F87171]',
  };

  return (
    <div className="rounded-xl border border-[#29292D] bg-[#171719] p-5 transition-colors hover:border-[#3A3A40]">
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
            iconStyles[tone] || iconStyles.default
          }`}
        >
          {Icon && <Icon className="h-4.5 w-4.5" aria-hidden="true" />}
        </div>
        {badge}
      </div>
      <p className="mt-3.5 text-xs font-medium text-[#9999A1]">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-[#F5F5F5]">
        {value}
      </p>
      {hint && <p className="mt-1 text-[11px] text-[#686872]">{hint}</p>}
    </div>
  );
}

export default StatCard;
