import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const defaultData = [
  { name: 'Legit', value: 8542, color: '#10b981' },
  { name: 'Suspicious', value: 423, color: '#f59e0b' },
  { name: 'Fraud', value: 187, color: '#ef4444' },
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    return (
      <div className="glass-card-solid p-3 !rounded-xl text-sm">
        <p className="font-semibold text-surface-900 dark:text-white">
          <span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: item.payload.color }} />
          {item.name}
        </p>
        <p className="text-surface-500 dark:text-surface-400 mt-0.5">
          {item.value.toLocaleString()} transactions ({((item.value / defaultData.reduce((s, d) => s + d.value, 0)) * 100).toFixed(1)}%)
        </p>
      </div>
    );
  }
  return null;
};

export default function FraudDistributionChart({ data }) {
  const chartData = data || defaultData;
  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="flex flex-col items-center">
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={4}
            dataKey="value"
            strokeWidth={0}
          >
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex gap-4 mt-2">
        {chartData.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-surface-500 dark:text-surface-400">{entry.name}</span>
            <span className="font-semibold text-surface-900 dark:text-white">
              {((entry.value / total) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
