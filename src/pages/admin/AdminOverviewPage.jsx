import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  BedDouble,
  BookOpen,
  Building2,
  FlaskConical,
  GraduationCap,
  IndianRupee,
  Receipt,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useErpStore } from '../../store/useErpStore';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PageHeader } from '../../components/PageHeader';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';

const CHART_COLORS = ['#0F2544', '#2563EB', '#B88423', '#0D9488', '#4F46E5', '#D97706'];

export function AdminOverviewPage() {
  useDocumentTitle('Institute Overview');
  const { core, academicYearFilter } = useErpStore();

  const metrics = useMemo(() => {
    if (!core) return null;
    const students =
      academicYearFilter === 'ALL'
        ? core.students
        : core.students.filter((s) => s.academicYear === academicYearFilter);

    const activeStudents = students.length > 0 ? students : core.students;
    const totalCollected = core.feeTransactions
      .filter((t) => academicYearFilter === 'ALL' || t.academicYear === academicYearFilter)
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);

    const totalPending = activeStudents.reduce((acc, s) => acc + Number(s.pendingFee || 0), 0);
    const totalEnquiries = core.enquiries.length;
    const enrolledEnquiries = core.enquiries.filter((e) => e.stage === 'Enrolled').length;
    const conversionPct = totalEnquiries ? ((enrolledEnquiries / totalEnquiries) * 100).toFixed(1) : '0';

    const occupiedBeds = core.hostelBeds.filter((b) => b.status === 'Occupied').length;
    const offersAccepted = core.placements.filter((p) => p.status === 'Offer Accepted').length;

    // Course enrollment chart
    const courseChart = core.courses.slice(0, 8).map((c) => ({
      code: c.code,
      students: core.students.filter((s) => s.courseId === c.id).length,
    }));

    // Enquiry stage funnel
    const stageCounts = ['New Enquiry', 'Counselling Scheduled', 'Application Submitted', 'Document Verification', 'Enrolled'].map(
      (stage) => ({
        name: stage.replace(' Scheduled', '').replace(' Submitted', '').replace(' Verification', ''),
        value: core.enquiries.filter((e) => e.stage === stage).length,
      })
    );

    // Monthly Fee Collection vs Expense estimate from actual transactions
    const monthlyMap = {};
    core.feeTransactions.forEach((t) => {
      const m = String(t.date || '').slice(0, 7);
      if (!m) return;
      if (!monthlyMap[m]) monthlyMap[m] = { month: m, collected: 0, expense: 0 };
      monthlyMap[m].collected += Number(t.amount || 0);
    });
    core.incomeExpenses
      .filter((e) => e.type === 'Expense')
      .forEach((e) => {
        const m = String(e.date || '').slice(0, 7);
        if (!monthlyMap[m]) monthlyMap[m] = { month: m, collected: 0, expense: 0 };
        monthlyMap[m].expense += Number(e.amount || 0);
      });
    const monthlySeries = Object.values(monthlyMap)
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);

    return {
      studentCount: activeStudents.length,
      totalStudentsAll: core.students.length,
      totalCollected,
      totalPending,
      totalEnquiries,
      conversionPct,
      facultyCount: core.faculty.length,
      employeeCount: core.employees.length,
      occupiedBeds,
      totalBeds: core.hostelBeds.length,
      offersAccepted,
      placementTotal: core.placements.length,
      courseChart,
      stageCounts,
      monthlySeries,
    };
  }, [core, academicYearFilter]);

  if (!metrics || !core) return null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Institute Executive Overview"
        subtitle={`${core.settings?.instituteName} • Live metrics computed from stored records`}
        badge={`AY ${academicYearFilter}`}
        actions={
          <>
            <Link
              to="/admin/admissions"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <UserPlus className="w-3.5 h-3.5" /> Admissions CRM
            </Link>
            <Link
              to="/admin/fees"
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 shadow-xs"
            >
              <Receipt className="w-3.5 h-3.5" /> Collect Fee
            </Link>
          </>
        }
      />

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          label="Enrolled Students"
          value={formatNumber(metrics.studentCount)}
          subValue={`Total Institute: ${metrics.totalStudentsAll} across ${core.batches.length} batches`}
          icon={Users}
          accent="navy"
        />
        <StatCard
          label="Fee Collected"
          value={formatCurrency(metrics.totalCollected)}
          subValue={`${core.feeTransactions.length} verified receipts`}
          icon={IndianRupee}
          accent="emerald"
        />
        <StatCard
          label="Pending Fee Balance"
          value={formatCurrency(metrics.totalPending)}
          subValue="Across active student ledgers"
          icon={Receipt}
          accent="amber"
        />
        <StatCard
          label="Admission Enquiries"
          value={formatNumber(metrics.totalEnquiries)}
          subValue={`${metrics.conversionPct}% enquiry-to-enrollment rate`}
          icon={UserPlus}
          accent="blue"
        />
      </div>

      {/* Secondary Campus KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <StatCard
          label="Faculty & Staff"
          value={`${metrics.facultyCount} / ${metrics.employeeCount}`}
          subValue="Teaching / Non-Teaching"
          icon={GraduationCap}
          accent="gold"
        />
        <StatCard
          label="Campus Placements"
          value={`${metrics.offersAccepted} / ${metrics.placementTotal}`}
          subValue={`${core.partners.length} Hotel Industry Partners`}
          icon={BadgeCheck}
          accent="emerald"
        />
        <StatCard
          label="Hostel Occupancy"
          value={`${metrics.occupiedBeds} / ${metrics.totalBeds}`}
          subValue={`${Math.round((metrics.occupiedBeds / metrics.totalBeds) * 100)}% beds allocated`}
          icon={BedDouble}
          accent="blue"
        />
        <StatCard
          label="Labs & Library"
          value={`${core.laboratories.length} Labs • ${core.libraryBooks.length} Books`}
          subValue={`${core.practicalScenarios.length} Practical Scenarios`}
          icon={FlaskConical}
          accent="navy"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-navy-900">Fee Collections vs Institute Expenses (Last 6 Months)</h2>
              <p className="text-[11px] text-slate-500">Aggregated directly from Fee Transactions &amp; Finance Ledger</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 100000)}L`} />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Bar dataKey="collected" name="Fee Collected" fill="#0F2544" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expenses" fill="#B88423" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-navy-900">Course Enrollment Distribution</h2>
            <p className="text-[11px] text-slate-500">Active student strength across top hospitality programs</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.courseChart} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="code" width={68} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="students" name="Students" fill="#2563EB" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Admissions Pipeline + Recent Fee Receipts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-bold text-navy-900 mb-3">Admissions Pipeline Breakdown</h2>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.stageCounts}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {metrics.stageCounts.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1.5 mt-2 text-[11px]">
            {metrics.stageCounts.map((st, idx) => (
              <div key={st.name} className="flex items-center justify-between rounded bg-slate-50 px-2 py-1">
                <span className="flex items-center gap-1.5 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                  />
                  <span className="truncate">{st.name}</span>
                </span>
                <strong className="tabular-nums">{st.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
            <h2 className="text-sm font-bold text-navy-900">Recent Fee Collection Ledger</h2>
            <Link to="/admin/fees" className="text-xs font-semibold text-blue-600 hover:underline">
              View All {core.feeTransactions.length}
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {core.feeTransactions.slice(0, 6).map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">
                    {t.studentName} <span className="text-slate-400 font-normal">({t.receiptNo})</span>
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {formatDate(t.date)} • {t.mode} • {t.feeHead}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <strong className="text-emerald-700 tabular-nums">{formatCurrency(t.amount)}</strong>
                  <StatusBadge status={t.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Portal Directory */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {[
          { to: '/admin/students', label: '500 Students', icon: Users },
          { to: '/admin/courses', label: '12 Courses', icon: BookOpen },
          { to: '/admin/examinations', label: '30 Examinations', icon: Award },
          { to: '/admin/internships', label: '100 Internships', icon: Building2 },
          { to: '/admin/placements', label: '150 Placements', icon: BadgeCheck },
          { to: '/admin/laboratories', label: '6 Training Labs', icon: FlaskConical },
        ].map((q) => {
          const Icon = q.icon;
          return (
            <Link
              key={q.to}
              to={q.to}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-navy-900 hover:border-navy-600 hover:bg-navy-50/40 transition-colors"
            >
              <Icon className="w-4 h-4 text-gold-600 shrink-0" aria-hidden="true" />
              <span className="truncate">{q.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
