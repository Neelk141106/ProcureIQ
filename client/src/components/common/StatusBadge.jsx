import Badge from './Badge.jsx';

function StatusBadge({ status, variant = 'neutral', dot = false, className = '', children }) {
  const dotColors = {
    neutral: 'bg-[#686872]',
    purple: 'bg-[#8B5CF6]',
    success: 'bg-[#10B981]',
    warning: 'bg-[#F59E0B]',
    danger: 'bg-[#EF4444]',
    info: 'bg-[#38BDF8]',
  };

  return (
    <Badge variant={variant} className={className}>
      {dot && (
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColors[variant] || dotColors.neutral}`}
          aria-hidden="true"
        />
      )}
      {children ?? status}
    </Badge>
  );
}

export default StatusBadge;
