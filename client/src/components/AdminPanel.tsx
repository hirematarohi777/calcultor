import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  ShieldAlert, 
  Users, 
  Calculator, 
  CreditCard, 
  TrendingUp, 
  Trash2, 
  RefreshCw, 
  Search, 
  Database, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  UserPlus,
  ShieldCheck,
  Check,
  AlertTriangle
} from 'lucide-react';

interface StatsType {
  totalUsers: number;
  premiumUsers: number;
  freeUsers: number;
  totalCalculations: number;
  totalTransactions: number;
  totalRevenue: number;
  dbConnected: boolean;
}

interface UserProfileType {
  _id: string;
  clerkId: string;
  email: string;
  name: string;
  plan: 'free' | 'pro';
  dailyCalculationCount: number;
  createdAt: string;
}

interface CalculationLogType {
  _id: string;
  userId: string;
  expression: string;
  result: string;
  mode: 'standard' | 'scientific';
  timestamp: string;
}

interface TransactionLogType {
  _id: string;
  userId: string;
  orderId: string;
  paymentId?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

interface AdminPanelProps {
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'calculations' | 'transactions'>('overview');
  const [stats, setStats] = useState<StatsType | null>(null);
  const [users, setUsers] = useState<UserProfileType[]>([]);
  const [calculations, setCalculations] = useState<CalculationLogType[]>([]);
  const [transactions, setTransactions] = useState<TransactionLogType[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  
  // Search states
  const [userSearch, setUserSearch] = useState('');
  const [calcSearch, setCalcSearch] = useState('');
  const [txSearch, setTxSearch] = useState('');

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch stats
      const statsRes = await fetch(`${BACKEND_URL}/api/admin/stats`);
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // Fetch users
      const usersRes = await fetch(`${BACKEND_URL}/api/admin/users`);
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }

      // Fetch calculations
      const calcsRes = await fetch(`${BACKEND_URL}/api/admin/calculations`);
      if (calcsRes.ok) {
        const calcsData = await calcsRes.json();
        setCalculations(calcsData);
      }

