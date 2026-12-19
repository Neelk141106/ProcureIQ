import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  Info,
  Loader2,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import PdfDropzone from '../components/upload/PdfDropzone.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { analyzeContractFile } from '../services/analysisService.js';
import { formatFileSize } from '../utils/formatters.js';

const MAX_FILE_SIZE_MB = 15;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_PDF_MIMES = new Set(['application/pdf', 'application/x-pdf', '']);

function isPdfFile(file) {
  const hasPdfExt = file.name.toLowerCase().endsWith('.pdf');
  const mime = (file.type || '').toLowerCase();
  return hasPdfExt && ALLOWED_PDF_MIMES.has(mime);
}

function getFieldValue(extraction, key) {
  const val = extraction?.[key]?.value;
  if (val === null || val === undefined || (typeof val === 'string' && val.trim() === '')) {
    return 'Not found';
  }
  return String(val);
}

function renderStatusBadge(item) {
  if (item.status === 'uploading') {
    return (
      <Badge variant="purple">
        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
        Uploading {item.uploadProgress || 0}%
      </Badge>
    );
  }
  if (item.status === 'analyzing') {
    return (
      <Badge variant="purple">
        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
        Analyzing…
      </Badge>
    );
  }
  if (item.status === 'completed') {
    return (
      <Badge variant="success">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        Analyzed
      </Badge>
    );
  }
  if (item.status === 'error') {
    return (
      <Badge variant="danger">
        <AlertCircle className="h-3 w-3" aria-hidden="true" />
        Failed
      </Badge>
    );
  }
  if (!item.vendorName.trim()) {
    return <Badge variant="warning">Needs vendor</Badge>;
  }
  return <Badge variant="neutral">Ready</Badge>;
}

