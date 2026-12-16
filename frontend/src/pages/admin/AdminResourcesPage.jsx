import DashboardLayout from '../../layouts/DashboardLayout';
import ResourcesView from '../../components/features/ResourcesView';

export default function AdminResourcesPage() {
  return (
    <DashboardLayout title="Resource & Allocation Management">
      <ResourcesView canManageInventory />
    </DashboardLayout>
  );
}
