function FormInput({
  id,
  label,
  hint,
  error,
  type = 'text',
  className = '',
  inputClassName = '',
  ...props
}) {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-medium text-[#9999A1]"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        className={`w-full rounded-lg border bg-[#101012] px-3 py-2 text-sm text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden disabled:opacity-50 ${
          error ? 'border-[#EF4444]/60' : 'border-[#29292D]'
        } ${inputClassName}`}
        {...props}
      />
      {hint && !error && (
        <p className="mt-1 text-[11px] text-[#686872]">{hint}</p>
      )}
      {error && <p className="mt-1 text-[11px] text-[#F87171]">{error}</p>}
    </div>
  );
}

export default FormInput;
