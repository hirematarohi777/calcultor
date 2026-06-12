import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { LimitModal } from './LimitModal';
import { Sparkles, Delete } from 'lucide-react';

interface CalculatorProps {
  onUpgradeTrigger: () => void;
  onCalculationLogged?: () => void;
}

export const Calculator: React.FC<CalculatorProps> = ({ onUpgradeTrigger, onCalculationLogged }) => {
  const { user, isSignedIn, login } = useAuth();
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [isScientific, setIsScientific] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [localLimitCount, setLocalLimitCount] = useState(0);
  const [isCalculated, setIsCalculated] = useState(false);

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  const isPro = user?.plan === 'pro';

  useEffect(() => {
    if (user) {
      setLocalLimitCount(user.dailyCalculationCount || 0);
    }
  }, [user]);

  const evaluateExpression = (expr: string): string => {
    try {
      let formatted = expr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/π/g, Math.PI.toString())
        .replace(/e/g, Math.E.toString());

      formatted = formatted.replace(/sin\((.*?)\)/g, (_, val) => `Math.sin(${val})`);
      formatted = formatted.replace(/cos\((.*?)\)/g, (_, val) => `Math.cos(${val})`);
      formatted = formatted.replace(/tan\((.*?)\)/g, (_, val) => `Math.tan(${val})`);
      formatted = formatted.replace(/log\((.*?)\)/g, (_, val) => `Math.log10(${val})`);
      formatted = formatted.replace(/ln\((.*?)\)/g, (_, val) => `Math.log(${val})`);
      formatted = formatted.replace(/√\((.*?)\)/g, (_, val) => `Math.sqrt(${val})`);
      formatted = formatted.replace(/\^/g, '**');

      const allowedChars = /^[0-9+\-*/().\s|Math.sin|Math.cos|Math.tan|Math.log10|Math.log|Math.sqrt|PI|E|**]+$/;
      const parsedSanitized = formatted.replace(/Math\.\w+/g, '');
      if (parsedSanitized.trim() && !allowedChars.test(parsedSanitized)) {
        return 'Error';
      }

      const evalResult = new Function(`return (${formatted})`)();
      if (evalResult === undefined || isNaN(evalResult) || !isFinite(evalResult)) {
        return 'Error';
      }
      return Number(evalResult.toFixed(8)).toString();
    } catch (err) {
      return 'Error';
    }
  };

  const handleKeyPress = async (value: string) => {
    if (!isSignedIn) {
      const email = prompt('Enter your email to start calculation tracking:');
      if (email && email.includes('@')) {
        await login(email);
      }
      return;
    }

    if (value === 'C') {
      setExpression('');
      setResult('');
      setIsCalculated(false);
      return;
    }

    if (value === '⌫') {
      if (isCalculated) {
        setExpression('');
        setIsCalculated(false);
      } else {
        setExpression(prev => prev.slice(0, -1));
      }
      return;
    }

    if (value === '=') {
      if (!expression.trim()) return;

      const finalResult = evaluateExpression(expression);
      if (finalResult === 'Error') {
        setResult('Error');
        return;
      }

      try {
        const res = await fetch(`${BACKEND_URL}/api/calculations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user?.id,
            expression,
            result: finalResult,
            mode: isScientific ? 'scientific' : 'standard'
          })
        });

        if (res.status === 403) {
          setShowLimitModal(true);
          return;
        }

        if (res.ok) {
          const data = await res.json();
          setResult(finalResult);
          setIsCalculated(true);
          
          if (data.plan === 'free') {
            setLocalLimitCount(data.dailyCalculationCount);
          }

          if (onCalculationLogged) {
            onCalculationLogged();
          }
        } else {
          setResult(finalResult);
          setIsCalculated(true);
        }
      } catch (err) {
        console.error('Error logging calculation:', err);
        setResult(finalResult);
        setIsCalculated(true);
      }
      return;
    }

    if (isCalculated) {
      if (['+', '-', '×', '÷', '^'].includes(value)) {
        setExpression(result + (value === '×' ? '*' : value === '÷' ? '/' : value));
      } else {
        setExpression(value);
      }
      setIsCalculated(false);
    } else {
      let appendValue = value;
      if (value === 'sin' || value === 'cos' || value === 'tan' || value === 'log' || value === 'ln' || value === '√') {
        appendValue = `${value}(`;
      }
      setExpression(prev => prev + appendValue);
    }
  };

  const toggleMode = () => {
    if (!isPro) {
      setShowLimitModal(true);
    } else {
      setIsScientific(prev => !prev);
      setExpression('');
      setResult('');
    }
  };

  const stdButtons = [
    ['C', '⌫', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '+/-', '='],
  ];

  const sciButtons = [
    ['sin', 'cos', 'tan', '^'],
    ['log', 'ln', '√', 'π'],
    ['(', ')', 'e', 'C'],
  ];

  return (
    <div className="relative">
      <motion.div
        layout
        className="glass-panel w-full max-w-sm sm:max-w-md mx-auto rounded-3xl border shadow-2xl p-5 select-none relative overflow-hidden dark:border-white/5"
      >
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex justify-between items-center mb-4 text-xs font-semibold tracking-wider">
          <span className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            {isPro ? (
              <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full text-[10px] uppercase border border-emerald-500/10">
                <Sparkles className="h-3 w-3" /> Pro Mode
              </span>
            ) : (
              <span className="bg-slate-200/50 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400 px-2 py-0.5 rounded-full text-[10px] uppercase">
                Free Plan ({3 - localLimitCount} left today)
              </span>
            )}
          </span>

          <button
            onClick={toggleMode}
            className="flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 active:scale-95 transition-all text-[11px] font-bold"
          >
            {isScientific ? 'Standard Calculator' : 'Scientific Keyboard'}
          </button>
        </div>

        <div className="rounded-2xl bg-slate-900/5 dark:bg-zinc-950/40 border border-slate-200/40 dark:border-white/5 p-4 mb-4 min-h-[100px] flex flex-col justify-between items-end overflow-hidden">
          <div className="w-full text-right text-xs font-medium text-slate-500 dark:text-zinc-500 tracking-wide break-all h-6 overflow-hidden">
            {expression || ' '}
          </div>
          <div className="w-full text-right text-3xl sm:text-4xl font-extrabold font-sans text-slate-800 dark:text-zinc-100 tracking-tight break-all">
            {result || '0'}
          </div>
        </div>

        {isScientific && isPro && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="grid grid-cols-4 gap-2.5 mb-2.5 border-b border-slate-200/30 dark:border-white/5 pb-2.5"
          >
            {sciButtons.flat().map((btn) => (
              <motion.button
                key={btn}
                whileTap={{ scale: 0.94 }}
                onClick={() => handleKeyPress(btn)}
                className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                  btn === 'C'
                    ? 'bg-rose-500/10 text-rose-600 border-rose-500/15 hover:bg-rose-500/20'
                    : 'bg-indigo-500/5 hover:bg-indigo-500/10 border-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                }`}
              >
                {btn}
              </motion.button>
            ))}
          </motion.div>
        )}

        <div className="grid grid-cols-4 gap-2.5">
          {stdButtons.map((row) =>
            row.map((btn) => {
              const isOperator = ['÷', '×', '-', '+', '='].includes(btn);
              const isSpecial = ['C', '⌫', '%', '+/-'].includes(btn);

              let buttonStyles = '';
              if (btn === '=') {
                buttonStyles = 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-extrabold border-blue-500/20 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-indigo-500/10';
              } else if (isOperator) {
                buttonStyles = 'bg-indigo-500/10 text-indigo-600 border-indigo-500/15 hover:bg-indigo-500/20 dark:text-indigo-400';
              } else if (isSpecial) {
                buttonStyles = btn === 'C' 
                  ? 'bg-rose-500/10 text-rose-600 border-rose-500/15 hover:bg-rose-500/20' 
                  : 'bg-slate-100 text-slate-700 border-slate-200/60 hover:bg-slate-200/60 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700/50 dark:hover:bg-zinc-700/60';
              } else {
                buttonStyles = 'bg-white text-slate-800 border-slate-200/60 hover:bg-slate-50 dark:bg-zinc-900/60 dark:text-zinc-200 dark:border-zinc-800/60 dark:hover:bg-zinc-800/90';
              }

              return (
                <motion.button
                  key={btn}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleKeyPress(btn)}
                  className={`py-3 sm:py-3.5 rounded-2xl text-sm font-bold transition-all border flex items-center justify-center ${buttonStyles}`}
                >
                  {btn === '⌫' ? <Delete className="h-4 w-4" /> : btn}
                </motion.button>
              );
            })
          )}
        </div>
      </motion.div>

      <LimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        onUpgrade={() => {
          setShowLimitModal(false);
          onUpgradeTrigger();
        }}
      />
    </div>
  );
};
