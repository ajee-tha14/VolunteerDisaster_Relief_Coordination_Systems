import DashboardLayout from '../../layouts/DashboardLayout';
import OperationsOverviewPanel from '../../components/features/OperationsOverviewPanel';

export default function AdminDashboardPage() {
  return (
    <DashboardLayout title="Admin Command Dashboard">
      <OperationsOverviewPanel roleLabel="Admin" />
    </DashboardLayout>
  );
}
