import DashboardLayout from '../../layouts/DashboardLayout';
import ReportsView from '../../components/features/ReportsView';

export default function CoordinatorReportsPage() {
  return (
    <DashboardLayout title="Operational Reports">
      <ReportsView />
    </DashboardLayout>
  );
}
