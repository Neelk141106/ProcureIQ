function ModuleCard({ icon: Icon, title, description, status, highlight = false }) {
  return (
    <article
      className={`flex h-full flex-col rounded-xl border p-5 ${
        highlight
          ? 'border-[#8B5CF6]/40 bg-[#8B5CF6]/8'
          : 'border-[#29292D] bg-[#171719]'
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#8B5CF6]/25 bg-[#8B5CF6]/12 text-[#A78BFA]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
            highlight
              ? 'border-[#8B5CF6]/35 bg-[#8B5CF6]/15 text-[#A78BFA]'
              : 'border-[#29292D] bg-[#1D1D20] text-[#9999A1]'
          }`}
        >
          {status}
        </span>
      </div>
      <h3 className="text-sm font-semibold text-[#F5F5F5]">{title}</h3>
      <p className="mt-1.5 text-xs leading-relaxed text-[#9999A1]">{description}</p>
    </article>
  );
}

export default ModuleCard;
