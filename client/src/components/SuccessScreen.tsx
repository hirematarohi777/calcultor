import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface SuccessScreenProps {
  onContinue: () => void;
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({ onContinue }) => {
  useEffect(() => {
    // Fire confetti immediately on mount
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#3b82f6', '#6366f1', '#ec4899']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#3b82f6', '#6366f1', '#ec4899']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    
    frame();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 grid-bg-dark text-white px-4">
      {/* Light glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 200 }}
        className="glass-panel w-full max-w-md rounded-3xl p-8 border border-white/10 text-center shadow-2xl relative overflow-hidden"
      >
        {/* Animated glowing circles */}
        <div className="absolute -top-12 -left-12 w-24 h-24 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl pointer-events-none" />

        {/* Checkmark icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 15 }}
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
        >
          <Check className="h-10 w-10" />
        </motion.div>

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-3xl font-extrabold font-sans tracking-tight mb-2">
            Payment Verified!
          </h2>
          <p className="text-sm font-semibold uppercase tracking-wider bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent flex items-center justify-center gap-1.5 mb-6">
            <Sparkles className="h-4 w-4 text-indigo-400" />
            CalcPro Premium Activated
          </p>
        </motion.div>

        {/* Details Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl bg-white/5 border border-white/5 p-5 text-left mb-6 space-y-3"
        >
          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2.5">
            <span className="text-zinc-400">Account Type</span>
            <span className="font-semibold text-emerald-400">Premium Pro</span>
          </div>
          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2.5">
            <span className="text-zinc-400">Subscription Status</span>
            <span className="font-semibold text-white">Active</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-zinc-400">Payment Terms</span>
            <span className="font-semibold text-zinc-300">Lifetime Access</span>
          </div>
        </motion.div>

        {/* Description message */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-sm text-zinc-400 mb-8 max-w-xs mx-auto leading-relaxed"
        >
          Thank you for upgrading! You now have full access to scientific calculations, calculation history, report exports, custom analytics, and the AI Math Assistant.
        </motion.p>

        {/* CTA Button */}
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          onClick={onContinue}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-sm shadow-xl shadow-indigo-500/20 active:scale-[0.98] transition-all"
        >
          Enter Premium Dashboard
        </motion.button>
      </motion.div>
    </div>
  );
};
