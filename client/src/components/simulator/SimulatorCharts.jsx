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
      <div className="rounded-xl border border-[#29292D] bg-[#101012] p-4">
        <div className="mb-3">
          <h3 className="text-xs font-semibold text-[#F5F5F5]">
            Before vs. After Score Comparison
          </h3>
          <p className="text-[11px] text-[#686872]">
            Weighted score (0&ndash;100) compared against {baselineLabel}
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisonChartData}
              margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#29292D" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#9999A1', fontSize: 12 }}
                axisLine={{ stroke: '#29292D' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#686872', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#1D1D20' }}
                contentStyle={{
                  backgroundColor: '#171719',
                  borderColor: '#29292D',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: '#F5F5F5',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#9999A1' }} />
              <Bar
                dataKey="baseline"
                name={baselineLabel}
                fill="#3F3F46"
                radius={[5, 5, 0, 0]}
                maxBarSize={36}
              />
              <Bar
                dataKey="current"
                name="Active Scenario"
                fill="#8B5CF6"
                radius={[5, 5, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-[#29292D] bg-[#101012] p-4">
        <div className="mb-3">
          <h3 className="text-xs font-semibold text-[#F5F5F5]">
            Criteria Contribution Breakdown
          </h3>
          <p className="text-[11px] text-[#686872]">
            Weighted points contributed per criterion in the active scenario
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={contributionChartData}
              margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#29292D" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#9999A1', fontSize: 12 }}
                axisLine={{ stroke: '#29292D' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#686872', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#1D1D20' }}
                contentStyle={{
                  backgroundColor: '#171719',
                  borderColor: '#29292D',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: '#F5F5F5',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#9999A1' }} />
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
