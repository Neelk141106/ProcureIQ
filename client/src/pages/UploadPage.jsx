import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  FileUp,
  Info,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import PdfDropzone from '../components/upload/PdfDropzone.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { formatFileSize } from '../utils/formatters.js';

const MAX_FILE_SIZE_MB = 25;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

function isPdfFile(file) {
  return (
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  );
}

function UploadPage({ embedded = false, onGoToExtract }) {
  const {
    stagedContracts,
    addStagedContracts,
    updateStagedContractVendor,
    removeStagedContract,
    clearStagedContracts,
  } = useWorkspace();

  const [analysisName, setAnalysisName] = useState('');
  const [category, setCategory] = useState('');
  const [validationMessages, setValidationMessages] = useState([]);
  const [analysisNotice, setAnalysisNotice] = useState(null);

  const handleFilesSelected = (files) => {
    const errors = [];
    const accepted = [];
    const existingKeys = new Set(
      stagedContracts.map((item) => `${item.fileName}::${item.fileSize}`)
    );

    files.forEach((file) => {
      if (!isPdfFile(file)) {
        errors.push(`"${file.name}" was skipped — only PDF files are supported.`);
        return;
      }
      if (file.size === 0) {
        errors.push(`"${file.name}" was skipped — file appears to be empty.`);
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        errors.push(
          `"${file.name}" exceeds the ${MAX_FILE_SIZE_MB} MB staging limit (${formatFileSize(file.size)}).`
        );
        return;
      }
      const key = `${file.name}::${file.size}`;
      if (existingKeys.has(key)) {
        errors.push(`"${file.name}" is already in your staging list.`);
        return;
      }
      existingKeys.add(key);

      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        fileName: file.name,
        fileSize: file.size,
        vendorName: '',
        addedAt: new Date().toISOString(),
        status: 'Staged locally',
      });
    });

    setValidationMessages(errors);
    setAnalysisNotice(null);
    if (accepted.length > 0) {
      addStagedContracts(accepted);
    }
  };

  const assignedCount = stagedContracts.filter((c) => c.vendorName.trim().length > 0).length;
  const totalCount = stagedContracts.length;
  const readinessPct =
    totalCount > 0 ? Math.round((assignedCount / totalCount) * 100) : 0;

  const vendorGroups = useMemo(() => {
    const map = new Map();
    stagedContracts.forEach((item) => {
      const label = item.vendorName.trim() || 'Unassigned Vendor';
      if (!map.has(label)) {
        map.set(label, []);
      }
      map.get(label).push(item);
    });
    return Array.from(map.entries());
  }, [stagedContracts]);

  const handleStartAnalysis = () => {
    if (stagedContracts.length === 0) {
      setAnalysisNotice({
        type: 'error',
        title: 'Add at least one PDF contract first',
        message: 'Select one or more vendor PDF contracts before starting an analysis.',
      });
      return;
    }

    const unassigned = stagedContracts.filter((item) => !item.vendorName.trim());
    if (unassigned.length > 0) {
      setAnalysisNotice({
        type: 'error',
        title: 'Assign vendor names to all documents',
        message: `${unassigned.length} document${unassigned.length === 1 ? ' is' : 's are'} missing a vendor label. Assign each PDF to its vendor so documents can be grouped accurately.`,
      });
      return;
    }

    setAnalysisNotice({
      type: 'info',
      title: 'Local validation passed — backend processing not connected yet',
      message: `${stagedContracts.length} PDF contract${stagedContracts.length === 1 ? '' : 's'} across ${vendorGroups.length} vendor${vendorGroups.length === 1 ? '' : 's'} are validated and staged locally in your browser. No files were uploaded to a server and no AI extraction has run.`,
    });
  };

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title="Upload Contracts"
          description="Stage multiple vendor procurement PDFs, validate file types locally, and assign each document to its corresponding vendor."
          badge={<Badge variant="purple">PDF Only (MVP)</Badge>}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SectionCard
            title="Analysis Details"
            description="Optional context for organizing this batch of vendor documents."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="analysis-name"
                  className="mb-1.5 block text-xs font-medium text-[#9999A1]"
                >
                  Analysis Name
                </label>
                <input
                  id="analysis-name"
                  type="text"
                  value={analysisName}
                  onChange={(e) => setAnalysisName(e.target.value)}
                  placeholder="e.g., Annual IT Hardware Tender"
                  className="w-full rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2 text-sm text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
                />
              </div>
              <div>
                <label
                  htmlFor="procurement-category"
                  className="mb-1.5 block text-xs font-medium text-[#9999A1]"
                >
                  Procurement Category
                </label>
                <input
                  id="procurement-category"
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g., Hardware, SaaS, Facilities"
                  className="w-full rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2 text-sm text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Select Vendor Contract PDFs"
            description="Files stay strictly inside your browser session until Express backend upload is wired."
          >
            <PdfDropzone
              onFilesSelected={handleFilesSelected}
              maxSizeMb={MAX_FILE_SIZE_MB}
            />

            {validationMessages.length > 0 && (
              <div
                role="alert"
                className="mt-4 space-y-1.5 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-3.5 text-xs text-[#FBBF24]"
              >
                <p className="flex items-center gap-1.5 font-semibold">
                  <AlertCircle className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                  Some files could not be added
                </p>
                <ul className="list-disc space-y-1 pl-5 text-[#F5F5F5]/90">
                  {validationMessages.map((msg) => (
                    <li key={msg}>{msg}</li>
                  ))}
                </ul>
              </div>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard
            title="Staging Readiness"
            description="Tracks vendor assignment before submitting to the backend pipeline."
          >
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#9999A1]">
                    Vendor labels assigned
                  </span>
                  <span className="font-semibold text-[#F5F5F5]">
                    {assignedCount}/{totalCount}
                  </span>
                </div>
                <div
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#101012]"
                  role="progressbar"
                  aria-valuenow={readinessPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Vendor assignment progress"
                >
                  <div
                    className={`h-full transition-all duration-200 ${
                      readinessPct === 100 && totalCount > 0
                        ? 'bg-[#10B981]'
                        : 'bg-[#8B5CF6]'
                    }`}
                    style={{ width: `${readinessPct}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-[#686872]">
                  {totalCount === 0
                    ? 'No files staged yet.'
                    : readinessPct === 100
                      ? 'All staged PDFs are assigned to a vendor.'
                      : 'Assign a vendor name to every PDF to complete staging.'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleStartAnalysis}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B]"
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
                Start Analysis
              </button>

              {analysisNotice && (
                <div
                  role="status"
                  className={`rounded-xl border p-3.5 text-xs ${
                    analysisNotice.type === 'error'
                      ? 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#F87171]'
                      : 'border-[#8B5CF6]/35 bg-[#8B5CF6]/12 text-[#F5F5F5]'
                  }`}
                >
                  <p className="flex items-center gap-1.5 font-semibold">
                    {analysisNotice.type === 'error' ? (
                      <AlertCircle className="h-4 w-4 text-[#EF4444]" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                    )}
                    {analysisNotice.title}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#9999A1]">
                    {analysisNotice.message}
                  </p>
                  {analysisNotice.type === 'info' && (
                    onGoToExtract ? (
                      <button
                        type="button"
                        onClick={onGoToExtract}
                        className="mt-2 inline-block font-semibold text-[#A78BFA] underline underline-offset-2 hover:text-[#F5F5F5]"
                      >
                        Proceed to Step 2: Extract Information
                      </button>
                    ) : (
                      <Link
                        to="/analysis?tab=extract"
                        className="mt-2 inline-block font-semibold text-[#A78BFA] underline underline-offset-2 hover:text-[#F5F5F5]"
                      >
                        Proceed to Step 2: Extract Information
                      </Link>
                    )
                  )}
                </div>
              )}
            </div>
          </SectionCard>

          <SectionCard title="Upload Guidelines">
            <ul className="space-y-2.5 text-xs leading-relaxed text-[#9999A1]">
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                Upload readable text-based PDFs where possible for accurate extraction once Gemini is connected.
              </li>
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                Use the exact same vendor name across multiple files (e.g., MSA + pricing annexure) to group them together.
              </li>
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                Avoid uploading API keys or unrelated sensitive records.
              </li>
            </ul>
          </SectionCard>
        </div>
      </div>

      <SectionCard
        title={`Staged Documents (${stagedContracts.length})`}
        description="Assign each uploaded PDF to a vendor. Files are held locally in browser memory."
        actions={
          stagedContracts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearStagedContracts();
                setAnalysisNotice(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#29292D] bg-[#1D1D20] px-2.5 py-1.5 text-xs font-medium text-[#9999A1] transition-colors hover:border-[#EF4444]/40 hover:bg-[#EF4444]/12 hover:text-[#F87171]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear all
            </button>
          )
        }
      >
        {stagedContracts.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No contracts staged yet"
            description="Drop vendor PDF contracts above to preview filename validation, file sizes, vendor grouping, and staging readiness."
          />
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#29292D] text-[11px] font-semibold tracking-wide text-[#9999A1] uppercase">
                    <th className="py-2.5 pr-4">Document</th>
                    <th className="px-4 py-2.5">Vendor Name</th>
                    <th className="px-4 py-2.5">Size</th>
                    <th className="px-4 py-2.5">Stage Status</th>
                    <th className="py-2.5 pl-4 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#29292D]">
                  {stagedContracts.map((item) => (
                    <tr key={item.id} className="hover:bg-[#1D1D20]/50">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#8B5CF6]/25 bg-[#8B5CF6]/12 text-[#A78BFA]">
                            <FileText className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="max-w-[240px] truncate text-xs font-medium text-[#F5F5F5]">
                            {item.fileName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <label htmlFor={`vendor-${item.id}`} className="sr-only">
                          Vendor name for {item.fileName}
                        </label>
                        <input
                          id={`vendor-${item.id}`}
                          type="text"
                          value={item.vendorName}
                          onChange={(e) =>
                            updateStagedContractVendor(item.id, e.target.value)
                          }
                          placeholder="Enter vendor name"
                          className="w-full max-w-[220px] rounded-lg border border-[#29292D] bg-[#101012] px-2.5 py-1.5 text-xs text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
                        />
                      </td>
                      <td className="px-4 py-3 text-xs text-[#9999A1]">
                        {formatFileSize(item.fileSize)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={item.vendorName.trim() ? 'purple' : 'warning'}>
                          {item.vendorName.trim() ? 'Ready (local)' : 'Needs vendor'}
                        </Badge>
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => removeStagedContract(item.id)}
                          aria-label={`Remove ${item.fileName}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#686872] transition-colors hover:bg-[#EF4444]/12 hover:text-[#F87171]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {vendorGroups.length > 0 && (
              <div className="border-t border-[#29292D] pt-4">
                <p className="mb-2.5 text-xs font-semibold text-[#9999A1]">
                  Vendor Grouping Preview
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {vendorGroups.map(([vendor, docs]) => (
                    <div
                      key={vendor}
                      className="rounded-lg border border-[#29292D] bg-[#101012] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-[#F5F5F5]">
                          {vendor}
                        </span>
                        <Badge variant={vendor === 'Unassigned Vendor' ? 'warning' : 'neutral'}>
                          {docs.length} PDF{docs.length === 1 ? '' : 's'}
                        </Badge>
                      </div>
                      <ul className="mt-2 space-y-1 text-[11px] text-[#9999A1]">
                        {docs.map((doc) => (
                          <li key={doc.id} className="truncate">
                            &bull; {doc.fileName}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

export default UploadPage;
