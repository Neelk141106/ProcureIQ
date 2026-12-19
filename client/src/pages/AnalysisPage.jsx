import { useState } from 'react';
import { Database, FileCheck2, FileUp, Loader2, Sparkles } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import DataTable from '../components/common/DataTable.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import Tabs from '../components/common/Tabs.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { fetchContractById, fetchContracts } from '../services/analysisService.js';
import ExtractionPage, { EXTRACTION_SECTIONS } from './ExtractionPage.jsx';
import UploadPage from './UploadPage.jsx';

function getConfidenceVariant(confidence) {
  if (confidence === 'high') return 'success';
  if (confidence === 'medium') return 'warning';
  if (confidence === 'low') return 'danger';
  return 'neutral';
}

function AnalysisPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { stagedContracts, analyzedContracts, upsertAnalyzedContract } = useWorkspace();
  const [evidenceContractId, setEvidenceContractId] = useState(null);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [savedNotice, setSavedNotice] = useState(null);

  const handleLoadSavedFromDb = async () => {
    setLoadingSaved(true);
    setSavedNotice(null);
    try {
      const listRes = await fetchContracts({ page: 1, limit: 20 });
      const summaries = Array.isArray(listRes?.contracts) ? listRes.contracts : [];
      if (summaries.length === 0) {
        setSavedNotice('No saved contracts were found in MongoDB yet.');
        return;
      }
      const details = await Promise.all(
        summaries.map((s) => fetchContractById(s.contractId))
      );
      let loadedCount = 0;
      for (const detail of details) {
        if (!detail?.success || !detail?.contractId) continue;
        upsertAnalyzedContract({
          localId: `db-${detail.contractId}`,
          contractId: detail.contractId,
          assignedVendor:
            detail.extraction?.vendorName?.value || detail.document?.originalName || 'Saved Contract',
          fileName: detail.document?.originalName || 'contract.pdf',
          fileSize: detail.document?.sizeBytes ?? 0,
          document: detail.document,
          ai: detail.ai,
          extraction: detail.extraction,
        });
        loadedCount += 1;
      }
      if (loadedCount > 0) {
        setSavedNotice(`Loaded ${loadedCount} saved contract(s) from MongoDB.`);
        setSearchParams({ tab: 'extract' }, { replace: true });
      }
    } catch (err) {
      setSavedNotice(err?.message || 'Unable to load saved contracts from MongoDB.');
    } finally {
      setLoadingSaved(false);
    }
  };

  const hasResults = analyzedContracts.length > 0;

  const tabs = [
    { key: 'upload', label: 'Upload Documents', step: '01', icon: FileUp },
    {
      key: 'extract',
      label: 'Extract Information',
      step: '02',
      icon: Sparkles,
      disabled: !hasResults,
      title: hasResults
        ? 'Inspect structured extracted contract fields'
        : 'Analyze at least one PDF contract first',
    },
    {
      key: 'evidence',
      label: 'Review Evidence',
      step: '03',
      icon: FileCheck2,
      disabled: !hasResults,
      title: hasResults
        ? 'Review source quotes, page references, and confidence indicators'
        : 'Analyze at least one PDF contract first',
    },
  ];

  const requestedTab = searchParams.get('tab');
  const activeTab =
    requestedTab === 'extract' && hasResults
      ? 'extract'
      : requestedTab === 'evidence' && hasResults
        ? 'evidence'
        : 'upload';

  const setTab = (key) => {
    if ((key === 'extract' || key === 'evidence') && !hasResults) return;
    setSearchParams({ tab: key }, { replace: true });
  };

  const activeEvidenceRecord =
    analyzedContracts.find((item) => item.contractId === evidenceContractId) ??
    analyzedContracts[0] ??
    null;

  const evidenceRows = EXTRACTION_SECTIONS.flatMap((section) =>
    section.fields.map(({ key, label }) => {
      const fieldData = activeEvidenceRecord?.extraction?.[key];
      const rawVal = fieldData?.value;
      const value =
        rawVal === null || rawVal === undefined || (typeof rawVal === 'string' && rawVal.trim() === '')
          ? null
          : String(rawVal);

      return {
        id: `${section.group}-${key}`,
        group: section.group,
        field: label,
        value,
        quote: fieldData?.quote ?? null,
        page: fieldData?.page ?? null,
        confidence: fieldData?.confidence ?? null,
      };
    })
  );

  const evidenceColumns = [
    {
      key: 'field',
      label: 'Extracted Field',
      render: (row) => (
        <div>
          <p className="font-medium text-[#F5F5F5]">{row.field}</p>
          <p className="text-[11px] text-[#686872]">{row.group}</p>
        </div>
      ),
    },
    {
      key: 'value',
      label: 'Extracted Value',
      render: (row) =>
        row.value ? (
          <span className="font-medium text-[#F5F5F5]">{row.value}</span>
        ) : (
          <span className="text-[#686872] italic">Not found</span>
        ),
    },
    {
      key: 'clause',
      label: 'Source Clause',
      render: (row) =>
        row.quote ? (
          <span className="block max-w-sm text-[11px] leading-relaxed text-[#9999A1]">
            &ldquo;{row.quote}&rdquo;
          </span>
        ) : (
          <span className="text-[#686872] italic">Not available</span>
        ),
    },
    {
      key: 'page',
      label: 'Page Reference',
      render: (row) => (
        <span className="text-[#9999A1]">
          {row.page !== null ? `Page ${row.page}` : '—'}
        </span>
      ),
    },
    {
      key: 'confidence',
      label: 'Confidence',
      align: 'right',
      render: (row) => (
        <Badge variant={getConfidenceVariant(row.confidence)}>
          {row.confidence ? row.confidence : '—'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analyze Contracts"
        description="Unified three-step contract workflow: upload multi-vendor PDFs, extract structured clauses with Google Gemini, and verify source evidence with page references."
        badge={
          <Badge variant={hasResults ? 'success' : stagedContracts.length > 0 ? 'purple' : 'neutral'}>
            {hasResults
              ? `${analyzedContracts.length} Analyzed`
              : stagedContracts.length > 0
                ? `${stagedContracts.length} PDF${stagedContracts.length === 1 ? '' : 's'} Staged`
                : 'No PDFs Staged'}
          </Badge>
        }
        actions={
          <button
            type="button"
            onClick={handleLoadSavedFromDb}
            disabled={loadingSaved}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50 disabled:opacity-50"
          >
            {loadingSaved ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#8B5CF6]" aria-hidden="true" />
            ) : (
              <Database className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
            )}
            {loadingSaved ? 'Loading…' : 'Load Saved from DB'}
          </button>
        }
      />

      {savedNotice && (
        <div
          role="status"
          className="rounded-xl border border-[#29292D] bg-[#171719] px-4 py-2.5 text-xs text-[#9999A1]"
        >
          {savedNotice}
        </div>
      )}

      <Tabs items={tabs} activeKey={activeTab} onChange={setTab} />

      {activeTab === 'upload' && (
        <UploadPage
          embedded
          onGoToExtract={() => setTab('extract')}
          onGoToEvidence={() => setTab('evidence')}
        />
      )}

      {activeTab === 'extract' && (
        <ExtractionPage embedded onGoToUpload={() => setTab('upload')} />
      )}

      {activeTab === 'evidence' && (
        <SectionCard
          title="Evidence Review Matrix"
          description="Every extracted field is linked back to its verbatim source clause, document page reference, and confidence indicator."
          actions={
            analyzedContracts.length > 1 ? (
              <div className="flex items-center gap-2">
                <label htmlFor="evidence-contract-select" className="sr-only">
                  Select analyzed contract
                </label>
                <select
                  id="evidence-contract-select"
                  value={activeEvidenceRecord?.contractId ?? ''}
                  onChange={(e) => setEvidenceContractId(e.target.value)}
                  className="rounded-lg border border-[#29292D] bg-[#101012] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
                >
                  {analyzedContracts.map((record) => (
                    <option key={record.contractId} value={record.contractId}>
                      {record.assignedVendor || record.fileName} — {record.fileName}
                    </option>
                  ))}
                </select>
              </div>
            ) : activeEvidenceRecord ? (
              <Badge variant="success">
                {activeEvidenceRecord.assignedVendor || activeEvidenceRecord.fileName}
              </Badge>
            ) : (
              <Badge variant="neutral">Pending</Badge>
            )
          }
          contentClassName="p-0"
        >
          <DataTable
            columns={evidenceColumns}
            rows={evidenceRows}
            minWidthClassName="min-w-[820px]"
            emptyState={
              <EmptyState
                icon={FileCheck2}
                title="No evidence available yet"
                description="Upload and analyze vendor contracts to verify clause-level evidence."
              />
            }
          />
        </SectionCard>
      )}
    </div>
  );
}

export default AnalysisPage;
