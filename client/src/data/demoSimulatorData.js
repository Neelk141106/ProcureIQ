// ILLUSTRATIVE DEMO DATA ONLY — NOT REAL VENDOR OR CONTRACT INFORMATION.
// Used solely inside the What-If Procurement Decision Simulator so users can
// interact with live deterministic ranking calculations before backend integration.

export const DEMO_SIMULATOR_NOTICE =
  'Illustrative demo preview: these sample profiles are fictional placeholders created solely to demonstrate interactive What-If scoring calculations until real contracts are uploaded and extracted.';

export const DEMO_SIMULATOR_VENDORS = [
  {
    id: 'demo-alpha',
    name: 'Illustrative Vendor A',
    profile: 'Lower upfront price, shorter warranty',
    isDemo: true,
    scores: {
      price: 92,
      quality: 74,
      delivery: 68,
      warranty: 55,
      maintenance: 62,
      flexibility: 70,
    },
  },
  {
    id: 'demo-beta',
    name: 'Illustrative Vendor B',
    profile: 'Fast delivery, balanced contract terms',
    isDemo: true,
    scores: {
      price: 72,
      quality: 84,
      delivery: 95,
      warranty: 78,
      maintenance: 74,
      flexibility: 88,
    },
  },
  {
    id: 'demo-gamma',
    name: 'Illustrative Vendor C',
    profile: 'Strong warranty & lifecycle support',
    isDemo: true,
    scores: {
      price: 60,
      quality: 94,
      delivery: 72,
      warranty: 96,
      maintenance: 92,
      flexibility: 68,
    },
  },
];
