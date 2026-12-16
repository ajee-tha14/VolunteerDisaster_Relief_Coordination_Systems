import DashboardLayout from '../../layouts/DashboardLayout';
import TasksView from '../../components/features/TasksView';

export default function CoordinatorTasksPage() {
  return (
    <DashboardLayout title="Relief Task Monitoring">
      <TasksView canCreate canDelete={false} />
    </DashboardLayout>
  );
}
