# Grand Elite Institute of Hotel Management & Catering Technology — ERP & Virtual Practical Training System

A comprehensive, frontend-only React + Vite educational ERP and interactive Virtual Hotel Management Practical Training System built for **GRAND ELITE INSTITUTE OF HOTEL MANAGEMENT & CATERING TECHNOLOGY**.

## Technology Stack

- **React 19 + Vite**
- **Tailwind CSS v4**
- **React Router DOM v7**
- **Zustand** state management with **IndexedDB** persistence (+ LocalStorage fallback)
- **Recharts** interactive analytics charts
- **Lucide React** icons
- **jsPDF + jsPDF-AutoTable** for official receipts, marksheets, certificates, resumes & simulated hotel invoices
- **SheetJS (`xlsx`)** for Excel & multi-sheet financial/executive exports

## Portals & Modules Included

1. **Administration Portal (`/admin/*`)** — 20 modules: Institute Overview, Admissions CRM (with connected Enroll workflow), Student Management (500 records), Courses & Subjects (12 programs), Batch Management (20 cohorts), Attendance Management, Fee Billing (1,000+ transactions), Income & Expenses, Faculty Management (25), Employee Management (15), Examination Management (30), Certificate Management, Internship Management (100), Placement Management (150 + 25 Partners), Hostel Management (100 beds), Library Management (300 books), Laboratory Management (6 labs), Inventory Management, Reports & Analytics, Settings & JSON Backup/Restore.
2. **Faculty Portal (`/faculty/*`)** — 11 modules: Assigned Classes, Student Attendance, Timetable, Study Materials (50), Assignments (40), Online Examinations, Practical Training Assignments (50 scenarios), Student Assessment (inspect student sandboxes & score rubrics), Marks Entry, Student Performance, Announcements.
3. **Student Portal (`/student/*`)** — 17 modules: Personal Profile, Enrolled Courses, Class Timetable, Attendance, Fee Payment History, Study Materials, Video Lessons, Assignments, Online Tests, Examination Results, Virtual Hotel Training, Practical Assessments, Skill Passport, Certificates, Internships, Placements, Resume Builder.
4. **Accountant Portal (`/accountant/*`)** — 11 modules: Fee Collection, Fee Receipts, Pending Fees, Installment Management, Scholarships, Discounts, Refunds, Income, Expenses, Cash Register, Financial Reports.
5. **Virtual Hotel Practical Training Dashboard (`/training/*`)** — Independent per-student simulated 50-room, 6-category, 20-table, 80-menu-item, 100-inventory-item, 15-supplier hotel training environment covering Reservations, Front Office, Guest Registration, Room Allocation, Check-In/Out, Room Billing, Indian GST Slab Exercises, Restaurant POS, KOT & Kitchen Display System (KDS), Table & F&B Service, Recipe Costing, Food Production & HACCP, Housekeeping, Laundry, Inventory & Purchase/GRN, USALI Accounting, Cash Register, Night Audit, Guest Complaint Handling (LEARN), and Hospitality Communication.

## Demonstration Credentials

> Note: Authentication is frontend demonstration authentication with persistent local IndexedDB storage.

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@demo.institute` | `Admin@123` |
| Faculty | `faculty@demo.institute` | `Faculty@123` |
| Student | `student@demo.institute` | `Student@123` |
| Accountant | `accounts@demo.institute` | `Accounts@123` |

## Running Locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```
"# hotel-institute" 
