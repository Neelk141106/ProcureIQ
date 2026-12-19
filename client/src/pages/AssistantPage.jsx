import { useState } from 'react';
import {
  Bot,
  FileText,
  History,
  Info,
  Lock,
  MessageSquareText,
  Send,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ChatMessageBubble from '../components/assistant/ChatMessageBubble.jsx';
import Badge from '../components/common/Badge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { ASSISTANT_STATUS } from '../services/assistantService.js';

const SUGGESTED_QUESTIONS = [
  'Which vendor has the lowest total cost?',
  'What are the major contractual risks?',
  'Compare payment terms.',
  'Which warranty is more favourable?',
  'Which clauses should we negotiate?',
  'What information is missing?',
];

function AssistantPage({ embedded = false }) {
  const { stagedContracts } = useWorkspace();
  const [draft, setDraft] = useState('');
  const [selectedContext, setSelectedContext] = useState('all');

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title="AI Procurement Assistant"
          description="Evidence-based natural-language contract assistant grounded in uploaded procurement documents with page references and clause citations."
          badge={<Badge variant="warning">Preview Only &middot; Gemini Not Connected</Badge>}
        />
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-4 py-3 text-xs text-[#F5F5F5]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
        <p className="leading-relaxed text-[#9999A1]">
          <strong className="text-[#FBBF24]">Backend integration pending:</strong>{' '}
          {ASSISTANT_STATUS.note} Sending is intentionally disabled so no fabricated AI answers are shown.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-4">
          <SectionCard
            title="Document Context"
            description="Choose which contract PDFs ground future answers."
          >
            <label htmlFor="context-selector" className="sr-only">
              Select document context
            </label>
            <select
              id="context-selector"
              value={selectedContext}
              onChange={(e) => setSelectedContext(e.target.value)}
              className="w-full rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2 text-xs font-medium text-[#F5F5F5] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
            >
              <option value="all">
                All Uploaded Contracts ({stagedContracts.length} staged)
              </option>
              {stagedContracts.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.vendorName.trim() ? `${doc.vendorName.trim()} — ` : ''}
                  {doc.fileName}
                </option>
              ))}
            </select>

            {stagedContracts.length === 0 ? (
              <p className="mt-2.5 text-[11px] text-[#686872]">
                No contracts staged yet.{' '}
                <Link
                  to="/analysis?tab=upload"
                  className="font-medium text-[#A78BFA] hover:underline"
                >
                  Upload PDFs
                </Link>{' '}
                to populate context.
              </p>
            ) : (
              <p className="mt-2.5 text-[11px] text-[#686872]">
                Staged PDFs are ready for indexing once backend RAG is connected.
              </p>
            )}
          </SectionCard>

          <SectionCard
            title="Suggested Questions"
            description="Click any prompt to preview it in the composer."
          >
            <div className="space-y-2">
              {SUGGESTED_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => setDraft(question)}
                  className="flex w-full items-center gap-2 rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2 text-left text-xs font-medium text-[#9999A1] transition-colors hover:border-[#8B5CF6]/50 hover:bg-[#8B5CF6]/12 hover:text-[#F5F5F5]"
                >
                  <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                  <span>{question}</span>
                </button>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Conversation History"
            description="Past Q&A threads linked to analyses."
          >
            <EmptyState
              compact
              icon={History}
              title="No saved conversations"
              description="Threads persist here once the backend database is connected."
            />
          </SectionCard>
        </div>

        <div className="flex flex-col gap-5 lg:col-span-8">
          <SectionCard
            title="Assistant Workspace"
            description={ASSISTANT_STATUS.model}
            actions={
              <Badge variant="neutral">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Offline Preview
              </Badge>
            }
            className="flex flex-1 flex-col"
            contentClassName="flex flex-1 flex-col justify-between gap-6 p-5"
          >
            <div className="min-h-[340px] space-y-4 rounded-xl border border-[#29292D] bg-[#101012] p-4">
              <ChatMessageBubble
                role="assistant"
                isNotice
                content="Welcome to the AI Procurement Assistant workspace preview. When Google Gemini and the backend retrieval service are integrated, answers will be grounded strictly in your uploaded vendor contracts with page references and quoted excerpts."
                timestamp="System notice · UI Preview"
              />

              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#29292D] bg-[#1D1D20] text-[#A78BFA]">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#F5F5F5]">
                  Ready for RAG contract Q&amp;A
                </p>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-[#9999A1]">
                  Select a suggested question on the left to preview the composer, or inspect where source citations render beneath each verified reply.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-[#29292D] bg-[#101012]/70 p-3.5 text-xs">
              <p className="flex items-center gap-1.5 font-semibold text-[#F5F5F5]">
                <FileText className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                Source Citation Area
              </p>
              <p className="mt-1 text-[11px] text-[#686872]">
                Supporting contract filenames, page numbers, and verbatim excerpts will render here for every verified assistant answer.
              </p>
            </div>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="space-y-2 border-t border-[#29292D] pt-4"
            >
              <label htmlFor="assistant-input" className="sr-only">
                Ask a question about uploaded vendor contracts
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="assistant-input"
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Preview a question about your uploaded contracts..."
                  className="flex-1 rounded-lg border border-[#29292D] bg-[#101012] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
                />
                <button
                  type="submit"
                  disabled
                  title="Connect the backend Gemini API to send messages"
                  className="inline-flex shrink-0 cursor-not-allowed items-center justify-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-4 py-2.5 text-sm font-medium text-[#686872]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send
                </button>
              </div>
              <p className="text-[11px] text-[#686872]">
                Sending is disabled until the server-side Gemini endpoint{' '}
                <code className="rounded border border-[#29292D] bg-[#1D1D20] px-1 py-0.5 font-mono text-[10px] text-[#9999A1]">
                  /api/analyses/:id/chat
                </code>{' '}
                is connected.
              </p>
            </form>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

export default AssistantPage;
