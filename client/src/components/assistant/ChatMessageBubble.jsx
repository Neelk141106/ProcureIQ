import { Bot, FileText, Info, User } from 'lucide-react';

function ChatMessageBubble({ role, content, timestamp, isNotice = false, citations = [] }) {
  const isUser = role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
            isNotice
              ? 'border-amber-200 bg-amber-50 text-amber-700'
              : 'border-violet-200 bg-violet-50 text-violet-700'
          }`}
        >
          {isNotice ? (
            <Info className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Bot className="h-4 w-4" aria-hidden="true" />
          )}
        </div>
      )}

      <div
        className={`max-w-[82%] rounded-2xl border px-4 py-3 text-sm ${
          isUser
            ? 'border-violet-700 bg-violet-700 text-white'
            : isNotice
              ? 'border-amber-200 bg-amber-50 text-amber-950'
              : 'border-slate-200 bg-white text-slate-800'
        }`}
      >
        <p className="leading-relaxed whitespace-pre-wrap">{content}</p>

        {!isUser && citations.length > 0 && (
          <div className="mt-3 border-t border-slate-100 pt-2.5">
            <p className="mb-1.5 text-[11px] font-semibold text-slate-600">
              Source Citations
            </p>
            <div className="space-y-1">
              {citations.map((citation, index) => (
                <div
                  key={`${citation.doc}-${index}`}
                  className="flex items-center gap-1.5 rounded-md bg-slate-50 px-2 py-1 text-[11px] text-slate-600"
                >
                  <FileText className="h-3 w-3 shrink-0 text-violet-700" aria-hidden="true" />
                  <span>
                    {citation.doc} &middot; Page {citation.page}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {timestamp && (
          <p
            className={`mt-1.5 text-[10px] ${
              isUser ? 'text-violet-200' : 'text-slate-400'
            }`}
          >
            {timestamp}
          </p>
        )}
      </div>

      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-700">
          <User className="h-4 w-4" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export default ChatMessageBubble;
