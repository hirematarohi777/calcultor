import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { 
  Sparkles, 
  Moon, 
  Sun, 
  BrainCircuit, 
  ArrowRight, 
  CheckCircle2,
  Cpu,
  BarChart3
} from 'lucide-react';

interface LandingPageProps {
  onUpgradeTrigger: () => void;
  onStartFreeTrigger: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onUpgradeTrigger, onStartFreeTrigger }) => {
  const { theme, toggleTheme } = useTheme();
  const { isSignedIn, login, logout } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || authLoading) return;
    setAuthLoading(true);
    try {
      await login(emailInput);
      setShowLoginModal(false);
      onStartFreeTrigger();
    } catch (err) {
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleStartFree = () => {
    if (isSignedIn) {
      onStartFreeTrigger();
    } else {
      setShowLoginModal(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-premium-darkBg text-slate-800 dark:text-zinc-100 transition-colors duration-300 relative overflow-hidden select-none">
      
      {/* Mesh gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-indigo-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-subtle" />
      <div className="absolute top-[40%] right-[-10%] w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Grid overlay background */}
      <div className="absolute inset-0 grid-bg-light dark:grid-bg-dark pointer-events-none opacity-60" />

      {/* Floating Header */}
      <header className="glass-panel sticky top-0 z-40 border-b border-slate-200/40 dark:border-white/5 py-4 px-6 flex justify-between items-center max-w-7xl mx-auto rounded-b-3xl shadow-sm">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-md shadow-md shadow-blue-500/10">
            C
          </div>
          <span className="font-extrabold tracking-tight text-md font-sans bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
            CalcPro Premium
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200/60 dark:border-zinc-800 dark:hover:bg-zinc-850 hover:bg-slate-100 text-slate-500 dark:text-zinc-400 transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isSignedIn ? (
            <div className="flex items-center gap-3">
              <button
                onClick={onStartFreeTrigger}
                className="hidden sm:block text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Go to Dashboard
              </button>
              <button
                onClick={() => logout()}
                className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 text-rose-500 text-xs font-bold border border-rose-500/10 hover:bg-rose-500/20 transition-all"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowLoginModal(true)}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-extrabold shadow-sm hover:opacity-90 active:scale-[0.98] transition-all"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative max-w-5xl mx-auto px-6 pt-20 pb-16 text-center space-y-8">
        
        {/* Glow pill */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto w-fit flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest"
        >
          <Sparkles className="h-3 w-3" />
          The Next Generation Calculator
        </motion.div>

        {/* Hero Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-extrabold font-sans tracking-tight leading-[1.1] max-w-3xl mx-auto"
        >
          Not Just a Calculator. <br />
          <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-500 bg-clip-text text-transparent">
            A Premium Calculation Experience.
          </span>
        </motion.h1>

        {/* Hero Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-sm sm:text-md text-slate-500 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed"
        >
          Calculate faster, track history, unlock powerful tools, and access premium features. Beautiful, intuitive, and designed to fit perfectly into your daily flow.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row justify-center items-center gap-3.5 pt-4"
        >
          <button
            onClick={handleStartFree}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:bg-zinc-800/40 text-xs font-bold text-slate-700 dark:text-zinc-200 transition-all shadow-sm"
          >
            Start Free
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={onUpgradeTrigger}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-500/10 active:scale-95 transition-all animate-pulse-subtle"
          >
            <Sparkles className="h-4 w-4" />
            Upgrade Pro
          </button>
        </motion.div>
      </section>

      {/* Features Showcase Grid */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <h3 className="text-2xl font-bold font-sans tracking-tight text-center mb-12">
          Designed for Productivity
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="glass-card p-6 rounded-3xl border dark:border-white/5 space-y-4 shadow-sm hover:scale-[1.01] transition-transform">
            <div className="h-10 w-10 bg-blue-500/15 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center">
              <Cpu className="h-5 w-5" />
            </div>
            <h4 className="font-bold text-md text-slate-900 dark:text-zinc-100">Scientific Engine</h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              Solve complex formulas using trig functions (sin, cos, tan), base logs (log, ln), exponents, powers, and roots with immediate calculation validation.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-card p-6 rounded-3xl border dark:border-white/5 space-y-4 shadow-sm hover:scale-[1.01] transition-transform">
            <div className="h-10 w-10 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <h4 className="font-bold text-md text-slate-900 dark:text-zinc-100">AI Math Assistant</h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              Stuck on an equation? Get automated, clear step-by-step breakdown of how the result is computed, complete with mathematical properties.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-card p-6 rounded-3xl border dark:border-white/5 space-y-4 shadow-sm hover:scale-[1.01] transition-transform">
            <div className="h-10 w-10 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h4 className="font-bold text-md text-slate-900 dark:text-zinc-100">Advanced Analytics</h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              Visualize your calculation frequency over the past week and inspect your usage profile. Export your calculation log reports as professional formatted PDFs.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Comparison Plan */}
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <h3 className="text-2xl font-bold font-sans tracking-tight mb-4">
          Simple, Transparent Pricing
        </h3>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mb-10 max-w-md mx-auto">
          Start for free to test our arithmetic layout, or unlock the entire premium engine with a single-tier upgrade.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto text-left">
          {/* Free Card */}
          <div className="glass-card p-6 rounded-3xl border dark:border-white/5 shadow-md flex flex-col justify-between min-h-[360px]">
            <div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Standard Tier</span>
              <h4 className="text-xl font-bold text-slate-800 dark:text-zinc-100 mt-1">Free Plan</h4>
              <div className="my-4">
                <span className="text-3xl font-extrabold">₹0</span>
                <span className="text-xs text-zinc-500"> / forever</span>
              </div>
              
              <ul className="space-y-2.5 text-xs text-slate-600 dark:text-zinc-400">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-zinc-400" />
                  Basic arithmetic calculations
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-zinc-400" />
                  Limited to 3 calculations per day
                </li>
                <li className="flex items-center gap-2 text-zinc-400/70">
                  <span className="w-4 h-4 rounded-full bg-slate-200 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-500">✕</span>
                  No scientific mode operators
                </li>
                <li className="flex items-center gap-2 text-zinc-400/70">
                  <span className="w-4 h-4 rounded-full bg-slate-200 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-500">✕</span>
                  No PDF report history exports
                </li>
              </ul>
            </div>

            <button
              onClick={handleStartFree}
              className="mt-6 w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 dark:border-zinc-800 dark:hover:bg-zinc-850 text-xs font-bold text-slate-700 dark:text-zinc-200 text-center transition-colors"
            >
              {isSignedIn ? 'Access Dashboard' : 'Get Started'}
            </button>
          </div>

          {/* Pro Card */}
          <div className="glass-card p-6 rounded-3xl border-2 border-indigo-500 dark:border-indigo-400 shadow-xl flex flex-col justify-between min-h-[360px] relative overflow-hidden">
            {/* Pop accent */}
            <div className="absolute top-0 right-0 bg-indigo-500 text-white text-[9px] font-bold uppercase tracking-wider py-1 px-4 rounded-bl-xl">
              Popular
            </div>

            <div>
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Premium Tier</span>
              <h4 className="text-xl font-bold text-slate-800 dark:text-zinc-100 mt-1 flex items-center gap-1.5">
                CalcPro Pro
                <Sparkles className="h-4 w-4 text-indigo-500" />
              </h4>
              <div className="my-4">
                <span className="text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">₹499</span>
                <span className="text-xs text-zinc-500"> / lifetime access</span>
              </div>
              
              <ul className="space-y-2.5 text-xs text-slate-600 dark:text-zinc-400">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Unlimited daily calculations
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Complete scientific keyboard library
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Calculation history logs (Cloud synced)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Export calculations report to PDF
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  AI Math assistant explanation logs
                </li>
              </ul>
            </div>

            <button
              onClick={onUpgradeTrigger}
              className="mt-6 w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold text-center shadow-md shadow-indigo-500/10 active:scale-[0.98] transition-all"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-10 border-t border-slate-200/40 dark:border-white/5 text-[10px] text-zinc-500 dark:text-zinc-600 max-w-7xl mx-auto">
        &copy; {new Date().getFullYear()} CalcPro Premium. All rights reserved. Designed for optimal computations.
      </footer>

      {/* Login Sandbox Modal */}
      <AnimatePresence>
        {showLoginModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLoginModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs dark:bg-black/60"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card relative z-10 w-full max-w-sm overflow-hidden rounded-2xl p-6 border dark:border-white/5 shadow-xl"
            >
              <h3 className="text-xl font-bold font-sans text-slate-800 dark:text-zinc-100">
                Welcome to CalcPro
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Enter your email to create a local developer profile and start tracking calculation metrics.
              </p>
              
              <form onSubmit={handleLoginSubmit} className="mt-4 space-y-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-zinc-400">Email Address</label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full mt-1 glass-input rounded-xl px-4 py-2.5 text-xs md:text-sm outline-none transition-colors border"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowLoginModal(false)}
                    className="w-1/2 py-2 border rounded-xl text-xs font-semibold hover:bg-slate-50 dark:border-zinc-800 dark:hover:bg-zinc-800 text-zinc-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-bold hover:opacity-90 active:scale-[0.98] transition-all"
                  >
                    {authLoading ? 'Signing In...' : 'Sign In'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
