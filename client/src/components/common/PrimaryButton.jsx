const VARIANT_STYLES = {
  primary:
    'bg-[#8B5CF6] text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B] border border-transparent',
  secondary:
    'bg-[#1D1D20] text-[#F5F5F5] border border-[#29292D] hover:border-[#3F3F46] hover:bg-[#252529]',
  ghost:
    'bg-transparent text-[#9999A1] border border-transparent hover:bg-[#1D1D20] hover:text-[#F5F5F5]',
  danger:
    'bg-[#EF4444]/12 text-[#F87171] border border-[#EF4444]/30 hover:bg-[#EF4444]/20',
};

const SIZE_STYLES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm',
};

function PrimaryButton({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0D] focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-45 ${
        VARIANT_STYLES[variant] || VARIANT_STYLES.primary
      } ${SIZE_STYLES[size] || SIZE_STYLES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default PrimaryButton;
