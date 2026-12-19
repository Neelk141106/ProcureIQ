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
    const clamped = Number.isFinite(parsed) ? Math.max(0, Math.min(100, Math.round(parsed))) : 0;
    onChange({ ...weights, [key]: clamped });
  };

  const handleAutoNormalize = () => {
    onChange(normalizeWeightsTo100(weights));
  };

  return (
    <div className="space-y-5">
      {showPresets && (
        <div>
          <p className="mb-2 text-xs font-medium text-slate-600">Quick priority presets</p>
          <div className="flex flex-wrap gap-2">
            {WEIGHT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange({ ...preset.weights })}
                title={preset.description}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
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
                  className="flex items-center gap-2 text-sm font-medium text-slate-800"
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
                    className="w-16 rounded-md border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold text-slate-900 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
                  />
                  <span className="text-xs font-medium text-slate-500">%</span>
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
              <p className="text-[11px] text-slate-500">{criterion.description}</p>
            </div>
          );
        })}
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`rounded-xl border px-3.5 py-3 text-xs ${
          validation.isValid
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-amber-200 bg-amber-50 text-amber-900'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            {validation.isValid ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-700" aria-hidden="true" />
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

        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/80">
          <div
            className={`h-full transition-all duration-150 ${
              validation.isValid
                ? 'bg-emerald-600'
                : validation.total > 100
                  ? 'bg-red-600'
                  : 'bg-amber-500'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, validation.total))}%` }}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          {!validation.isValid ? (
            <button
              type="button"
              onClick={handleAutoNormalize}
              className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-amber-900 ring-1 ring-amber-300 transition-colors hover:bg-amber-100"
            >
              Auto-normalize to 100%
            </button>
          ) : (
            <span className="text-[11px] text-emerald-700">
              Ready for deterministic vendor scoring.
            </span>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900"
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
