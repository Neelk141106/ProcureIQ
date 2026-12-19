import { Loader2 } from 'lucide-react';

function LoadingState({ label = 'Loading...', compact = false }) {
  return (
    <div
      role="status"
      className={`flex items-center justify-center gap-2.5 text-xs text-[#9999A1] ${
        compact ? 'py-4' : 'py-10'
      }`}
    >
      <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export default LoadingState;
