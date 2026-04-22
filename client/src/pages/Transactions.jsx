import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, Download, ChevronLeft, ChevronRight,
  ArrowUpDown, Eye, MessageSquare, X, Send,
} from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import Badge from '../components/common/Badge';
import { SkeletonTable } from '../components/common/Skeleton';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterLabel, setFilterLabel] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedTx, setSelectedTx] = useState(null);
  const [note, setNote] = useState('');
  const [sortBy, setSortBy] = useState('-createdAt');

  useEffect(() => {
    fetchTransactions();
  }, [page, filterLabel, sortBy]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 15, sort: sortBy };
      if (filterLabel !== 'all') params.label = filterLabel;
      if (search) params.search = search;
      const res = await api.get('/api/transactions', { params });
      setTransactions(res.data.transactions || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchTransactions();
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/api/transactions/${id}/status`, { status });
      toast.success(`Marked as ${status}`);
      fetchTransactions();
      setSelectedTx(null);
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  const addNote = async (id) => {
    if (!note.trim()) return;
    try {
      await api.post(`/api/transactions/${id}/notes`, { text: note });
      toast.success('Note added');
      setNote('');
      const res = await api.get(`/api/transactions/${id}`);
      setSelectedTx(res.data);
    } catch (err) {
      toast.error('Failed to add note');
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Amount', 'Merchant', 'Label', 'Risk Score', 'Date'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(tx =>
        [tx._id, tx.amount, tx.merchantName, tx.label, tx.riskScore, new Date(tx.createdAt).toLocaleDateString()].join(',')
      )
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast.success('CSV exported');
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Transactions</h1>
        <p className="text-surface-500 dark:text-surface-400 mt-1">Monitor and manage all transactions</p>
      </motion.div>

      {/* Filters Bar */}
      <GlassCard delay={0.1} hover={false} className="!p-4">
        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleSearch} className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input
              type="text"
              placeholder="Search by merchant, user, ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10 !py-2 !rounded-xl text-sm"
            />
          </form>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-surface-400" />
            {['all', 'legit', 'suspicious', 'fraud'].map((label) => (
              <button
                key={label}
                onClick={() => { setFilterLabel(label); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  filterLabel === label
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                    : 'bg-surface-100 dark:bg-surface-800 text-surface-500 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button onClick={exportCSV} className="btn-ghost !py-2 !px-4 text-sm flex items-center gap-2">
            <Download className="w-4 h-4" /> Export
          </button>
        </div>
      </GlassCard>

      {/* Table */}
      {loading ? (
        <SkeletonTable rows={10} />
      ) : (
        <GlassCard delay={0.2} hover={false} className="!p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200/50 dark:border-surface-700/50">
                  {['Transaction ID', 'User', 'Merchant', 'Amount', 'Risk Score', 'Label', 'Status', 'Date', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">
                      <span className="flex items-center gap-1">
                        {h}
                        {h && <ArrowUpDown className="w-3 h-3 opacity-40" />}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-200/30 dark:divide-surface-700/30">
                {transactions.map((tx, i) => (
                  <motion.tr
                    key={tx._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-surface-50/50 dark:hover:bg-surface-800/30 transition-colors cursor-pointer"
                    onClick={() => setSelectedTx(tx)}
                  >
                    <td className="px-4 py-3 text-sm font-mono text-surface-500 dark:text-surface-400">
                      {tx._id?.slice(-8) || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-surface-900 dark:text-white">{tx.userName || 'Unknown'}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-600 dark:text-surface-300">{tx.merchantName || '—'}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-surface-900 dark:text-white">
                      ${tx.amount?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-12 bg-surface-200 dark:bg-surface-700 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${
                              tx.riskScore > 70 ? 'bg-danger-500' : tx.riskScore > 40 ? 'bg-warning-500' : 'bg-accent-500'
                            }`}
                            style={{ width: `${tx.riskScore || 0}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-surface-500">{tx.riskScore || 0}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={tx.label} dot>{tx.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium capitalize ${
                        tx.investigationStatus === 'resolved' ? 'text-accent-500' :
                        tx.investigationStatus === 'investigating' ? 'text-warning-500' :
                        'text-surface-400'
                      }`}>
                        {tx.investigationStatus || 'pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-surface-400">
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <Eye className="w-4 h-4 text-surface-300" />
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-surface-200/50 dark:border-surface-700/50">
            <p className="text-sm text-surface-400">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 disabled:opacity-30 transition-all"
              >
                <ChevronLeft className="w-4 h-4 text-surface-500" />
              </button>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 disabled:opacity-30 transition-all"
              >
                <ChevronRight className="w-4 h-4 text-surface-500" />
              </button>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Transaction Detail Modal */}
      <AnimatePresence>
        {selectedTx && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setSelectedTx(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card-solid w-full max-w-lg max-h-[80vh] overflow-y-auto p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Transaction Details</h3>
                <button onClick={() => setSelectedTx(null)} className="p-1 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800">
                  <X className="w-5 h-5 text-surface-400" />
                </button>
              </div>

              <div className="space-y-3 mb-6">
                {[
                  ['ID', selectedTx._id],
                  ['Amount', `$${selectedTx.amount?.toLocaleString()}`],
                  ['Merchant', selectedTx.merchantName],
                  ['User', selectedTx.userName],
                  ['Location', selectedTx.location || 'N/A'],
                  ['Device', selectedTx.device || 'N/A'],
                  ['Risk Score', `${selectedTx.riskScore || 0}%`],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-sm text-surface-500 dark:text-surface-400">{label}</span>
                    <span className="text-sm font-medium text-surface-900 dark:text-white">{val}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center">
                  <span className="text-sm text-surface-500 dark:text-surface-400">Label</span>
                  <Badge variant={selectedTx.label} dot>{selectedTx.label}</Badge>
                </div>
              </div>

              {/* Reasons */}
              {selectedTx.reasons?.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-surface-900 dark:text-white mb-2">Risk Factors</h4>
                  <div className="space-y-1">
                    {selectedTx.reasons.map((reason, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-surface-500 dark:text-surface-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-danger-500" />
                        {reason}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Status Actions */}
              <div className="flex gap-2 mb-6">
                <button onClick={() => updateStatus(selectedTx._id, 'investigating')} className="flex-1 px-4 py-2 rounded-xl bg-warning-100 dark:bg-warning-900/30 text-warning-700 dark:text-warning-400 text-sm font-semibold hover:bg-warning-200 dark:hover:bg-warning-900/50 transition-all">
                  Investigating
                </button>
                <button onClick={() => updateStatus(selectedTx._id, 'resolved')} className="flex-1 px-4 py-2 rounded-xl bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-400 text-sm font-semibold hover:bg-accent-200 dark:hover:bg-accent-900/50 transition-all">
                  Resolved
                </button>
              </div>

              {/* Notes */}
              <div>
                <h4 className="text-sm font-semibold text-surface-900 dark:text-white mb-2">Notes</h4>
                {selectedTx.notes?.map((n, i) => (
                  <div key={i} className="mb-2 p-2 rounded-lg bg-surface-100 dark:bg-surface-800 text-sm text-surface-600 dark:text-surface-300">
                    <p>{n.text}</p>
                    <p className="text-xs text-surface-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                ))}
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a note..."
                    className="input-field !py-2 text-sm flex-1"
                    onKeyDown={(e) => e.key === 'Enter' && addNote(selectedTx._id)}
                  />
                  <button onClick={() => addNote(selectedTx._id)} className="p-2 rounded-xl gradient-primary text-white">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
