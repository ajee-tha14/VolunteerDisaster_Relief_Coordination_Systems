import DashboardLayout from '../../layouts/DashboardLayout';
import VolunteersView from '../../components/features/VolunteersView';

export default function CoordinatorVolunteersPage() {
  return (
    <DashboardLayout title="Volunteer Availability & Workload">
      <VolunteersView canVerify={false} />
    </DashboardLayout>
  );
}
