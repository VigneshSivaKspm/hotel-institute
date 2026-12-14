import {
  Award,
  BadgeCheck,
  BarChart3,
  BedDouble,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CalendarClock,
  CalendarDays,
  ChefHat,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  FileCheck2,
  FileSpreadsheet,
  FlaskConical,
  FolderKanban,
  GraduationCap,
  Headphones,
  Hotel,
  IdCard,
  IndianRupee,
  KeyRound,
  Layers,
  LayoutDashboard,
  Megaphone,
  MessageSquareWarning,
  MonitorPlay,
  Package,
  PenTool,
  Percent,
  Receipt,
  RefreshCcw,
  Settings,
  Shirt,
  ShoppingCart,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Utensils,
  UtensilsCrossed,
  Vault,
  Wallet,
} from 'lucide-react';
import { ROLES } from '../utils/constants';

export const PORTAL_NAV = {
  [ROLES.ADMIN]: [
    {
      group: 'Executive & Admissions',
      items: [
        { to: '/admin/overview', label: 'Institute Overview', icon: LayoutDashboard },
        { to: '/admin/admissions', label: 'Admissions CRM', icon: UserPlus },
        { to: '/admin/students', label: 'Student Management', icon: Users },
        { to: '/admin/courses', label: 'Courses & Subjects', icon: BookOpen },
        { to: '/admin/batches', label: 'Batch Management', icon: Layers },
      ],
    },
    {
      group: 'Academics & Exams',
      items: [
        { to: '/admin/attendance', label: 'Attendance Management', icon: ClipboardCheck },
        { to: '/admin/examinations', label: 'Examination Management', icon: FileCheck2 },
        { to: '/admin/certificates', label: 'Certificate Management', icon: Award },
      ],
    },
    {
      group: 'Finance & HR',
      items: [
        { to: '/admin/fees', label: 'Fee Billing', icon: Receipt },
        { to: '/admin/finance', label: 'Income & Expenses', icon: IndianRupee },
        { to: '/admin/faculty', label: 'Faculty Management', icon: GraduationCap },
        { to: '/admin/employees', label: 'Employee Management', icon: Briefcase },
      ],
    },
    {
      group: 'Industry & Campus Ops',
      items: [
        { to: '/admin/internships', label: 'Internship Management', icon: Building2 },
        { to: '/admin/placements', label: 'Placement Management', icon: BadgeCheck },
        { to: '/admin/hostel', label: 'Hostel Management', icon: BedDouble },
        { to: '/admin/library', label: 'Library Management', icon: BookOpen },
        { to: '/admin/laboratories', label: 'Laboratory Management', icon: FlaskConical },
        { to: '/admin/inventory', label: 'Inventory Management', icon: Package },
      ],
    },
    {
      group: 'Intelligence & System',
      items: [
        { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
        { to: '/admin/settings', label: 'Settings & Backup', icon: Settings },
      ],
    },
  ],

  [ROLES.FACULTY]: [
    {
      group: 'Teaching & Delivery',
      items: [
        { to: '/faculty/classes', label: 'Assigned Classes', icon: LayoutDashboard },
        { to: '/faculty/attendance', label: 'Student Attendance', icon: ClipboardCheck },
        { to: '/faculty/timetable', label: 'Timetable', icon: CalendarDays },
        { to: '/faculty/materials', label: 'Study Materials', icon: BookOpen },
        { to: '/faculty/assignments', label: 'Assignments', icon: ClipboardList },
        { to: '/faculty/exams', label: 'Online Examinations', icon: FileCheck2 },
      ],
    },
    {
      group: 'Virtual Hotel & Grading',
      items: [
        { to: '/faculty/practical-assignments', label: 'Practical Training Tasks', icon: Hotel },
        { to: '/faculty/assessments', label: 'Student Assessment', icon: Sparkles },
        { to: '/faculty/marks', label: 'Marks Entry', icon: PenTool },
        { to: '/faculty/performance', label: 'Student Performance', icon: BarChart3 },
        { to: '/faculty/announcements', label: 'Announcements', icon: Megaphone },
      ],
    },
  ],

  [ROLES.STUDENT]: [
    {
      group: 'Academic Hub',
      items: [
        { to: '/student/profile', label: 'Personal Profile', icon: IdCard },
        { to: '/student/courses', label: 'Enrolled Courses', icon: BookOpen },
        { to: '/student/timetable', label: 'Class Timetable', icon: CalendarDays },
        { to: '/student/attendance', label: 'Attendance', icon: ClipboardCheck },
        { to: '/student/fees', label: 'Fee Payment History', icon: Receipt },
      ],
    },
    {
      group: 'Learning & Exams',
      items: [
        { to: '/student/materials', label: 'Study Materials', icon: FolderKanban },
        { to: '/student/videos', label: 'Video Lessons', icon: MonitorPlay },
        { to: '/student/assignments', label: 'Assignments', icon: ClipboardList },
        { to: '/student/tests', label: 'Online Tests', icon: FileCheck2 },
        { to: '/student/results', label: 'Examination Results', icon: Award },
      ],
    },
    {
      group: 'Virtual Hotel & Career',
      items: [
        { to: '/training/overview', label: 'Virtual Hotel Training', icon: Hotel, highlight: true },
        { to: '/student/practical-assessments', label: 'Practical Assessments', icon: FlaskConical },
        { to: '/student/skill-passport', label: 'Skill Passport', icon: BadgeCheck },
        { to: '/student/certificates', label: 'Certificates', icon: Award },
        { to: '/student/internships', label: 'Internships', icon: Building2 },
        { to: '/student/placements', label: 'Placements', icon: Briefcase },
        { to: '/student/resume', label: 'Resume Builder', icon: FileSpreadsheet },
      ],
    },
  ],

  [ROLES.ACCOUNTANT]: [
    {
      group: 'Fee Counter & Billing',
      items: [
        { to: '/accountant/collection', label: 'Fee Collection', icon: Wallet },
        { to: '/accountant/receipts', label: 'Fee Receipts', icon: Receipt },
        { to: '/accountant/pending', label: 'Pending Fees', icon: CalendarClock },
        { to: '/accountant/installments', label: 'Installment Management', icon: Layers },
      ],
    },
    {
      group: 'Adjustments & Concessions',
      items: [
        { to: '/accountant/scholarships', label: 'Scholarships', icon: Award },
        { to: '/accountant/discounts', label: 'Discounts', icon: Percent },
        { to: '/accountant/refunds', label: 'Refunds', icon: RefreshCcw },
      ],
    },
    {
      group: 'Treasury & Ledger',
      items: [
        { to: '/accountant/income', label: 'Income', icon: TrendingUp },
        { to: '/accountant/expenses', label: 'Expenses', icon: TrendingDown },
        { to: '/accountant/cash-register', label: 'Cash Register', icon: Vault },
        { to: '/accountant/reports', label: 'Financial Reports', icon: BarChart3 },
      ],
    },
  ],
};

export const TRAINING_NAV = [
  {
    group: 'Training Control',
    items: [
      { to: '/training/overview', label: 'Lab Overview & Tasks', icon: LayoutDashboard },
    ],
  },
  {
    group: 'Front Office & Billing',
    items: [
      { to: '/training/reservations', label: 'Reservations Mgmt', icon: CalendarDays },
      { to: '/training/front-office', label: 'Front Office & Check-In/Out', icon: KeyRound },
      { to: '/training/billing', label: 'Room Billing & GST Lab', icon: Calculator },
    ],
  },
  {
    group: 'F&B, POS & Culinary',
    items: [
      { to: '/training/tables', label: 'Tables & F&B Service', icon: Utensils },
      { to: '/training/pos', label: 'Restaurant POS Billing', icon: CreditCard },
      { to: '/training/kds', label: 'KOT & Kitchen Display', icon: UtensilsCrossed },
      { to: '/training/culinary', label: 'Recipe Costing & Production', icon: ChefHat },
    ],
  },
  {
    group: 'Rooms, Stores & Audit',
    items: [
      { to: '/training/housekeeping', label: 'Housekeeping Mgmt', icon: Sparkles },
      { to: '/training/laundry', label: 'Laundry Management', icon: Shirt },
      { to: '/training/inventory-purchase', label: 'Inventory & Purchase', icon: ShoppingCart },
      { to: '/training/accounting', label: 'Accounting, Cash & Night Audit', icon: Vault },
      { to: '/training/guest-relations', label: 'Complaints & Communication', icon: Headphones },
    ],
  },
];
