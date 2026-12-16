import DashboardLayout from '../../layouts/DashboardLayout';
import OperationsOverviewPanel from '../../components/features/OperationsOverviewPanel';

export default function CoordinatorDashboardPage() {
  return (
    <DashboardLayout title="Relief Coordinator Dashboard">
      <OperationsOverviewPanel roleLabel="Coordinator" />
    </DashboardLayout>
  );
}
