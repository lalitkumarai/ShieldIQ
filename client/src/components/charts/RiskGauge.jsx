import { motion } from 'framer-motion';

export default function RiskGauge({ score = 34 }) {
  const getColor = (s) => {
    if (s < 30) return { ring: '#10b981', text: 'text-accent-500', label: 'Low Risk', bg: 'from-accent-400 to-accent-600' };
    if (s < 60) return { ring: '#f59e0b', text: 'text-warning-500', label: 'Medium Risk', bg: 'from-warning-400 to-warning-600' };
    return { ring: '#ef4444', text: 'text-danger-500', label: 'High Risk', bg: 'from-danger-400 to-danger-600' };
  };

  const config = getColor(score);
  const circumference = 2 * Math.PI * 80;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48">
        <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 180 180">
          <circle
            cx="90"
            cy="90"
            r="80"
            fill="none"
            strokeWidth="12"
            className="stroke-surface-200 dark:stroke-surface-700"
          />
          <motion.circle
            cx="90"
            cy="90"
            r="80"
            fill="none"
            strokeWidth="12"
            stroke={config.ring}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className={`text-4xl font-bold ${config.text}`}
          >
            {score}
          </motion.span>
          <span className="text-xs text-surface-400 mt-1">out of 100</span>
        </div>
      </div>
      <div className={`mt-4 px-4 py-1.5 rounded-full bg-gradient-to-r ${config.bg} text-white text-sm font-semibold`}>
        {config.label}
      </div>
    </div>
  );
}
