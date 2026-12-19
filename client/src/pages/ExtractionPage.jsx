import { useState } from 'react';
import {
  AlertTriangle,
  FileSearch,
  FileText,
  FileUp,
  Info,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { formatFileSize, formatShortDate } from '../utils/formatters.js';

export const EXTRACTION_SECTIONS = [
  {
    group: 'Vendor Details',
    fields: [
      { key: 'vendorName', label: 'Vendor name' },
      { key: 'contractTitle', label: 'Contract title' },
      { key: 'productOrServiceDescription', label: 'Product / service description' },
    ],
  },
  {
    group: 'Pricing & Payment Terms',
    fields: [
      { key: 'totalContractValue', label: 'Total contract value' },
      { key: 'currency', label: 'Currency' },
      { key: 'unitPrice', label: 'Unit price' },
      { key: 'quantity', label: 'Quantity' },
      { key: 'paymentTerms', label: 'Payment terms' },
    ],
  },
  {
    group: 'Delivery & Duration',
    fields: [
      { key: 'deliveryTimeline', label: 'Delivery timeline' },
      { key: 'contractDuration', label: 'Contract duration' },
    ],
  },
  {
    group: 'Warranty & Support',
    fields: [
      { key: 'warrantyPeriod', label: 'Warranty period' },
      { key: 'maintenanceSupportTerms', label: 'Maintenance / support terms' },
    ],
  },
  {
    group: 'Risk & Legal Clauses',
    fields: [
      { key: 'cancellationTerms', label: 'Cancellation terms' },
      { key: 'penalties', label: 'Penalties' },
      { key: 'performanceSecurity', label: 'Performance security' },
    ],
  },
];

function getConfidenceVariant(confidence) {
  if (confidence === 'high') return 'success';
  if (confidence === 'medium') return 'warning';
  if (confidence === 'low') return 'danger';
  return 'neutral';
}

function getSeverityVariant(severity) {
  if (severity === 'high') return 'danger';
  if (severity === 'medium') return 'warning';
  if (severity === 'low') return 'success';
  return 'neutral';
}

function formatFieldValue(fieldData) {
  const val = fieldData?.value;
  if (val === null || val === undefined || (typeof val === 'string' && val.trim() === '')) {
    return null;
  }
  return String(val);
}

function ExtractionPage({ embedded = false, onGoToUpload }) {
  const { analyzedContracts } = useWorkspace();
  const [selectedId, setSelectedId] = useState(
    analyzedContracts[0]?.contractId ?? null
  );

  const activeRecord =
    analyzedContracts.find((item) => item.contractId === selectedId) ??
    analyzedContracts[0] ??
    null;

  const risks = Array.isArray(activeRecord?.extraction?.importantRisks)
    ? activeRecord.extraction.importantRisks
    : [];

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title="Clause Extraction"
          description="Structured contract fields extracted by Google Gemini with verbatim source quotes, page references, and confidence indicators."
          badge={
            <Badge variant={activeRecord ? 'success' : 'neutral'}>
              {activeRecord ? `${analyzedContracts.length} Analyzed` : 'No Results Yet'}
            </Badge>
          }
          actions={
            <Link
              to="/analysis?tab=upload"
              className="inline-flex items-center gap-2 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50"
            >
              <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
              Manage PDFs
            </Link>
          }
        />
      )}

      {!activeRecord ? (
        <EmptyState
          icon={FileSearch}
          title="No analyzed contracts yet"
          description="Upload and analyze at least one procurement PDF in Step 1 to inspect structured contract extraction results."
          action={
            onGoToUpload ? (
              <button
                type="button"
                onClick={onGoToUpload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
              >
                Go to Upload Documents
              </button>
            ) : (
              <Link
                to="/analysis?tab=upload"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
              >
                Go to Upload Documents
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="flex items-start gap-2.5 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-4 py-3 text-xs text-[#F5F5F5]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
            <p className="leading-relaxed text-[#9999A1]">
              Showing real extracted data returned by{' '}
              <strong className="text-[#F5F5F5]">
                {activeRecord.ai?.provider || 'Google Gemini'} (
                {activeRecord.ai?.model || 'unknown model'})
              </strong>
              . Missing values are displayed strictly as &ldquo;Not found&rdquo;.
            </p>
          </div>

          <div className="grid gap-5 xl:grid-cols-12">
            {/* Panel 1: Analyzed Documents List */}
            <SectionCard
              title="Analyzed Documents"
              description="Select a contract to inspect"
              className="xl:col-span-3"
              contentClassName="p-3"
            >
              <ul className="space-y-1.5">
                {analyzedContracts.map((record) => {
                  const isSelected = activeRecord.contractId === record.contractId;
                  return (
                    <li key={record.contractId}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(record.contractId)}
                        className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${isSelected
                          ? 'border-[#8B5CF6]/40 bg-[#8B5CF6]/14 text-[#F5F5F5]'
                          : 'border-transparent bg-[#101012] text-[#9999A1] hover:border-[#29292D] hover:bg-[#1D1D20] hover:text-[#F5F5F5]'
                          }`}
                      >
                        <FileText
                          className={`mt-0.5 h-4 w-4 shrink-0 ${isSelected ? 'text-[#A78BFA]' : 'text-[#686872]'
                            }`}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold">
                            {record.assignedVendor || record.fileName}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] text-[#686872]">
                            {record.fileName}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </SectionCard>

            {/* Panel 2: Document & AI Metadata */}
            <SectionCard
              title={activeRecord.fileName}
              description={`Assigned vendor: ${activeRecord.assignedVendor || 'Unassigned'}`}
              className="xl:col-span-4"
            >
              <div className="space-y-4">
                <div className="rounded-xl border border-[#29292D] bg-[#101012] p-4 text-xs">
                  <p className="font-semibold text-[#F5F5F5]">Document Metadata</p>
                  <dl className="mt-3 space-y-2">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#686872]">Contract ID</dt>
                      <dd className="truncate font-mono text-[11px] text-[#A78BFA]">
                        {activeRecord.contractId}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#686872]">Document Type</dt>
                      <dd className="text-[#F5F5F5] capitalize">
                        {activeRecord.extraction?.documentType
                          ? activeRecord.extraction.documentType.replace(/_/g, ' ')
                          : 'Unclassified'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#686872]">File Size</dt>
                      <dd className="text-[#F5F5F5]">
                        {formatFileSize(activeRecord.document?.sizeBytes ?? activeRecord.fileSize)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#686872]">Total Pages</dt>
                      <dd className="text-[#F5F5F5]">
                        {activeRecord.document?.pageCount ?? '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#686872]">Pages Extracted</dt>
                      <dd className="text-[#F5F5F5]">
                        {activeRecord.document?.pagesExtracted ?? '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#686872]">Characters Read</dt>
                      <dd className="text-[#F5F5F5]">
                        {typeof activeRecord.document?.characterCount === 'number'
                          ? activeRecord.document.characterCount.toLocaleString()
                          : '—'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#686872]">Text Truncated</dt>
                      <dd className="text-[#F5F5F5]">
                        {activeRecord.document?.textTruncated ? 'Yes' : 'No'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#686872]">Analyzed At</dt>
                      <dd className="text-[#F5F5F5]">
                        {formatShortDate(activeRecord.ai?.analyzedAt)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Extracted Risks */}
                <div className="rounded-xl border border-[#29292D] bg-[#101012] p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 font-semibold text-[#F5F5F5]">
                      <AlertTriangle className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                      Extracted Risks ({risks.length})
                    </p>
                  </div>
                  {risks.length === 0 ? (
                    <p className="mt-2 text-[#686872] italic">
                      No explicit risks flagged in this extraction response.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2.5">
                      {risks.map((risk, idx) => (
                        <li
                          key={`${risk.category}-${idx}`}
                          className="rounded-lg border border-[#29292D] bg-[#171719] p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="font-semibold text-[#F5F5F5]">
                              {risk.category || 'General'}
                            </span>
                            <Badge variant={getSeverityVariant(risk.severity)}>
                              {risk.severity || 'medium'}
                            </Badge>
                          </div>
                          <p className="mt-1.5 leading-relaxed text-[#9999A1]">
                            {risk.description}
                          </p>
                          {(risk.quote || risk.page) && (
                            <p className="mt-1.5 text-[11px] text-[#686872]">
                              {risk.page ? `Page ${risk.page}` : 'Page —'}
                              {risk.quote ? ` · "${risk.quote}"` : ''}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </SectionCard>

            {/* Panel 3: Extracted Fields */}
            <SectionCard
              title="Extracted Information"
              description="Values, verbatim quotes, page references, and confidence indicators."
              actions={<Badge variant="success">Gemini Extracted</Badge>}
              className="xl:col-span-5"
              contentClassName="divide-y divide-[#29292D] p-0"
            >
              {EXTRACTION_SECTIONS.map((section) => (
                <div key={section.group} className="p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                    <h3 className="text-[11px] font-semibold tracking-wider text-[#F5F5F5] uppercase">
                      {section.group}
                    </h3>
                  </div>
                  <div className="space-y-2.5">
                    {section.fields.map(({ key, label }) => {
                      const fieldData = activeRecord.extraction?.[key];
                      const value = formatFieldValue(fieldData);
                      const page = fieldData?.page ?? null;
                      const confidence = fieldData?.confidence ?? null;
                      const quote = fieldData?.quote ?? null;

                      return (
                        <div
                          key={key}
                          className="rounded-lg border border-[#29292D] bg-[#101012] p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#F5F5F5]">
                              {label}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                              <span className="rounded border border-[#29292D] bg-[#1D1D20] px-1.5 py-0.5 text-[#9999A1]">
                                Page: {page ?? '—'}
                              </span>
                              <Badge variant={getConfidenceVariant(confidence)}>
                                {confidence ? `${confidence}` : '—'}
                              </Badge>
                            </div>
                          </div>

                          <p
                            className={`mt-1.5 text-xs ${value
                              ? 'font-medium text-[#F5F5F5]'
                              : 'text-[#686872] italic'
                              }`}
                          >
                            {value ?? 'Not found'}
                          </p>

                          <p className="mt-1 text-[11px] leading-relaxed text-[#686872]">
                            {quote ? `Source: "${quote}"` : 'Source clause: Not available'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </SectionCard>
          </div>
        </>
      )}
    </div>
  );
}

export default ExtractionPage;
