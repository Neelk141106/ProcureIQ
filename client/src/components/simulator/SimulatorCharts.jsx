import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SCORING_CRITERIA } from '../../data/criteria.js';

function SimulatorCharts({ baseline = [], current = [], baselineLabel = 'Baseline' }) {
  if (!current.length) return null;

  const baselineMap = new Map(baseline.map((v) => [v.id, v]));

  const comparisonChartData = current.map((vendor) => ({
    name: vendor.name.replace('Illustrative ', ''),
    baseline: baselineMap.get(vendor.id)?.totalScore ?? 0,
    current: vendor.totalScore,
  }));

  const contributionChartData = current.map((vendor) => {
    const row = {
      name: vendor.name.replace('Illustrative ', ''),
    };
    SCORING_CRITERIA.forEach((criterion) => {
      row[criterion.key] = vendor.contributions?.[criterion.key] ?? 0;
    });
    return row;
  });

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div>
        <div className="mb-3">
          <h3 className="text-xs font-semibold text-slate-900">
            Before vs. After Score Comparison
          </h3>
          <p className="text-[11px] text-slate-500">
            Total weighted score (0&ndash;100) compared against {baselineLabel}
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisonChartData}
              margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#334155', fontSize: 12 }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '10px',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar
                dataKey="baseline"
                name={baselineLabel}
                fill="#cbd5e1"
                radius={[5, 5, 0, 0]}
                maxBarSize={36}
              />
              <Bar
                dataKey="current"
                name="Active Scenario"
                fill="#6d28d9"
                radius={[5, 5, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <div className="mb-3">
          <h3 className="text-xs font-semibold text-slate-900">
            Criteria Contribution Breakdown
          </h3>
          <p className="text-[11px] text-slate-500">
            Exact weighted points each criterion contributes in the active scenario
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={contributionChartData}
              margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#334155', fontSize: 12 }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '10px',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              {SCORING_CRITERIA.map((criterion, index) => (
                <Bar
                  key={criterion.key}
                  dataKey={criterion.key}
                  name={criterion.shortLabel}
                  stackId="contrib"
                  fill={criterion.color}
                  radius={
                    index === SCORING_CRITERIA.length - 1 ? [5, 5, 0, 0] : [0, 0, 0, 0]
                  }
                  maxBarSize={48}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default SimulatorCharts;
