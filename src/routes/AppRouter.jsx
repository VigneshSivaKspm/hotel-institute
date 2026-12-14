import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';
import { ErpLayout } from '../layouts/ErpLayout';
import { LoginPage } from '../pages/auth/LoginPage';

// Admin Portal (20 pages)
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage';
import { AdminAdmissionsPage } from '../pages/admin/AdminAdmissionsPage';
import { AdminStudentsPage } from '../pages/admin/AdminStudentsPage';
import { AdminCoursesPage } from '../pages/admin/AdminCoursesPage';
import { AdminBatchesPage } from '../pages/admin/AdminBatchesPage';
import { AdminAttendancePage } from '../pages/admin/AdminAttendancePage';
import { AdminFeesPage } from '../pages/admin/AdminFeesPage';
import { AdminFinancePage } from '../pages/admin/AdminFinancePage';
import { AdminFacultyPage } from '../pages/admin/AdminFacultyPage';
import { AdminEmployeesPage } from '../pages/admin/AdminEmployeesPage';
import { AdminExaminationsPage } from '../pages/admin/AdminExaminationsPage';
import { AdminCertificatesPage } from '../pages/admin/AdminCertificatesPage';
import { AdminInternshipsPage } from '../pages/admin/AdminInternshipsPage';
import { AdminPlacementsPage } from '../pages/admin/AdminPlacementsPage';
import { AdminHostelPage } from '../pages/admin/AdminHostelPage';
import { AdminLibraryPage } from '../pages/admin/AdminLibraryPage';
import { AdminLaboratoriesPage } from '../pages/admin/AdminLaboratoriesPage';
import { AdminInventoryPage } from '../pages/admin/AdminInventoryPage';
import { AdminReportsPage } from '../pages/admin/AdminReportsPage';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage';

// Faculty Portal (11 pages)
import { FacultyClassesPage } from '../pages/faculty/FacultyClassesPage';
import { FacultyAttendancePage } from '../pages/faculty/FacultyAttendancePage';
import { FacultyTimetablePage } from '../pages/faculty/FacultyTimetablePage';
import { FacultyMaterialsPage } from '../pages/faculty/FacultyMaterialsPage';
import { FacultyAssignmentsPage } from '../pages/faculty/FacultyAssignmentsPage';
import { FacultyExamsPage } from '../pages/faculty/FacultyExamsPage';
import { FacultyPracticalTasksPage } from '../pages/faculty/FacultyPracticalTasksPage';
import { FacultyAssessmentsPage } from '../pages/faculty/FacultyAssessmentsPage';
import { FacultyMarksPage } from '../pages/faculty/FacultyMarksPage';
import { FacultyPerformancePage } from '../pages/faculty/FacultyPerformancePage';
import { FacultyAnnouncementsPage } from '../pages/faculty/FacultyAnnouncementsPage';

// Student Portal (16 pages + Virtual Hotel Training Lab)
import { StudentProfilePage } from '../pages/student/StudentProfilePage';
import { StudentCoursesPage } from '../pages/student/StudentCoursesPage';
import { StudentTimetablePage } from '../pages/student/StudentTimetablePage';
import { StudentAttendancePage } from '../pages/student/StudentAttendancePage';
import { StudentFeesPage } from '../pages/student/StudentFeesPage';
import { StudentMaterialsPage } from '../pages/student/StudentMaterialsPage';
import { StudentVideosPage } from '../pages/student/StudentVideosPage';
import { StudentAssignmentsPage } from '../pages/student/StudentAssignmentsPage';
import { StudentTestsPage } from '../pages/student/StudentTestsPage';
import { StudentResultsPage } from '../pages/student/StudentResultsPage';
import { StudentPracticalAssessmentsPage } from '../pages/student/StudentPracticalAssessmentsPage';
import { StudentSkillPassportPage } from '../pages/student/StudentSkillPassportPage';
import { StudentCertificatesPage } from '../pages/student/StudentCertificatesPage';
import { StudentInternshipsPage } from '../pages/student/StudentInternshipsPage';
import { StudentPlacementsPage } from '../pages/student/StudentPlacementsPage';
import { StudentResumePage } from '../pages/student/StudentResumePage';

