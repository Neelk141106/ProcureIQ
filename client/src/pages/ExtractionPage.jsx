import { useState } from 'react';
import { FileSearch, FileText, FileUp, Info, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { formatFileSize } from '../utils/formatters.js';

export const EXTRACTION_SECTIONS = [
  {
    group: 'Vendor Details',
    fields: ['Vendor name', 'Contract title', 'Procurement category'],
  },
  {
    group: 'Pricing & Payment Terms',
    fields: ['Total contract price', 'Payment terms', 'Advance payment', 'Additional charges'],
  },
  {
    group: 'Delivery Conditions',
    fields: ['Delivery timeline', 'Delivery conditions', 'Installation requirements'],
  },
  {
    group: 'Warranty & Maintenance',
    fields: ['Warranty period', 'Maintenance coverage', 'Service conditions'],
  },
  {
    group: 'Risk & Legal Clauses',
    fields: ['Cancellation penalties', 'Liability', 'Termination clauses', 'Renewal terms'],
  },
];

function ExtractionPage({ embedded = false, onGoToUpload }) {
  const { stagedContracts } = useWorkspace();
  const [selectedId, setSelectedId] = useState(stagedContracts[0]?.id ?? null);

  const activeDoc =
    stagedContracts.find((doc) => doc.id === selectedId) ?? stagedContracts[0] ?? null;

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title="Clause Extraction"
          description="Structured contract intelligence workspace displaying document navigation, preview area, and extracted fields with source page, clause excerpt, and confidence slots."
          badge={<Badge variant="neutral">Awaiting Gemini API</Badge>}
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

      <div className="flex items-start gap-2.5 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-4 py-3 text-xs text-[#F5F5F5]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
        <p className="leading-relaxed text-[#9999A1]">
          No extracted contract values are displayed yet. Once the Express PDF parser
          and Google Gemini extraction service are connected, each field below will
          populate with its verified value, page reference, source clause, and confidence indicator.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Panel 1: Document Navigation */}
        <SectionCard
          title="Documents"
          description="Staged or uploaded contracts"
          className="xl:col-span-3"
          contentClassName="p-3"
        >
          {stagedContracts.length === 0 ? (
            <EmptyState
              compact
              icon={FileText}
              title="No documents"
              description="Stage PDFs in Step 1 to inspect them here."
              action={
                onGoToUpload ? (
                  <button
                    type="button"
                    onClick={onGoToUpload}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
                  >
                    Upload PDFs
                  </button>
                ) : (
                  <Link
                    to="/analysis?tab=upload"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
                  >
                    Upload PDFs
                  </Link>
                )
              }
            />
          ) : (
            <ul className="space-y-1.5">
              {stagedContracts.map((doc) => {
                const isSelected = activeDoc?.id === doc.id;
                return (
                  <li key={doc.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(doc.id)}
                      className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#8B5CF6]/40 bg-[#8B5CF6]/14 text-[#F5F5F5]'
                          : 'border-transparent bg-[#101012] text-[#9999A1] hover:border-[#29292D] hover:bg-[#1D1D20] hover:text-[#F5F5F5]'
                      }`}
                    >
                      <FileText
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isSelected ? 'text-[#A78BFA]' : 'text-[#686872]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold">
                          {doc.fileName}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-[#686872]">
                          {doc.vendorName.trim() || 'Unassigned vendor'} &middot;{' '}
                          {formatFileSize(doc.fileSize)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </SectionCard>

        {/* Panel 2: Document Preview */}
        <SectionCard
          title={activeDoc ? activeDoc.fileName : 'Document Preview'}
          description={
            activeDoc
              ? `Vendor: ${activeDoc.vendorName.trim() || 'Unassigned'} · Staged locally`
              : 'PDF viewer area'
          }
          className="xl:col-span-4"
        >
          <EmptyState
            icon={FileSearch}
            title={
              activeDoc
                ? 'Document preview awaiting extraction pipeline'
                : 'Select a contract to preview'
            }
            description={
              activeDoc
                ? 'Server-side PDF text extraction and page-linked highlighting will render here once the backend service is integrated.'
                : 'Once contracts are uploaded and processed, original document pages and highlighted source excerpts will appear here.'
            }
          />
        </SectionCard>

        {/* Panel 3: Extracted Fields Schema */}
        <SectionCard
          title="Extracted Information"
          description="Target schema with page, clause excerpt, and confidence slots."
          actions={<Badge variant="neutral">Not Extracted</Badge>}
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
                {section.fields.map((field) => (
                  <div
                    key={field}
                    className="rounded-lg border border-[#29292D] bg-[#101012] p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#F5F5F5]">
                        {field}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="rounded border border-[#29292D] bg-[#1D1D20] px-1.5 py-0.5 text-[#9999A1]">
                          Page: —
                        </span>
                        <span className="rounded border border-[#29292D] bg-[#1D1D20] px-1.5 py-0.5 text-[#9999A1]">
                          Confidence: —
                        </span>
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs text-[#686872] italic">
                      Extracted value pending AI processing
                    </p>
                    <p className="mt-1 text-[11px] text-[#686872]">
                      Source clause: Not available until backend extraction runs.
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </SectionCard>
      </div>
    </div>
  );
}

export default ExtractionPage;
