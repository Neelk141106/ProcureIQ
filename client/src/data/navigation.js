import {
  FileBarChart2,
  FileSearch,
  LayoutDashboard,
  Scale,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';

export const NAV_SECTIONS = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      {
        label: 'Overview',
        path: '/dashboard',
        icon: LayoutDashboard,
        description: 'Procurement overview & analytics',
      },
      {
        label: 'Analyze Contracts',
        path: '/analysis',
        icon: FileSearch,
        description: 'Upload PDFs, extract clauses & review evidence',
      },
      {
        label: 'Vendor Comparison',
        path: '/comparison',
        icon: Scale,
        description: 'Side-by-side comparison, TCO & scoring',
      },
      {
        label: 'Risk & Insights',
        path: '/insights',
        icon: ShieldAlert,
        description: 'Contract risks, missing clauses & AI assistant',
      },
      {
        label: 'Decision Simulator',
        path: '/simulator',
        icon: SlidersHorizontal,
        badge: 'USP',
        description: 'Interactive What-If priority simulator',
      },
    ],
  },
  {
    id: 'management',
    label: 'Management',
    items: [
      {
        label: 'Reports',
        path: '/reports',
        icon: FileBarChart2,
        description: 'Procurement, comparison, TCO & risk reports',
      },
      {
        label: 'Settings',
        path: '/settings',
        icon: Settings,
        description: 'Organisation, scoring defaults & display preferences',
      },
    ],
  },
];

export const ROUTE_META = NAV_SECTIONS.reduce((acc, section) => {
  section.items.forEach((item) => {
    acc[item.path] = {
      title: item.label,
      section: section.label,
      description: item.description,
    };
  });
  return acc;
}, {});
