import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from './contexts/AuthContext';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { SuccessScreen } from './components/SuccessScreen';
import { AdminPanel } from './components/AdminPanel';
import { Sparkles, CreditCard, ShieldCheck, X } from 'lucide-react';

export const App: React.FC = () => {
  const { user, isSignedIn, login, upgradeToPro } = useAuth();
  const [view, setView] = useState<'landing' | 'dashboard' | 'success' | 'admin'>('landing');
  const [showMockCheckout, setShowMockCheckout] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  useEffect(() => {
    if (isSignedIn && view === 'landing') {
      setView('dashboard');
    }
  }, [isSignedIn, view]);

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleUpgrade = async () => {
    if (!isSignedIn) {
      const email = prompt('Please enter your email to proceed with upgrade checkout:');
      if (email && email.includes('@')) {
        await login(email);
      } else {
        return;
      }
    }

    setPaymentLoading(true);
    
    try {
      const res = await fetch(`${BACKEND_URL}/api/payments/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id, amount: 49900 })
      });

      if (!res.ok) throw new Error('Order creation failed');
      const orderData = await res.json();

      const scriptLoaded = await loadRazorpayScript();

      if (scriptLoaded && !orderData.isMock) {
        const options = {
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'CalcPro Premium',
          description: 'CalcPro Lifetime Premium Subscription',
          order_id: orderData.orderId,
          handler: async (response: any) => {
            setPaymentLoading(true);
            try {
              const verifyRes = await fetch(`${BACKEND_URL}/api/payments/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  userId: user?.id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  isMock: false
                })
              });

              if (verifyRes.ok) {
                upgradeToPro();
                setView('success');
              } else {
                alert('Signature verification failed.');
              }
            } catch (err) {
              console.error(err);
            } finally {
              setPaymentLoading(false);
            }
          },
          prefill: {
            name: user?.fullName || '',
            email: user?.email || ''
          },
          theme: {
            color: '#6366f1'
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
        setPaymentLoading(false);
      } else {
        setCurrentOrderId(orderData.orderId);
        setShowMockCheckout(true);
        setPaymentLoading(false);
      }
    } catch (err) {
      console.error('Payment checkout preparation error:', err);
      setPaymentLoading(false);
      alert('Could not start checkout. Make sure backend is running.');
    }
  };

  const handleMockPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentLoading(true);
    
    setTimeout(async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/payments/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user?.id,
            razorpay_order_id: currentOrderId,
            isMock: true
          })
        });

        if (res.ok) {
          setShowMockCheckout(false);
          upgradeToPro();
          setView('success');
        } else {
          alert('Failed to process sandbox payment.');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setPaymentLoading(false);
      }
    }, 1200);
  };

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {view === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LandingPage 
              onUpgradeTrigger={handleUpgrade} 
              onStartFreeTrigger={() => setView('dashboard')}
            />
          </motion.div>
        )}

        {view === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Dashboard onUpgradeTrigger={handleUpgrade} onAdminTrigger={() => setView('admin')} />
          </motion.div>
        )}

        {view === 'admin' && (
          <motion.div
            key="admin"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AdminPanel onClose={() => setView('dashboard')} />
          </motion.div>
        )}

        {view === 'success' && (
          <motion.div
            key="success"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <SuccessScreen onContinue={() => setView('dashboard')} />
          </motion.div>
        )}
      </AnimatePresence>

      {paymentLoading && !showMockCheckout && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center">
          <div className="glass-panel p-6 rounded-2xl border dark:border-white/10 flex flex-col items-center gap-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              className="h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full"
            />
            <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">Contacting billing gateway...</span>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showMockCheckout && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMockCheckout(false)}
              className="absolute inset-0 bg-black/45 backdrop-blur-xs dark:bg-black/65"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="glass-card w-full max-w-md rounded-3xl p-6 border dark:border-white/5 shadow-2xl relative overflow-hidden"
            >
              <button
                onClick={() => setShowMockCheckout(false)}
                className="absolute right-4 top-4 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2 mb-2 text-indigo-600 dark:text-indigo-400">
                <ShieldCheck className="h-5 w-5" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider">CalcPro Billing Sandbox</span>
              </div>

              <h3 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-zinc-100">
                Checkout upgrade
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 mb-5 leading-relaxed">
                You are checking out using the CalcPro billing sandbox environment. Tap payment below to simulate checkout success.
              </p>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 dark:bg-zinc-900/40 dark:border-zinc-800/60 flex justify-between items-center mb-6">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400">Lifetime Access Plan</span>
                  <p className="text-sm font-bold mt-0.5">CalcPro Pro</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-zinc-400">Total Due</span>
                  <p className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">₹499.00</p>
                </div>
              </div>

              <form onSubmit={handleMockPaymentSubmit} className="space-y-4">
                <div>
                  <label className="text-[9px] uppercase font-bold tracking-wider text-zinc-400 flex items-center gap-1">
                    <CreditCard className="h-3 w-3" /> Card Number (Sandbox)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={19}
                    placeholder="4242 •••• •••• 4242"
                    defaultValue="4242 4242 4242 4242"
                    className="w-full mt-1.5 glass-input rounded-xl px-4 py-2.5 text-xs md:text-sm outline-none transition-colors border"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] uppercase font-bold tracking-wider text-zinc-400">Expiration Date</label>
                    <input
                      type="text"
                      required
                      placeholder="MM/YY"
                      defaultValue="12/29"
                      className="w-full mt-1.5 glass-input rounded-xl px-4 py-2.5 text-xs md:text-sm outline-none transition-colors border"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase font-bold tracking-wider text-zinc-400">CVV Security</label>
                    <input
                      type="password"
                      required
                      maxLength={3}
                      placeholder="•••"
                      defaultValue="123"
                      className="w-full mt-1.5 glass-input rounded-xl px-4 py-2.5 text-xs md:text-sm outline-none transition-colors border"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={paymentLoading}
                  className="w-full mt-4 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-500/10 active:scale-[0.98] transition-all"
                >
                  {paymentLoading ? (
                    <span className="flex items-center gap-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                        className="h-4 w-4 border-2 border-white border-t-transparent rounded-full"
                      />
                      Authorizing sandbox payment...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4" />
                      Submit Sandbox Payment - ₹499
                    </span>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
