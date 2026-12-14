export const INSTITUTE_INFO = {
  name: 'GRAND ELITE INSTITUTE OF HOTEL MANAGEMENT & CATERING TECHNOLOGY',
  shortName: 'Grand Elite IHMCT',
  tagline: 'Center for Hospitality Excellence & Virtual PMS Simulation',
  code: 'GE-IHMCT',
  affiliation: 'Affiliated to National Council for Hotel Management & Catering Technology (NCHMCT)',
  address: '42 Heritage Hospitality Boulevard, Marine Drive Extension, Mumbai - 400021, Maharashtra',
  phone: '+91 22 4890 7700',
  email: 'registrar@grandeliteihmct.edu.in',
  website: 'https://grandeliteihmct.edu.in',
  gstin: '27AAACG8942K1Z5',
};

export const ACADEMIC_YEARS = ['2024-25', '2025-26', '2026-27'];
export const DEFAULT_ACADEMIC_YEAR = '2025-26';

export const ROLES = {
  ADMIN: 'admin',
  FACULTY: 'faculty',
  STUDENT: 'student',
  ACCOUNTANT: 'accountant',
};

export const DEMO_ACCOUNTS = [
  {
    id: 'USR-ADMIN-01',
    role: ROLES.ADMIN,
    name: 'Dr. Vikramaditya Oberoi',
    designation: 'Institute Director & Principal',
    email: 'admin@demo.institute',
    password: 'Admin@123',
    avatarInitials: 'VO',
    department: 'Executive Administration',
    linkedId: 'EMP-01',
    portalHome: '/admin/overview',
    badge: 'Administration Portal',
    description: 'Full access across Admissions, Academics, HR, Finance, Labs, Hostel, Library & Analytics.',
  },
  {
    id: 'USR-FACULTY-01',
    role: ROLES.FACULTY,
    name: 'Chef Prof. Meenakshi Deshmukh',
    designation: 'Associate Professor - Food Production & Culinary Arts',
    email: 'faculty@demo.institute',
    password: 'Faculty@123',
    avatarInitials: 'MD',
    department: 'Food Production & Culinary Arts',
    linkedId: 'FAC-01',
    portalHome: '/faculty/classes',
    badge: 'Faculty Portal',
    description: 'Manage classes, attendance, study materials, marks, and evaluate student Virtual Hotel exercises.',
  },
  {
    id: 'USR-STUDENT-01',
    role: ROLES.STUDENT,
    name: 'Aarav Sharma',
    designation: 'B.Sc. Hospitality & Hotel Administration (Sem IV)',
    email: 'student@demo.institute',
    password: 'Student@123',
    avatarInitials: 'AS',
    department: 'Batch BHM-2024-A',
    linkedId: 'GE-2025-001',
    portalHome: '/student/profile',
    badge: 'Student + Virtual Hotel Lab',
    description: 'Access courses, attendance, fees, skill passport, resume builder, and independent Virtual Hotel Lab.',
  },
  {
    id: 'USR-ACCOUNTANT-01',
    role: ROLES.ACCOUNTANT,
    name: 'Rajeshwari Kulkarni',
    designation: 'Chief Finance & Accounts Officer',
    email: 'accounts@demo.institute',
    password: 'Accounts@123',
    avatarInitials: 'RK',
    department: 'Accounts & Bursar Office',
    linkedId: 'EMP-02',
    portalHome: '/accountant/collection',
    badge: 'Accountant Portal',
    description: 'Fee collection, receipts, installments, scholarships, discounts, refunds, cash register & P&L.',
  },
];

export const ENQUIRY_STAGES = [
  'New Enquiry',
  'Counselling Scheduled',
  'Application Submitted',
  'Document Verification',
  'Enrolled',
  'Lost',
];

export const PAYMENT_MODES = ['UPI', 'Bank Transfer (NEFT/RTGS)', 'Credit/Debit Card', 'Cash', 'Cheque/DD'];

export const ATTENDANCE_STATUSES = ['Present', 'Absent', 'Late', 'On Duty'];

export const TRAINING_MODULES = [
  { key: 'reservations', label: 'Reservations' },
  { key: 'front-office', label: 'Front Office & Check-In/Out' },
  { key: 'billing', label: 'Room Billing & GST Lab' },
  { key: 'tables', label: 'Restaurant Tables & F&B Service' },
  { key: 'pos', label: 'Restaurant POS Billing' },
  { key: 'kds', label: 'KOT & Kitchen Display (KDS)' },
  { key: 'culinary', label: 'Recipe Costing & Food Production' },
  { key: 'housekeeping', label: 'Housekeeping Management' },
  { key: 'laundry', label: 'Laundry Management' },
  { key: 'inventory-purchase', label: 'Inventory & Purchase' },
  { key: 'accounting', label: 'Accounting, Cash & Night Audit' },
  { key: 'guest-relations', label: 'Complaints & Communication' },
];
