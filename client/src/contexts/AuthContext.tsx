import React, { createContext, useContext, useEffect, useState } from 'react';
import { useUser, useAuth as useClerkAuth } from '@clerk/clerk-react';

export interface UserType {
  id: string;
  email: string;
  fullName: string;
  plan: 'free' | 'pro';
  dailyCalculationCount: number;
}

interface AuthContextType {
  isSignedIn: boolean;
  user: UserType | null;
  loading: boolean;
  isMockMode: boolean;
  login: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  syncPlan: () => Promise<void>;
  upgradeToPro: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Set default fallback to relative path (or localhost if dev)
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || '';
export const isClerkEnabled = typeof CLERK_PUBLISHABLE_KEY === 'string' && 
                               CLERK_PUBLISHABLE_KEY.trim().length > 0 && 
                               CLERK_PUBLISHABLE_KEY.startsWith('pk_');

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mockUser, setMockUser] = useState<UserType | null>(() => {
    const saved = localStorage.getItem('mock_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);
  const [backendPlan, setBackendPlan] = useState<'free' | 'pro'>('free');
  const [dbCount, setDbCount] = useState<number>(0);
  
  // Conditionally invoke Clerk hooks
  const clerk = isClerkEnabled ? useUser() : null;
  const clerkAuth = isClerkEnabled ? useClerkAuth() : null;
  
  const isSignedIn = isClerkEnabled ? !!clerk?.isSignedIn : !!mockUser;

  const syncPlan = async () => {
    const activeUserId = isClerkEnabled ? clerk?.user?.id : mockUser?.id;
    const email = isClerkEnabled ? clerk?.user?.emailAddresses[0]?.emailAddress : mockUser?.email;
    const name = isClerkEnabled ? clerk?.user?.fullName : mockUser?.fullName;

    if (!activeUserId || !email) return;

    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clerkId: activeUserId, email, name: name || '' })
      });
      if (res.ok) {
        const data = await res.json();
        setBackendPlan(data.plan || 'free');
        setDbCount(data.dailyCalculationCount || 0);
        
        if (!isClerkEnabled && mockUser) {
          const updated = { 
            ...mockUser, 
            plan: data.plan || 'free',
            dailyCalculationCount: data.dailyCalculationCount || 0
          };
          localStorage.setItem('mock_user', JSON.stringify(updated));
        }
      }
    } catch (e) {
      console.error('Failed to sync details with server:', e);
    }
  };

  useEffect(() => {
    if (isClerkEnabled) {
      if (clerk?.isLoaded) {
        setLoading(false);
        if (clerk.isSignedIn) {
          syncPlan();
        }
      }
    } else {
      setLoading(false);
      if (mockUser) {
        syncPlan();
      }
    }
  }, [isClerkEnabled, clerk?.isLoaded, clerk?.isSignedIn, !!mockUser]);

  const login = async (email: string) => {
    setLoading(true);
    const mockId = `mock_user_${Date.now()}`;
    const user: UserType = {
      id: mockId,
      email,
      fullName: email.split('@')[0] || 'Guest',
      plan: 'free',
      dailyCalculationCount: 0
    };
    
    localStorage.setItem('mock_user', JSON.stringify(user));
    setMockUser(user);
    setBackendPlan('free');
    setDbCount(0);

    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          clerkId: mockId, 
          email, 
          name: email.split('@')[0] 
        })
      });
      if (res.ok) {
        const data = await res.json();
        setBackendPlan(data.plan || 'free');
        setDbCount(data.dailyCalculationCount || 0);
      }
    } catch (e) {
      console.error('Failed to sync details with server during login:', e);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    if (isClerkEnabled && clerkAuth) {
      await clerkAuth.signOut();
    } else {
      localStorage.removeItem('mock_user');
      setMockUser(null);
      setBackendPlan('free');
      setDbCount(0);
    }
  };

  const upgradeToPro = () => {
    if (isClerkEnabled) {
      syncPlan();
    } else {
      setMockUser(prev => {
        if (!prev) return null;
        const updated = { ...prev, plan: 'pro' as const };
        localStorage.setItem('mock_user', JSON.stringify(updated));
        return updated;
      });
      setBackendPlan('pro');
    }
  };

  const user: UserType | null = isClerkEnabled 
    ? (clerk?.user ? {
        id: clerk.user.id,
        email: clerk.user.emailAddresses[0]?.emailAddress || '',
        fullName: clerk.user.fullName || '',
        plan: backendPlan,
        dailyCalculationCount: dbCount
      } : null)
    : mockUser ? {
        ...mockUser,
        plan: backendPlan,
        dailyCalculationCount: dbCount
      } : null;

  return (
    <AuthContext.Provider value={{
      isSignedIn,
      user,
      loading,
      isMockMode: !isClerkEnabled,
      login,
      logout,
      syncPlan,
      upgradeToPro
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
