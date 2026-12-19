export const SCORING_CRITERIA = [
  {
    key: 'price',
    label: 'Price',
    shortLabel: 'Price',
    description: 'Lower comparable total price earns a higher score (requires matching currency).',
    color: '#8B5CF6',
    defaultWeight: 35,
  },
  {
    key: 'warranty',
    label: 'Warranty',
    shortLabel: 'Warranty',
    description: 'Longer normalized warranty period (months) earns a higher score.',
    color: '#38BDF8',
    defaultWeight: 20,
  },
  {
    key: 'delivery',
    label: 'Delivery',
    shortLabel: 'Delivery',
    description: 'Shorter normalized delivery timeline (days) earns a higher score.',
    color: '#10B981',
    defaultWeight: 20,
  },
  {
    key: 'quality',
    label: 'Quality',
    shortLabel: 'Quality',
    description: 'User-provided evidence-backed quality rating (excluded when absent).',
    color: '#6366F1',
    defaultWeight: 15,
  },
  {
    key: 'paymentTerms',
    label: 'Payment Terms',
    shortLabel: 'Payment',
    description: 'Lower advance payment and longer Net credit terms earn higher scores.',
    color: '#F59E0B',
    defaultWeight: 10,
  },
  {
    key: 'maintenance',
    label: 'Maintenance / Support',
    shortLabel: 'Maint.',
    description: 'Optional: scored when explicit support/AMC coverage details exist.',
    color: '#EC4899',
    defaultWeight: 0,
  },
  {
    key: 'flexibility',
    label: 'Contractual Flexibility',
    shortLabel: 'Flexibility',
    description: 'Optional: scored from explicit cancellation and penalty provisions.',
    color: '#71717A',
    defaultWeight: 0,
  },
];

export const DEFAULT_WEIGHTS = SCORING_CRITERIA.reduce((acc, criterion) => {
  acc[criterion.key] = criterion.defaultWeight;
  return acc;
}, {});

export const WEIGHT_PRESETS = [
  {
    id: 'balanced',
    label: 'Default (35/20/20/15/10)',
    description: 'Recommended ProcureIQ weighting across price, warranty, delivery, quality, and payment terms.',
    weights: {
      price: 35,
      warranty: 20,
      delivery: 20,
      quality: 15,
      paymentTerms: 10,
      maintenance: 0,
      flexibility: 0,
    },
  },
  {
    id: 'cost-focused',
    label: 'Cost-Focused',
    description: 'Prioritizes lowest price and favourable payment terms.',
    weights: {
      price: 55,
      warranty: 10,
      delivery: 10,
      quality: 10,
      paymentTerms: 15,
      maintenance: 0,
      flexibility: 0,
    },
  },
  {
    id: 'speed-critical',
    label: 'Fast Delivery',
    description: 'Weights delivery timelines highest alongside price and warranty.',
    weights: {
      price: 20,
      warranty: 15,
      delivery: 45,
      quality: 10,
      paymentTerms: 10,
      maintenance: 0,
      flexibility: 0,
    },
  },
  {
    id: 'long-term',
    label: 'Warranty & Lifecycle',
    description: 'Emphasizes warranty coverage, maintenance support, and quality.',
    weights: {
      price: 15,
      warranty: 35,
      delivery: 10,
      quality: 15,
      paymentTerms: 5,
      maintenance: 15,
      flexibility: 5,
    },
  },
];

export const TCO_COST_CATEGORIES = [
  { key: 'basePrice', label: 'Base Purchase Price', description: 'Core quoted price for goods or services.' },
  { key: 'installation', label: 'Installation Cost', description: 'Setup, deployment, or onboarding charges.' },
  { key: 'transportation', label: 'Transportation', description: 'Freight, shipping, customs, and transit fees.' },
  { key: 'maintenance', label: 'Maintenance', description: 'Scheduled upkeep, AMC, and preventive support.' },
  { key: 'serviceCharges', label: 'Service Charges', description: 'SLA fees, call-out costs, or support retainers.' },
  { key: 'training', label: 'Training', description: 'User enablement, documentation, or workshops.' },
  { key: 'operational', label: 'Additional Operational Costs', description: 'Consumables, licensing, or energy charges.' },
  { key: 'otherCharges', label: 'Other Contractual Charges', description: 'Taxes, duties, or ancillary contract fees.' },
];

export const RISK_CATEGORIES = [
  { key: 'all', label: 'All Categories' },
  { key: 'payment', label: 'Payment Risk' },
  { key: 'delivery', label: 'Delivery Risk' },
  { key: 'warranty', label: 'Warranty Risk' },
  { key: 'cancellation', label: 'Cancellation Risk' },
  { key: 'liability', label: 'Liability Risk' },
  { key: 'termination', label: 'Termination Risk' },
  { key: 'missing', label: 'Missing Clauses' },
  { key: 'maintenance', label: 'Maintenance Risk' },
];
