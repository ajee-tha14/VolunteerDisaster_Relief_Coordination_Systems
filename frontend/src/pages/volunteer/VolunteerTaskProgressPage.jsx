import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingState from '../../components/LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function VolunteerTaskProgressPage() {
  const [assignments, setAssignments] = useState([]);
  const [notesById, setNotesById] = useState({});
  const [percentById, setPercentById] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await reliefService.getMyAssignments();
      const active = data.filter((a) => ['ACCEPTED', 'IN_PROGRESS'].includes(a.status));
      setAssignments(active);
      const notes = {};
      const pcts = {};
      active.forEach((a) => {
        notes[a.id] = a.progressNotes || '';
        pcts[a.id] = a.progressPercent || 25;
      });
      setNotesById(notes);
      setPercentById(pcts);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load task progress.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateProgress = async (a, nextStatus) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.updateAssignmentProgress(a.id, {
        status: nextStatus,
        progressPercent: nextStatus === 'COMPLETED' ? 100 : Number(percentById[a.id] || 50),
        progressNotes: notesById[a.id] || '',
      });
      setFeedback(`Updated "${a.taskTitle}" to ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update task progress.'));
    }
  };

  return (
    <DashboardLayout title="Update Task Progress">
      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      {loading ? (
        <LoadingState />
      ) : assignments.length === 0 ? (
        <div className="card empty-box">Accept an assignment first to report field progress.</div>
      ) : (
        <div className="two-col-grid">
          {assignments.map((a) => (
            <div key={a.id} className="card">
              <div className="card-header">
                <h3 style={{ margin: 0 }}>{a.taskTitle}</h3>
                <StatusBadge value={a.status} />
              </div>
              <div className="form-group">
                <label className="form-label">Completion Percentage ({percentById[a.id]}%)</label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={percentById[a.id] || 10}
                  onChange={(e) => setPercentById({ ...percentById, [a.id]: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Field Progress Notes</label>
                <textarea
                  rows={3}
                  className="form-control"
                  value={notesById[a.id] || ''}
                  onChange={(e) => setNotesById({ ...notesById, [a.id]: e.target.value })}
                  placeholder="Describe supplies delivered, people assisted, or blockers..."
                />
              </div>
              <div className="toolbar-group">
                <button type="button" className="btn btn-navy btn-sm" onClick={() => updateProgress(a, 'IN_PROGRESS')}>
                  Save In Progress
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => updateProgress(a, 'COMPLETED')}>
                  Submit as Completed
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
