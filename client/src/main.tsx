import React from 'react';
import ReactDOM from 'react-dom/client';
import { ClerkProvider } from '@clerk/clerk-react';
import { App } from './App';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, CLERK_PUBLISHABLE_KEY, isClerkEnabled } from './contexts/AuthContext';
import './index.css';

const AppWithProviders = () => {
  if (isClerkEnabled) {
    return (
      <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY}>
        <ThemeProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ThemeProvider>
      </ClerkProvider>
    );
  }

  // Fallback to pure local auth sandbox mode if Clerk publishable key is not set
  return (
    <ThemeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeProvider>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppWithProviders />
  </React.StrictMode>
);
