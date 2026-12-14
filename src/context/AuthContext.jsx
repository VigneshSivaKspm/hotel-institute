import { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_ACCOUNTS } from '../utils/constants';

const AUTH_STORAGE_KEY = 'grand_elite_demo_auth_v1';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  const login = (email, password) => {
    const normalized = String(email || '').trim().toLowerCase();
    const matched = DEMO_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === normalized && acc.password === password
    );
    if (!matched) {
      return { ok: false, error: 'Invalid demonstration credentials. Use one of the quick demo accounts below.' };
    }
    const sessionUser = {
      id: matched.id,
      role: matched.role,
      name: matched.name,
      designation: matched.designation,
      email: matched.email,
      avatarInitials: matched.avatarInitials,
      department: matched.department,
      linkedId: matched.linkedId,
      portalHome: matched.portalHome,
    };
    setUser(sessionUser);
    return { ok: true, user: sessionUser };
  };

  const quickLogin = (roleOrEmail) => {
    const matched = DEMO_ACCOUNTS.find(
      (acc) => acc.role === roleOrEmail || acc.email === roleOrEmail
    );
    if (!matched) return null;
    const sessionUser = {
      id: matched.id,
      role: matched.role,
      name: matched.name,
      designation: matched.designation,
      email: matched.email,
      avatarInitials: matched.avatarInitials,
      department: matched.department,
      linkedId: matched.linkedId,
      portalHome: matched.portalHome,
    };
    setUser(sessionUser);
    return sessionUser;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, quickLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
