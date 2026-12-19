const VARIANT_CLASSES = {
  neutral: 'border-[#29292D] bg-[#1D1D20] text-[#9999A1]',
  purple: 'border-[#8B5CF6]/30 bg-[#8B5CF6]/12 text-[#A78BFA]',
  success: 'border-[#10B981]/30 bg-[#10B981]/12 text-[#34D399]',
  warning: 'border-[#F59E0B]/30 bg-[#F59E0B]/12 text-[#FBBF24]',
  danger: 'border-[#EF4444]/30 bg-[#EF4444]/12 text-[#F87171]',
  info: 'border-[#38BDF8]/30 bg-[#38BDF8]/12 text-[#7DD3FC]',
};

function Badge({ children, variant = 'neutral', className = '' }) {
  const tone = VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${tone} ${className}`}
    >
      {children}
    </span>
  );
}

export default Badge;
