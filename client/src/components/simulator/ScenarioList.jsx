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
          className="flex-1 rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2 text-xs text-[#F5F5F5] placeholder:text-[#686872] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
        />
        <button
          type="submit"
          disabled={!canSave}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          Save Scenario
        </button>
      </form>

      {!canSave && (
        <p className="text-[11px] text-[#FBBF24]">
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
                    ? 'border-[#8B5CF6]/45 bg-[#8B5CF6]/10'
                    : 'border-[#29292D] bg-[#101012]'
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
                          className="w-full max-w-[220px] rounded-md border border-[#8B5CF6]/60 bg-[#171719] px-2 py-1 text-xs text-[#F5F5F5] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
                        />
                        <button
                          type="button"
                          onClick={() => commitEditing(scenario.id)}
                          aria-label="Save scenario name"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#10B981] text-[#09090B] hover:bg-[#34D399]"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel rename"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#29292D] bg-[#1D1D20] text-[#9999A1] hover:text-[#F5F5F5]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-xs font-semibold text-[#F5F5F5]">
                          {scenario.name}
                        </p>
                        {isBaseline && <Badge variant="purple">Baseline</Badge>}
                      </div>
                    )}
                    <p className="mt-1 text-[11px] text-[#686872]">
                      Saved {formatShortDate(scenario.createdAt)} &middot; Leader:{' '}
                      <span className="font-medium text-[#9999A1]">
                        {scenario.topVendor || '—'}
                      </span>{' '}
                      ({typeof scenario.topScore === 'number' ? scenario.topScore.toFixed(1) : '—'})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onLoad(scenario)}
                      className="rounded-md border border-[#29292D] bg-[#1D1D20] px-2.5 py-1 text-[11px] font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50 hover:text-[#A78BFA]"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetBaseline(isBaseline ? 'default' : scenario.id)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                        isBaseline
                          ? 'border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-[#A78BFA]'
                          : 'border-[#29292D] bg-[#1D1D20] text-[#9999A1] hover:text-[#F5F5F5]'
                      }`}
                    >
                      <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                      {isBaseline ? 'Clear Base' : 'Compare'}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditing(scenario)}
                      aria-label={`Rename ${scenario.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#29292D] bg-[#1D1D20] text-[#9999A1] hover:text-[#F5F5F5]"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(scenario.id)}
                      aria-label={`Delete ${scenario.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#29292D] bg-[#1D1D20] text-[#9999A1] hover:border-[#EF4444]/40 hover:bg-[#EF4444]/12 hover:text-[#F87171]"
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
