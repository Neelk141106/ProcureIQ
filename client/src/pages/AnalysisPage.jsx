import { FileCheck2, FileUp, Sparkles } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import DataTable from '../components/common/DataTable.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import Tabs from '../components/common/Tabs.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import ExtractionPage, { EXTRACTION_SECTIONS } from './ExtractionPage.jsx';
import UploadPage from './UploadPage.jsx';

const ANALYSIS_TABS = [
  { key: 'upload', label: 'Upload Documents', step: '01', icon: FileUp },
  { key: 'extract', label: 'Extract Information', step: '02', icon: Sparkles },
  { key: 'evidence', label: 'Review Evidence', step: '03', icon: FileCheck2 },
];

const EVIDENCE_COLUMNS = [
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
    key: 'clause',
    label: 'Source Clause',
    render: () => <span className="text-[#686872] italic">Awaiting extraction</span>,
  },
  {
    key: 'page',
    label: 'Page Reference',
    render: () => <span className="text-[#686872]">—</span>,
  },
  {
    key: 'confidence',
    label: 'Confidence Indicator',
    align: 'right',
    render: () => <Badge variant="neutral">Pending</Badge>,
  },
];

function AnalysisPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { stagedContracts } = useWorkspace();

  const requestedTab = searchParams.get('tab');
  const activeTab = ANALYSIS_TABS.some((t) => t.key === requestedTab)
    ? requestedTab
    : 'upload';

  const setTab = (key) => {
    setSearchParams({ tab: key }, { replace: true });
  };

  const schemaRows = EXTRACTION_SECTIONS.flatMap((section) =>
    section.fields.map((field) => ({
      id: `${section.group}-${field}`,
      group: section.group,
      field,
    }))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analyze Contracts"
        description="Unified three-step contract workflow: upload multi-vendor PDFs, extract structured clauses, and verify source evidence with page references."
        badge={
          <Badge variant={stagedContracts.length > 0 ? 'purple' : 'neutral'}>
            {stagedContracts.length > 0
              ? `${stagedContracts.length} PDF${stagedContracts.length === 1 ? '' : 's'} Staged`
              : 'No PDFs Staged'}
          </Badge>
        }
      />

      <Tabs items={ANALYSIS_TABS} activeKey={activeTab} onChange={setTab} />

      {activeTab === 'upload' && (
        <UploadPage embedded onGoToExtract={() => setTab('extract')} />
      )}

      {activeTab === 'extract' && (
        <ExtractionPage embedded onGoToUpload={() => setTab('upload')} />
      )}

      {activeTab === 'evidence' && (
        <SectionCard
          title="Evidence Review Matrix"
          description="Every extracted field is linked back to its verbatim source clause, document page reference, and confidence indicator."
          actions={<Badge variant="neutral">Gemini Extraction Pending</Badge>}
          contentClassName="p-0"
        >
          <DataTable
            columns={EVIDENCE_COLUMNS}
            rows={schemaRows}
            emptyState={
              <EmptyState
                icon={FileCheck2}
                title="No evidence available yet"
                description="Upload and extract vendor contracts to verify clause-level evidence."
              />
            }
          />
        </SectionCard>
      )}
    </div>
  );
}

export default AnalysisPage;
