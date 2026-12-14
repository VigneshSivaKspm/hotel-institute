import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { useErpStore } from './store/useErpStore';
import { AppRouter } from './routes/AppRouter';

function BootGate({ children }) {
  const { initialized, loading, initStore } = useErpStore();

  useEffect(() => {
    initStore();
  }, [initStore]);

  if (!initialized || loading) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-slate-50 text-navy-900 p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-gold-400 font-display font-extrabold text-lg shadow-md mb-4">
          GE
        </div>
        <h1 className="text-base font-bold">Grand Elite IHMCT ERP &amp; Virtual Hotel Lab</h1>
        <p className="text-xs text-slate-500 mt-1">Initializing persistent IndexedDB institute records...</p>
      </div>
    );
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BootGate>
          <AppRouter />
        </BootGate>
      </ToastProvider>
    </AuthProvider>
  );
}
