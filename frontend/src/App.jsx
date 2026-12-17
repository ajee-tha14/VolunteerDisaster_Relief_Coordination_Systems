import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/public/LandingPage';
import AboutPage from './pages/public/AboutPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminVolunteersPage from './pages/admin/AdminVolunteersPage';
import AdminDisastersPage from './pages/admin/AdminDisastersPage';
import AdminAreasPage from './pages/admin/AdminAreasPage';
import AdminTasksPage from './pages/admin/AdminTasksPage';
import AdminResourcesPage from './pages/admin/AdminResourcesPage';
import AdminSosPage from './pages/admin/AdminSosPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';

import VolunteerDashboardPage from './pages/volunteer/VolunteerDashboardPage';
import VolunteerProfilePage from './pages/volunteer/VolunteerProfilePage';
import VolunteerAvailableTasksPage from './pages/volunteer/VolunteerAvailableTasksPage';
import VolunteerAssignedTasksPage from './pages/volunteer/VolunteerAssignedTasksPage';
import VolunteerTaskProgressPage from './pages/volunteer/VolunteerTaskProgressPage';
import VolunteerTaskHistoryPage from './pages/volunteer/VolunteerTaskHistoryPage';
import VolunteerSosPage from './pages/volunteer/VolunteerSosPage';
import VolunteerNotificationsPage from './pages/volunteer/VolunteerNotificationsPage';

import CoordinatorDashboardPage from './pages/coordinator/CoordinatorDashboardPage';
import CoordinatorDisastersPage from './pages/coordinator/CoordinatorDisastersPage';
import CoordinatorAreasPage from './pages/coordinator/CoordinatorAreasPage';
import CoordinatorVolunteersPage from './pages/coordinator/CoordinatorVolunteersPage';
import CoordinatorAssignPage from './pages/coordinator/CoordinatorAssignPage';
import CoordinatorTasksPage from './pages/coordinator/CoordinatorTasksPage';
import CoordinatorResourcesPage from './pages/coordinator/CoordinatorResourcesPage';
import CoordinatorSosPage from './pages/coordinator/CoordinatorSosPage';
import CoordinatorReportsPage from './pages/coordinator/CoordinatorReportsPage';

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboardPage /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminUsersPage /></ProtectedRoute>} />
      <Route path="/admin/volunteers" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminVolunteersPage /></ProtectedRoute>} />
      <Route path="/admin/disasters" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDisastersPage /></ProtectedRoute>} />
      <Route path="/admin/areas" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminAreasPage /></ProtectedRoute>} />
      <Route path="/admin/tasks" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminTasksPage /></ProtectedRoute>} />
      <Route path="/admin/resources" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminResourcesPage /></ProtectedRoute>} />
      <Route path="/admin/sos" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminSosPage /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminReportsPage /></ProtectedRoute>} />

      {/* Volunteer Routes */}
      <Route path="/volunteer/dashboard" element={<ProtectedRoute allowedRoles={['VOLUNTEER']}><VolunteerDashboardPage /></ProtectedRoute>} />
      <Route path="/volunteer/profile" element={<ProtectedRoute allowedRoles={['VOLUNTEER']}><VolunteerProfilePage /></ProtectedRoute>} />
      <Route path="/volunteer/available-tasks" element={<ProtectedRoute allowedRoles={['VOLUNTEER']}><VolunteerAvailableTasksPage /></ProtectedRoute>} />
      <Route path="/volunteer/assigned-tasks" element={<ProtectedRoute allowedRoles={['VOLUNTEER']}><VolunteerAssignedTasksPage /></ProtectedRoute>} />
      <Route path="/volunteer/progress" element={<ProtectedRoute allowedRoles={['VOLUNTEER']}><VolunteerTaskProgressPage /></ProtectedRoute>} />
      <Route path="/volunteer/history" element={<ProtectedRoute allowedRoles={['VOLUNTEER']}><VolunteerTaskHistoryPage /></ProtectedRoute>} />
      <Route path="/volunteer/sos" element={<ProtectedRoute allowedRoles={['VOLUNTEER']}><VolunteerSosPage /></ProtectedRoute>} />
      <Route path="/volunteer/notifications" element={<ProtectedRoute allowedRoles={['VOLUNTEER']}><VolunteerNotificationsPage /></ProtectedRoute>} />

      {/* Relief Coordinator Routes */}
      <Route path="/coordinator/dashboard" element={<ProtectedRoute allowedRoles={['RELIEF_COORDINATOR']}><CoordinatorDashboardPage /></ProtectedRoute>} />
      <Route path="/coordinator/disasters" element={<ProtectedRoute allowedRoles={['RELIEF_COORDINATOR']}><CoordinatorDisastersPage /></ProtectedRoute>} />
      <Route path="/coordinator/areas" element={<ProtectedRoute allowedRoles={['RELIEF_COORDINATOR']}><CoordinatorAreasPage /></ProtectedRoute>} />
      <Route path="/coordinator/volunteers" element={<ProtectedRoute allowedRoles={['RELIEF_COORDINATOR']}><CoordinatorVolunteersPage /></ProtectedRoute>} />
      <Route path="/coordinator/assign" element={<ProtectedRoute allowedRoles={['RELIEF_COORDINATOR']}><CoordinatorAssignPage /></ProtectedRoute>} />
      <Route path="/coordinator/tasks" element={<ProtectedRoute allowedRoles={['RELIEF_COORDINATOR']}><CoordinatorTasksPage /></ProtectedRoute>} />
      <Route path="/coordinator/resources" element={<ProtectedRoute allowedRoles={['RELIEF_COORDINATOR']}><CoordinatorResourcesPage /></ProtectedRoute>} />
      <Route path="/coordinator/sos" element={<ProtectedRoute allowedRoles={['RELIEF_COORDINATOR']}><CoordinatorSosPage /></ProtectedRoute>} />
      <Route path="/coordinator/reports" element={<ProtectedRoute allowedRoles={['RELIEF_COORDINATOR']}><CoordinatorReportsPage /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
