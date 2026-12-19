import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_WEIGHTS } from '../data/criteria.js';
import { validateWeights } from '../utils/scoring.js';

const STORAGE_KEYS = {
  org: 'procureiq_org_profile_v1',
  weights: 'procureiq_default_weights_v1',
  display: 'procureiq_display_prefs_v1',
  scenarios: 'procureiq_simulator_scenarios_v1',
};

const DEFAULT_ORG = {
  name: '',
  department: 'Procurement & Strategic Sourcing',
  region: '',
  contactEmail: '',
};

const DEFAULT_DISPLAY = {
  currency: 'INR',
  compactTables: false,
  showFormulaHints: true,
};

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors cleanly
  }
}

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  // Uploaded PDFs and live analysis results are kept in session state
  // (File objects cannot be serialized to localStorage).
  const [stagedContracts, setStagedContracts] = useState([]);
  const [analyzedContracts, setAnalyzedContracts] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeComparison, setActiveComparison] = useState(null);
  const [lastComparisonSignature, setLastComparisonSignature] = useState(null);
  const [selectedComparisonIds, setSelectedComparisonIds] = useState([]);
  const [qualityRatings, setQualityRatings] = useState({});

  const [orgProfile, setOrgProfile] = useState(() =>
    ({ ...DEFAULT_ORG, ...readStorage(STORAGE_KEYS.org, DEFAULT_ORG) })
  );

  const [defaultWeights, setDefaultWeights] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.weights, DEFAULT_WEIGHTS);
    const hasCurrentSchema = stored && Object.prototype.hasOwnProperty.call(stored, 'paymentTerms');
    return hasCurrentSchema && validateWeights(stored).isValid ? stored : DEFAULT_WEIGHTS;
  });

  const [displayPrefs, setDisplayPrefs] = useState(() =>
    ({ ...DEFAULT_DISPLAY, ...readStorage(STORAGE_KEYS.display, DEFAULT_DISPLAY) })
  );

  const [savedScenarios, setSavedScenarios] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.scenarios, []);
    return Array.isArray(stored) ? stored : [];
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.org, orgProfile);
  }, [orgProfile]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.weights, defaultWeights);
  }, [defaultWeights]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.display, displayPrefs);
  }, [displayPrefs]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.scenarios, savedScenarios);
  }, [savedScenarios]);

  const value = useMemo(
    () => ({
      stagedContracts,
      addStagedContracts: (items) =>
        setStagedContracts((prev) => [...prev, ...items]),
      updateStagedContract: (id, patch) =>
        setStagedContracts((prev) =>
          prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
        ),
      updateStagedContractVendor: (id, vendorName) =>
        setStagedContracts((prev) =>
          prev.map((item) => (item.id === id ? { ...item, vendorName } : item))
        ),
      removeStagedContract: (id) => {
        setStagedContracts((prev) => prev.filter((item) => item.id !== id));
        setAnalyzedContracts((prev) => prev.filter((item) => item.localId !== id));
      },
      clearStagedContracts: () => {
        setStagedContracts([]);
        setAnalyzedContracts([]);
      },

      analyzedContracts,
      upsertAnalyzedContract: (result) =>
        setAnalyzedContracts((prev) => {
          const matchIndex = prev.findIndex(
            (item) =>
              item.localId === result.localId ||
              (result.contractId && item.contractId === result.contractId)
          );
          if (matchIndex !== -1) {
            return prev.map((item, idx) => (idx === matchIndex ? result : item));
          }
          return [...prev, result];
        }),
      clearAnalyzedContracts: () => setAnalyzedContracts([]),

      isAnalyzing,
      setIsAnalyzing,

      activeComparison,
      setActiveComparison,
      lastComparisonSignature,
      setLastComparisonSignature,
      selectedComparisonIds,
      setSelectedComparisonIds,
      qualityRatings,
      setQualityRatings,

      orgProfile,
      setOrgProfile,

      defaultWeights,
      setDefaultWeights,

      displayPrefs,
      setDisplayPrefs,

      savedScenarios,
      saveScenario: (scenario) =>
        setSavedScenarios((prev) => [scenario, ...prev]),
      renameScenario: (id, name) =>
        setSavedScenarios((prev) =>
          prev.map((s) => (s.id === id ? { ...s, name } : s))
        ),
      deleteScenario: (id) =>
        setSavedScenarios((prev) => prev.filter((s) => s.id !== id)),
    }),
    [
      stagedContracts,
      analyzedContracts,
      isAnalyzing,
      activeComparison,
      lastComparisonSignature,
      selectedComparisonIds,
      qualityRatings,
      orgProfile,
      defaultWeights,
      displayPrefs,
      savedScenarios,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside a WorkspaceProvider.');
  }
  return ctx;
}
