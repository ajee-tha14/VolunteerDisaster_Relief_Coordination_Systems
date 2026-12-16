import DashboardLayout from '../../layouts/DashboardLayout';
import ReportsView from '../../components/features/ReportsView';

export default function AdminReportsPage() {
  return (
    <DashboardLayout title="System Reports & Analytics">
      <ReportsView />
    </DashboardLayout>
  );
}
