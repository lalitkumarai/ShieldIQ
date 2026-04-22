import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Clock, Filter, Bell } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import Badge from '../components/common/Badge';
import { SkeletonCard } from '../components/common/Skeleton';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 15000);
    return () => clearInterval(interval);
  }, [filter]);

  const fetchAlerts = async () => {
    try {
      const params = {};
      if (filter !== 'all') params.status = filter;
      const res = await api.get('/api/alerts', { params });
      setAlerts(res.data.alerts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resolveAlert = async (id) => {
    try {
      await api.patch(`/api/alerts/${id}`, { status: 'resolved' });
      toast.success('Alert resolved');
      fetchAlerts();
    } catch (err) {
      toast.error('Failed to update alert');
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'border-l-danger-500 bg-danger-50/30 dark:bg-danger-950/20';
      case 'high': return 'border-l-danger-400 bg-danger-50/20 dark:bg-danger-950/10';
      case 'medium': return 'border-l-warning-500 bg-warning-50/30 dark:bg-warning-950/20';
      default: return 'border-l-primary-500 bg-primary-50/20 dark:bg-primary-950/10';
    }
  };

  const stats = {
    total: alerts.length,
    active: alerts.filter(a => a.status === 'active').length,
    investigating: alerts.filter(a => a.status === 'investigating').length,
    resolved: alerts.filter(a => a.status === 'resolved').length,
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Fraud Alerts</h1>
        <p className="text-surface-500 dark:text-surface-400 mt-1">Real-time fraud detection alerts</p>
      </motion.div>

      {/* Alert Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Alerts', value: stats.total, icon: Bell, color: 'primary' },
          { label: 'Active', value: stats.active, icon: AlertTriangle, color: 'danger' },
          { label: 'Investigating', value: stats.investigating, icon: Clock, color: 'warning' },
          { label: 'Resolved', value: stats.resolved, icon: CheckCircle, color: 'accent' },
        ].map((stat, i) => (
          <GlassCard key={stat.label} delay={i * 0.1} className="!p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-${stat.color}-500/10 flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 text-${stat.color}-500`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-surface-900 dark:text-white">{stat.value}</p>
                <p className="text-xs text-surface-400">{stat.label}</p>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-surface-400" />
        {['all', 'active', 'investigating', 'resolved'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
              filter === f
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                : 'bg-surface-100 dark:bg-surface-800 text-surface-500 hover:bg-surface-200 dark:hover:bg-surface-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : alerts.length === 0 ? (
        <GlassCard className="text-center !py-12">
          <CheckCircle className="w-12 h-12 text-accent-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white">All Clear!</h3>
          <p className="text-surface-400 mt-1">No alerts matching your filter</p>
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert, i) => (
            <motion.div
              key={alert._id || i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`glass-card-solid !p-4 border-l-4 ${getSeverityColor(alert.severity)}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <AlertTriangle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                    alert.severity === 'critical' || alert.severity === 'high' ? 'text-danger-500' :
                    alert.severity === 'medium' ? 'text-warning-500' : 'text-primary-500'
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-surface-900 dark:text-white">
                        {alert.title || 'Suspicious Transaction Detected'}
                      </h3>
                      <Badge variant={
                        alert.severity === 'critical' || alert.severity === 'high' ? 'fraud' :
                        alert.severity === 'medium' ? 'suspicious' : 'info'
                      }>
                        {alert.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-surface-500 dark:text-surface-400 mb-2">
                      {alert.message || alert.description}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-surface-400">
                      <span>{new Date(alert.createdAt).toLocaleString()}</span>
                      {alert.transactionId && <span>TX: {typeof alert.transactionId === 'string' ? alert.transactionId.slice(-8) : alert.transactionId._id.slice(-8)}</span>}
                      <span className={`capitalize font-medium ${
                        alert.status === 'active' ? 'text-danger-500' :
                        alert.status === 'investigating' ? 'text-warning-500' :
                        'text-accent-500'
                      }`}>
                        {alert.status}
                      </span>
                    </div>
                  </div>
                </div>
                {alert.status !== 'resolved' && (
                  <button
                    onClick={() => resolveAlert(alert._id)}
                    className="px-3 py-1.5 rounded-lg bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-400 text-xs font-semibold hover:bg-accent-200 dark:hover:bg-accent-900/50 transition-all flex-shrink-0"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
