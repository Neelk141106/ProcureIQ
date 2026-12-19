function ModuleCard({ icon: Icon, title, description, status, highlight = false }) {
  return (
    <article
      className={`flex h-full flex-col rounded-xl border p-5 ${
        highlight
          ? 'border-violet-200 bg-violet-50/30'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-700">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            highlight
              ? 'bg-violet-100 text-violet-700'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {status}
        </span>
      </div>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{description}</p>
    </article>
  );
}

export default ModuleCard;

