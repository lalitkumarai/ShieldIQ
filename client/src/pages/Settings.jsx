import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Bell, Palette, Key, Save, Moon, Sun, Monitor } from 'lucide-react';
import GlassCard from '../components/common/GlassCard';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Settings() {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    fraudAlerts: true,
    weeklyReport: false,
  });

  const saveProfile = () => {
    toast.success('Profile updated');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Settings</h1>
        <p className="text-surface-500 dark:text-surface-400 mt-1">Manage your preferences</p>
      </motion.div>

      {/* Profile */}
      <GlassCard delay={0.1}>
        <div className="flex items-center gap-3 mb-6">
          <User className="w-5 h-5 text-primary-500" />
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Profile</h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Name</label>
            <input type="text" value={profile.name} onChange={(e) => setProfile(p => ({ ...p, name: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Email</label>
            <input type="email" value={profile.email} onChange={(e) => setProfile(p => ({ ...p, email: e.target.value }))} className="input-field" />
          </div>
          <button onClick={saveProfile} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> Save Changes
          </button>
        </div>
      </GlassCard>

      {/* Appearance */}
      <GlassCard delay={0.2}>
        <div className="flex items-center gap-3 mb-6">
          <Palette className="w-5 h-5 text-primary-500" />
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Appearance</h3>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-surface-900 dark:text-white">Theme</p>
            <p className="text-xs text-surface-400 mt-0.5">Toggle between dark and light mode</p>
          </div>
          <button
            onClick={toggleTheme}
            className="relative w-16 h-8 rounded-full bg-surface-200 dark:bg-surface-700 transition-colors"
          >
            <motion.div
              animate={{ x: isDark ? 32 : 4 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="absolute top-1 w-6 h-6 rounded-full gradient-primary flex items-center justify-center shadow-lg"
            >
              {isDark ? <Moon className="w-3 h-3 text-white" /> : <Sun className="w-3 h-3 text-white" />}
            </motion.div>
          </button>
        </div>
      </GlassCard>

      {/* Notifications */}
      <GlassCard delay={0.3}>
        <div className="flex items-center gap-3 mb-6">
          <Bell className="w-5 h-5 text-primary-500" />
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Notifications</h3>
        </div>
        <div className="space-y-4">
          {[
            { key: 'email', label: 'Email Notifications', desc: 'Receive alerts via email' },
            { key: 'push', label: 'Push Notifications', desc: 'Browser push notifications' },
            { key: 'fraudAlerts', label: 'Fraud Alerts', desc: 'Immediate notification for fraud detection' },
            { key: 'weeklyReport', label: 'Weekly Report', desc: 'Receive weekly summary emails' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-surface-900 dark:text-white">{item.label}</p>
                <p className="text-xs text-surface-400 mt-0.5">{item.desc}</p>
              </div>
              <button
                onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  notifications[item.key] ? 'bg-primary-500' : 'bg-surface-300 dark:bg-surface-600'
                }`}
              >
                <motion.div
                  animate={{ x: notifications[item.key] ? 24 : 2 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm"
                />
              </button>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Security */}
      <GlassCard delay={0.4}>
        <div className="flex items-center gap-3 mb-6">
          <Key className="w-5 h-5 text-primary-500" />
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Security</h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Current Password</label>
            <input type="password" placeholder="••••••••" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">New Password</label>
            <input type="password" placeholder="••••••••" className="input-field" />
          </div>
          <button className="btn-primary flex items-center gap-2">
            <Key className="w-4 h-4" /> Update Password
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
