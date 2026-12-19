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

function RisksPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');

  const activeCategoryLabel =
    RISK_CATEGORIES.find((c) => c.key === selectedCategory)?.label || 'All Categories';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Risk Detection"
        description="Audit contractual clauses for unfavourable terms, missing protections, and ambiguous obligations — backed by document excerpts and negotiation notes."
        badge={<Badge variant="neutral">Awaiting Extraction</Badge>}
        actions={
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
            Upload Contracts
          </Link>
        }
      />

      {/* Risk Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={ShieldAlert}
          label="High Severity Risks"
          value="—"
          hint="Pending contract clause analysis"
          badge={<Badge variant="danger">High</Badge>}
          tone="danger"
        />
        <StatCard
          icon={AlertTriangle}
          label="Medium Severity Risks"
          value="—"
          hint="Pending contract clause analysis"
          badge={<Badge variant="warning">Medium</Badge>}
          tone="warning"
        />
        <StatCard
          icon={ShieldCheck}
          label="Low Severity Risks"
          value="—"
          hint="Pending contract clause analysis"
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

      {/* Distinction Legend + Neutrality Note */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-red-200 bg-red-50/50 p-4 text-xs">
          <p className="font-semibold text-red-800">Detected Contractual Risk</p>
          <p className="mt-1 leading-relaxed text-red-900/80">
            Explicit clause wording introducing financial, legal, delivery, or operational exposure with page-level evidence.
          </p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 text-xs">
          <p className="font-semibold text-amber-800">Missing Information</p>
          <p className="mt-1 leading-relaxed text-amber-900/80">
            Expected protection (e.g., replacement policy, SLA remedy, termination notice) was not found in the contract.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
          <p className="font-semibold text-slate-800">Unverified Information</p>
          <p className="mt-1 leading-relaxed text-slate-600">
            Ambiguous wording or cross-referenced annexure not yet included. Unfavourable terms alone never label a vendor unreliable.
          </p>
        </div>
      </div>

      {/* Filters */}
      <SectionCard
        title="Filter Risk Findings"
        description={`Current filter: ${activeCategoryLabel} · ${selectedSeverity === 'all' ? 'All Severities' : `${selectedSeverity} severity`}`}
      >
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-slate-600">Risk Category</p>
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
                        ? 'border-violet-600 bg-violet-700 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <span className="mr-1 text-xs font-medium text-slate-600">Severity:</span>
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
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </SectionCard>

      {/* Risk Detail Panel & Evidence Schema */}
      <SectionCard
        title="Risk Findings & Clause Evidence"
        description="Every finding will include source document, page reference, excerpt, risk rationale, and suggested negotiation action."
      >
        <EmptyState
          icon={ShieldAlert}
          title={`No ${selectedSeverity === 'all' ? '' : `${selectedSeverity} `}risk findings for ${activeCategoryLabel}`}
          description="No fabricated risks or clause excerpts are displayed in Phase 2. Upload real procurement contracts and connect backend AI analysis to inspect clause-level risk evidence."
          action={
            <Link
              to="/upload"
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-violet-800"
            >
              <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
              Stage Contracts
            </Link>
          }
        />

        {/* Structural preview of how risk cards will organize evidence */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-700">
            <Info className="h-3.5 w-3.5 text-violet-700" aria-hidden="true" />
            Risk Detail Card Structure (Ready for Backend Data)
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <p className="font-semibold text-slate-800">Clause Evidence</p>
              <p className="mt-1 text-slate-500">
                Source document filename, page number, and exact quoted contractual excerpt.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <p className="font-semibold text-slate-800">Why It Matters</p>
              <p className="mt-1 text-slate-500">
                Neutral explanation of contractual exposure without unfairly judging vendor reliability.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <p className="font-semibold text-slate-800">Suggested Negotiation Action</p>
              <p className="mt-1 text-slate-500">
                Practical redline or clarification question to raise with the vendor before signing.
              </p>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

export default RisksPage;
