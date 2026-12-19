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

const COST_COLORS = {
  basePrice: '#8B5CF6',
  installation: '#6366F1',
  transportation: '#10B981',
  maintenance: '#38BDF8',
  serviceCharges: '#F59E0B',
  training: '#71717A',
  operational: '#52525B',
  otherCharges: '#A1A1AA',
};

function TcoBreakdownChart({ data = [], categories = [] }) {
  if (!data.length) return null;

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#29292D" vertical={false} />
          <XAxis
            dataKey="vendor"
            tick={{ fill: '#9999A1', fontSize: 12 }}
            axisLine={{ stroke: '#29292D' }}
            tickLine={false}
          />
          <YAxis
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
          {categories.map((cat) => (
            <Bar
              key={cat.key}
              dataKey={cat.key}
              name={cat.label}
              stackId="tco"
              fill={COST_COLORS[cat.key] || '#71717A'}
              maxBarSize={56}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default TcoBreakdownChart;
