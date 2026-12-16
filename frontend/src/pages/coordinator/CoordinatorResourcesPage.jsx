import DashboardLayout from '../../layouts/DashboardLayout';
import ResourcesView from '../../components/features/ResourcesView';

export default function CoordinatorResourcesPage() {
  return (
    <DashboardLayout title="Resource Monitoring & Allocations">
      <ResourcesView canManageInventory={false} />
    </DashboardLayout>
  );
}
