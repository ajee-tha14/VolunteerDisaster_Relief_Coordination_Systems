import DashboardLayout from '../../layouts/DashboardLayout';
import DisastersView from '../../components/features/DisastersView';

export default function CoordinatorDisastersPage() {
  return (
    <DashboardLayout title="Disaster Monitoring">
      <DisastersView canManage={false} />
    </DashboardLayout>
  );
}
