import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FileQuestion,
  FileUp,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import StatCard from '../components/common/StatCard.jsx';
import {
  analyzeContractRisksApi,
  fetchContractRisks,
  fetchContracts,
} from '../services/analysisService.js';

const SEVERITY_OPTIONS = [
  { key: 'all', label: 'All Severities' },
  { key: 'Critical', label: 'Critical' },
  { key: 'High', label: 'High' },
  { key: 'Medium', label: 'Medium' },
  { key: 'Low', label: 'Low' },
];

function getSeverityVariant(severity) {
  if (severity === 'Critical' || severity === 'High') return 'danger';
  if (severity === 'Medium') return 'warning';
  if (severity === 'Low') return 'success';
  return 'neutral';
}

function RisksPage({ embedded = false, mode = 'all' }) {
  const [contracts, setContracts] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState('');
  const [riskAnalysis, setRiskAnalysis] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingRisks, setLoadingRisks] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');

  const loadContracts = useCallback(async () => {
    setLoadingList(true);
    setError(null);
    try {
      const res = await fetchContracts({ page: 1, limit: 50 });
      const list = Array.isArray(res?.contracts) ? res.contracts : [];
      setContracts(list);
      setSelectedContractId((prev) => prev || list[0]?.contractId || '');
    } catch (err) {
      setError(err.message || 'Unable to load contracts from backend.');
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadContracts();
  }, [loadContracts]);

  const loadSavedRisks = useCallback(async (contractId) => {
    if (!contractId) return;
    setLoadingRisks(true);
    setError(null);
    try {
      const res = await fetchContractRisks(contractId);
      setRiskAnalysis(res.riskAnalysis || null);
    } catch (err) {
      setError(err.message || 'Unable to load risk analysis.');
      setRiskAnalysis(null);
    } finally {
      setLoadingRisks(false);
    }
  }, []);

  useEffect(() => {
    if (selectedContractId) {
      loadSavedRisks(selectedContractId);
    }
  }, [selectedContractId, loadSavedRisks]);

  const handleRunRiskAnalysis = async (force = false) => {
    if (!selectedContractId || running) return;
    setRunning(true);
    setError(null);
    try {
      const res = await analyzeContractRisksApi(selectedContractId, { force });
      setRiskAnalysis(res.riskAnalysis);
    } catch (err) {
      setError(err.message || 'Risk analysis failed.');
    } finally {
      setRunning(false);
    }
  };

  const risks = riskAnalysis?.risks || [];
  const documentGaps = riskAnalysis?.documentGaps || [];
  const summary = riskAnalysis?.summary || null;

  const categories = useMemo(() => {
    const found = Array.from(new Set(risks.map((r) => r.category).filter(Boolean)));
    return ['all', ...found];
  }, [risks]);

  const filteredRisks = risks.filter((r) => {
    const matchCat = selectedCategory === 'all' || r.category === selectedCategory;
    const matchSev = selectedSeverity === 'all' || r.severity === selectedSeverity;
    return matchCat && matchSev;
  });

  const filteredGaps = documentGaps.filter((g) => {
    return selectedSeverity === 'all' || g.severity === selectedSeverity;
  });

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title="Risk Detection"
          description="Evidence-based semantic risk auditing powered by Gemini with automated quotation and page verification against source PDF text."
          badge={
            <Badge variant={summary ? getSeverityVariant(summary.overallRiskLevel) : 'neutral'}>
              {summary ? `Overall: ${summary.overallRiskLevel}` : 'Select Contract'}
            </Badge>
          }
        />
      )}

      {/* Contract Selector + Run Trigger */}
      <SectionCard
        title="Contract Risk Audit"
        description="Select a saved MongoDB contract to inspect cached findings or run Gemini risk detection."
        actions={
          selectedContractId && (
            <div className="flex flex-wrap items-center gap-2">
              {riskAnalysis && (
                <button
                  type="button"
                  disabled={running}
                  onClick={() => handleRunRiskAnalysis(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50 disabled:opacity-45"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${running ? 'animate-spin' : ''}`} aria-hidden="true" />
                  Re-run
                </button>
              )}
              <button
                type="button"
                disabled={running || !selectedContractId}
                onClick={() => handleRunRiskAnalysis(false)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B] disabled:opacity-45"
              >
                {running ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {running ? 'Analyzing Risks…' : 'Analyze Risks'}
              </button>
            </div>
          )
        }
      >
        {loadingList ? (
          <div className="flex items-center gap-2 py-4 text-xs text-[#9999A1]">
            <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" aria-hidden="true" />
            Loading analyzed contracts…
          </div>
        ) : contracts.length === 0 ? (
          <EmptyState
            compact
            icon={FileUp}
            title="No contracts available for risk analysis"
            description="Upload and analyze a vendor PDF contract first to detect contractual risks and missing clauses."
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
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label htmlFor="risk-contract-select" className="text-xs font-medium text-[#9999A1]">
              Contract:
            </label>
            <select
              id="risk-contract-select"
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

      {loadingRisks ? (
        <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#9999A1]">
          <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" aria-hidden="true" />
          Loading saved risk findings…
        </div>
      ) : !riskAnalysis ? (
        contracts.length > 0 && (
          <SectionCard>
            <EmptyState
              compact
              icon={ShieldAlert}
              title="Risk analysis has not been run on this contract yet"
              description="Click Analyze Risks above to audit payment terms, advance payments, warranties, delivery penalties, liability, and missing clauses using Google Gemini."
            />
          </SectionCard>
        )
      ) : (
        <>
          {/* Summary KPI Cards */}
          {mode !== 'missing' && summary && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <StatCard
                icon={ShieldAlert}
                label="Critical Risks"
                value={summary.criticalCount}
                badge={<Badge variant="danger">Critical</Badge>}
                tone="danger"
              />
              <StatCard
                icon={AlertTriangle}
                label="High Risks"
                value={summary.highCount}
                badge={<Badge variant="danger">High</Badge>}
                tone="danger"
              />
              <StatCard
                icon={AlertTriangle}
                label="Medium Risks"
                value={summary.mediumCount}
                badge={<Badge variant="warning">Medium</Badge>}
                tone="warning"
              />
              <StatCard
                icon={ShieldCheck}
                label="Low Risks"
                value={summary.lowCount}
                badge={<Badge variant="success">Low</Badge>}
                tone="success"
              />
              <StatCard
                icon={FileQuestion}
                label="Document Gaps"
                value={summary.gapCount}
                badge={<Badge variant="neutral">Missing</Badge>}
              />
            </div>
          )}

          {/* Filters */}
          {mode !== 'missing' && (
            <SectionCard title="Filter Risk Findings">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        selectedCategory === cat
                          ? 'border-[#8B5CF6] bg-[#8B5CF6] text-[#F5F5F5]'
                          : 'border-[#29292D] bg-[#101012] text-[#9999A1] hover:text-[#F5F5F5]'
                      }`}
                    >
                      {cat === 'all' ? 'All Categories' : cat}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 border-t border-[#29292D] pt-3">
                  <span className="text-xs text-[#9999A1]">Severity:</span>
                  {SEVERITY_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setSelectedSeverity(opt.key)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        selectedSeverity === opt.key
                          ? 'border-[#A78BFA]/60 bg-[#1D1D20] text-[#F5F5F5]'
                          : 'border-[#29292D] bg-[#101012] text-[#9999A1] hover:text-[#F5F5F5]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </SectionCard>
          )}

          {/* Detected Risks */}
          {mode !== 'missing' && (
            <SectionCard
              title={`Detected Contractual Risks (${filteredRisks.length})`}
              description="Verified against extracted PDF text wherever stored. Unverified quotes are flagged for manual review."
            >
              {filteredRisks.length === 0 ? (
                <p className="text-xs text-[#9999A1]">No contractual risks match the active filters.</p>
              ) : (
                <div className="space-y-4">
                  {filteredRisks.map((risk, idx) => (
                    <article
                      key={`${risk.title}-${idx}`}
                      className="rounded-xl border border-[#29292D] bg-[#101012] p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-[#F5F5F5]">{risk.title}</h3>
                          <p className="mt-0.5 text-[11px] text-[#686872]">{risk.category}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={getSeverityVariant(risk.severity)}>{risk.severity}</Badge>
                          {risk.evidenceVerified ? (
                            <Badge variant="success">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Evidence Verified
                            </Badge>
                          ) : (
                            <Badge variant="warning">Manual Review</Badge>
                          )}
                          {risk.page && <Badge variant="neutral">Page {risk.page}</Badge>}
                        </div>
                      </div>

                      <p className="mt-3 leading-relaxed text-[#F5F5F5]/90">{risk.explanation}</p>

                      {risk.quote && (
                        <blockquote className="mt-2.5 rounded-lg border border-[#29292D] bg-[#171719] px-3 py-2 text-[11px] leading-relaxed text-[#9999A1] italic">
                          &ldquo;{risk.quote}&rdquo;
                        </blockquote>
                      )}

                      <div className="mt-3 grid gap-3 border-t border-[#29292D] pt-3 md:grid-cols-2">
                        <div>
                          <p className="text-[10px] font-semibold tracking-wide text-[#686872] uppercase">
                            Why It Matters
                          </p>
                          <p className="mt-1 text-[#9999A1]">
                            {risk.whyItMatters || 'Assess exposure with procurement/legal review.'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold tracking-wide text-[#A78BFA] uppercase">
                            Recommended Action
                          </p>
                          <p className="mt-1 text-[#F5F5F5]">{risk.recommendedAction}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </SectionCard>
          )}

          {/* Document Gaps (clearly separated from proven risks) */}
          <SectionCard
            title={`Document Gaps / Missing Clauses (${filteredGaps.length})`}
            description="Missing information is labelled as a document gap — not a proven contractual violation."
          >
            {filteredGaps.length === 0 ? (
              <p className="text-xs text-[#9999A1]">No missing clause gaps flagged.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {filteredGaps.map((gap, idx) => (
                  <div
                    key={`${gap.title}-${idx}`}
                    className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/8 p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#F5F5F5]">{gap.title}</span>
                      <Badge variant="warning">Document Gap</Badge>
                    </div>
                    <p className="mt-1.5 text-[#9999A1]">{gap.explanation}</p>
                    <p className="mt-2 text-[11px] text-[#FBBF24]">
                      Action: {gap.recommendedAction}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </>
      )}
    </div>
  );
}

export default RisksPage;