      // Fetch transactions
      const txRes = await fetch(`${BACKEND_URL}/api/admin/transactions`);
      if (txRes.ok) {
        const txData = await txRes.json();
        setTransactions(txData);
      }
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTogglePlan = async (clerkId: string, currentPlan: 'free' | 'pro') => {
    const newPlan = currentPlan === 'free' ? 'pro' : 'free';
    setActionLoading(`plan-${clerkId}`);
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/users/${clerkId}/plan`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: newPlan })
      });
      if (res.ok) {
        // Update local state
        setUsers(prev => prev.map(u => u.clerkId === clerkId ? { ...u, plan: newPlan } : u));
        // Refresh stats
        const statsRes = await fetch(`${BACKEND_URL}/api/admin/stats`);
        if (statsRes.ok) setStats(await statsRes.json());
      } else {
        alert('Failed to update plan.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteUser = async (clerkId: string) => {
    if (!window.confirm('Are you sure you want to delete this user? This will also remove all calculation logs and transactions for this user.')) return;
    setActionLoading(`delete-${clerkId}`);
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/users/${clerkId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setUsers(prev => prev.filter(u => u.clerkId !== clerkId));
        setCalculations(prev => prev.filter(c => c.userId !== clerkId));
        setTransactions(prev => prev.filter(t => t.userId !== clerkId));
        // Refresh stats
        const statsRes = await fetch(`${BACKEND_URL}/api/admin/stats`);
        if (statsRes.ok) setStats(await statsRes.json());
      } else {
        alert('Failed to delete user.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleResetLimits = async () => {
    if (!window.confirm('Are you sure you want to reset daily limits for all users?')) return;
    setActionLoading('reset-limits');
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/reset-limits`, {
        method: 'POST'
      });
      if (res.ok) {
        setUsers(prev => prev.map(u => ({ ...u, dailyCalculationCount: 0 })));
        alert('Daily limits reset successfully for all users.');
      } else {
        alert('Failed to reset daily limits.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  // Filters
  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(userSearch.toLowerCase()) || 
    (u.name && u.name.toLowerCase().includes(userSearch.toLowerCase())) ||
    u.clerkId.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredCalculations = calculations.filter(c => 
    c.expression.toLowerCase().includes(calcSearch.toLowerCase()) || 
    c.result.toLowerCase().includes(calcSearch.toLowerCase()) ||
    c.userId.toLowerCase().includes(calcSearch.toLowerCase())
  );

  const filteredTransactions = transactions.filter(t => 
    t.orderId.toLowerCase().includes(txSearch.toLowerCase()) || 
    (t.paymentId && t.paymentId.toLowerCase().includes(txSearch.toLowerCase())) ||
    t.userId.toLowerCase().includes(txSearch.toLowerCase()) ||
    t.status.toLowerCase().includes(txSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-premium-darkBg text-slate-800 dark:text-zinc-100 transition-colors duration-300 pb-12">
      
      {/* Background lights */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-br from-blue-500/5 to-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Nav */}
      <nav className="glass-panel sticky top-0 z-40 border-b border-slate-200/50 dark:border-white/5 py-4 px-6 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 dark:border-zinc-800 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-r from-red-500 to-amber-500 flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-amber-500/10">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <span className="font-extrabold tracking-tight text-lg font-sans">
              CalcPro <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400">Admin Control</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 dark:border-zinc-800 dark:hover:bg-zinc-800/40 text-xs font-semibold transition-colors text-slate-600 dark:text-zinc-300"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>

          <button
            onClick={handleResetLimits}
            disabled={actionLoading === 'reset-limits'}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-95 text-white text-xs font-bold transition-all shadow-md shadow-orange-500/10"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset Daily Limits
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="glass-card p-5 rounded-2xl border dark:border-white/5 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Total Users</span>
              <h4 className="text-3xl font-extrabold mt-1">{loading ? '...' : stats?.totalUsers}</h4>
            </div>
            <div className="h-10 w-10 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border dark:border-white/5 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Premium Members</span>
              <h4 className="text-3xl font-extrabold mt-1 text-indigo-500">{loading ? '...' : stats?.premiumUsers}</h4>
            </div>
            <div className="h-10 w-10 bg-indigo-500/10 text-indigo-500 rounded-xl flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border dark:border-white/5 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Total Calculations</span>
              <h4 className="text-3xl font-extrabold mt-1">{loading ? '...' : stats?.totalCalculations}</h4>
            </div>
            <div className="h-10 w-10 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center">
              <Calculator className="h-5 w-5" />
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border dark:border-white/5 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Total Income</span>
              <h4 className="text-2xl font-extrabold mt-1.5 text-emerald-600 dark:text-emerald-400">
                {loading ? '...' : `₹${stats?.totalRevenue}`}
              </h4>
            </div>
            <div className="h-10 w-10 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border dark:border-white/5 shadow-sm flex items-center justify-between col-span-2 md:col-span-1">
            <div>
              <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Database Mode</span>
              <div className="flex items-center gap-1.5 mt-1.5">
                {stats?.dbConnected ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">MongoDB</span>
                  </>
                ) : (
                  <>
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">Sandbox</span>
                  </>
                )}
              </div>
            </div>
            <div className="h-10 w-10 bg-slate-500/10 text-slate-500 rounded-xl flex items-center justify-center">
              <Database className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="glass-card flex p-1.5 rounded-2xl border dark:border-white/5 max-w-xl">
          {(['overview', 'users', 'calculations', 'transactions'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all capitalize ${
                activeTab === tab
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {tab === 'overview' && <TrendingUp className="h-3.5 w-3.5" />}
              {tab === 'users' && <Users className="h-3.5 w-3.5" />}
              {tab === 'calculations' && <Calculator className="h-3.5 w-3.5" />}
              {tab === 'transactions' && <CreditCard className="h-3.5 w-3.5" />}
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="min-h-[400px]">
          {loading ? (
            <div className="glass-card rounded-3xl border dark:border-white/5 p-12 text-center flex flex-col items-center gap-3">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full"
              />
              <span className="text-xs font-bold text-zinc-500">Querying platform logs...</span>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                  {/* Quick stats and details */}
                  <div className="glass-card p-6 rounded-3xl border dark:border-white/5 space-y-6">
                    <h3 className="font-bold text-lg flex items-center gap-2 text-slate-800 dark:text-zinc-100">
                      <ShieldAlert className="h-5 w-5 text-indigo-500" />
                      Platform Settings Overview
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                      This panel allows you to monitor the state of the SaaS platform. Since the client handles login and payment flows in either Clerk or a sandbox, you can directly override plan limits and inspect logged math solutions here.
                    </p>

                    <div className="bg-slate-50 dark:bg-zinc-900/40 border dark:border-white/5 rounded-2xl p-4 space-y-3">
                      <h4 className="text-xs font-bold text-slate-700 dark:text-zinc-300">Quick Actions Checklist</h4>
                      <ul className="text-xs space-y-2 text-zinc-500 dark:text-zinc-400">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          View real-time computations logged by calculator users.
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          Simulate Stripe/Razorpay purchases and check the records.
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          Force downgrade/upgrade plans to verify frontend state restrictions.
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* System Health */}
                  <div className="glass-card p-6 rounded-3xl border dark:border-white/5 space-y-4">
                    <h3 className="font-bold text-lg flex items-center gap-2 text-slate-800 dark:text-zinc-100">
                      <Database className="h-5 w-5 text-indigo-500" />
                      Data Source Information
                    </h3>
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between items-center py-2 border-b dark:border-white/5">
                        <span className="text-zinc-400">Active Storage:</span>
                        <span className={`font-bold px-2 py-0.5 rounded-md text-[10px] uppercase ${stats?.dbConnected ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-600'}`}>
                          {stats?.dbConnected ? 'MongoDB Atlas' : 'In-Memory Sandbox'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b dark:border-white/5">
                        <span className="text-zinc-400">Total Registered Profiles:</span>
                        <span className="font-bold">{users.length}</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b dark:border-white/5">
                        <span className="text-zinc-400">Total Calculation Logs:</span>
                        <span className="font-bold">{calculations.length}</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b dark:border-white/5">
                        <span className="text-zinc-400">Transactions Count:</span>
                        <span className="font-bold">{transactions.length}</span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-zinc-400">Completed Payments:</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {transactions.filter(t => t.status === 'completed').length} / {transactions.length}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'users' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  {/* Search Bar */}
                  <div className="flex gap-2 max-w-md">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-400 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search by email, name, or User ID..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-xs md:text-sm glass-input rounded-xl outline-none transition-colors border"
                      />
                    </div>
                  </div>

                  {/* Users Table */}
                  <div className="glass-card rounded-3xl border dark:border-white/5 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-zinc-900/40 text-slate-500 dark:text-zinc-400 font-bold border-b dark:border-white/5 uppercase text-[9px] tracking-wider">
                          <tr>
                            <th className="px-6 py-4">Name / ID</th>
                            <th className="px-6 py-4">Email</th>
                            <th className="px-6 py-4">Plan Status</th>
                            <th className="px-6 py-4">Calculations Today</th>
                            <th className="px-6 py-4">Joined Date</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                          {filteredUsers.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-6 py-10 text-center text-zinc-400">
                                No users found matching filter.
                              </td>
                            </tr>
                          ) : (
                            filteredUsers.map((user) => (
                              <tr key={user.clerkId} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/10 transition-colors">
                                <td className="px-6 py-4 font-semibold">
                                  <div>
                                    <p className="text-slate-800 dark:text-zinc-100">{user.name || 'Anonymous User'}</p>
                                    <p className="text-[10px] text-zinc-400 font-mono mt-0.5">{user.clerkId}</p>
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400">{user.email}</td>
                                <td className="px-6 py-4">
                                  <span className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-full text-[9px] uppercase ${
                                    user.plan === 'pro'
                                      ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                                      : 'bg-zinc-500/15 text-zinc-500'
                                  }`}>
                                    {user.plan === 'pro' && <Sparkles className="h-3 w-3" />}
                                    {user.plan}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400 font-semibold">
                                  {user.dailyCalculationCount}
                                </td>
                                <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400">
                                  {new Date(user.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 text-right space-x-2">
                                  <button
                                    onClick={() => handleTogglePlan(user.clerkId, user.plan)}
                                    disabled={actionLoading === `plan-${user.clerkId}`}
                                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[10px] font-bold text-indigo-500 transition-colors"
                                  >
                                    {actionLoading === `plan-${user.clerkId}` ? (
                                      '...'
                                    ) : user.plan === 'free' ? (
                                      'Make Pro'
                                    ) : (
                                      'Make Free'
                                    )}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteUser(user.clerkId)}
                                    disabled={actionLoading === `delete-${user.clerkId}`}
                                    className="px-2.5 py-1 rounded-lg border border-red-200 dark:border-rose-950/45 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-[10px] font-bold text-rose-500 transition-colors"
                                  >
                                    {actionLoading === `delete-${user.clerkId}` ? '...' : <Trash2 className="h-3.5 w-3.5" />}
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'calculations' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  {/* Search Bar */}
                  <div className="flex gap-2 max-w-md">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-400 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search calculations by ID, expression, result..."
                        value={calcSearch}
                        onChange={(e) => setCalcSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-xs md:text-sm glass-input rounded-xl outline-none transition-colors border"
                      />
                    </div>
                  </div>

                  {/* Calculations logs */}
                  <div className="glass-card rounded-3xl border dark:border-white/5 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-zinc-900/40 text-slate-500 dark:text-zinc-400 font-bold border-b dark:border-white/5 uppercase text-[9px] tracking-wider">
                          <tr>
                            <th className="px-6 py-4">User ID</th>
                            <th className="px-6 py-4">Expression</th>
                            <th className="px-6 py-4">Result</th>
                            <th className="px-6 py-4">Mode</th>
                            <th className="px-6 py-4">Timestamp</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-mono">
                          {filteredCalculations.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-6 py-10 text-center font-sans text-zinc-400">
                                No calculations logged yet.
                              </td>
                            </tr>
                          ) : (
                            filteredCalculations.map((calc) => (
                              <tr key={calc._id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/10 transition-colors">
                                <td className="px-6 py-4 text-slate-600 dark:text-zinc-400 text-[10px]">
                                  {calc.userId}
                                </td>
                                <td className="px-6 py-4 text-slate-800 dark:text-zinc-200 text-xs font-semibold select-all">
                                  {calc.expression}
                                </td>
                                <td className="px-6 py-4 text-slate-800 dark:text-zinc-100 font-extrabold text-xs select-all">
                                  {calc.result}
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`inline-block font-sans font-bold px-1.5 py-0.5 rounded text-[8px] uppercase ${
                                    calc.mode === 'scientific' 
                                      ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400' 
                                      : 'bg-slate-500/10 text-slate-500'
                                  }`}>
                                    {calc.mode}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400 font-sans">
                                  {new Date(calc.timestamp).toLocaleString()}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'transactions' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  {/* Search Bar */}
                  <div className="flex gap-2 max-w-md">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-400 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search transactions by Order ID, Payment ID, User ID..."
                        value={txSearch}
                        onChange={(e) => setTxSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-xs md:text-sm glass-input rounded-xl outline-none transition-colors border"
                      />
                    </div>
                  </div>

                  {/* Transactions Table */}
                  <div className="glass-card rounded-3xl border dark:border-white/5 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-zinc-900/40 text-slate-500 dark:text-zinc-400 font-bold border-b dark:border-white/5 uppercase text-[9px] tracking-wider">
                          <tr>
                            <th className="px-6 py-4">User ID</th>
                            <th className="px-6 py-4">Order ID</th>
                            <th className="px-6 py-4">Payment ID</th>
                            <th className="px-6 py-4">Amount</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-mono text-[10px]">
                          {filteredTransactions.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-6 py-10 text-center font-sans text-zinc-400">
                                No transactions found.
                              </td>
                            </tr>
                          ) : (
                            filteredTransactions.map((tx) => (
                              <tr key={tx._id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-900/10 transition-colors">
                                <td className="px-6 py-4 text-zinc-400 font-sans">{tx.userId}</td>
                                <td className="px-6 py-4 text-slate-800 dark:text-zinc-200 select-all">{tx.orderId}</td>
                                <td className="px-6 py-4 text-slate-500 dark:text-zinc-400 select-all">
                                  {tx.paymentId || <span className="italic text-zinc-500">Not set</span>}
                                </td>
                                <td className="px-6 py-4 font-bold text-slate-800 dark:text-zinc-100 font-sans text-xs">
                                  ₹{tx.amount}
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-full text-[8px] uppercase font-sans ${
                                    tx.status === 'completed' 
                                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' 
                                      : tx.status === 'failed' 
                                      ? 'bg-rose-500/15 text-rose-600' 
                                      : 'bg-amber-500/15 text-amber-600'
                                  }`}>
                                    {tx.status === 'completed' && <Check className="h-2.5 w-2.5" />}
                                    {tx.status === 'failed' && <AlertTriangle className="h-2.5 w-2.5" />}
                                    {tx.status === 'pending' && <Database className="h-2.5 w-2.5 animate-pulse" />}
                                    {tx.status}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400 font-sans">
                                  {new Date(tx.createdAt).toLocaleString()}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
};
