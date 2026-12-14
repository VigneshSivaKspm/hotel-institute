import { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Hotel,
  LogOut,
  Menu,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useErpStore } from '../store/useErpStore';
import { ACADEMIC_YEARS, DEMO_ACCOUNTS, INSTITUTE_INFO, ROLES } from '../utils/constants';
import { PORTAL_NAV, TRAINING_NAV } from './navConfig';

export function ErpLayout({ isTrainingMode = false }) {
  const { user, quickLogin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    core,
    academicYearFilter,
    setAcademicYearFilter,
    markNotificationsRead,
    activeTrainingStudentId,
    setActiveTrainingStudentId,
  } = useErpStore();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navGroups = useMemo(() => {
    if (isTrainingMode) return TRAINING_NAV;
    return PORTAL_NAV[user?.role] || PORTAL_NAV[ROLES.ADMIN];
  }, [isTrainingMode, user?.role]);

  const flatRoutes = useMemo(
    () => navGroups.flatMap((g) => g.items),
    [navGroups]
  );

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q || !core) return [];
    const results = [];

    // Match navigation pages
    flatRoutes.forEach((item) => {
      if (item.label.toLowerCase().includes(q)) {
        results.push({ type: 'Module', label: item.label, sub: 'Navigate to screen', to: item.to });
      }
    });

    // Match students (if admin/faculty/accountant)
    if (user?.role !== ROLES.STUDENT) {
      core.students
        .filter((s) => s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q))
        .slice(0, 5)
        .forEach((s) => {
          results.push({
            type: 'Student',
            label: `${s.name} (${s.id})`,
            sub: `${s.batchCode} • Pending: ₹${s.pendingFee}`,
            to: user?.role === ROLES.ACCOUNTANT ? '/accountant/collection' : '/admin/students',
          });
        });
    }

    // Match courses
    core.courses
      .filter((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((c) => {
        results.push({
          type: 'Course',
          label: `${c.code} — ${c.name}`,
          sub: c.duration,
          to: user?.role === ROLES.STUDENT ? '/student/courses' : '/admin/courses',
        });
      });

    return results.slice(0, 8);
  }, [globalQuery, core, flatRoutes, user?.role]);

  const roleNotifications = useMemo(() => {
    if (!core?.notifications) return [];
    return core.notifications.filter((n) => !n.role || n.role === user?.role || user?.role === ROLES.ADMIN);
  }, [core?.notifications, user?.role]);

  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const handleRoleSwitch = (role) => {
    const switched = quickLogin(role);
    setProfileOpen(false);
    if (switched) {
      navigate(switched.portalHome);
    }
  };

  const renderNavContent = (onItemClick) => (
    <div className="flex h-full flex-col bg-navy-900 text-slate-100">
      {/* Brand Header */}
      <div className="flex items-center justify-between gap-2 border-b border-navy-800 px-3.5 py-3.5 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-500 text-navy-950 font-display font-extrabold text-sm shadow-xs">
            {isTrainingMode ? <Hotel className="w-5 h-5" aria-hidden="true" /> : 'GE'}
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold tracking-wide text-white uppercase">
                {isTrainingMode ? 'Virtual Hotel Lab' : 'Grand Elite IHMCT'}
              </p>
              <p className="truncate text-[10px] font-medium text-gold-400">
                {isTrainingMode ? 'Simulated PMS & POS Suite' : 'Institute ERP System'}
              </p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setSidebarCollapsed((c) => !c)}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex rounded-md p-1 text-slate-300 hover:bg-navy-800 hover:text-white"
        >
          {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Mode Switch Shortcut */}
      {isTrainingMode && !sidebarCollapsed && (
        <div className="border-b border-navy-800 px-3 py-2.5">
          <button
            type="button"
            onClick={() => {
              onItemClick?.();
              navigate(user?.role === ROLES.FACULTY ? '/faculty/assessments' : '/student/profile');
            }}
            className="flex w-full items-center gap-2 rounded-lg bg-navy-800 px-3 py-2 text-xs font-semibold text-blue-200 hover:bg-navy-700 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{user?.role === ROLES.FACULTY ? 'Back to Faculty Portal' : 'Back to Student Portal'}</span>
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav aria-label="Primary" className="sidebar-scroll flex-1 px-2.5 py-3 space-y-4">
        {navGroups.map((grp) => (
          <div key={grp.group}>
            {!sidebarCollapsed && (
              <p className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {grp.group}
              </p>
            )}
            <ul className="space-y-0.5">
              {grp.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={() => onItemClick?.()}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-gold-500 text-navy-950 font-semibold shadow-xs'
                            : item.highlight
                            ? 'bg-blue-600/25 text-blue-200 border border-blue-400/30 hover:bg-blue-600/40'
                            : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                        } ${sidebarCollapsed ? 'justify-center' : ''}`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Sandbox / Demo Footer */}
      {!sidebarCollapsed && (
        <div className="border-t border-navy-800 p-3 text-[11px] text-slate-400 shrink-0">
          <p className="font-semibold text-slate-200 truncate">{user?.name}</p>
          <p className="truncate capitalize">{user?.role} Portal • Persistent DB</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-50">
      <a href="#main-content" className="skip-link visually-hidden focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-navy-900 focus:text-white focus:px-3 focus:py-2 focus:rounded-lg focus:text-xs focus:font-semibold">
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-navy-950 transition-[width] duration-200 no-print ${
          sidebarCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        {renderNavContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-300 hover:bg-navy-800 hover:text-white z-20"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            {renderNavContent(() => setMobileMenuOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top Navigation Header */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 lg:px-6 no-print">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex lg:hidden rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Institute Breadcrumb / Training Switch */}
            <div className="hidden xl:flex items-center gap-2 min-w-0">
              <span className="text-xs font-bold text-navy-900 truncate">
                {INSTITUTE_INFO.shortName}
              </span>
              <span className="text-slate-300">/</span>
              <span className="text-xs font-medium text-slate-500 capitalize truncate">
                {isTrainingMode ? 'Virtual Hotel Lab' : `${user?.role} Portal`}
              </span>
            </div>

            {/* Global Search */}
            <div className="relative flex-1 max-w-md ml-0 xl:ml-3">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Global search modules, students, courses..."
                aria-label="Global search"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-navy-700"
              />
              {searchFocused && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 z-40 rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
                  <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {searchResults.map((res, idx) => (
                      <li key={idx}>
                        <button
                          type="button"
                          onMouseDown={() => {
                            navigate(res.to);
                            setGlobalQuery('');
                          }}
                          className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-navy-50/60"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 truncate">{res.label}</p>
                            <p className="text-[11px] text-slate-500 truncate">{res.sub}</p>
                          </div>
                          <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                            {res.type}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Faculty/Admin Sandbox Selector in Training Mode */}
            {isTrainingMode && user?.role !== ROLES.STUDENT && core?.students && (
              <div className="hidden md:flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1">
                <FlaskConical className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                <label htmlFor="sandbox-student-select" className="text-[11px] font-semibold text-amber-900">
                  Inspect Sandbox:
                </label>
                <select
                  id="sandbox-student-select"
                  value={activeTrainingStudentId}
                  onChange={(e) => setActiveTrainingStudentId(e.target.value)}
                  className="bg-transparent text-xs font-bold text-amber-950 focus:outline-none"
                >
                  {core.students.slice(0, 25).map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.id})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Academic Year Selector */}
            <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
              <Calendar className="w-3.5 h-3.5 text-navy-700" aria-hidden="true" />
              <label htmlFor="academic-year-select" className="sr-only">
                Academic Year
              </label>
              <select
                id="academic-year-select"
                value={academicYearFilter}
                onChange={(e) => setAcademicYearFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-navy-900 focus:outline-none"
              >
                <option value="ALL">All Years</option>
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    AY {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* Notification Centre */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Notification Centre"
                aria-expanded={notifOpen}
                className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-navy-900"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-xl z-40 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5 bg-slate-50">
                    <span className="text-xs font-bold text-navy-900">Notification Centre</span>
                    <button
                      type="button"
                      onClick={() => {
                        markNotificationsRead();
                        setNotifOpen(false);
                      }}
                      className="text-[11px] font-semibold text-blue-600 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {roleNotifications.length === 0 ? (
                      <li className="px-4 py-6 text-center text-xs text-slate-500">
                        All caught up!
                      </li>
                    ) : (
                      roleNotifications.slice(0, 8).map((n) => (
                        <li key={n.id} className={`px-3.5 py-2.5 ${!n.read ? 'bg-blue-50/40' : ''}`}>
                          <p className="text-xs font-medium text-slate-800">{n.title}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{n.time}</p>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              )}
            </div>

            {/* User Profile & Demo Role Switcher Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-expanded={profileOpen}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1 hover:bg-slate-50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-navy-900 text-[11px] font-bold text-gold-400">
                  {user?.avatarInitials || 'GE'}
                </span>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-semibold text-slate-900 leading-tight max-w-[130px] truncate">
                    {user?.name}
                  </p>
                  <p className="text-[10px] text-slate-500 capitalize leading-tight">
                    {user?.role}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white shadow-xl z-40 overflow-hidden">
                  <div className="border-b border-slate-100 bg-slate-50 px-3.5 py-2.5">
                    <p className="text-xs font-bold text-navy-900">{user?.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                    <p className="text-[10px] font-semibold text-gold-600 mt-0.5">{user?.designation}</p>
                  </div>
                  <div className="p-2 border-b border-slate-100">
                    <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Quick Switch Demo Portal
                    </p>
                    {DEMO_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => handleRoleSwitch(acc.role)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                          user?.role === acc.role
                            ? 'bg-navy-50 text-navy-900 font-semibold'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <UserCheck className="w-3.5 h-3.5 text-navy-700" aria-hidden="true" />
                          <span className="capitalize">{acc.role} Portal</span>
                        </span>
                        {user?.role === acc.role && (
                          <span className="text-[10px] text-blue-600 font-bold">Active</span>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="p-2">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main id="main-content" tabIndex={-1} className="erp-scroll flex-1 p-4 lg:p-6">
          <div className="mx-auto max-w-[1440px]">
            <Outlet key={location.pathname} />
          </div>
        </main>
      </div>
    </div>
  );
}
