import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { jsPDF } from 'jspdf';
import { useAuth } from '../contexts/AuthContext';
import { Calculator } from './Calculator';
import { 
  Sparkles, 
  Download, 
  Trash2, 
  BarChart3, 
  LogOut, 
  Send, 
  Clock,
  ChevronRight,
  TrendingUp,
  BrainCircuit,
  Calculator as CalcIcon,
  ShieldAlert
} from 'lucide-react';

interface CalculationType {
  _id: string;
  expression: string;
  result: string;
  mode: string;
  timestamp: string;
}

interface AnalyticsType {
  totalCalculations: number;
  operators: {
    addition: number;
    subtraction: number;
    multiplication: number;
    division: number;
    trigonometric: number;
    logarithmic: number;
    others: number;
  };
  modeDistribution: {
    standard: number;
    scientific: number;
  };
  frequencyData: Array<{ day: string; count: number }>;
}

interface DashboardProps {
  onUpgradeTrigger: () => void;
  onAdminTrigger: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onUpgradeTrigger, onAdminTrigger }) => {
  const { user, logout, syncPlan } = useAuth();
  const [activeTab, setActiveTab] = useState<'calculator' | 'analytics' | 'ai'>('calculator');
  const [calculations, setCalculations] = useState<CalculationType[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsType | null>(null);
  const [aiInput, setAiInput] = useState('');
  const [aiChats, setAiChats] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: "Hello! I am your CalcPro AI assistant. Ask me to explain a calculation, solve a formula, or detail mathematical proofs." }
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
  const isPro = user?.plan === 'pro';

  const fetchHistory = async () => {
    if (!user) return;
    setHistoryLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/calculations?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setCalculations(data.calculations || []);
      }
    } catch (err) {
      console.error('Error fetching calculations:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    if (!user || !isPro) return;
    try {
      const res = await fetch(`${BACKEND_URL}/api/analytics?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchHistory();
      fetchAnalytics();
    }
  }, [user, user?.plan]);

  const handleCalculationLogged = () => {
    fetchHistory();
    fetchAnalytics();
    syncPlan();
  };

  const clearHistory = async () => {
    if (!user || !isPro) return;
    if (!window.confirm('Are you sure you want to clear your calculation history?')) return;
    
    try {
      const res = await fetch(`${BACKEND_URL}/api/calculations?userId=${user.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setCalculations([]);
        fetchAnalytics();
      }
    } catch (err) {
      console.error('Error clearing history:', err);
    }
  };

  const exportToPDF = () => {
    if (calculations.length === 0) return;
    
    const doc = new jsPDF();
    
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 35, 'F');
    
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text("CalcPro Premium", 14, 22);
    
    doc.setFontSize(9);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(148, 163, 184);
    doc.text("Calculated Operations History Report", 14, 29);
    
    doc.setTextColor(100, 116, 139);
    doc.text(`User ID: ${user?.id}`, 120, 22);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 120, 29);
    
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text("No.", 14, 48);
    doc.text("Mathematical Expression", 30, 48);
    doc.text("Computed Result", 110, 48);
    doc.text("Mode", 160, 48);
    doc.text("Date", 182, 48);
    
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 52, 196, 52);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    
    let y = 59;
    calculations.forEach((calc, idx) => {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text((idx + 1).toString(), 14, y);
      
      const expr = calc.expression.length > 38 ? calc.expression.substring(0, 38) + '...' : calc.expression;
      doc.text(expr, 30, y);
      
      const resVal = calc.result.length > 22 ? calc.result.substring(0, 22) + '...' : calc.result;
      doc.text(resVal, 110, y);
      
      doc.text(calc.mode.toUpperCase(), 160, y);
      
      const dateText = new Date(calc.timestamp).toLocaleDateString();
      doc.text(dateText, 182, y);
      
      doc.line(14, y + 4, 196, y + 4);
      y += 11;
    });
    
    doc.save("calcpro-history-report.pdf");
  };

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim() || aiLoading) return;

    if (!isPro) {
      onUpgradeTrigger();
      return;
    }

    const question = aiInput;
    setAiChats(prev => [...prev, { sender: 'user', text: question }]);
    setAiInput('');
    setAiLoading(true);

    try {
      const res = await fetch(`${BACKEND_URL}/api/ai/explain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expression: question,
          result: calculations[0]?.result || 'None'
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiChats(prev => [...prev, { sender: 'ai', text: data.explanation }]);
      } else {
        setAiChats(prev => [...prev, { sender: 'ai', text: "Apologies, I encountered an issue processing your request. Please try again." }]);
      }
    } catch (err) {
      console.error(err);
      setAiChats(prev => [...prev, { sender: 'ai', text: "Failed to connect to AI server. Please verify your connection." }]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleExplainCalculation = async (calc: CalculationType) => {
    if (!isPro) {
      onUpgradeTrigger();
      return;
    }
    setActiveTab('ai');
    setAiLoading(true);
    setAiChats(prev => [...prev, { sender: 'user', text: `Explain step-by-step how we get ${calc.expression} = ${calc.result}` }]);
    
    try {
      const res = await fetch(`${BACKEND_URL}/api/ai/explain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expression: calc.expression,
          result: calc.result
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiChats(prev => [...prev, { sender: 'ai', text: data.explanation }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const totalCalcs = analytics?.totalCalculations || calculations.length || 0;
  const operatorStats = analytics?.operators || { addition: 0, subtraction: 0, multiplication: 0, division: 0, trigonometric: 0, logarithmic: 0, others: 0 };
  const modeStats = analytics?.modeDistribution || { standard: 0, scientific: 0 };
  const freqData = analytics?.frequencyData || [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-premium-darkBg text-slate-800 dark:text-zinc-100 transition-colors duration-300">
      
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-br from-indigo-500/5 to-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <nav className="glass-panel sticky top-0 z-40 border-b border-slate-200/50 dark:border-white/5 py-4 px-6 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-blue-500/10">
            C
          </div>
          <span className="font-extrabold tracking-tight text-lg font-sans bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
            CalcPro <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">Pro</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-900 dark:text-zinc-200">{user?.fullName || 'Sandbox User'}</p>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{user?.email}</p>
          </div>

          <button
            onClick={onAdminTrigger}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 dark:border-zinc-800 dark:hover:bg-zinc-800/40 text-xs font-semibold text-amber-500 transition-colors"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Admin Panel
          </button>

          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 dark:border-zinc-800 dark:hover:bg-zinc-800/40 text-xs font-semibold text-rose-500 dark:text-rose-400 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        <div className="lg:col-span-8 space-y-6">
          
          <div className="glass-card flex p-1.5 rounded-2xl border dark:border-white/5 max-w-md">
            <button
              onClick={() => setActiveTab('calculator')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'calculator'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <CalcIcon className="h-4 w-4" />
              Calculator
            </button>
            <button
              onClick={() => {
                if (!isPro) {
                  onUpgradeTrigger();
                } else {
                  setActiveTab('analytics');
                }
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'analytics'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              } ${!isPro ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              <BarChart3 className="h-4 w-4" />
              Analytics
              {!isPro && <Sparkles className="h-3 w-3 text-amber-500 inline" />}
            </button>
            <button
              onClick={() => {
                if (!isPro) {
                  onUpgradeTrigger();
                } else {
                  setActiveTab('ai');
                }
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'ai'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              } ${!isPro ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              <BrainCircuit className="h-4 w-4" />
              AI Assistant
              {!isPro && <Sparkles className="h-3 w-3 text-amber-500 inline" />}
            </button>
          </div>

          <div className="min-h-[460px]">
            {activeTab === 'calculator' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-6">
                  <Calculator 
                    onUpgradeTrigger={onUpgradeTrigger} 
                    onCalculationLogged={handleCalculationLogged}
                  />
                </div>
                
                <div className="md:col-span-6 space-y-4">
                  <div className="glass-card rounded-3xl p-6 border dark:border-white/5 shadow-md">
                    <h3 className="font-bold text-lg mb-2 flex items-center gap-1.5">
                      <BrainCircuit className="h-5 w-5 text-indigo-500" />
                      Calculations Workspace
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                      Use the active calculator layout on the left. Pro members can access scientific operators, sync calculations to database logs, and fetch instant AI algebraic step explanations from history logs.
                    </p>
                    
                    {!isPro && (
                      <div className="mt-5 p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10">
                        <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 mb-1">
                          <Sparkles className="h-3.5 w-3.5" /> Unlock Scientific Mode
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-zinc-400">
                          Upgrade to Premium today to access complex operators (sin, cos, log) and remove the daily limit!
                        </p>
                        <button
                          onClick={onUpgradeTrigger}
                          className="mt-3 w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold rounded-xl hover:opacity-95 active:scale-95 transition-all"
                        >
                          Upgrade Now - ₹499
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'analytics' && isPro && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="glass-card p-5 rounded-2xl border dark:border-white/5 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Total Calculations</span>
                      <h4 className="text-3xl font-extrabold mt-1">{totalCalcs}</h4>
                    </div>
                    <div className="h-10 w-10 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="glass-card p-5 rounded-2xl border dark:border-white/5 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Scientific Mode</span>
                      <h4 className="text-3xl font-extrabold mt-1">{modeStats.scientific}</h4>
                    </div>
                    <div className="h-10 w-10 bg-indigo-500/10 text-indigo-500 rounded-xl flex items-center justify-center">
                      <BrainCircuit className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="glass-card p-5 rounded-2xl border dark:border-white/5 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Standard Mode</span>
                      <h4 className="text-3xl font-extrabold mt-1">{modeStats.standard}</h4>
                    </div>
                    <div className="h-10 w-10 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center">
                      <CalcIcon className="h-5 w-5" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  <div className="glass-card p-5 rounded-2xl border dark:border-white/5 md:col-span-7 space-y-4">
                    <h4 className="text-sm font-bold tracking-tight uppercase text-zinc-400">Operator Distribution</h4>
                    <div className="space-y-3">
                      {Object.entries(operatorStats).map(([key, val]) => {
                        const pct = totalCalcs > 0 ? (val / totalCalcs) * 100 : 0;
                        let barColor = 'bg-blue-500';
                        if (key === 'trigonometric') barColor = 'bg-purple-500';
                        if (key === 'logarithmic') barColor = 'bg-pink-500';
                        if (key === 'others') barColor = 'bg-slate-400';
                        return (
                          <div key={key} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-zinc-300">
                              <span className="capitalize">{key}</span>
                              <span>{val} ({pct.toFixed(0)}%)</span>
                            </div>
                            <div className="w-full bg-slate-200/50 dark:bg-zinc-800/60 h-2 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.8 }}
                                className={`h-full ${barColor}`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="glass-card p-5 rounded-2xl border dark:border-white/5 md:col-span-5 space-y-4">
                    <h4 className="text-sm font-bold tracking-tight uppercase text-zinc-400">Weekly Frequency</h4>
                    <div className="flex items-end justify-between h-48 pt-4">
                      {freqData.map((data, idx) => {
                        const maxCount = Math.max(...freqData.map(d => d.count), 1);
                        const heightPct = (data.count / maxCount) * 100;
                        return (
                          <div key={idx} className="flex flex-col items-center gap-2 flex-1">
                            <div className="text-[10px] font-bold text-indigo-500">{data.count}</div>
                            <div className="w-8 bg-slate-200/50 dark:bg-zinc-800/60 rounded-t-lg h-32 flex items-end overflow-hidden border border-transparent dark:border-white/5">
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: `${heightPct}%` }}
                                transition={{ duration: 0.8 }}
                                className="w-full bg-gradient-to-t from-blue-500 to-indigo-500 rounded-t-lg"
                              />
                            </div>
                            <div className="text-[10px] font-semibold text-zinc-400">{data.day}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'ai' && isPro && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-3xl border dark:border-white/5 overflow-hidden flex flex-col h-[500px]"
              >
                <div className="bg-slate-50 dark:bg-zinc-900/40 p-4 border-b dark:border-white/5 flex items-center gap-2">
                  <BrainCircuit className="h-5 w-5 text-indigo-500" />
                  <div>
                    <h4 className="text-sm font-bold">AI Math Explainer</h4>
                    <p className="text-[10px] text-zinc-400">Ask for steps, calculations explanation, or equations proofs.</p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm scrollbar-thin">
                  {aiChats.map((chat, idx) => (
                    <div key={idx} className={`flex ${chat.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl p-3 px-4 border ${
                        chat.sender === 'user'
                          ? 'bg-indigo-600 text-white border-indigo-600/20 rounded-tr-none'
                          : 'glass-card border-slate-200/60 dark:border-white/5 text-slate-800 dark:text-zinc-200 rounded-tl-none leading-relaxed'
                      }`}>
                        <div className="whitespace-pre-line text-xs md:text-sm font-medium">
                          {chat.text}
                        </div>
                      </div>
                    </div>
                  ))}
                  {aiLoading && (
                    <div className="flex justify-start">
                      <div className="glass-card border-slate-200/60 dark:border-white/5 rounded-2xl p-3 px-4 text-xs font-semibold text-indigo-500 dark:text-indigo-400 flex items-center gap-2">
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                          className="h-3.5 w-3.5 border-2 border-indigo-500 border-t-transparent rounded-full"
                        />
                        Calculating steps explanation...
                      </div>
                    </div>
                  )}
                </div>

                <form onSubmit={handleAskAi} className="p-3 bg-slate-50 dark:bg-zinc-900/40 border-t dark:border-white/5 flex gap-2">
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Ask AI to solve a problem or explain..."
                    className="flex-1 glass-input rounded-xl px-4 py-2 text-xs md:text-sm outline-none transition-colors border"
                  />
                  <button
                    type="submit"
                    className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-all shadow-md shadow-indigo-500/10"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </motion.div>
            )}
          </div>

        </div>

        <div className="lg:col-span-4">
          <div className="glass-card rounded-3xl border dark:border-white/5 p-5 space-y-4 shadow-sm min-h-[500px] flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center pb-3 border-b dark:border-white/5 mb-4">
                <h3 className="font-bold flex items-center gap-1.5 text-slate-800 dark:text-zinc-100">
                  <Clock className="h-4 w-4 text-indigo-500" />
                  History Logs
                </h3>

                {isPro && calculations.length > 0 && (
                  <button
                    onClick={clearHistory}
                    className="text-zinc-500 hover:text-rose-500 transition-colors p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800"
                    title="Clear History"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {historyLoading ? (
                  <div className="text-center py-10 text-xs font-semibold text-zinc-500">
                    Loading records...
                  </div>
                ) : calculations.length === 0 ? (
                  <div className="text-center py-12 text-xs text-zinc-400 font-medium">
                    No calculations logged yet.
                  </div>
                ) : (
                  calculations.map((calc) => (
                    <div
                      key={calc._id}
                      className="group p-3 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-200 dark:bg-zinc-900/30 dark:border-zinc-800/60 dark:hover:border-zinc-800/80 transition-all flex flex-col relative overflow-hidden"
                    >
                      <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mb-1 flex justify-between">
                        <span>{new Date(calc.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <span className="uppercase text-[9px] font-bold text-indigo-500">{calc.mode}</span>
                      </div>
                      <div className="text-xs font-medium text-slate-500 dark:text-zinc-400 break-all">{calc.expression}</div>
                      <div className="text-sm font-extrabold text-slate-800 dark:text-zinc-100 mt-0.5 break-all">{calc.result}</div>
                      
                      {isPro && (
                        <button
                          onClick={() => handleExplainCalculation(calc)}
                          className="mt-2 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-0.5 hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          Explain steps <ChevronRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {isPro && calculations.length > 0 && (
              <button
                onClick={exportToPDF}
                className="w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-2xl border border-slate-200 hover:bg-slate-50 dark:border-zinc-800 dark:hover:bg-zinc-800/40 text-xs font-bold text-slate-700 dark:text-zinc-200 transition-colors shadow-sm"
              >
                <Download className="h-4 w-4" />
                Export History (PDF)
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
