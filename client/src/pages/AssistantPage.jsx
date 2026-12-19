import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  FileText,
  FileUp,
  Info,
  Loader2,
  MessageSquareText,
  Send,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import { fetchContracts } from '../services/analysisService.js';
import {
  askProcurementAssistant,
  ASSISTANT_STATUS,
} from '../services/assistantService.js';

const SUGGESTED_QUESTIONS = [
  'Which vendor has the lowest contract price?',
  'Which contract has the highest risk?',
  'What are the warranty differences?',
  'Which vendor offers better payment terms?',
  'What hidden costs are mentioned?',
  'What are the biggest risks in this contract?',
  'Why is the top-ranked vendor ahead of the others?',
  'Which contract has unclear cancellation terms?',
  'What should we negotiate before signing?',
];

function AssistantPage({ embedded = false }) {
  const [contracts, setContracts] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loadingContracts, setLoadingContracts] = useState(true);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const loadContracts = useCallback(async () => {
    setLoadingContracts(true);
    setError(null);
    try {
      const res = await fetchContracts({ page: 1, limit: 20 });
      const list = Array.isArray(res?.contracts) ? res.contracts : [];
      setContracts(list);
      setSelectedIds(list.map((c) => c.contractId));
    } catch (err) {
      setError(err.message || 'Unable to load saved contracts.');
    } finally {
      setLoadingContracts(false);
    }
  }, []);

  useEffect(() => {
    loadContracts();
  }, [loadContracts]);

  const toggleContract = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAsk = async (event) => {
    event?.preventDefault();
    const question = draft.trim();
    if (!question || sending) return;

    if (selectedIds.length === 0) {
      setError('Select at least one analyzed contract to ask questions.');
      return;
    }

    setSending(true);
    setError(null);
    const userMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: question,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMessage]);
    setDraft('');

    try {
      const answer = await askProcurementAssistant({
        question,
        contractIds: selectedIds,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setError(err.message || 'Assistant request failed.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title="AI Procurement Assistant"
          description="Evidence-grounded contract assistant powered by Google Gemini using MongoDB retrieval and deterministic comparison results."
          badge={<Badge variant="purple">Live · Retrieval-Based</Badge>}
        />
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-4 py-3 text-xs text-[#F5F5F5]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
        <p className="leading-relaxed text-[#9999A1]">{ASSISTANT_STATUS.note}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Contract Context & Suggested Questions */}
        <div className="space-y-5 lg:col-span-4">
          <SectionCard
            title={`Contract Context (${selectedIds.length}/${contracts.length})`}
            description="Select one or more MongoDB-backed contracts to ground answers."
          >
            {loadingContracts ? (
              <div className="flex items-center gap-2 py-4 text-xs text-[#9999A1]">
                <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" aria-hidden="true" />
                Loading contracts…
              </div>
            ) : contracts.length === 0 ? (
              <EmptyState
                compact
                icon={FileUp}
                title="No contracts available"
                description="Analyze at least one PDF contract first."
                action={
                  <Link
                    to="/analysis?tab=upload"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:bg-[#A78BFA] hover:text-[#09090B]"
                  >
                    Upload PDFs
                  </Link>
                }
              />
            ) : (
              <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {contracts.map((c) => {
                  const checked = selectedIds.includes(c.contractId);
                  return (
                    <li key={c.contractId}>
                      <label
                        className={`flex cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                          checked
                            ? 'border-[#8B5CF6]/40 bg-[#8B5CF6]/12 text-[#F5F5F5]'
                            : 'border-[#29292D] bg-[#101012] text-[#9999A1] hover:text-[#F5F5F5]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleContract(c.contractId)}
                          className="mt-0.5 h-3.5 w-3.5 rounded border-[#29292D] bg-[#171719] text-[#8B5CF6] focus:ring-[#8B5CF6]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">
                            {c.summary?.vendorName || c.originalName}
                          </span>
                          <span className="block truncate text-[10px] text-[#686872]">
                            {c.originalName}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </SectionCard>

          <SectionCard
            title="Suggested Questions"
            description="Click a question to populate the composer."
          >
            <div className="space-y-1.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setDraft(q)}
                  className="flex w-full items-center gap-2 rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2 text-left text-xs text-[#9999A1] transition-colors hover:border-[#8B5CF6]/50 hover:bg-[#8B5CF6]/12 hover:text-[#F5F5F5]"
                >
                  <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                  <span>{q}</span>
                </button>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* Right: Chat Canvas */}
        <div className="flex flex-col lg:col-span-8">
          <SectionCard
            title="Assistant Conversation"
            description={ASSISTANT_STATUS.model}
            actions={
              messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#29292D] bg-[#1D1D20] px-2.5 py-1 text-[11px] font-medium text-[#9999A1] hover:text-[#F5F5F5]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  Clear
                </button>
              )
            }
            className="flex flex-1 flex-col"
            contentClassName="flex flex-1 flex-col justify-between gap-4 p-5"
          >
            <div className="min-h-[380px] space-y-4 overflow-y-auto rounded-xl border border-[#29292D] bg-[#101012] p-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#29292D] bg-[#1D1D20] text-[#A78BFA]">
                    <Bot className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#F5F5F5]">
                    Ask anything about your uploaded contracts
                  </p>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-[#9999A1]">
                    Responses include direct answers, explanations, verified source quotations, contract names, page references, and explicit notes when information is missing.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  if (msg.role === 'user') {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[80%] rounded-2xl bg-[#8B5CF6] px-4 py-2.5 text-xs text-[#F5F5F5] sm:text-sm">
                          <p className="leading-relaxed">{msg.content}</p>
                          <p className="mt-1 text-[10px] text-[#F5F5F5]/75">{msg.timestamp}</p>
                        </div>
                      </div>
                    );
                  }

                  const ans = msg.answer;
                  return (
                    <div key={msg.id} className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#8B5CF6]/30 bg-[#8B5CF6]/12 text-[#A78BFA]">
                        <Bot className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="max-w-[86%] space-y-2.5 rounded-2xl border border-[#29292D] bg-[#171719] p-4 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={ans.grounded ? 'success' : 'warning'}>
                            {ans.grounded ? 'Grounded in contracts' : 'Partial / Not in docs'}
                          </Badge>
                          <span className="text-[10px] text-[#686872]">{msg.timestamp}</span>
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[#F5F5F5]">{ans.directAnswer}</p>
                          {ans.explanation && (
                            <p className="mt-1.5 leading-relaxed text-[#9999A1]">
                              {ans.explanation}
                            </p>
                          )}
                        </div>

                        {ans.supportingEvidence?.length > 0 && (
                          <div className="space-y-1.5 border-t border-[#29292D] pt-2.5">
                            <p className="text-[10px] font-semibold tracking-wide text-[#9999A1] uppercase">
                              Supporting Evidence
                            </p>
                            {ans.supportingEvidence.map((ev, i) => (
                              <div
                                key={`${ev.contractId}-${i}`}
                                className="rounded-lg border border-[#29292D] bg-[#101012] p-2.5 text-[11px]"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <span className="inline-flex items-center gap-1 font-semibold text-[#F5F5F5]">
                                    <FileText className="h-3 w-3 text-[#A78BFA]" aria-hidden="true" />
                                    {ev.vendorName}
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    {ev.page && <Badge variant="neutral">Page {ev.page}</Badge>}
                                    {ev.evidenceVerified ? (
                                      <Badge variant="success">
                                        <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />
                                        Verified
                                      </Badge>
                                    ) : (
                                      <Badge variant="warning">Review</Badge>
                                    )}
                                  </div>
                                </div>
                                {ev.quote && (
                                  <p className="mt-1 text-[#9999A1] italic">&ldquo;{ev.quote}&rdquo;</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {ans.missingInformation && (
                          <div className="rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3 py-2 text-[11px] text-[#FBBF24]">
                            <strong>Missing Information:</strong> {ans.missingInformation}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {sending && (
                <div className="flex items-center gap-2 text-xs text-[#9999A1]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" aria-hidden="true" />
                  Retrieving contract evidence and generating answer…
                </div>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#F87171]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAsk} className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="assistant-input" className="sr-only">
                Ask a procurement question
              </label>
              <input
                id="assistant-input"
                type="text"
                value={draft}
                disabled={sending || contracts.length === 0}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask a question about your selected contracts…"
                className="flex-1 rounded-lg border border-[#29292D] bg-[#101012] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim() || selectedIds.length === 0}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                Send
              </button>
            </form>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

export default AssistantPage;
