import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  Hotel,
  Lock,
  Mail,
  ShieldAlert,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DEMO_ACCOUNTS, INSTITUTE_INFO, ROLES } from '../../utils/constants';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import crestImg from '../../assets/institute-crest.svg';

const ROLE_ICON = {
  [ROLES.ADMIN]: Building2,
  [ROLES.FACULTY]: GraduationCap,
  [ROLES.STUDENT]: Hotel,
  [ROLES.ACCOUNTANT]: Wallet,
};

export function LoginPage() {
  useDocumentTitle('Sign In');
  const { login, quickLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@demo.institute');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    showToast(`Signed in as ${result.user.name} (${result.user.role})`, 'success');
    navigate(result.user.portalHome);
  };

  const handleQuickAccount = (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    const logged = quickLogin(acc.role);
    if (logged) {
      showToast(`Entered ${acc.badge} as ${acc.name}`, 'success');
      navigate(logged.portalHome);
    }
  };

  return (
    <div className="min-h-dvh bg-slate-50 flex flex-col justify-between">
      {/* Top Institute Bar */}
      <header className="bg-navy-900 border-b-2 border-gold-500 text-white px-6 py-4">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-3">
            <img src={crestImg} alt="Grand Elite IHMCT Crest" className="h-10 w-10 rounded-lg shrink-0" />
            <div>
              <h1 className="text-sm sm:text-base font-bold tracking-wide uppercase">
                {INSTITUTE_INFO.name}
              </h1>
              <p className="text-[11px] text-blue-200">{INSTITUTE_INFO.tagline}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-md border border-gold-400/40 bg-navy-800 px-3 py-1 text-[11px] font-semibold text-gold-400">
            Academic Year 2025-26 • Local Persistent ERP
          </span>
        </div>
      </header>

      {/* Main Auth Grid */}
      <main className="mx-auto w-full max-w-6xl px-4 py-8 lg:py-12">
        <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-amber-950 leading-relaxed">
            <strong className="font-bold">Frontend Demonstration Authentication:</strong> This portal uses client-side demonstration authentication with persistent local IndexedDB storage (500 students, 1,000 fee transactions, and independent per-student Virtual Hotel training labs). It is designed for demonstration and training, not production-grade cryptographic security.
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sign-In Form */}
          <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-navy-900">Portal Sign In</h2>
              <p className="text-xs text-slate-500 mt-1">
                Sign in with demonstration credentials or pick any role card to launch directly.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Institute Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    required
                    spellCheck={false}
                    autoComplete="username"
                    enterKeyHint="next"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:border-navy-700"
                    placeholder="role@demo.institute"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    enterKeyHint="done"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-10 py-2.5 text-sm text-slate-900 focus:border-navy-700"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 rounded"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 transition-colors shadow-xs"
              >
                <span>Sign In to Portal</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                <p className="text-sm font-bold text-navy-900 tabular-nums">500+</p>
                <p className="text-[10px] text-slate-500 font-medium">Students</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                <p className="text-sm font-bold text-navy-900 tabular-nums">50 Rooms</p>
                <p className="text-[10px] text-slate-500 font-medium">Virtual Hotel</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                <p className="text-sm font-bold text-navy-900 tabular-nums">24 Modules</p>
                <p className="text-[10px] text-slate-500 font-medium">PMS &amp; POS Lab</p>
              </div>
            </div>
          </section>

          {/* Quick Demo Account Selector */}
          <section className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-navy-900">Quick Demonstration Account Selection</h2>
                <p className="text-xs text-slate-500">
                  Click any portal card below for instant role-based entry or click Fill to test form login.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = ROLE_ICON[acc.role] || UserCheck;
                return (
                  <div
                    key={acc.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-navy-600 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-lg bg-navy-900 text-gold-400 shrink-0">
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-navy-900">{acc.badge}</h3>
                            <p className="text-[11px] font-medium text-slate-500">{acc.name}</p>
                          </div>
                        </div>
                      </div>
                      <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                        {acc.description}
                      </p>
                      <div className="mt-3 rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2 font-mono text-[11px] text-slate-700 space-y-0.5">
                        <p>
                          <span className="text-slate-400">Email:</span> {acc.email}
                        </p>
                        <p>
                          <span className="text-slate-400">Pass:</span> {acc.password}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleQuickAccount(acc)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800 transition-colors"
                      >
                        <span>Enter Portal</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEmail(acc.email);
                          setPassword(acc.password);
                          setError('');
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Fill
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white px-6 py-3 text-center text-[11px] text-slate-500">
        {INSTITUTE_INFO.name} • {INSTITUTE_INFO.affiliation}
      </footer>
    </div>
  );
}