// Accountant Portal (11 pages)
import { AccountantCollectionPage } from '../pages/accountant/AccountantCollectionPage';
import { AccountantReceiptsPage } from '../pages/accountant/AccountantReceiptsPage';
import { AccountantPendingPage } from '../pages/accountant/AccountantPendingPage';
import { AccountantInstallmentsPage } from '../pages/accountant/AccountantInstallmentsPage';
import { AccountantScholarshipsPage } from '../pages/accountant/AccountantScholarshipsPage';
import { AccountantDiscountsPage } from '../pages/accountant/AccountantDiscountsPage';
import { AccountantRefundsPage } from '../pages/accountant/AccountantRefundsPage';
import { AccountantIncomePage } from '../pages/accountant/AccountantIncomePage';
import { AccountantExpensesPage } from '../pages/accountant/AccountantExpensesPage';
import { AccountantCashRegisterPage } from '../pages/accountant/AccountantCashRegisterPage';
import { AccountantReportsPage } from '../pages/accountant/AccountantReportsPage';

// Virtual Hotel Practical Training Portal (13 routes covering 24 modules)
import { TrainingOverviewPage } from '../pages/training/TrainingOverviewPage';
import { TrainingReservationsPage } from '../pages/training/TrainingReservationsPage';
import { TrainingFrontOfficePage } from '../pages/training/TrainingFrontOfficePage';
import { TrainingBillingGstPage } from '../pages/training/TrainingBillingGstPage';
import { TrainingTablesPage } from '../pages/training/TrainingTablesPage';
import { TrainingPosPage } from '../pages/training/TrainingPosPage';
import { TrainingKdsPage } from '../pages/training/TrainingKdsPage';
import { TrainingCulinaryPage } from '../pages/training/TrainingCulinaryPage';
import { TrainingHousekeepingPage } from '../pages/training/TrainingHousekeepingPage';
import { TrainingLaundryPage } from '../pages/training/TrainingLaundryPage';
import { TrainingInventoryPurchasePage } from '../pages/training/TrainingInventoryPurchasePage';
import { TrainingAccountingAuditPage } from '../pages/training/TrainingAccountingAuditPage';
import { TrainingGuestRelationsPage } from '../pages/training/TrainingGuestRelationsPage';

