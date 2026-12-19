import { AlertTriangle, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import Badge from '../common/Badge.jsx';
import { formatScore } from '../../utils/formatters.js';

function RankingImpactPanel({
  comparison,
  currentVendors = [],
  baselineLabel = 'Baseline',
}) {
  const { changes = [], rankingChanged = false, weightShifts = [] } = comparison;
  const vendorMeta = new Map(currentVendors.map((v) => [v.id || v.contractId, v]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#29292D] bg-[#101012] px-3.5 py-2.5 text-xs">
        <span className="font-medium text-[#9999A1]">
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

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {changes.map((item) => {
          const meta = vendorMeta.get(item.id);
          const isLeader = item.currentRank === 1;
          const isUnranked = item.currentRank === null;
          const topDrivers = item.drivers.slice(0, 2);

          return (
            <div
              key={item.id}
              className={`flex flex-col rounded-xl border p-4 transition-colors ${isLeader
                ? 'border-[#8B5CF6]/50 bg-[#8B5CF6]/10'
                : 'border-[#29292D] bg-[#101012]'
                }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-bold ${
                      isLeader
                        ? 'bg-[#8B5CF6] text-[#09090B]'
                        : 'border border-[#29292D] bg-[#1D1D20] text-[#9999A1]'
                    }`}
                  >
                    {isUnranked ? '—' : `#${item.currentRank}`}
                  </span>
                  {item.isTie && <Badge variant="purple">Tie</Badge>}
                </div>

                {isUnranked ? (
                  <Badge variant="warning">Unranked</Badge>
                ) : item.rankDelta > 0 ? (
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

              <h3 className="mt-3 truncate text-sm font-semibold text-[#F5F5F5]">
                {item.name}
              </h3>
              {(meta?.contractTitle || meta?.originalName) && (
                <p className="mt-0.5 truncate text-[11px] text-[#686872]">
                  {meta.contractTitle || meta.originalName}
                </p>
              )}

              <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-[#29292D] pt-3">
                <div>
                  <span className="text-2xl font-semibold tracking-tight text-[#F5F5F5]">
                    {item.currentScore !== null ? formatScore(item.currentScore) : '—'}
                  </span>
                  <span className="ml-1 text-xs text-[#686872]">/ 100</span>
                </div>
                {item.scoreDelta !== null ? (
                  <span
                    className={`text-xs font-semibold ${
                      item.scoreDelta > 0.04
                        ? 'text-[#34D399]'
                        : item.scoreDelta < -0.04
                          ? 'text-[#F87171]'
                          : 'text-[#686872]'
                    }`}
                  >
                    {item.scoreDelta > 0 ? '+' : ''}
                    {formatScore(item.scoreDelta)} vs base
                  </span>
                ) : (
                  <span className="text-[11px] text-[#686872]">No score</span>
                )}
              </div>

              {item.isComplete === false && (
                <div className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2.5 py-1.5 text-[10px] text-[#FBBF24]">
                  <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>
                    {item.coveragePct}% weight covered
                    {item.excludedCriteria?.length > 0
                      ? ` · Excluded: ${item.excludedCriteria.map((c) => c.label).join(', ')}`
                      : ''}
                  </span>
                </div>
              )}

              <div className="mt-2.5 text-[11px] text-[#9999A1]">
                {isUnranked ? (
                  <p className="text-[#686872]">
                    Insufficient scorable data for active weights.
                  </p>
                ) : topDrivers.length > 0 ? (
                  <p className="leading-relaxed">
                    <span className="font-semibold text-[#F5F5F5]">Main drivers: </span>
                    {topDrivers
                      .map(
                        (d) =>
                          `${d.label} (${d.contributionDelta > 0 ? '+' : ''}${d.contributionDelta.toFixed(1)} pts)`
                      )
                      .join(', ')}
                  </p>
                ) : (
                  <p className="text-[#686872]">
                    No score difference vs. {baselineLabel}.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {weightShifts.length > 0 && (
        <div className="rounded-xl border border-[#29292D] bg-[#101012] p-4 text-xs">
          <p className="font-semibold text-[#F5F5F5]">
            Why the ranking {rankingChanged ? 'changed' : 'shifted scores'}:
          </p>
          <p className="mt-1 leading-relaxed text-[#9999A1]">
            Weight shifts vs. <strong className="text-[#F5F5F5]">{baselineLabel}</strong>:{' '}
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
