import DashboardLayout from '../../layouts/DashboardLayout';
import VolunteersView from '../../components/features/VolunteersView';

export default function AdminVolunteersPage() {
  return (
    <DashboardLayout title="Volunteer Verification & Roster">
      <VolunteersView canVerify />
    </DashboardLayout>
  );
}
