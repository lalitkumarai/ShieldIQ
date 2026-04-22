import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  Activity,
  Users,
  Zap,
  Eye,
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import GlassCard from '../components/common/GlassCard';
import Badge from '../components/common/Badge';
import { SkeletonCard, SkeletonChart } from '../components/common/Skeleton';
import TransactionTrendChart from '../components/charts/TransactionTrendChart';
import FraudDistributionChart from '../components/charts/FraudDistributionChart';
import ActivityHeatmap from '../components/charts/ActivityHeatmap';
import RiskGauge from '../components/charts/RiskGauge';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [riskyUsers, setRiskyUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotifications();

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, txRes, alertRes] = await Promise.all([
        api.get('/api/dashboard/stats'),
        api.get('/api/transactions?limit=8&sort=-createdAt'),
        api.get('/api/alerts?limit=5&sort=-createdAt'),
      ]);
      setStats(statsRes.data);
      setRecentTransactions(txRes.data.transactions || []);
      setAlerts(alertRes.data.alerts || []);
      setRiskyUsers(statsRes.data.riskyUsers || []);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // Poll for updates every 10 seconds
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [fetchData]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Dashboard</h1>
          <p className="text-surface-500 dark:text-surface-400 mt-1">Loading real-time data...</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2"><SkeletonChart /></div>
          <SkeletonChart />
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Transactions',
      value: stats?.totalTransactions?.toLocaleString() || '0',
      change: stats?.txChange || '+12.5%',
      changeType: 'positive',
      icon: ArrowLeftRight,
      color: 'primary',
    },
    {
      title: 'Fraud Detected',
      value: stats?.fraudCount?.toLocaleString() || '0',
      change: stats?.fraudChange || '-3.2%',
      changeType: 'positive',
      icon: AlertTriangle,
      color: 'danger',
    },
    {
      title: 'Active Alerts',
      value: stats?.activeAlerts?.toLocaleString() || '0',
      change: stats?.alertChange || '+5',
      changeType: 'negative',
      icon: Activity,
      color: 'warning',
    },
    {
      title: 'System Health',
      value: stats?.systemHealth || '99.2%',
      change: 'Operational',
      changeType: 'positive',
      icon: ShieldCheck,
      color: 'accent',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Dashboard</h1>
        <p className="text-surface-500 dark:text-surface-400 mt-1">
          Real-time fraud detection overview
        </p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <StatCard key={stat.title} {...stat} delay={i * 0.1} />
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <GlassCard delay={0.2}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Transaction Trends</h3>
                <p className="text-sm text-surface-400">Last 30 days</p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-primary-500" /> Total</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-danger-500" /> Fraud</span>
              </div>
            </div>
            <TransactionTrendChart data={stats?.trendData} />
          </GlassCard>
        </div>

        <GlassCard delay={0.3}>
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Fraud Distribution</h3>
          <FraudDistributionChart data={stats?.distributionData} />
        </GlassCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard delay={0.4}>
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Overall Risk Score</h3>
          <RiskGauge score={stats?.riskScore || 34} />
        </GlassCard>

        <div className="lg:col-span-2">
          <GlassCard delay={0.5}>
            <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Activity Heatmap</h3>
            <ActivityHeatmap data={stats?.heatmapData} />
          </GlassCard>
        </div>
      </div>

      {/* Bottom section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Live Transaction Feed */}
        <GlassCard delay={0.6} hover={false}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Live Transactions</h3>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent-500" />
              </span>
              <span className="text-xs text-accent-500 font-medium">Live</span>
            </div>
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {recentTransactions.map((tx, i) => (
              <motion.div
                key={tx._id || i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-100/50 dark:hover:bg-surface-800/50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    tx.label === 'fraud' ? 'bg-danger-100 dark:bg-danger-900/30' :
                    tx.label === 'suspicious' ? 'bg-warning-100 dark:bg-warning-900/30' :
                    'bg-accent-100 dark:bg-accent-900/30'
                  }`}>
                    <ArrowLeftRight className={`w-4 h-4 ${
                      tx.label === 'fraud' ? 'text-danger-500' :
                      tx.label === 'suspicious' ? 'text-warning-500' :
                      'text-accent-500'
                    }`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-surface-900 dark:text-white">
                      {tx.merchantName || tx.description || 'Transaction'}
                    </p>
                    <p className="text-xs text-surface-400">
                      {tx.userName || 'User'} • {new Date(tx.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-3">
                  <div>
                    <p className="text-sm font-semibold text-surface-900 dark:text-white">
                      ${tx.amount?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                    </p>
                    <Badge variant={tx.label || 'legit'} dot>{tx.label || 'legit'}</Badge>
                  </div>
                  <Eye className="w-4 h-4 text-surface-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* Alerts + Risky Users */}
        <div className="space-y-4">
          {/* Recent Alerts */}
          <GlassCard delay={0.7} hover={false}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Recent Alerts</h3>
              <span className="text-xs text-primary-500 font-medium cursor-pointer hover:text-primary-600">View All →</span>
            </div>
            <div className="space-y-2">
              {alerts.slice(0, 4).map((alert, i) => (
                <motion.div
                  key={alert._id || i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-danger-50/50 dark:bg-danger-950/20 border border-danger-100/50 dark:border-danger-900/30"
                >
                  <AlertTriangle className="w-4 h-4 text-danger-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-900 dark:text-white truncate">
                      {alert.title || alert.message || 'Suspicious activity detected'}
                    </p>
                    <p className="text-xs text-surface-400">
                      {new Date(alert.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Badge variant={alert.severity === 'high' ? 'fraud' : alert.severity === 'medium' ? 'suspicious' : 'info'}>
                    {alert.severity || 'medium'}
                  </Badge>
                </motion.div>
              ))}
              {alerts.length === 0 && (
                <p className="text-sm text-surface-400 text-center py-4">No recent alerts</p>
              )}
            </div>
          </GlassCard>

          {/* Top Risky Users */}
          <GlassCard delay={0.8} hover={false}>
            <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Top Risky Users</h3>
            <div className="space-y-3">
              {(riskyUsers.length > 0 ? riskyUsers : [
                { name: 'No data available', riskScore: 0 }
              ]).slice(0, 5).map((user, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {user.name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{user.name}</p>
                    <div className="w-full bg-surface-200 dark:bg-surface-700 rounded-full h-1.5 mt-1">
                      <div
                        className={`h-1.5 rounded-full ${
                          user.riskScore > 70 ? 'bg-danger-500' :
                          user.riskScore > 40 ? 'bg-warning-500' :
                          'bg-accent-500'
                        }`}
                        style={{ width: `${user.riskScore || 0}%` }}
                      />
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${
                    user.riskScore > 70 ? 'text-danger-500' :
                    user.riskScore > 40 ? 'text-warning-500' :
                    'text-accent-500'
                  }`}>
                    {user.riskScore || 0}%
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
