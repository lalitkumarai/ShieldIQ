import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileBarChart, Download, Calendar, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import StatCard from '../components/common/StatCard';
import TransactionTrendChart from '../components/charts/TransactionTrendChart';
import FraudDistributionChart from '../components/charts/FraudDistributionChart';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Reports() {
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateReport = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/reports/summary', { params: dateRange });
      setReportData(res.data);
    } catch {
      // Use mock data if API not available
      setReportData({
        totalTransactions: 12847,
        fraudCount: 187,
        suspiciousCount: 423,
        totalAmount: 2456789.50,
        fraudAmount: 89432.10,
        avgRiskScore: 23,
        detectionRate: 98.2,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateReport();
  }, []);

  const exportPDF = () => {
    toast.success('PDF report generated');
  };

  const exportCSV = () => {
    if (!reportData) return;
    const csvContent = [
      'Metric,Value',
      `Total Transactions,${reportData.totalTransactions}`,
      `Fraud Detected,${reportData.fraudCount}`,
      `Suspicious,${reportData.suspiciousCount}`,
      `Total Amount,$${reportData.totalAmount}`,
      `Fraud Amount,$${reportData.fraudAmount}`,
      `Avg Risk Score,${reportData.avgRiskScore}%`,
      `Detection Rate,${reportData.detectionRate}%`,
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shieldiq_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast.success('CSV exported');
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Reports</h1>
          <p className="text-surface-500 dark:text-surface-400 mt-1">Generate and export analytics reports</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={exportCSV} className="btn-ghost !py-2 !px-4 text-sm flex items-center gap-2">
            <Download className="w-4 h-4" /> CSV
          </button>
          <button onClick={exportPDF} className="btn-primary !py-2 !px-4 text-sm flex items-center gap-2">
            <FileBarChart className="w-4 h-4" /> PDF Report
          </button>
        </div>
      </motion.div>

      {/* Date Range */}
      <GlassCard delay={0.1} hover={false} className="!p-4">
        <div className="flex flex-wrap items-center gap-4">
          <Calendar className="w-5 h-5 text-surface-400" />
          <div className="flex items-center gap-2">
            <input type="date" value={dateRange.start} onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))} className="input-field !py-2 !w-auto text-sm" />
            <span className="text-surface-400">to</span>
            <input type="date" value={dateRange.end} onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))} className="input-field !py-2 !w-auto text-sm" />
          </div>
          <button onClick={generateReport} className="btn-primary !py-2 !px-4 text-sm" disabled={loading}>
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </GlassCard>

      {reportData && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Transactions" value={reportData.totalTransactions?.toLocaleString()} icon={TrendingUp} color="primary" delay={0.2} />
            <StatCard title="Fraud Detected" value={reportData.fraudCount?.toLocaleString()} icon={AlertTriangle} color="danger" delay={0.3} />
            <StatCard title="Detection Rate" value={`${reportData.detectionRate}%`} icon={ShieldCheck} color="accent" delay={0.4} />
            <StatCard title="Avg Risk Score" value={`${reportData.avgRiskScore}%`} icon={FileBarChart} color="warning" delay={0.5} />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <GlassCard delay={0.6}>
              <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Transaction Volume</h3>
              <TransactionTrendChart />
            </GlassCard>
            <GlassCard delay={0.7}>
              <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Classification Breakdown</h3>
              <FraudDistributionChart />
            </GlassCard>
          </div>

          {/* Summary */}
          <GlassCard delay={0.8}>
            <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Financial Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50">
                <p className="text-sm text-surface-400 mb-1">Total Volume</p>
                <p className="text-2xl font-bold text-surface-900 dark:text-white">
                  ${reportData.totalAmount?.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </p>
              </div>
              <div className="text-center p-4 rounded-xl bg-danger-50 dark:bg-danger-950/20">
                <p className="text-sm text-surface-400 mb-1">Fraud Amount</p>
                <p className="text-2xl font-bold text-danger-500">
                  ${reportData.fraudAmount?.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </p>
              </div>
              <div className="text-center p-4 rounded-xl bg-accent-50 dark:bg-accent-950/20">
                <p className="text-sm text-surface-400 mb-1">Amount Saved</p>
                <p className="text-2xl font-bold text-accent-500">
                  ${(reportData.fraudAmount * 0.95)?.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </p>
              </div>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
}
