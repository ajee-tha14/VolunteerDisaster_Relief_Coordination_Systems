import { useEffect, useState } from 'react';
import { CheckCheck, Plus, Trash2, UserPlus } from 'lucide-react';
import Modal from '../Modal';
import PaginationBar from '../PaginationBar';
import StatusBadge from '../StatusBadge';
import LoadingState from '../LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

const EMPTY_TASK = {
  areaId: '',
  title: '',
  description: '',
  location: '',
  requiredSkill: 'First Aid',
  priority: 'HIGH',
  volunteersNeeded: 1,
};

export default function TasksView({ canCreate = true, canDelete = false, defaultShowAssign = false }) {
  const [tasks, setTasks] = useState([]);
  const [areas, setAreas] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const pageSize = 8;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_TASK);

  const [assignTask, setAssignTask] = useState(null);
  const [matchedVolunteers, setMatchedVolunteers] = useState([]);
  const [matchingLoading, setMatchingLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [taskData, areaData, assignData] = await Promise.all([
        reliefService.getTasks({ status: statusFilter || undefined, search: search || undefined }),
        reliefService.getAreas(),
        reliefService.getAssignments(),
      ]);
      setTasks(taskData);
      setAreas(areaData);
      setAssignments(assignData);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load relief tasks.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      await reliefService.createTask({
        ...form,
        areaId: form.areaId ? Number(form.areaId) : null,
        volunteersNeeded: Number(form.volunteersNeeded) || 1,
      });
      setCreateOpen(false);
      setForm(EMPTY_TASK);
      setFeedback('Relief task created.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to create task.'));
    }
  };

  const openMatchModal = async (task) => {
    setAssignTask(task);
    setMatchingLoading(true);
    setError('');
    try {
      const matches = await reliefService.matchVolunteers({
        skill: task.requiredSkill,
        location: task.location,
        includeUnverified: false,
      });
      setMatchedVolunteers(matches);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load matched volunteers.'));
    } finally {
      setMatchingLoading(false);
    }
  };

  const handleAssign = async (volunteerUserId) => {
    if (!assignTask) return;
    setError('');
    setFeedback('');
    try {
      await reliefService.assignVolunteer(assignTask.id, volunteerUserId);
      setFeedback(`Assigned volunteer to "${assignTask.title}".`);
      setAssignTask(null);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to assign volunteer.'));
    }
  };

  const handleVerifyTask = async (taskId) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.verifyTask(taskId);
      setFeedback('Task completion verified.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to verify task.'));
    }
  };

  const handleDeleteTask = async (taskId) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.deleteTask(taskId);
      setFeedback('Task deleted.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete task.'));
    }
  };

  return (
    <div>
      {defaultShowAssign && (
        <div className="alert alert-info">
          <span>
            <strong>Workload-Balanced Matching:</strong> Click <strong>Match &amp; Assign</strong> on any open or assigned task to view verified, available volunteers ranked by skill fit and lowest active workload.
          </span>
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="toolbar">
          <div className="toolbar-group">
            <input
              className="form-control"
              style={{ width: 220 }}
              placeholder="Search task title or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button" className="btn btn-outline btn-sm" onClick={loadData}>Search</button>
            <select className="form-control" style={{ width: 170 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="OPEN">OPEN</option>
              <option value="ASSIGNED">ASSIGNED</option>
              <option value="ACCEPTED">ACCEPTED</option>
              <option value="IN_PROGRESS">IN PROGRESS</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="VERIFIED">VERIFIED</option>
            </select>
          </div>

          {canCreate && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setCreateOpen(true)}>
              <Plus size={16} /> Create Relief Task
            </button>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        {loading ? (
          <LoadingState />
        ) : tasks.length === 0 ? (
          <div className="empty-box">No relief tasks found.</div>
        ) : (
          <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Area / Location</th>
                  <th>Skill</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.slice(page * pageSize, (page + 1) * pageSize).map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.title}</strong>
                      {t.description && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t.description}</div>}
                    </td>
                    <td>{t.areaName ? `${t.areaName} (${t.location || ''})` : t.location || 'General'}</td>
                    <td>{t.requiredSkill}</td>
                    <td><StatusBadge value={t.priority} /></td>
                    <td><StatusBadge value={t.status} /></td>
                    <td>
                      <div className="toolbar-group">
                        {t.status !== 'COMPLETED' && t.status !== 'VERIFIED' && (
                          <button type="button" className="btn btn-navy btn-sm" onClick={() => openMatchModal(t)}>
                            <UserPlus size={14} /> Match &amp; Assign
                          </button>
                        )}
                        {t.status === 'COMPLETED' && (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => handleVerifyTask(t.id)}>
                            <CheckCheck size={14} /> Verify
                          </button>
                        )}
                        {canDelete && (
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteTask(t.id)}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={page}
            totalPages={Math.max(1, Math.ceil(tasks.length / pageSize))}
            totalItems={tasks.length}
            onPageChange={setPage}
          />
          </>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Active &amp; Recent Task Assignments</h3>
        </div>
        {assignments.length === 0 ? (
          <div className="empty-box">No task assignments recorded yet.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Volunteer</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.taskTitle}</strong></td>
                    <td>{a.volunteerName}</td>
                    <td>{a.progressPercent}%</td>
                    <td><StatusBadge value={a.status} /></td>
                    <td>{a.progressNotes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={createOpen} title="Create Relief Task" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label className="form-label">Affected Area (Optional)</label>
            <select className="form-control" value={form.areaId} onChange={(e) => setForm({ ...form, areaId: e.target.value })}>
              <option value="">General / Unlinked</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>{a.areaName} — {a.disasterName} ({a.priorityLevel})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Task Title</label>
            <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Required Skill</label>
              <input className="form-control" value={form.requiredSkill} onChange={(e) => setForm({ ...form, requiredSkill: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-control" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="CRITICAL">CRITICAL</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Auto-filled from area if blank" />
            </div>
            <div className="form-group">
              <label className="form-label">Volunteers Needed</label>
              <input type="number" min="1" className="form-control" value={form.volunteersNeeded} onChange={(e) => setForm({ ...form, volunteersNeeded: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Task</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(assignTask)} title={`Recommended Volunteers — ${assignTask?.title || ''}`} onClose={() => setAssignTask(null)}>
        {matchingLoading ? (
          <LoadingState message="Calculating skill match & workload balance..." />
        ) : matchedVolunteers.length === 0 ? (
          <div className="empty-box">
            No verified, available volunteers under the active workload cap matched this task. Ensure volunteers are verified by an Admin and set to Available.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Volunteer</th>
                  <th>Skills</th>
                  <th>Workload</th>
                  <th>Score</th>
                  <th>Assign</th>
                </tr>
              </thead>
              <tbody>
                {matchedVolunteers.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <strong>{v.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{v.location || 'No location'}</div>
                    </td>
                    <td>{v.skills || '—'}</td>
                    <td>{v.activeWorkload} / {v.maxWorkload}</td>
                    <td><StatusBadge value={String(v.matchScore)} /></td>
                    <td>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => handleAssign(v.userId)}>
                        Assign
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
}
