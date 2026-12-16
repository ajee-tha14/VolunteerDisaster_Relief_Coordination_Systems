import DashboardLayout from '../../layouts/DashboardLayout';
import TasksView from '../../components/features/TasksView';

export default function CoordinatorAssignPage() {
  return (
    <DashboardLayout title="Volunteer-Task Matching & Assignment">
      <TasksView canCreate canDelete={false} defaultShowAssign />
    </DashboardLayout>
  );
}
