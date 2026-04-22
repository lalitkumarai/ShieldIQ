import { motion } from 'framer-motion';

export default function StatCard({ title, value, change, changeType, icon: Icon, color = 'primary', delay = 0 }) {
  const colorMap = {
    primary: {
      bg: 'bg-primary-500/10',
      text: 'text-primary-500',
      iconBg: 'bg-gradient-to-br from-primary-400 to-primary-600',
    },
    accent: {
      bg: 'bg-accent-500/10',
      text: 'text-accent-500',
      iconBg: 'bg-gradient-to-br from-accent-400 to-accent-600',
    },
    danger: {
      bg: 'bg-danger-500/10',
      text: 'text-danger-500',
      iconBg: 'bg-gradient-to-br from-danger-400 to-danger-600',
    },
    warning: {
      bg: 'bg-warning-500/10',
      text: 'text-warning-500',
      iconBg: 'bg-gradient-to-br from-warning-400 to-warning-600',
    },
  };

  const colors = colorMap[color] || colorMap.primary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="glass-card-solid p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-surface-500 dark:text-surface-400">{title}</p>
        <div className={`w-10 h-10 rounded-xl ${colors.iconBg} flex items-center justify-center shadow-lg`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <div className="flex items-end gap-3">
        <h3 className="text-2xl font-bold text-surface-900 dark:text-white">{value}</h3>
        {change && (
          <span className={`text-sm font-semibold pb-0.5 ${
            changeType === 'positive' ? 'text-accent-500' : 
            changeType === 'negative' ? 'text-danger-500' : 'text-surface-400'
          }`}>
            {changeType === 'positive' ? '↑' : changeType === 'negative' ? '↓' : ''} {change}
          </span>
        )}
      </div>
    </motion.div>
  );
}
