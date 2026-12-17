import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Modal from '../Modal';
import PaginationBar from '../PaginationBar';
import StatusBadge from '../StatusBadge';
import LoadingState from '../LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

const EMPTY_FORM = {
  disasterId: '',
  areaName: '',
  location: '',
  populationAffected: 1000,
  severityScore: 7,
  urgencyScore: 7,
  requiredSupport: 'Medical, Food, Water',
};

export default function AreasView({ canEdit = false, canDelete = false }) {
  const [areas, setAreas] = useState([]);
  const [disasters, setDisasters] = useState([]);
  const [priorityFilter, setPriorityFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const pageSize = 8;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [areaData, disasterData] = await Promise.all([
        reliefService.getAreas({ priorityLevel: priorityFilter || undefined, search: search || undefined }),
        reliefService.getDisasters(),
      ]);
      setAreas(areaData);
      setDisasters(disasterData);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load affected areas.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [priorityFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, disasterId: disasters[0]?.id || '' });
    setModalOpen(true);
  };

  const openEdit = (a) => {
    setEditingId(a.id);
    setForm({
      disasterId: a.disasterId,
      areaName: a.areaName,
      location: a.location,
      populationAffected: a.populationAffected,
      severityScore: a.severityScore,
      urgencyScore: a.urgencyScore,
      requiredSupport: a.requiredSupport || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    const payload = {
      ...form,
      disasterId: Number(form.disasterId),
      populationAffected: Number(form.populationAffected),
      severityScore: Number(form.severityScore),
      urgencyScore: Number(form.urgencyScore),
    };
    try {
      if (editingId) {
        await reliefService.updateArea(editingId, payload);
        setFeedback('Affected area updated and priority score recalculated.');
      } else {
        await reliefService.createArea(payload);
        setFeedback('Affected area registered and priority score calculated.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save affected area.'));
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.deleteArea(id);
      setFeedback('Affected area deleted.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete area.'));
    }
  };

  return (
    <div className="card">
      <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
        <span>
          <strong>Priority Scoring Formula:</strong> Score combines Severity (1-10), Urgency (1-10), Population Impacted, and Required Support needs to rank zones automatically.
        </span>
      </div>

      <div className="toolbar">
        <div className="toolbar-group">
          <input
            className="form-control"
            style={{ width: 230 }}
            placeholder="Search area or disaster..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="button" className="btn btn-outline btn-sm" onClick={loadData}>Search</button>
          <select className="form-control" style={{ width: 160 }} value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="">All Priorities</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
        </div>

        {canEdit && (
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreate} disabled={disasters.length === 0}>
            <Plus size={16} /> Add Affected Area
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      {loading ? (
        <LoadingState />
      ) : areas.length === 0 ? (
        <div className="empty-box">No affected areas found. Create a disaster first, then register affected zones.</div>
      ) : (
        <>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Area & Disaster</th>
                <th>Location</th>
                <th>Population</th>
                <th>Severity / Urgency</th>
                <th>Score</th>
                <th>Priority</th>
                <th>Required Support</th>
                {(canEdit || canDelete) && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {areas.slice(page * pageSize, (page + 1) * pageSize).map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.areaName}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{a.disasterName}</div>
                  </td>
                  <td>{a.location}</td>
                  <td>{a.populationAffected?.toLocaleString()}</td>
                  <td>{a.severityScore}/10 · {a.urgencyScore}/10</td>
                  <td><strong>{a.priorityScore}</strong></td>
                  <td><StatusBadge value={a.priorityLevel} /></td>
                  <td>{a.requiredSupport || '—'}</td>
                  {(canEdit || canDelete) && (
                    <td>
                      <div className="toolbar-group">
                        {canEdit && (
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(a)}>
                            <Pencil size={14} />
                          </button>
                        )}
                        {canDelete && (
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={page}
          totalPages={Math.max(1, Math.ceil(areas.length / pageSize))}
          totalItems={areas.length}
          onPageChange={setPage}
        />
        </>
      )}

      <Modal isOpen={modalOpen} title={editingId ? 'Update Affected Area' : 'Add Affected Area'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Disaster</label>
            <select className="form-control" value={form.disasterId} onChange={(e) => setForm({ ...form, disasterId: e.target.value })} required>
              {disasters.map((d) => (
                <option key={d.id} value={d.id}>{d.name} ({d.location})</option>
              ))}
            </select>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Area Name</label>
              <input className="form-control" value={form.areaName} onChange={(e) => setForm({ ...form, areaName: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
            </div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Population Affected</label>
              <input type="number" min="0" className="form-control" value={form.populationAffected} onChange={(e) => setForm({ ...form, populationAffected: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Severity (1-10)</label>
              <input type="number" min="1" max="10" className="form-control" value={form.severityScore} onChange={(e) => setForm({ ...form, severityScore: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Urgency (1-10)</label>
              <input type="number" min="1" max="10" className="form-control" value={form.urgencyScore} onChange={(e) => setForm({ ...form, urgencyScore: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Required Support</label>
            <input className="form-control" value={form.requiredSupport} onChange={(e) => setForm({ ...form, requiredSupport: e.target.value })} placeholder="Medical, Water, Food, Shelter" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Create Area'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