function UploadPage({ embedded = false, onGoToExtract, onGoToEvidence }) {
  const {
    stagedContracts,
    addStagedContracts,
    updateStagedContract,
    updateStagedContractVendor,
    removeStagedContract,
    clearStagedContracts,
    analyzedContracts,
    upsertAnalyzedContract,
    isAnalyzing,
    setIsAnalyzing,
  } = useWorkspace();

  const [analysisName, setAnalysisName] = useState('');
  const [category, setCategory] = useState('');
  const [validationMessages, setValidationMessages] = useState([]);
  const [analysisNotice, setAnalysisNotice] = useState(null);

  const handleFilesSelected = (files) => {
    if (isAnalyzing) return;

    const errors = [];
    const accepted = [];
    const existingKeys = new Set(
      stagedContracts.map((item) => `${item.fileName}::${item.fileSize}`)
    );

    files.forEach((file) => {
      if (!isPdfFile(file)) {
        errors.push(`"${file.name}" was skipped — only valid PDF files are supported.`);
        return;
      }
      if (file.size === 0) {
        errors.push(`"${file.name}" was skipped — file appears to be empty.`);
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        errors.push(
          `"${file.name}" exceeds the ${MAX_FILE_SIZE_MB} MB backend limit (${formatFileSize(file.size)}).`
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
        status: 'ready',
        uploadProgress: 0,
        error: null,
        errorCode: null,
        contractId: null,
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
  const completedCount = stagedContracts.filter((c) => c.status === 'completed').length;
  const pendingItems = stagedContracts.filter((c) => c.status !== 'completed');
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

  const handleStartAnalysis = async () => {
    if (isAnalyzing) return;

    if (stagedContracts.length === 0) {
      setAnalysisNotice({
        type: 'error',
        title: 'Add at least one PDF contract first',
        message: 'Select one or more vendor PDF contracts before starting analysis.',
      });
      return;
    }

    const unassigned = stagedContracts.filter((item) => !item.vendorName.trim());
    if (unassigned.length > 0) {
      setAnalysisNotice({
        type: 'error',
        title: 'Assign vendor names to all documents',
        message: `${unassigned.length} document${unassigned.length === 1 ? ' is' : 's are'} missing a vendor label. Assign each PDF to its vendor before submitting.`,
      });
      return;
    }

    if (pendingItems.length === 0) {
      setAnalysisNotice({
        type: 'success',
        title: 'All staged contracts are already analyzed',
        message: `${completedCount} contract${completedCount === 1 ? '' : 's'} completed successfully. Proceed to Extract Information or Review Evidence.`,
      });
      return;
    }

    setIsAnalyzing(true);
    setAnalysisNotice({
      type: 'progress',
      title: `Analyzing ${pendingItems.length} contract${pendingItems.length === 1 ? '' : 's'}…`,
      message: 'Uploading PDFs one at a time to POST /api/contracts/analyze and running Gemini extraction.',
    });

    let successCount = 0;
    let failureCount = 0;

    for (const item of pendingItems) {
      updateStagedContract(item.id, {
        status: 'uploading',
        uploadProgress: 0,
        error: null,
        errorCode: null,
      });

      try {
        const data = await analyzeContractFile(item.file, {
          onUploadProgress: (percent) => {
            updateStagedContract(item.id, {
              uploadProgress: percent,
              status: percent >= 100 ? 'analyzing' : 'uploading',
            });
          },
        });

        upsertAnalyzedContract({
          localId: item.id,
          contractId: data.contractId,
          assignedVendor: item.vendorName.trim(),
          fileName: item.fileName,
          fileSize: item.fileSize,
          document: data.document,
          ai: data.ai,
          extraction: data.extraction,
        });

        updateStagedContract(item.id, {
          status: 'completed',
          uploadProgress: 100,
          contractId: data.contractId,
          error: null,
          errorCode: null,
        });

        successCount += 1;
      } catch (err) {
        updateStagedContract(item.id, {
          status: 'error',
          uploadProgress: 0,
          error: err.message,
          errorCode: err.code || null,
        });

        failureCount += 1;
      }
    }

    setIsAnalyzing(false);

    if (failureCount === 0) {
      setAnalysisNotice({
        type: 'success',
        title: `Analysis complete (${successCount} succeeded)`,
        message: 'Structured contract terms and evidence were extracted by Google Gemini and saved in MongoDB.',
      });
    } else if (successCount > 0) {
      setAnalysisNotice({
        type: 'warning',
        title: `Partial completion (${successCount} succeeded, ${failureCount} failed)`,
        message: 'Successful results were preserved. Review the error details below and retry only the failed document(s).',
      });
    } else {
      setAnalysisNotice({
        type: 'error',
        title: `Analysis failed for ${failureCount} contract${failureCount === 1 ? '' : 's'}`,
        message: 'Check the individual error messages in the document list below and ensure the backend server and Gemini API are configured.',
      });
    }
  };

  const buttonLabel = isAnalyzing
    ? 'Analyzing Contracts…'
    : pendingItems.length > 0 && completedCount > 0
      ? `Analyze Remaining (${pendingItems.length})`
      : 'Start Analysis';

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title="Upload Contracts"
          description="Stage multiple vendor procurement PDFs, assign vendor names, and analyze each contract via the Express + Gemini backend."
          badge={<Badge variant="purple">PDF Only (Max {MAX_FILE_SIZE_MB} MB)</Badge>}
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
                  disabled={isAnalyzing}
                  placeholder="e.g., Annual IT Hardware Tender"
                  className="w-full rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2 text-sm text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden disabled:opacity-50"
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
                  disabled={isAnalyzing}
                  placeholder="e.g., Hardware, SaaS, Facilities"
                  className="w-full rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2 text-sm text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden disabled:opacity-50"
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Select Vendor Contract PDFs"
            description="Each PDF is validated locally and uploaded individually to POST /api/contracts/analyze when you start analysis."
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
            description="Assign a vendor name to every PDF before calling Gemini extraction."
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
                    className={`h-full transition-all duration-200 ${readinessPct === 100 && totalCount > 0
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
                      ? `${completedCount}/${totalCount} analyzed via backend.`
                      : 'Assign a vendor name to every PDF to enable analysis.'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleStartAnalysis}
                disabled={isAnalyzing}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FileUp className="h-4 w-4" aria-hidden="true" />
                )}
                {buttonLabel}
              </button>

              {analysisNotice && (
                <div
                  role="status"
                  className={`rounded-xl border p-3.5 text-xs ${
                    analysisNotice.type === 'error'
                      ? 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#F87171]'
                      : analysisNotice.type === 'warning'
                        ? 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#FBBF24]'
                        : analysisNotice.type === 'success'
                          ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#34D399]'
                          : 'border-[#8B5CF6]/35 bg-[#8B5CF6]/12 text-[#F5F5F5]'
                  }`}
                >
                  <p className="flex items-center gap-1.5 font-semibold">
                    {analysisNotice.type === 'error' || analysisNotice.type === 'warning' ? (
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : analysisNotice.type === 'progress' ? (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#A78BFA]" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
                    )}
                    {analysisNotice.title}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#9999A1]">
                    {analysisNotice.message}
                  </p>
                  {(analysisNotice.type === 'success' || analysisNotice.type === 'warning') &&
                    analyzedContracts.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-3">
                        {onGoToExtract ? (
                          <button
                            type="button"
                            onClick={onGoToExtract}
                            className="inline-flex items-center gap-1 font-semibold text-[#A78BFA] hover:text-[#F5F5F5]"
                          >
                            Extract Information
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : (
                          <Link
                            to="/analysis?tab=extract"
                            className="inline-flex items-center gap-1 font-semibold text-[#A78BFA] hover:text-[#F5F5F5]"
                          >
                            Extract Information
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    )}
                </div>
              )}
            </div>
          </SectionCard>

          <SectionCard title="Upload Guidelines">
            <ul className="space-y-2.5 text-xs leading-relaxed text-[#9999A1]">
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                Upload readable text-based PDFs. Scanned image-only PDFs are rejected because OCR is not supported in this MVP.
              </li>
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                Multiple PDFs are uploaded sequentially to the backend so partial failures never discard completed results.
              </li>
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                Missing contract terms are returned honestly as &ldquo;Not found&rdquo;.
              </li>
            </ul>
          </SectionCard>
        </div>
      </div>

      {/* Staged Documents Table */}
      <SectionCard
        title={`Staged Documents (${stagedContracts.length})`}
        description="Assign each uploaded PDF to a vendor. Individual upload progress and errors appear inline."
        actions={
          stagedContracts.length > 0 && (
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => {
                clearStagedContracts();
                setAnalysisNotice(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#29292D] bg-[#1D1D20] px-2.5 py-1.5 text-xs font-medium text-[#9999A1] transition-colors hover:border-[#EF4444]/40 hover:bg-[#EF4444]/12 hover:text-[#F87171] disabled:cursor-not-allowed disabled:opacity-45"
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
            description="Drop vendor PDF contracts above to validate, assign vendor names, and run live Gemini contract extraction."
          />
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#29292D] text-[11px] font-semibold tracking-wide text-[#9999A1] uppercase">
                    <th className="py-2.5 pr-4">Document</th>
                    <th className="px-4 py-2.5">Vendor Name</th>
                    <th className="px-4 py-2.5">Size</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="py-2.5 pl-4 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#29292D]">
                  {stagedContracts.map((item) => (
                    <tr key={item.id} className="align-top hover:bg-[#1D1D20]/50">
                      <td className="py-3 pr-4">
                        <div className="flex items-start gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#8B5CF6]/25 bg-[#8B5CF6]/12 text-[#A78BFA]">
                            <FileText className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <span className="block max-w-[240px] truncate text-xs font-medium text-[#F5F5F5]">
                              {item.fileName}
                            </span>
                            {item.contractId && (
                              <span className="mt-0.5 block font-mono text-[10px] text-[#686872]">
                                ID: {item.contractId}
                              </span>
                            )}
                            {(item.status === 'uploading' || item.status === 'analyzing') && (
                              <div className="mt-1.5 h-1.5 w-36 overflow-hidden rounded-full bg-[#101012]">
                                <div
                                  className="h-full bg-[#8B5CF6] transition-all duration-150"
                                  style={{
                                    width: `${item.status === 'analyzing' ? 100 : item.uploadProgress || 10}%`,
                                  }}
                                />
                              </div>
                            )}
                            {item.error && (
                              <p className="mt-1.5 max-w-xs text-[11px] leading-snug text-[#F87171]">
                                {item.error}
                              </p>
                            )}
                          </div>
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
                          disabled={isAnalyzing || item.status === 'completed'}
                          onChange={(e) =>
                            updateStagedContractVendor(item.id, e.target.value)
                          }
                          placeholder="Enter vendor name"
                          className="w-full max-w-[220px] rounded-lg border border-[#29292D] bg-[#101012] px-2.5 py-1.5 text-xs text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden disabled:opacity-60"
                        />
                      </td>
                      <td className="px-4 py-3 text-xs text-[#9999A1]">
                        {formatFileSize(item.fileSize)}
                      </td>
                      <td className="px-4 py-3">{renderStatusBadge(item)}</td>
                      <td className="py-3 pl-4 text-right">
                        <button
                          type="button"
                          disabled={isAnalyzing}
                          onClick={() => removeStagedContract(item.id)}
                          aria-label={`Remove ${item.fileName}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#686872] transition-colors hover:bg-[#EF4444]/12 hover:text-[#F87171] disabled:cursor-not-allowed disabled:opacity-40"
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

      {/* Extracted Results Summary (Real Backend Responses Only) */}
      {analyzedContracts.length > 0 && (
        <SectionCard
          title={`Analyzed Results (${analyzedContracts.length})`}
          description="Live structured summaries returned by POST /api/contracts/analyze and saved to MongoDB."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {onGoToExtract && (
                <button
                  type="button"
                  onClick={onGoToExtract}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50 hover:text-[#A78BFA]"
                >
                  Open Extract View
                </button>
              )}
              {onGoToEvidence && (
                <button
                  type="button"
                  onClick={onGoToEvidence}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#8B5CF6] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
                >
                  Review Evidence
                </button>
              )}
            </div>
          }
        >
          <div className="grid gap-4 lg:grid-cols-2">
            {analyzedContracts.map((result) => (
              <div
                key={result.contractId || result.localId}
                className="rounded-xl border border-[#29292D] bg-[#101012] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#29292D] pb-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#F5F5F5]">
                      {result.assignedVendor || result.fileName}
                    </p>
                    <p className="truncate text-[11px] text-[#686872]">
                      {result.fileName} &middot; {result.document?.pageCount ?? '—'} page(s)
                    </p>
                  </div>
                  <Badge variant="success">Saved</Badge>
                </div>

                <p className="mt-2.5 font-mono text-[10px] text-[#686872]">
                  contractId: <span className="text-[#A78BFA]">{result.contractId}</span>
                </p>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                  <div>
                    <dt className="text-[11px] text-[#686872]">Extracted Vendor</dt>
                    <dd className="mt-0.5 font-medium text-[#F5F5F5]">
                      {getFieldValue(result.extraction, 'vendorName')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#686872]">Contract Title</dt>
                    <dd className="mt-0.5 font-medium text-[#F5F5F5]">
                      {getFieldValue(result.extraction, 'contractTitle')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#686872]">Total Price</dt>
                    <dd className="mt-0.5 font-medium text-[#F5F5F5]">
                      {getFieldValue(result.extraction, 'totalContractValue')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#686872]">Currency</dt>
                    <dd className="mt-0.5 font-medium text-[#F5F5F5]">
                      {getFieldValue(result.extraction, 'currency')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#686872]">Delivery Timeline</dt>
                    <dd className="mt-0.5 font-medium text-[#F5F5F5]">
                      {getFieldValue(result.extraction, 'deliveryTimeline')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#686872]">Warranty</dt>
                    <dd className="mt-0.5 font-medium text-[#F5F5F5]">
                      {getFieldValue(result.extraction, 'warrantyPeriod')}
                    </dd>
                  </div>
                </dl>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#29292D] pt-2.5 text-[10px] text-[#686872]">
                  <span>
                    {result.ai?.provider || 'Google Gemini'} &middot; {result.ai?.model || '—'}
                  </span>
                  <span>
                    {Array.isArray(result.extraction?.importantRisks)
                      ? `${result.extraction.importantRisks.length} risk(s) noted`
                      : '0 risks noted'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}

export default UploadPage;
