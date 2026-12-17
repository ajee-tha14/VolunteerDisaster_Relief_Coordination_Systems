import DashboardLayout from '../../layouts/DashboardLayout';
import SosAlertsView from '../../components/features/SosAlertsView';

export default function CoordinatorSosPage() {
  return (
    <DashboardLayout title="SOS Emergency Alerts">
      <SosAlertsView />
    </DashboardLayout>
  );
}
