import {
  Calculator,
  FileBarChart2,
  FileUp,
  LayoutDashboard,
  MessageSquareText,
  Scale,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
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
        description: 'Procurement workspace overview',
      },
    ],
  },
  {
    id: 'procurement',
    label: 'Procurement',
    items: [
      {
        label: 'Upload Contracts',
        path: '/upload',
        icon: FileUp,
        description: 'Multi-vendor PDF staging',
      },
      {
        label: 'Clause Extraction',
        path: '/extraction',
        icon: Sparkles,
        description: 'Structured contract terms & citations',
      },
      {
        label: 'Vendor Comparison',
        path: '/comparison',
        icon: Scale,
        description: 'Side-by-side criteria evaluation',
      },
      {
        label: 'TCO Analysis',
        path: '/tco',
        icon: Calculator,
        description: 'Total Cost of Ownership breakdown',
      },
      {
        label: 'Risk Detection',
        path: '/risks',
        icon: ShieldAlert,
        description: 'Clause risks & missing terms',
      },
    ],
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    items: [
      {
        label: 'What-If Simulator',
        path: '/simulator',
        icon: SlidersHorizontal,
        badge: 'Signature',
        description: 'Interactive priority & ranking simulator',
      },
      {
        label: 'AI Assistant',
        path: '/assistant',
        icon: MessageSquareText,
        description: 'Evidence-based contract Q&A',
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
        description: 'Generated analysis reports',
      },
      {
        label: 'Settings',
        path: '/settings',
        icon: Settings,
        description: 'Workspace & scoring preferences',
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
