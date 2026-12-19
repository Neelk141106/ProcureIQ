export const SCORING_CRITERIA = [
  {
    key: 'price',
    label: 'Price',
    shortLabel: 'Price',
    description: 'Competitiveness of base price and total quoted cost.',
    color: '#8B5CF6',
    defaultWeight: 25,
  },
  {
    key: 'quality',
    label: 'Quality',
    shortLabel: 'Quality',
    description: 'Compliance with technical specifications and quality standards.',
    color: '#6366F1',
    defaultWeight: 20,
  },
  {
    key: 'delivery',
    label: 'Delivery',
    shortLabel: 'Delivery',
    description: 'Lead time, schedule commitments, and fulfilment reliability terms.',
    color: '#10B981',
    defaultWeight: 15,
  },
  {
    key: 'warranty',
    label: 'Warranty',
    shortLabel: 'Warranty',
    description: 'Warranty duration, coverage scope, and replacement provisions.',
    color: '#38BDF8',
    defaultWeight: 15,
  },
  {
    key: 'maintenance',
    label: 'Maintenance',
    shortLabel: 'Maint.',
    description: 'Post-delivery support SLAs, servicing terms, and upkeep costs.',
    color: '#F59E0B',
    defaultWeight: 15,
  },
  {
    key: 'flexibility',
    label: 'Contractual Flexibility',
    shortLabel: 'Flexibility',
    description: 'Cancellation, termination, modification, and renewal provisions.',
    color: '#71717A',
    defaultWeight: 10,
  },
];

export const DEFAULT_WEIGHTS = SCORING_CRITERIA.reduce((acc, criterion) => {
  acc[criterion.key] = criterion.defaultWeight;
  return acc;
}, {});

export const WEIGHT_PRESETS = [
  {
    id: 'balanced',
    label: 'Balanced',
    description: 'Default mix across cost, quality, and risk-adjusted terms.',
    weights: {
      price: 25,
      quality: 20,
      delivery: 15,
      warranty: 15,
      maintenance: 15,
      flexibility: 10,
    },
  },
  {
    id: 'cost-focused',
    label: 'Cost-Focused',
    description: 'Prioritizes lowest price and predictable maintenance expenses.',
    weights: {
      price: 45,
      quality: 15,
      delivery: 10,
      warranty: 5,
      maintenance: 20,
      flexibility: 5,
    },
  },
  {
    id: 'speed-critical',
    label: 'Fast Delivery',
    description: 'Weights delivery timelines and operational flexibility highest.',
    weights: {
      price: 15,
      quality: 15,
      delivery: 40,
      warranty: 10,
      maintenance: 5,
      flexibility: 15,
    },
  },
  {
    id: 'long-term',
    label: 'Quality & Lifecycle',
    description: 'Emphasizes durability, warranty coverage, and ongoing support.',
    weights: {
      price: 10,
      quality: 30,
      delivery: 5,
      warranty: 25,
      maintenance: 25,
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
