import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingState from '../../components/LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function VolunteerTaskHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await reliefService.getMyAssignments();
        if (active) setHistory(data);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load task history.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardLayout title="Task History">
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        {loading ? (
          <LoadingState />
        ) : history.length === 0 ? (
          <div className="empty-box">No task history recorded yet.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Location</th>
                  <th>Assignment Status</th>
                  <th>Task Verification</th>
                  <th>Progress</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td><strong>{h.taskTitle}</strong></td>
                    <td>{h.taskLocation || '—'}</td>
                    <td><StatusBadge value={h.status} /></td>
                    <td><StatusBadge value={h.taskStatus} /></td>
                    <td>{h.progressPercent}%</td>
                    <td>{h.progressNotes || '—'}</td>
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
