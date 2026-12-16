import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingState from '../../components/LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function VolunteerAvailableTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadTasks = async () => {
    setLoading(true);
    setError('');
    try {
      setTasks(await reliefService.getAvailableTasks({ search: search || undefined }));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load available tasks.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleAccept = async (taskId) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.acceptTask(taskId);
      setFeedback('Task accepted! Track it in Assigned Tasks or Task Progress.');
      await loadTasks();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not accept task.'));
    }
  };

  return (
    <DashboardLayout title="Available Relief Tasks">
      <div className="card">
        <div className="toolbar">
          <div className="toolbar-group">
            <input
              className="form-control"
              style={{ width: 250 }}
              placeholder="Filter by title, skill, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button" className="btn btn-outline btn-sm" onClick={loadTasks}>Search</button>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        {loading ? (
          <LoadingState />
        ) : tasks.length === 0 ? (
          <div className="empty-box">No open tasks currently available.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Area / Location</th>
                  <th>Required Skill</th>
                  <th>Priority</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.title}</strong>
                      {t.description && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t.description}</div>}
                    </td>
                    <td>{t.areaName ? `${t.areaName} (${t.location || ''})` : t.location || 'General'}</td>
                    <td>{t.requiredSkill}</td>
                    <td><StatusBadge value={t.priority} /></td>
                    <td>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => handleAccept(t.id)}>
                        Accept Task
                      </button>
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
