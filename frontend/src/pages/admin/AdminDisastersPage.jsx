import DashboardLayout from '../../layouts/DashboardLayout';
import DisastersView from '../../components/features/DisastersView';

export default function AdminDisastersPage() {
  return (
    <DashboardLayout title="Disaster Management">
      <DisastersView canManage />
    </DashboardLayout>
  );
}
