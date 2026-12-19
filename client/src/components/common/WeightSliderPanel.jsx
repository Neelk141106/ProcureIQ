import { AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { SCORING_CRITERIA, WEIGHT_PRESETS } from '../../data/criteria.js';
import { normalizeWeightsTo100, validateWeights } from '../../utils/scoring.js';

function WeightSliderPanel({
  weights,
  onChange,
  onReset,
  showPresets = true,
  idPrefix = 'weight',
}) {
  const validation = validateWeights(weights);

  const handleCriterionChange = (key, rawValue) => {
    const parsed = Number(rawValue);
    const clamped = Number.isFinite(parsed)
      ? Math.max(0, Math.min(100, Math.round(parsed)))
      : 0;
    onChange({ ...weights, [key]: clamped });
  };

  const handleAutoNormalize = () => {
    onChange(normalizeWeightsTo100(weights));
  };

  return (
    <div className="space-y-5">
      {showPresets && (
        <div>
          <p className="mb-2 text-[11px] font-medium tracking-wide text-[#9999A1] uppercase">
            Priority presets
          </p>
          <div className="flex flex-wrap gap-2">
            {WEIGHT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange({ ...preset.weights })}
                title={preset.description}
                className="rounded-lg border border-[#29292D] bg-[#1D1D20] px-2.5 py-1.5 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#8B5CF6]/50 hover:bg-[#8B5CF6]/15 hover:text-[#A78BFA]"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {SCORING_CRITERIA.map((criterion) => {
          const val = Number(weights[criterion.key]) || 0;
          const sliderId = `${idPrefix}-${criterion.key}`;
          const numId = `${idPrefix}-num-${criterion.key}`;
          return (
            <div key={criterion.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={sliderId}
                  className="flex items-center gap-2 text-sm font-medium text-[#F5F5F5]"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: criterion.color }}
                    aria-hidden="true"
                  />
                  <span>{criterion.label}</span>
                </label>
                <div className="flex items-center gap-1">
                  <label htmlFor={numId} className="sr-only">
                    {criterion.label} weight percentage
                  </label>
                  <input
                    id={numId}
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    value={val}
                    onChange={(e) => handleCriterionChange(criterion.key, e.target.value)}
                    className="w-16 rounded-md border border-[#29292D] bg-[#101012] px-2 py-1 text-right text-xs font-semibold text-[#F5F5F5] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
                  />
                  <span className="text-xs font-medium text-[#686872]">%</span>
                </div>
              </div>
              <input
                id={sliderId}
                type="range"
                min={0}
                max={100}
                step={1}
                value={val}
                onChange={(e) => handleCriterionChange(criterion.key, e.target.value)}
                className="procure-slider w-full"
                aria-label={`${criterion.label} weight`}
              />
              <p className="text-[11px] text-[#686872]">{criterion.description}</p>
            </div>
          );
        })}
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`rounded-xl border px-3.5 py-3 text-xs ${
          validation.isValid
            ? 'border-[#10B981]/30 bg-[#10B981]/10 text-[#34D399]'
            : 'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#FBBF24]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            {validation.isValid ? (
              <CheckCircle2 className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
            )}
            Total weight: {validation.total}%
          </span>
          <span className="font-medium">
            {validation.isValid
              ? 'Valid (100%)'
              : validation.remaining > 0
                ? `${validation.remaining}% remaining`
                : `${Math.abs(validation.remaining)}% over`}
          </span>
        </div>

        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0B0B0D]/80">
          <div
            className={`h-full transition-all duration-150 ${
              validation.isValid
                ? 'bg-[#10B981]'
                : validation.total > 100
                  ? 'bg-[#EF4444]'
                  : 'bg-[#F59E0B]'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, validation.total))}%` }}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          {!validation.isValid ? (
            <button
              type="button"
              onClick={handleAutoNormalize}
              className="rounded-md border border-[#F59E0B]/40 bg-[#1D1D20] px-2.5 py-1 text-xs font-medium text-[#FBBF24] transition-colors hover:bg-[#F59E0B]/20"
            >
              Auto-normalize to 100%
            </button>
          ) : (
            <span className="text-[11px] text-[#34D399]/90">
              Ready for deterministic vendor scoring.
            </span>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#9999A1] transition-colors hover:bg-[#1D1D20] hover:text-[#F5F5F5]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default WeightSliderPanel;
