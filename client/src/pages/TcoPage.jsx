import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  FileUp,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import StatCard from '../components/common/StatCard.jsx';
import TcoBreakdownChart from '../components/tco/TcoBreakdownChart.jsx';
import {
  analyzeContractTcoApi,
  fetchContracts,
  fetchContractTco,
  fetchVendorTcoComparison,
} from '../services/analysisService.js';

const YEARS_OPTIONS = [1, 3, 5];

function formatMoney(val, currency) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return '—';
  return `${currency || ''} ${val.toLocaleString()}`.trim();
}

function getStatusBadge(status) {
  if (status === 'complete') return <Badge variant="success">Complete TCO</Badge>;
  if (status === 'currency_mismatch') return <Badge variant="danger">Currency Mismatch</Badge>;
  if (status === 'insufficient_data') return <Badge variant="neutral">Insufficient Data</Badge>;
  return <Badge variant="warning">Incomplete TCO</Badge>;
}

function TcoPage({ embedded = false }) {
  const [contracts, setContracts] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState('');
  const [ownershipYears, setOwnershipYears] = useState(1);
  const [tcoAnalysis, setTcoAnalysis] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingTco, setLoadingTco] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);
  const [multiTco, setMultiTco] = useState(null);

  const loadContracts = useCallback(async () => {
    setLoadingList(true);
    setError(null);
    try {
      const res = await fetchContracts({ page: 1, limit: 50 });
      const list = Array.isArray(res?.contracts) ? res.contracts : [];
      setContracts(list);
      setSelectedContractId((prev) => prev || list[0]?.contractId || '');
    } catch (err) {
      setError(err.message || 'Unable to load contracts.');
    } finally {
      setLoadingList(false);
    }
  }, []);

  const loadMultiTco = useCallback(async (years) => {
    try {
      const res = await fetchVendorTcoComparison({ ownershipYears: years });
      setMultiTco(res.comparison || null);
    } catch {
      setMultiTco(null);
    }
  }, []);

  useEffect(() => {
    loadContracts();
  }, [loadContracts]);

  useEffect(() => {
    loadMultiTco(ownershipYears);
  }, [ownershipYears, loadMultiTco]);

  const loadTco = useCallback(async (contractId, years) => {
    if (!contractId) return;
    setLoadingTco(true);
    setError(null);
    try {
      const res = await fetchContractTco(contractId, { ownershipYears: years });
      setTcoAnalysis(res.tcoAnalysis || null);
    } catch (err) {
      setError(err.message || 'Unable to load TCO analysis.');
      setTcoAnalysis(null);
    } finally {
      setLoadingTco(false);
    }
  }, []);

  useEffect(() => {
    if (selectedContractId) {
      loadTco(selectedContractId, ownershipYears);
    }
  }, [selectedContractId, ownershipYears, loadTco]);

  const handleRunTco = async (force = false) => {
    if (!selectedContractId || running) return;
    setRunning(true);
    setError(null);
    try {
      const res = await analyzeContractTcoApi(selectedContractId, {
        ownershipYears,
        force,
      });
      setTcoAnalysis(res.tcoAnalysis);
      loadMultiTco(ownershipYears);
    } catch (err) {
      setError(err.message || 'TCO extraction failed.');
    } finally {
      setRunning(false);
    }
  };

  const activeCalc =
    tcoAnalysis?.projections?.[ownershipYears] || tcoAnalysis || null;
  const currency = activeCalc?.currency || null;
  const totals = activeCalc?.totals || {};
  const breakdown = activeCalc?.calculationBreakdown || [];
  const missingComponents = activeCalc?.missingComponents || [];
  const costItems = tcoAnalysis?.costItems || [];

  const chartCategories = [
    { key: 'basePrice', label: 'Base Price' },
    { key: 'installation', label: 'Additional One-Time' },
    { key: 'maintenance', label: `Recurring (${ownershipYears}y)` },
  ];

  const chartData =
    activeCalc && typeof totals.knownSubtotal === 'number'
      ? [
          {
            vendor:
              contracts.find((c) => c.contractId === selectedContractId)?.summary?.vendorName ||
              contracts.find((c) => c.contractId === selectedContractId)?.originalName ||
              'Contract',
            basePrice: totals.basePrice ?? 0,
            installation: totals.additionalOneTime ?? 0,
            maintenance: totals.recurringForPeriod ?? 0,
          },
        ]
      : [];

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title="TCO & Hidden Cost Analysis"
          description="Extract real cost items from uploaded contracts and calculate Total Cost of Ownership without assuming missing charges are zero."
          badge={tcoAnalysis ? getStatusBadge(activeCalc?.status) : <Badge variant="neutral">Select Contract</Badge>}
        />
      )}

      {/* Formula + Selector Card */}
      <SectionCard
        title="Contract TCO Extraction"
        description="TCO = Base Price + Installation + Transportation + Maintenance + Service Charges + Other Applicable Costs"
        actions={
          selectedContractId && (
            <div className="flex flex-wrap items-center gap-2">
              {tcoAnalysis && (
                <button
                  type="button"
                  disabled={running}
                  onClick={() => handleRunTco(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50 disabled:opacity-45"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${running ? 'animate-spin' : ''}`} aria-hidden="true" />
                  Re-extract
                </button>
              )}
              <button
                type="button"
                disabled={running || !selectedContractId}
                onClick={() => handleRunTco(false)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B] disabled:opacity-45"
              >
                {running ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {running ? 'Extracting Costs…' : 'Analyze TCO'}
              </button>
            </div>
          )
        }
      >
        {loadingList ? (
          <div className="flex items-center gap-2 py-4 text-xs text-[#9999A1]">
            <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" aria-hidden="true" />
            Loading saved contracts…
          </div>
        ) : contracts.length === 0 ? (
          <EmptyState
            compact
            icon={FileUp}
            title="No contracts available for TCO analysis"
            description="Upload and analyze a vendor contract PDF first to extract real pricing and hidden cost items."
            action={
              <Link
                to="/analysis?tab=upload"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
              >
                Analyze Contracts
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 items-center gap-2.5">
              <label htmlFor="tco-contract-select" className="text-xs font-medium text-[#9999A1]">
                Contract:
              </label>
              <select
                id="tco-contract-select"
                value={selectedContractId}
                onChange={(e) => setSelectedContractId(e.target.value)}
                className="flex-1 rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2 text-xs font-medium text-[#F5F5F5] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
              >
                {contracts.map((c) => (
                  <option key={c.contractId} value={c.contractId}>
                    {c.summary?.vendorName ? `${c.summary.vendorName} — ` : ''}
                    {c.originalName}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#9999A1]">Ownership period:</span>
              {YEARS_OPTIONS.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setOwnershipYears(yr)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                    ownershipYears === yr
                      ? 'border-[#8B5CF6] bg-[#8B5CF6] text-[#F5F5F5]'
                      : 'border-[#29292D] bg-[#101012] text-[#9999A1] hover:text-[#F5F5F5]'
                  }`}
                >
                  {yr} yr{yr > 1 ? 's' : ''}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#F87171]"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </SectionCard>

      {loadingTco ? (
        <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#9999A1]">
          <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" aria-hidden="true" />
          Loading saved TCO data…
        </div>
      ) : !tcoAnalysis ? (
        contracts.length > 0 && (
          <SectionCard>
            <EmptyState
              compact
              icon={Calculator}
              title="TCO extraction has not been run on this contract yet"
              description="Click Analyze TCO above to extract base pricing, installation, freight, maintenance, service, training, taxes, and recurring fees."
            />
          </SectionCard>
        )
      ) : (
        <>
          {activeCalc?.warnings?.length > 0 && (
            <div className="space-y-1 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-4 text-xs text-[#FBBF24]">
              {activeCalc.warnings.map((w, idx) => (
                <p key={`${w}-${idx}`} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          )}

          {/* KPI Summary */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={Calculator}
              label={
                activeCalc.status === 'complete'
                  ? `Complete TCO (${ownershipYears} yr)`
                  : `Known Subtotal (${ownershipYears} yr)`
              }
              value={formatMoney(
                activeCalc.status === 'complete' ? totals.totalTco : totals.knownSubtotal,
                currency
              )}
              hint={
                activeCalc.status === 'complete'
                  ? 'All core cost components accounted for'
                  : 'Incomplete — excludes missing components'
              }
              badge={getStatusBadge(activeCalc.status)}
            />
            <StatCard
              icon={Calculator}
              label="Base Contract Price"
              value={formatMoney(totals.basePrice, currency)}
              hint="Stated core contract price"
            />
            <StatCard
              icon={Calculator}
              label="Additional One-Time"
              value={formatMoney(totals.additionalOneTime, currency)}
              hint="Excludes items already included in base"
            />
            <StatCard
              icon={Calculator}
              label={`Recurring (${ownershipYears} yr)`}
              value={formatMoney(totals.recurringForPeriod, currency)}
              hint="Annual / quarterly / monthly projected"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <SectionCard
              title="Cost Composition Chart"
              description="Stacked view of verified base, one-time additional, and projected recurring costs."
              className="lg:col-span-7"
            >
              {chartData.length > 0 ? (
                <TcoBreakdownChart data={chartData} categories={chartCategories} />
              ) : (
                <EmptyState
                  compact
                  icon={Calculator}
                  title="No summable cost chart available"
                  description="Mixed currencies or insufficient numeric cost data prevent summing a single bar chart."
                />
              )}
            </SectionCard>

            <SectionCard
              title={`Missing Cost Components (${missingComponents.length})`}
              description="Unstated costs are never assumed to be zero."
              className="lg:col-span-5"
            >
              {missingComponents.length === 0 ? (
                <p className="flex items-center gap-2 text-xs text-[#34D399]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  All core cost categories are explicitly addressed.
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {missingComponents.map((m) => (
                    <li
                      key={m.category}
                      className="rounded-lg border border-[#F59E0B]/25 bg-[#F59E0B]/8 p-3"
                    >
                      <p className="font-semibold text-[#F5F5F5]">{m.label}</p>
                      <p className="mt-0.5 text-[11px] text-[#9999A1]">{m.reason}</p>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>
          </div>

          {/* Calculation Breakdown Table */}
          <SectionCard
            title="Calculation Breakdown & Evidence"
            description="Every extracted cost item with recurrence, double-count prevention status, quote, and page reference."
            contentClassName="p-0"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#29292D] bg-[#101012]/80 text-[11px] font-semibold tracking-wide text-[#9999A1] uppercase">
                    <th className="px-5 py-3">Item / Category</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Recurrence</th>
                    <th className="px-4 py-3">Counted ({ownershipYears}y)</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3">Evidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#29292D]">
                  {breakdown.map((row, idx) => {
                    const sourceItem = costItems[idx] || {};
                    return (
                      <tr key={`${row.category}-${idx}`} className="align-top hover:bg-[#1D1D20]/40">
                        <td className="px-5 py-3">
                          <p className="font-semibold text-[#F5F5F5]">{row.label}</p>
                          <p className="text-[11px] text-[#686872]">{row.category}</p>
                        </td>
                        <td className="px-4 py-3 text-[#F5F5F5]">
                          {row.amount !== null ? formatMoney(row.amount, row.currency) : '—'}
                        </td>
                        <td className="px-4 py-3 text-[#9999A1]">{row.recurrence}</td>
                        <td className="px-4 py-3 font-medium text-[#F5F5F5]">
                          {row.countedAmount !== null ? formatMoney(row.countedAmount, row.currency) : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              row.status === 'counted' || row.status === 'recurring_counted'
                                ? 'success'
                                : row.status === 'included_in_base' || row.status === 'explicit_zero'
                                  ? 'info'
                                  : 'warning'
                            }
                          >
                            {row.status.replace(/_/g, ' ')}
                          </Badge>
                        </td>
                        <td className="px-5 py-3 text-[11px] text-[#9999A1]">
                          {sourceItem.page ? `p.${sourceItem.page}: ` : ''}
                          {sourceItem.quote ? `"${sourceItem.quote}"` : row.note}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}

      {/* Multi-Vendor TCO Comparison (Only ranks complete matching-currency TCO) */}
      {multiTco && multiTco.analyzedCount > 0 && (
        <SectionCard
          title={`Multi-Vendor TCO Comparison (${ownershipYears} yr)`}
          description="Only contracts with complete, matching-currency TCO are ranked. Incomplete subtotals are shown separately with calculation coverage."
          actions={
            multiTco.comparable ? (
              <Badge variant="success">
                {multiTco.completeCount} Ranked ({multiTco.currency})
              </Badge>
            ) : (
              <Badge variant="warning">Ranking Paused</Badge>
            )
          }
          contentClassName="p-0"
        >
          {multiTco.warnings?.length > 0 && (
            <div className="space-y-1 border-b border-[#29292D] bg-[#F59E0B]/10 px-5 py-3 text-xs text-[#FBBF24]">
              {multiTco.warnings.map((w, idx) => (
                <p key={`${w}-${idx}`} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#29292D] bg-[#101012]/80 text-[11px] font-semibold tracking-wide text-[#9999A1] uppercase">
                  <th className="w-16 px-5 py-3">Rank</th>
                  <th className="px-4 py-3">Vendor</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Coverage</th>
                  <th className="px-4 py-3">Known Subtotal</th>
                  <th className="px-4 py-3">Complete TCO</th>
                  <th className="px-5 py-3">Missing Components</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#29292D]">
                {multiTco.vendors.map((v) => (
                  <tr key={v.contractId} className="hover:bg-[#1D1D20]/40">
                    <td className="px-5 py-3 font-semibold text-[#F5F5F5]">
                      {v.rank !== null ? `#${v.rank}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#F5F5F5]">{v.vendorName}</p>
                      <p className="text-[11px] text-[#686872]">{v.originalName}</p>
                    </td>
                    <td className="px-4 py-3">{getStatusBadge(v.status)}</td>
                    <td className="px-4 py-3 text-[#F5F5F5]">{v.coveragePct}%</td>
                    <td className="px-4 py-3 text-[#9999A1]">
                      {formatMoney(v.knownSubtotal, v.currency)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#F5F5F5]">
                      {v.totalTco !== null ? (
                        formatMoney(v.totalTco, v.currency)
                      ) : (
                        <span className="font-normal text-[#686872] italic">Not ranked</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-[11px] text-[#9999A1]">
                      {v.missingComponents?.length > 0
                        ? v.missingComponents.join(', ')
                        : 'None'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  );
}

export default TcoPage;
