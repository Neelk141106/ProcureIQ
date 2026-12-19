import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import Badge from '../common/Badge.jsx';
import { formatScore } from '../../utils/formatters.js';

function RankingImpactPanel({
  comparison,
  currentVendors = [],
  baselineLabel = 'Baseline',
}) {
  const { changes = [], rankingChanged = false, weightShifts = [] } = comparison;
  const vendorMeta = new Map(currentVendors.map((v) => [v.id, v]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
        <span className="font-medium text-slate-700">
          {rankingChanged
            ? `Ranking order shifted compared to ${baselineLabel}.`
            : weightShifts.length > 0
              ? `Scores updated, but ranking order matches ${baselineLabel}.`
              : `Active weights match ${baselineLabel}. Adjust sliders to simulate changes.`}
        </span>
        {rankingChanged ? (
          <Badge variant="purple">Ranking Changed</Badge>
        ) : (
          <Badge variant="neutral">Order Unchanged</Badge>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {changes.map((item) => {
          const meta = vendorMeta.get(item.id);
          const isLeader = item.currentRank === 1;
          const topDrivers = item.drivers.slice(0, 2);

          return (
            <div
              key={item.id}
              className={`flex flex-col rounded-xl border p-4 ${
                isLeader
                  ? 'border-violet-300 bg-violet-50/40'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-bold ${
                    isLeader
                      ? 'bg-violet-700 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  #{item.currentRank}
                </span>

                {item.rankDelta > 0 ? (
                  <Badge variant="success">
                    <TrendingUp className="h-3 w-3" aria-hidden="true" />
                    Up {item.rankDelta}
                  </Badge>
                ) : item.rankDelta < 0 ? (
                  <Badge variant="danger">
                    <TrendingDown className="h-3 w-3" aria-hidden="true" />
                    Down {Math.abs(item.rankDelta)}
                  </Badge>
                ) : (
                  <Badge variant="neutral">
                    <Minus className="h-3 w-3" aria-hidden="true" />
                    Same
                  </Badge>
                )}
              </div>

              <h3 className="mt-3 text-sm font-semibold text-slate-900">
                {item.name}
              </h3>
              {meta?.profile && (
                <p className="mt-0.5 text-[11px] text-slate-500">{meta.profile}</p>
              )}

              <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-slate-100 pt-3">
                <div>
                  <span className="text-2xl font-semibold tracking-tight text-slate-900">
                    {formatScore(item.currentScore)}
                  </span>
                  <span className="ml-1 text-xs text-slate-500">/ 100</span>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    item.scoreDelta > 0.04
                      ? 'text-emerald-700'
                      : item.scoreDelta < -0.04
                        ? 'text-red-700'
                        : 'text-slate-500'
                  }`}
                >
                  {item.scoreDelta > 0 ? '+' : ''}
                  {formatScore(item.scoreDelta)} vs base
                </span>
              </div>

              <div className="mt-2.5 text-[11px] text-slate-600">
                {topDrivers.length > 0 ? (
                  <p className="leading-relaxed">
                    <span className="font-semibold text-slate-700">Main drivers: </span>
                    {topDrivers
                      .map(
                        (d) =>
                          `${d.label} (${d.contributionDelta > 0 ? '+' : ''}${d.contributionDelta.toFixed(1)} pts)`
                      )
                      .join(', ')}
                  </p>
                ) : (
                  <p className="text-slate-400">
                    No score difference vs. {baselineLabel}.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Concise Causal Summary */}
      {weightShifts.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700">
          <p className="font-semibold text-slate-900">
            Why the ranking {rankingChanged ? 'changed' : 'shifted scores'}:
          </p>
          <p className="mt-1 leading-relaxed text-slate-600">
            Weight adjustments vs. <strong>{baselineLabel}</strong>:{' '}
            {weightShifts
              .map(
                (shift) =>
                  `${shift.label} ${shift.from}% → ${shift.to}% (${shift.delta > 0 ? '+' : ''}${shift.delta}%)`
              )
              .join(' · ')}
            .
          </p>
        </div>
      )}
    </div>
  );
}

export default RankingImpactPanel;
