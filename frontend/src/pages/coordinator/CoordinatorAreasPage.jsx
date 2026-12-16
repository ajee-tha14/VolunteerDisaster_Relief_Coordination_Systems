import DashboardLayout from '../../layouts/DashboardLayout';
import AreasView from '../../components/features/AreasView';

export default function CoordinatorAreasPage() {
  return (
    <DashboardLayout title="Affected Area Monitoring">
      <AreasView canEdit canDelete={false} />
    </DashboardLayout>
  );
}
