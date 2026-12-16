import DashboardLayout from '../../layouts/DashboardLayout';
import TasksView from '../../components/features/TasksView';

export default function AdminTasksPage() {
  return (
    <DashboardLayout title="Relief Task Management">
      <TasksView canCreate canDelete />
    </DashboardLayout>
  );
}
