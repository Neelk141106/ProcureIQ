import { useState } from 'react';
import { CheckCircle2, Lock, RotateCcw, Save } from 'lucide-react';
import Badge from '../components/common/Badge.jsx';
import FormInput from '../components/common/FormInput.jsx';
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
          className="flex items-center gap-2 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-4 py-3 text-xs font-medium text-[#34D399]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
          {savedToast}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <SectionCard
            title="Organisation Profile"
            description="Used to label your workspace header and future report headers."
          >
            <form onSubmit={handleSaveOrg} className="space-y-4">
              <FormInput
                id="org-name"
                label="Organisation Name"
                value={orgDraft.name}
                onChange={(e) => setOrgDraft({ ...orgDraft, name: e.target.value })}
                placeholder="Enter your organisation name"
              />
              <FormInput
                id="org-dept"
                label="Department"
                value={orgDraft.department}
                onChange={(e) =>
                  setOrgDraft({ ...orgDraft, department: e.target.value })
                }
                placeholder="e.g., Procurement & Strategic Sourcing"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                  id="org-region"
                  label="Primary Region"
                  value={orgDraft.region}
                  onChange={(e) =>
                    setOrgDraft({ ...orgDraft, region: e.target.value })
                  }
                  placeholder="e.g., India, EMEA"
                />
                <FormInput
                  id="org-email"
                  type="email"
                  label="Procurement Contact Email"
                  value={orgDraft.contactEmail}
                  onChange={(e) =>
                    setOrgDraft({ ...orgDraft, contactEmail: e.target.value })
                  }
                  placeholder="team@organisation.com"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B]"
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
                  className="mb-1.5 block text-xs font-medium text-[#9999A1]"
                >
                  Preferred Display Currency
                </label>
                <select
                  id="pref-currency"
                  value={displayDraft.currency}
                  onChange={(e) =>
                    setDisplayDraft({ ...displayDraft, currency: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#29292D] bg-[#101012] px-3 py-2 text-sm text-[#F5F5F5] focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/25 focus:outline-hidden"
                >
                  <option value="INR">INR (&#8377;)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (&euro;)</option>
                  <option value="GBP">GBP (&pound;)</option>
                </select>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#29292D] bg-[#101012] p-3 text-xs">
                <input
                  type="checkbox"
                  checked={Boolean(displayDraft.compactTables)}
                  onChange={(e) =>
                    setDisplayDraft({
                      ...displayDraft,
                      compactTables: e.target.checked,
                    })
                  }
                  className="mt-0.5 h-3.5 w-3.5 rounded border-[#29292D] bg-[#171719] text-[#8B5CF6] focus:ring-[#8B5CF6]"
                />
                <span>
                  <span className="block font-semibold text-[#F5F5F5]">
                    Prefer compact table spacing
                  </span>
                  <span className="text-[#686872]">
                    Saved locally for high-density vendor comparison tables.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#29292D] bg-[#101012] p-3 text-xs">
                <input
                  type="checkbox"
                  checked={Boolean(displayDraft.showFormulaHints)}
                  onChange={(e) =>
                    setDisplayDraft({
                      ...displayDraft,
                      showFormulaHints: e.target.checked,
                    })
                  }
                  className="mt-0.5 h-3.5 w-3.5 rounded border-[#29292D] bg-[#171719] text-[#8B5CF6] focus:ring-[#8B5CF6]"
                />
                <span>
                  <span className="block font-semibold text-[#F5F5F5]">
                    Show formula &amp; data-integrity hints
                  </span>
                  <span className="text-[#686872]">
                    Displays transparent scoring and TCO notes alongside calculations.
                  </span>
                </span>
              </label>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B]"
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
            <div className="flex items-start gap-3 rounded-xl border border-[#29292D] bg-[#101012] p-4 text-xs text-[#9999A1]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#686872]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#F5F5F5]">
                  Authentication pending backend phase
                </p>
                <p className="mt-1 leading-relaxed">
                  All settings are stored strictly in browser localStorage. Login, RBAC, and team management will be integrated with the backend service.
                </p>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="lg:col-span-6">
          <SectionCard
            title="Procurement Scoring Preferences"
            description="Default weights used across Vendor Comparison, Overview Dashboard score snapshot, and as the baseline in Decision Simulator."
          >
            <div className="space-y-5">
              <WeightSliderPanel
                weights={weightsDraft}
                onChange={setWeightsDraft}
                onReset={() => setWeightsDraft({ ...DEFAULT_WEIGHTS })}
                idPrefix="set"
              />

              <div className="flex flex-wrap items-center gap-2.5 border-t border-[#29292D] pt-4">
                <button
                  type="button"
                  onClick={handleSaveWeights}
                  disabled={!weightsValidation.isValid}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:bg-[#A78BFA] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  Save Default Weights
                </button>
                <button
                  type="button"
                  onClick={() => setWeightsDraft({ ...DEFAULT_WEIGHTS })}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#29292D] bg-[#1D1D20] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:border-[#8B5CF6]/50"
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
