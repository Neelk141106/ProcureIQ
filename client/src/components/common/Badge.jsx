const VARIANT_CLASSES = {
  neutral: 'border-slate-200 bg-slate-100 text-slate-700',
  purple: 'border-violet-200 bg-violet-50 text-violet-700',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  danger: 'border-red-200 bg-red-50 text-red-700',
  info: 'border-sky-200 bg-sky-50 text-sky-700',
};

function Badge({ children, variant = 'neutral', className = '' }) {
  const tone = VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tone} ${className}`}
    >
      {children}
    </span>
  );
}

export default Badge;
