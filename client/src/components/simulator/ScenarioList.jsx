import { useState } from 'react';
import {
  ArrowLeftRight,
  Bookmark,
  Check,
  Pencil,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import Badge from '../common/Badge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { formatShortDate } from '../../utils/formatters.js';

function ScenarioList({
  scenarios = [],
  canSave,
  baselineId,
  onSave,
  onLoad,
  onSetBaseline,
  onRename,
  onDelete,
}) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState('');

  const handleSaveSubmit = (event) => {
    event.preventDefault();
    if (!canSave) return;
    const trimmed = newName.trim() || `Scenario ${scenarios.length + 1}`;
    onSave(trimmed);
    setNewName('');
  };

  const startEditing = (scenario) => {
    setEditingId(scenario.id);
    setEditingValue(scenario.name);
  };

  const commitEditing = (id) => {
    const trimmed = editingValue.trim();
    if (trimmed) {
      onRename(id, trimmed);
    }
    setEditingId(null);
    setEditingValue('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSaveSubmit} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="scenario-name" className="sr-only">
          Scenario name
        </label>
        <input
          id="scenario-name"
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Name this scenario (e.g., Q4 Cost Priority)"
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
        />
        <button
          type="submit"
          disabled={!canSave}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          Save Scenario
        </button>
      </form>

      {!canSave && (
        <p className="text-[11px] text-amber-700">
          Ensure weights total exactly 100% before saving a scenario.
        </p>
      )}

      {scenarios.length === 0 ? (
        <EmptyState
          compact
          icon={Bookmark}
          title="No saved scenarios yet"
          description="Save your current weight configuration locally to compare multiple priority strategies side by side."
        />
      ) : (
        <div className="space-y-2.5">
          {scenarios.map((scenario) => {
            const isBaseline = baselineId === scenario.id;
            const isEditing = editingId === scenario.id;

            return (
              <div
                key={scenario.id}
                className={`rounded-xl border p-3.5 ${
                  isBaseline
                    ? 'border-violet-200 bg-violet-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEditing(scenario.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          aria-label="Rename scenario"
                          className="w-full max-w-[220px] rounded-md border border-violet-300 bg-white px-2 py-1 text-xs text-slate-900 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
                        />
                        <button
                          type="button"
                          onClick={() => commitEditing(scenario.id)}
                          aria-label="Save scenario name"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel rename"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {scenario.name}
                        </p>
                        {isBaseline && <Badge variant="purple">Baseline</Badge>}
                      </div>
                    )}
                    <p className="mt-1 text-[11px] text-slate-500">
                      Saved {formatShortDate(scenario.createdAt)} &middot; Leader:{' '}
                      <span className="font-medium text-slate-700">
                        {scenario.topVendor || '—'}
                      </span>{' '}
                      ({typeof scenario.topScore === 'number' ? scenario.topScore.toFixed(1) : '—'})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onLoad(scenario)}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetBaseline(isBaseline ? 'default' : scenario.id)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                        isBaseline
                          ? 'border-violet-300 bg-violet-100 text-violet-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                      {isBaseline ? 'Clear Base' : 'Compare'}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditing(scenario)}
                      aria-label={`Rename ${scenario.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(scenario.id)}
                      aria-label={`Delete ${scenario.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ScenarioList;
