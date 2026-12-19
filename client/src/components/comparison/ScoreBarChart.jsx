import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const BAR_COLORS = ['#8B5CF6', '#6366F1', '#10B981', '#38BDF8', '#71717A'];

function ScoreBarChart({ data = [] }) {
  if (!data.length) return null;

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 16, left: -8, bottom: 8 }}>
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
          <Bar dataKey="totalScore" name="Weighted Score" radius={[6, 6, 0, 0]} maxBarSize={56}>
            {data.map((entry, index) => (
              <Cell
                key={entry.id || entry.name}
                fill={BAR_COLORS[index % BAR_COLORS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ScoreBarChart;
