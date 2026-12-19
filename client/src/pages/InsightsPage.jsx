import { FileQuestion, MessageSquareText, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Tabs from '../components/common/Tabs.jsx';
import AssistantPage from './AssistantPage.jsx';
import RisksPage from './RisksPage.jsx';

const INSIGHTS_TABS = [
  { key: 'overview', label: 'Risk Overview', icon: ShieldCheck },
  { key: 'risks', label: 'Contractual Risks', icon: ShieldAlert },
  { key: 'missing', label: 'Missing Clauses', icon: FileQuestion },
  { key: 'assistant', label: 'AI Assistant', icon: MessageSquareText },
];

function InsightsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const activeTab = INSIGHTS_TABS.some((t) => t.key === requestedTab)
    ? requestedTab
    : 'overview';

  const setTab = (key) => {
    setSearchParams({ tab: key }, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Risk & Insights"
        description="Unified intelligence hub combining contractual risk audits, missing-clause detection, and the evidence-based AI Procurement Assistant."
        badge={<Badge variant="purple">Live · Evidence-Grounded</Badge>}
      />

      <Tabs items={INSIGHTS_TABS} activeKey={activeTab} onChange={setTab} />

      {(activeTab === 'overview' || activeTab === 'risks') && (
        <RisksPage embedded mode="all" />
      )}

      {activeTab === 'missing' && <RisksPage embedded mode="missing" />}

      {activeTab === 'assistant' && <AssistantPage embedded />}
    </div>
  );
}

export default InsightsPage;
