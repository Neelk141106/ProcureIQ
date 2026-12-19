import { useState } from 'react';
import {
  AlertTriangle,
  FileQuestion,
  FileUp,
  Info,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import StatCard from '../components/common/StatCard.jsx';
import { RISK_CATEGORIES } from '../data/criteria.js';

const SEVERITY_OPTIONS = [
  { key: 'all', label: 'All Severities' },
  { key: 'high', label: 'High' },
  { key: 'medium', label: 'Medium' },
  { key: 'low', label: 'Low' },
];

function RisksPage({ embedded = false, mode = 'all' }) {
  const [selectedCategory, setSelectedCategory] = useState(
    mode === 'missing' ? 'missing' : 'all'
  );
  const [selectedSeverity, setSelectedSeverity] = useState('all');

  const activeCategoryLabel =
    RISK_CATEGORIES.find((c) => c.key === selectedCategory)?.label || 'All Categories';

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title="Risk Detection"
          description="Audit contractual clauses for unfavourable terms, missing protections, and ambiguous obligations — backed by document excerpts and negotiation notes."
          badge={<Badge variant="neutral">Awaiting Extraction</Badge>}
          actions={
            <Link
              to="/analysis?tab=upload"
              className="inline-flex items-center gap-2 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50"
            >
              <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
              Analyze Contracts
            </Link>
          }
        />
      )}

      {mode !== 'missing' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={ShieldAlert}
            label="High Severity Risks"
            value="—"
            hint="Pending clause extraction"
            badge={<Badge variant="danger">High</Badge>}
            tone="danger"
          />
          <StatCard
            icon={AlertTriangle}
            label="Medium Severity Risks"
            value="—"
            hint="Pending clause extraction"
            badge={<Badge variant="warning">Medium</Badge>}
            tone="warning"
          />
          <StatCard
            icon={ShieldCheck}
            label="Low Severity Risks"
            value="—"
            hint="Pending clause extraction"
            badge={<Badge variant="success">Low</Badge>}
            tone="success"
          />
          <StatCard
            icon={FileQuestion}
            label="Missing / Unverified Clauses"
            value="—"
            hint="Tracked separately from risks"
            badge={<Badge variant="neutral">Gaps</Badge>}
          />
        </div>
      )}

      {/* Distinction Legend */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-4 text-xs">
          <p className="font-semibold text-[#F87171]">Detected Contractual Risk</p>
          <p className="mt-1 leading-relaxed text-[#9999A1]">
            Explicit clause wording introducing financial, legal, delivery, or operational exposure with page-level evidence.
          </p>
        </div>
        <div className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-4 text-xs">
          <p className="font-semibold text-[#FBBF24]">Missing Information</p>
          <p className="mt-1 leading-relaxed text-[#9999A1]">
            Expected protection (e.g., replacement policy, SLA remedy, termination notice) was not found in the contract.
          </p>
        </div>
        <div className="rounded-xl border border-[#29292D] bg-[#171719] p-4 text-xs">
          <p className="font-semibold text-[#F5F5F5]">Unverified Information</p>
          <p className="mt-1 leading-relaxed text-[#9999A1]">
            Ambiguous wording or omitted annexures. Unfavourable terms alone never label a vendor unreliable.
          </p>
        </div>
      </div>

      {/* Category & Severity Filters */}
      {mode !== 'missing' && (
        <SectionCard
          title="Filter Risk Findings"
          description={`Active filter: ${activeCategoryLabel} · ${selectedSeverity === 'all' ? 'All Severities' : `${selectedSeverity} severity`}`}
        >
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-[11px] font-medium tracking-wide text-[#9999A1] uppercase">
                Risk Category
              </p>
              <div className="flex flex-wrap gap-2">
                {RISK_CATEGORIES.map((category) => {
                  const active = selectedCategory === category.key;
                  return (
                    <button
                      key={category.key}
                      type="button"
                      onClick={() => setSelectedCategory(category.key)}
                      aria-pressed={active}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#8B5CF6] bg-[#8B5CF6] text-[#F5F5F5]'
                          : 'border-[#29292D] bg-[#101012] text-[#9999A1] hover:border-[#8B5CF6]/50 hover:text-[#F5F5F5]'
                      }`}
                    >
                      {category.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-[#29292D] pt-3">
              <span className="mr-1 text-xs font-medium text-[#9999A1]">Severity:</span>
              {SEVERITY_OPTIONS.map((option) => {
                const active = selectedSeverity === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setSelectedSeverity(option.key)}
                    aria-pressed={active}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#A78BFA]/60 bg-[#1D1D20] text-[#F5F5F5]'
                        : 'border-[#29292D] bg-[#101012] text-[#9999A1] hover:text-[#F5F5F5]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </SectionCard>
      )}

      {/* Findings & Evidence Card Structure */}
      <SectionCard
        title={mode === 'missing' ? 'Missing Contractual Clauses' : 'Risk Findings & Clause Evidence'}
        description="Every finding will include source document, page reference, excerpt, risk rationale, and suggested negotiation action."
      >
        <EmptyState
          icon={mode === 'missing' ? FileQuestion : ShieldAlert}
          title={
            mode === 'missing'
              ? 'No missing-clause checks run yet'
              : `No ${selectedSeverity === 'all' ? '' : `${selectedSeverity} `}risk findings for ${activeCategoryLabel}`
          }
          description="No fabricated risks or clause excerpts are displayed. Upload real procurement contracts and connect backend AI analysis to inspect clause-level evidence."
          action={
            <Link
              to="/analysis?tab=upload"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
            >
              <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
              Analyze Contracts
            </Link>
          }
        />

        <div className="mt-5 rounded-xl border border-[#29292D] bg-[#101012] p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#F5F5F5]">
            <Info className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
            Evidence Card Structure (Ready for Backend Data)
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-[#29292D] bg-[#171719] p-3 text-xs">
              <p className="font-semibold text-[#F5F5F5]">Clause Evidence</p>
              <p className="mt-1 text-[#9999A1]">
                Source document filename, page number, and quoted contractual excerpt.
              </p>
            </div>
            <div className="rounded-lg border border-[#29292D] bg-[#171719] p-3 text-xs">
              <p className="font-semibold text-[#F5F5F5]">Why It Matters</p>
              <p className="mt-1 text-[#9999A1]">
                Neutral explanation of contractual exposure without judging vendor reliability.
              </p>
            </div>
            <div className="rounded-lg border border-[#29292D] bg-[#171719] p-3 text-xs">
              <p className="font-semibold text-[#F5F5F5]">Suggested Negotiation Action</p>
              <p className="mt-1 text-[#9999A1]">
                Practical redline or clarification question to raise prior to signing.
              </p>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

export default RisksPage;
