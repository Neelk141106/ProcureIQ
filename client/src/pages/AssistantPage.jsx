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

function AssistantPage() {
  const { stagedContracts } = useWorkspace();
  const [draft, setDraft] = useState('');
  const [selectedContext, setSelectedContext] = useState('all');

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Procurement Assistant"
        description="Evidence-based natural-language contract assistant designed to answer questions using uploaded procurement documents and cite exact pages and clauses."
        badge={<Badge variant="warning">Preview Only &middot; Gemini Not Connected</Badge>}
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Backend integration pending:</strong> {ASSISTANT_STATUS.note} Messaging is intentionally disabled in Phase 2 so no fabricated AI answers are displayed.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Sidebar: History & Context Selector */}
        <div className="space-y-5 lg:col-span-4">
          <SectionCard
            title="Document Context"
            description="Choose which contract documents the assistant will ground answers in."
          >
            <label htmlFor="context-selector" className="sr-only">
              Select document context
            </label>
            <select
              id="context-selector"
              value={selectedContext}
              onChange={(e) => setSelectedContext(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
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
              <p className="mt-2.5 text-[11px] text-slate-500">
                No contracts staged yet.{' '}
                <Link
                  to="/upload"
                  className="font-medium text-violet-700 hover:underline"
                >
                  Upload PDFs
                </Link>{' '}
                to populate document context.
              </p>
            ) : (
              <p className="mt-2.5 text-[11px] text-slate-500">
                Staged PDFs are ready for indexing once the backend RAG pipeline is connected.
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
                  className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                >
                  <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-violet-600" aria-hidden="true" />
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
              description="Conversation threads will persist here once the backend database is connected."
            />
          </SectionCard>
        </div>

        {/* Right Main Chat Area */}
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
            {/* Conversation Canvas */}
            <div className="min-h-[340px] space-y-4 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
              <ChatMessageBubble
                role="assistant"
                isNotice
                content="Welcome to the AI Procurement Assistant workspace preview. When Google Gemini and the backend retrieval service are integrated, answers will be grounded strictly in your uploaded vendor contracts with page references and quoted excerpts."
                timestamp="System notice · Phase 2 UI Preview"
              />

              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-violet-700 shadow-xs">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  Ready for RAG contract Q&amp;A
                </p>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                  Select a suggested question on the left to preview the composer, or inspect how source citations will be rendered beneath each answer.
                </p>
              </div>
            </div>

            {/* Source Citation Presentation Preview */}
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-3.5 text-xs">
              <p className="flex items-center gap-1.5 font-semibold text-slate-700">
                <FileText className="h-3.5 w-3.5 text-violet-700" aria-hidden="true" />
                Source Citation Area
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Supporting contract filenames, page numbers, and verbatim excerpts will appear here for every verified assistant answer.
              </p>
            </div>

            {/* Message Input Bar (Disabled for Sending) */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="space-y-2 border-t border-slate-100 pt-4"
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
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
                />
                <button
                  type="submit"
                  disabled
                  title="Connect the backend Gemini API to send messages"
                  className="inline-flex shrink-0 cursor-not-allowed items-center justify-center gap-1.5 rounded-lg bg-slate-300 px-4 py-2.5 text-sm font-medium text-white"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Sending is disabled until the server-side Gemini endpoint{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-slate-700">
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
