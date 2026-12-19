import { useState } from 'react';
import { CheckCircle2, Lock, RotateCcw, Save } from 'lucide-react';
import Badge from '../components/common/Badge.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import SectionCard from '../components/common/SectionCard.jsx';
import WeightSliderPanel from '../components/common/WeightSliderPanel.jsx';
import { useWorkspace } from '../context/WorkspaceContext.jsx';
import { DEFAULT_WEIGHTS } from '../data/criteria.js';
import { validateWeights } from '../utils/scoring.js';

function SettingsPage() {
  const {
    orgProfile,
    setOrgProfile,
    defaultWeights,
    setDefaultWeights,
    displayPrefs,
    setDisplayPrefs,
  } = useWorkspace();

  const [orgDraft, setOrgDraft] = useState({ ...orgProfile });
  const [weightsDraft, setWeightsDraft] = useState({ ...defaultWeights });
  const [displayDraft, setDisplayDraft] = useState({ ...displayPrefs });
  const [savedToast, setSavedToast] = useState(null);

  const weightsValidation = validateWeights(weightsDraft);

  const flashSaved = (message) => {
    setSavedToast(message);
    window.setTimeout(() => setSavedToast(null), 2800);
  };

  const handleSaveOrg = (event) => {
    event.preventDefault();
    setOrgProfile({ ...orgDraft });
    flashSaved('Organisation profile saved locally.');
  };

  const handleSaveWeights = () => {
    if (!weightsValidation.isValid) return;
    setDefaultWeights({ ...weightsDraft });
    flashSaved('Default scoring weights saved locally.');
  };

  const handleSaveDisplay = (event) => {
    event.preventDefault();
    setDisplayPrefs({ ...displayDraft });
    flashSaved('Display preferences saved locally.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage organisation metadata, default vendor scoring weights, and display preferences stored locally in your browser."
        badge={<Badge variant="purple">Local Persistence</Badge>}
      />

      {savedToast && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          {savedToast}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Organisation Profile & Display */}
        <div className="space-y-6 lg:col-span-6">
          <SectionCard
            title="Organisation Profile"
            description="Used to label your workspace header and future report headers."
          >
            <form onSubmit={handleSaveOrg} className="space-y-4">
              <div>
                <label
                  htmlFor="org-name"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Organisation Name
                </label>
                <input
                  id="org-name"
                  type="text"
                  value={orgDraft.name}
                  onChange={(e) => setOrgDraft({ ...orgDraft, name: e.target.value })}
                  placeholder="Enter your organisation name"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
                />
              </div>
              <div>
                <label
                  htmlFor="org-dept"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Department
                </label>
                <input
                  id="org-dept"
                  type="text"
                  value={orgDraft.department}
                  onChange={(e) =>
                    setOrgDraft({ ...orgDraft, department: e.target.value })
                  }
                  placeholder="e.g., Procurement & Strategic Sourcing"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="org-region"
                    className="mb-1.5 block text-xs font-medium text-slate-700"
                  >
                    Primary Region
                  </label>
                  <input
                    id="org-region"
                    type="text"
                    value={orgDraft.region}
                    onChange={(e) =>
                      setOrgDraft({ ...orgDraft, region: e.target.value })
                    }
                    placeholder="e.g., India, EMEA"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label
                    htmlFor="org-email"
                    className="mb-1.5 block text-xs font-medium text-slate-700"
                  >
                    Procurement Contact Email
                  </label>
                  <input
                    id="org-email"
                    type="email"
                    value={orgDraft.contactEmail}
                    onChange={(e) =>
                      setOrgDraft({ ...orgDraft, contactEmail: e.target.value })
                    }
                    placeholder="team@organisation.com"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-800"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Save Organisation Profile
              </button>
            </form>
          </SectionCard>

          <SectionCard
            title="Display Preferences"
            description="Control currency formatting and workspace table density."
          >
            <form onSubmit={handleSaveDisplay} className="space-y-4">
              <div>
                <label
                  htmlFor="pref-currency"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Preferred Display Currency
                </label>
                <select
                  id="pref-currency"
                  value={displayDraft.currency}
                  onChange={(e) =>
                    setDisplayDraft({ ...displayDraft, currency: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-hidden"
                >
                  <option value="INR">INR (&#8377;)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (&euro;)</option>
                  <option value="GBP">GBP (&pound;)</option>
                </select>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs">
                <input
                  type="checkbox"
                  checked={Boolean(displayDraft.compactTables)}
                  onChange={(e) =>
                    setDisplayDraft({
                      ...displayDraft,
                      compactTables: e.target.checked,
                    })
                  }
                  className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-violet-700 focus:ring-violet-600"
                />
                <span>
                  <span className="block font-semibold text-slate-800">
                    Prefer compact table spacing
                  </span>
                  <span className="text-slate-500">
                    Saved locally for upcoming high-density vendor comparison tables.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs">
                <input
                  type="checkbox"
                  checked={Boolean(displayDraft.showFormulaHints)}
                  onChange={(e) =>
                    setDisplayDraft({
                      ...displayDraft,
                      showFormulaHints: e.target.checked,
                    })
                  }
                  className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-violet-700 focus:ring-violet-600"
                />
                <span>
                  <span className="block font-semibold text-slate-800">
                    Show formula &amp; data-integrity hints
                  </span>
                  <span className="text-slate-500">
                    Displays transparent scoring and TCO notes alongside calculations.
                  </span>
                </span>
              </label>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-800"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Save Display Preferences
              </button>
            </form>
          </SectionCard>

          <SectionCard
            title="Account Settings"
            description="User authentication and role management."
          >
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-600">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <div>
                <p className="font-semibold text-slate-800">
                  Authentication not enabled in Phase 2
                </p>
                <p className="mt-1 leading-relaxed">
                  All settings on this page are stored strictly in browser localStorage. Account login, RBAC, and team management will be implemented with the backend service.
                </p>
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Procurement Scoring Preferences */}
        <div className="lg:col-span-6">
          <SectionCard
            title="Procurement Scoring Preferences"
            description="Configure your default evaluation weights used across Vendor Comparison and as the baseline in the What-If Simulator."
          >
            <div className="space-y-5">
              <WeightSliderPanel
                weights={weightsDraft}
                onChange={setWeightsDraft}
                onReset={() => setWeightsDraft({ ...DEFAULT_WEIGHTS })}
                idPrefix="set"
              />

              <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={handleSaveWeights}
                  disabled={!weightsValidation.isValid}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  Save Default Weights
                </button>
                <button
                  type="button"
                  onClick={() => setWeightsDraft({ ...DEFAULT_WEIGHTS })}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Restore Factory Defaults
                </button>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
