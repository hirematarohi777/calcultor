import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Sparkles, X } from 'lucide-react';

interface LimitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

export const LimitModal: React.FC<LimitModalProps> = ({ isOpen, onClose, onUpgrade }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm dark:bg-black/60"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="glass-card relative z-10 w-full max-w-md overflow-hidden rounded-2xl p-6 text-center border shadow-2xl dark:border-white/10"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute right-4 top-4 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-300 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Glowing Accent Gradient */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 blur-sm" />

            {/* Icon Banner */}
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <ShieldAlert className="h-7 w-7" />
            </div>

            {/* Heading */}
            <h3 className="text-2xl font-bold font-sans tracking-tight text-slate-800 dark:text-zinc-100">
              Free Limit Reached
            </h3>

            {/* Description */}
            <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-xs mx-auto">
              You've used all 3 free calculations for today. Upgrade to CalcPro Premium for unlimited computations and advanced features.
            </p>

            {/* Premium Features List */}
            <div className="my-5 rounded-xl bg-slate-50/50 p-4 border border-slate-100 dark:bg-zinc-900/40 dark:border-zinc-800/50 text-left">
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-2">
                Unlocks with Pro:
              </p>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-zinc-400">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  Unlimited standard & scientific calculations
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  Full scientific calculator keyboard
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  Calculation history with cloud synchronization
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  PDF report exports & advanced analytics charts
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  AI Math Assistant step-by-step explainer
                </li>
              </ul>
            </div>

            {/* Call To Actions */}
            <div className="flex flex-col sm:flex-row gap-2 mt-4">
              <button
                onClick={onClose}
                className="w-full sm:order-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 active:bg-slate-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800/50 transition-colors"
              >
                Close
              </button>
              <button
                onClick={onUpgrade}
                className="w-full sm:order-2 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium text-sm shadow-md shadow-blue-500/10 active:scale-[0.98] transition-all"
              >
                <Sparkles className="h-4 w-4" />
                Upgrade Now
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