function RequireRole({ allowedRoles, children }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={user?.portalHome || '/login'} replace />;
  }
  return children;
}

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={user?.portalHome || '/admin/overview'} replace />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Administration Portal */}
        <Route
          path="/admin"
          element={
            <RequireRole allowedRoles={[ROLES.ADMIN]}>
              <ErpLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="/admin/overview" replace />} />
          <Route path="overview" element={<AdminOverviewPage />} />
          <Route path="admissions" element={<AdminAdmissionsPage />} />
          <Route path="students" element={<AdminStudentsPage />} />
          <Route path="courses" element={<AdminCoursesPage />} />
          <Route path="batches" element={<AdminBatchesPage />} />
          <Route path="attendance" element={<AdminAttendancePage />} />
          <Route path="fees" element={<AdminFeesPage />} />
          <Route path="finance" element={<AdminFinancePage />} />
          <Route path="faculty" element={<AdminFacultyPage />} />
          <Route path="employees" element={<AdminEmployeesPage />} />
          <Route path="examinations" element={<AdminExaminationsPage />} />
          <Route path="certificates" element={<AdminCertificatesPage />} />
          <Route path="internships" element={<AdminInternshipsPage />} />
          <Route path="placements" element={<AdminPlacementsPage />} />
          <Route path="hostel" element={<AdminHostelPage />} />
          <Route path="library" element={<AdminLibraryPage />} />
          <Route path="laboratories" element={<AdminLaboratoriesPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        {/* Faculty Portal */}
        <Route
          path="/faculty"
          element={
            <RequireRole allowedRoles={[ROLES.FACULTY]}>
              <ErpLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="/faculty/classes" replace />} />
          <Route path="classes" element={<FacultyClassesPage />} />
          <Route path="attendance" element={<FacultyAttendancePage />} />
          <Route path="timetable" element={<FacultyTimetablePage />} />
          <Route path="materials" element={<FacultyMaterialsPage />} />
          <Route path="assignments" element={<FacultyAssignmentsPage />} />
          <Route path="exams" element={<FacultyExamsPage />} />
          <Route path="practical-assignments" element={<FacultyPracticalTasksPage />} />
          <Route path="assessments" element={<FacultyAssessmentsPage />} />
          <Route path="marks" element={<FacultyMarksPage />} />
          <Route path="performance" element={<FacultyPerformancePage />} />
          <Route path="announcements" element={<FacultyAnnouncementsPage />} />
        </Route>

        {/* Student Portal */}
        <Route
          path="/student"
          element={
            <RequireRole allowedRoles={[ROLES.STUDENT]}>
              <ErpLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="/student/profile" replace />} />
          <Route path="profile" element={<StudentProfilePage />} />
          <Route path="courses" element={<StudentCoursesPage />} />
          <Route path="timetable" element={<StudentTimetablePage />} />
          <Route path="attendance" element={<StudentAttendancePage />} />
          <Route path="fees" element={<StudentFeesPage />} />
          <Route path="materials" element={<StudentMaterialsPage />} />
          <Route path="videos" element={<StudentVideosPage />} />
          <Route path="assignments" element={<StudentAssignmentsPage />} />
          <Route path="tests" element={<StudentTestsPage />} />
          <Route path="results" element={<StudentResultsPage />} />
          <Route path="practical-assessments" element={<StudentPracticalAssessmentsPage />} />
          <Route path="skill-passport" element={<StudentSkillPassportPage />} />
          <Route path="certificates" element={<StudentCertificatesPage />} />
          <Route path="internships" element={<StudentInternshipsPage />} />
          <Route path="placements" element={<StudentPlacementsPage />} />
          <Route path="resume" element={<StudentResumePage />} />
        </Route>

        {/* Accountant Portal */}
        <Route
          path="/accountant"
          element={
            <RequireRole allowedRoles={[ROLES.ACCOUNTANT]}>
              <ErpLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="/accountant/collection" replace />} />
          <Route path="collection" element={<AccountantCollectionPage />} />
          <Route path="receipts" element={<AccountantReceiptsPage />} />
          <Route path="pending" element={<AccountantPendingPage />} />
          <Route path="installments" element={<AccountantInstallmentsPage />} />
          <Route path="scholarships" element={<AccountantScholarshipsPage />} />
          <Route path="discounts" element={<AccountantDiscountsPage />} />
          <Route path="refunds" element={<AccountantRefundsPage />} />
          <Route path="income" element={<AccountantIncomePage />} />
          <Route path="expenses" element={<AccountantExpensesPage />} />
          <Route path="cash-register" element={<AccountantCashRegisterPage />} />
          <Route path="reports" element={<AccountantReportsPage />} />
        </Route>

        {/* Virtual Hotel Practical Training Dashboard (Independent Student Sandbox + Faculty Inspection) */}
        <Route
          path="/training"
          element={
            <RequireRole allowedRoles={[ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN]}>
              <ErpLayout isTrainingMode />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="/training/overview" replace />} />
          <Route path="overview" element={<TrainingOverviewPage />} />
          <Route path="reservations" element={<TrainingReservationsPage />} />
          <Route path="front-office" element={<TrainingFrontOfficePage />} />
          <Route path="billing" element={<TrainingBillingGstPage />} />
          <Route path="tables" element={<TrainingTablesPage />} />
          <Route path="pos" element={<TrainingPosPage />} />
          <Route path="kds" element={<TrainingKdsPage />} />
          <Route path="culinary" element={<TrainingCulinaryPage />} />
          <Route path="housekeeping" element={<TrainingHousekeepingPage />} />
          <Route path="laundry" element={<TrainingLaundryPage />} />
          <Route path="inventory-purchase" element={<TrainingInventoryPurchasePage />} />
          <Route path="accounting" element={<TrainingAccountingAuditPage />} />
          <Route path="guest-relations" element={<TrainingGuestRelationsPage />} />
        </Route>

        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
