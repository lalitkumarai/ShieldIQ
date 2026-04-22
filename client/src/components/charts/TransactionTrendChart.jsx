import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

const defaultData = [
  { date: 'Jan 1', total: 245, fraud: 12 },
  { date: 'Jan 5', total: 312, fraud: 18 },
  { date: 'Jan 10', total: 278, fraud: 8 },
  { date: 'Jan 15', total: 420, fraud: 25 },
  { date: 'Jan 20', total: 380, fraud: 15 },
  { date: 'Jan 25', total: 510, fraud: 32 },
  { date: 'Feb 1', total: 445, fraud: 22 },
  { date: 'Feb 5', total: 390, fraud: 14 },
  { date: 'Feb 10', total: 520, fraud: 28 },
  { date: 'Feb 15', total: 480, fraud: 20 },
  { date: 'Feb 20', total: 560, fraud: 35 },
  { date: 'Feb 25', total: 610, fraud: 30 },
  { date: 'Mar 1', total: 550, fraud: 18 },
  { date: 'Mar 5', total: 640, fraud: 22 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card-solid p-3 !rounded-xl text-sm">
        <p className="font-semibold text-surface-900 dark:text-white mb-1">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} className="text-surface-500 dark:text-surface-400">
            <span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: entry.color }} />
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function TransactionTrendChart({ data }) {
  const { isDark } = useTheme();
  const chartData = data || defaultData;

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="fraudGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={isDark ? '#334155' : '#e2e8f0'}
          vertical={false}
        />
        <XAxis
          dataKey="date"
          axisLine={false}
          tickLine={false}
          tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="total"
          name="Total"
          stroke="#6366f1"
          strokeWidth={2.5}
          fill="url(#totalGradient)"
        />
        <Area
          type="monotone"
          dataKey="fraud"
          name="Fraud"
          stroke="#ef4444"
          strokeWidth={2.5}
          fill="url(#fraudGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
