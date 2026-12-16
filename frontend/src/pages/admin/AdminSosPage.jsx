import DashboardLayout from '../../layouts/DashboardLayout';
import SosAlertsView from '../../components/features/SosAlertsView';

export default function AdminSosPage() {
  return (
    <DashboardLayout title="SOS Emergency Alerts">
      <SosAlertsView />
    </DashboardLayout>
  );
}
