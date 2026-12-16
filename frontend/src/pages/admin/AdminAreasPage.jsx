import DashboardLayout from '../../layouts/DashboardLayout';
import AreasView from '../../components/features/AreasView';

export default function AdminAreasPage() {
  return (
    <DashboardLayout title="Affected Area Management">
      <AreasView canEdit canDelete />
    </DashboardLayout>
  );
}
