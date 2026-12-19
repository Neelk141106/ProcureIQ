import { Bot, FileText, Info, User } from 'lucide-react';

function ChatMessageBubble({ role, content, timestamp, isNotice = false, citations = [] }) {
  const isUser = role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
            isNotice
              ? 'border-[#F59E0B]/30 bg-[#F59E0B]/12 text-[#FBBF24]'
              : 'border-[#8B5CF6]/30 bg-[#8B5CF6]/12 text-[#A78BFA]'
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
        className={`max-w-[82%] rounded-2xl border px-4 py-3 text-xs sm:text-sm ${
          isUser
            ? 'border-[#8B5CF6] bg-[#8B5CF6] text-[#F5F5F5]'
            : isNotice
              ? 'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F5F5F5]'
              : 'border-[#29292D] bg-[#171719] text-[#F5F5F5]'
        }`}
      >
        <p className="leading-relaxed whitespace-pre-wrap">{content}</p>

        {!isUser && citations.length > 0 && (
          <div className="mt-3 border-t border-[#29292D] pt-2.5">
            <p className="mb-1.5 text-[11px] font-semibold text-[#9999A1]">
              Source Citations
            </p>
            <div className="space-y-1">
              {citations.map((citation, index) => (
                <div
                  key={`${citation.doc}-${index}`}
                  className="flex items-center gap-1.5 rounded-md border border-[#29292D] bg-[#101012] px-2 py-1 text-[11px] text-[#9999A1]"
                >
                  <FileText className="h-3 w-3 shrink-0 text-[#A78BFA]" aria-hidden="true" />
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
              isUser ? 'text-[#F5F5F5]/75' : 'text-[#686872]'
            }`}
          >
            {timestamp}
          </p>
        )}
      </div>

      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#29292D] bg-[#1D1D20] text-[#9999A1]">
          <User className="h-4 w-4" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export default ChatMessageBubble;
