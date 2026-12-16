import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingState from '../../components/LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function VolunteerAssignedTasksPage() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reliefService.getMyAssignments();
      setAssignments(data.filter((a) => !['COMPLETED', 'REJECTED'].includes(a.status)));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load assigned tasks.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const respond = async (id, status) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.updateAssignmentProgress(id, {
        status,
        progressPercent: status === 'ACCEPTED' ? 10 : 0,
        progressNotes: status === 'ACCEPTED' ? 'Accepted by volunteer' : 'Declined by volunteer',
      });
      setFeedback(`Assignment marked ${status}.`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update assignment.'));
    }
  };

  return (
    <DashboardLayout title="My Assigned Tasks">
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        {loading ? (
          <LoadingState />
        ) : assignments.length === 0 ? (
          <div className="empty-box">No active assigned tasks. Check Available Tasks to accept one!</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Location</th>
                  <th>Skill</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.taskTitle}</strong></td>
                    <td>{a.taskLocation || '—'}</td>
                    <td>{a.requiredSkill}</td>
                    <td><StatusBadge value={a.taskPriority} /></td>
                    <td><StatusBadge value={a.status} /></td>
                    <td>
                      <div className="toolbar-group">
                        {a.status === 'ASSIGNED' && (
                          <>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => respond(a.id, 'ACCEPTED')}>
                              Accept
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => respond(a.id, 'REJECTED')}>
                              Reject
                            </button>
                          </>
                        )}
                        {a.status === 'ACCEPTED' && (
                          <button type="button" className="btn btn-navy btn-sm" onClick={() => respond(a.id, 'IN_PROGRESS')}>
                            Start Work
                          </button>
                        )}
                        {a.status === 'IN_PROGRESS' && (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => respond(a.id, 'COMPLETED')}>
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
