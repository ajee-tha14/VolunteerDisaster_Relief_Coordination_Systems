import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Modal from '../Modal';
import StatusBadge from '../StatusBadge';
import LoadingState from '../LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

const EMPTY_FORM = {
  name: '',
  disasterType: 'Flood',
  severity: 'HIGH',
  startDate: new Date().toISOString().slice(0, 10),
  location: '',
  description: '',
  status: 'ACTIVE',
};

export default function DisastersView({ canManage = false }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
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
      const data = await reliefService.getDisasters({
        status: statusFilter || undefined,
        search: search || undefined,
      });
      setItems(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load disasters.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditingId(d.id);
    setForm({
      name: d.name,
      disasterType: d.disasterType,
      severity: d.severity,
      startDate: d.startDate,
      location: d.location,
      description: d.description || '',
      status: d.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      if (editingId) {
        await reliefService.updateDisaster(editingId, form);
        setFeedback('Disaster updated successfully.');
      } else {
        await reliefService.createDisaster(form);
        setFeedback('Disaster created successfully.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save disaster.'));
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.deleteDisaster(id);
      setFeedback('Disaster deleted.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete disaster.'));
    }
  };

  return (
    <div className="card">
      <div className="toolbar">
        <div className="toolbar-group">
          <input
            className="form-control"
            style={{ width: 230 }}
            placeholder="Search disasters or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="button" className="btn btn-outline btn-sm" onClick={loadData}>Search</button>
          <select className="form-control" style={{ width: 160 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="CONTAINED">CONTAINED</option>
            <option value="RESOLVED">RESOLVED</option>
          </select>
        </div>

        {canManage && (
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={16} /> Add Disaster
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      {loading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <div className="empty-box">No disasters found.</div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Type</th>
                <th>Location</th>
                <th>Start Date</th>
                <th>Severity</th>
                <th>Status</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.name}</strong>
                    {d.description && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{d.description}</div>}
                  </td>
                  <td>{d.disasterType}</td>
                  <td>{d.location}</td>
                  <td>{d.startDate}</td>
                  <td><StatusBadge value={d.severity} /></td>
                  <td><StatusBadge value={d.status} /></td>
                  {canManage && (
                    <td>
                      <div className="toolbar-group">
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(d)} aria-label={`Edit ${d.name}`}>
                          <Pencil size={14} />
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)} aria-label={`Delete ${d.name}`}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modalOpen} title={editingId ? 'Edit Disaster' : 'Add New Disaster'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Disaster Name</label>
            <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Type</label>
              <input className="form-control" value={form.disasterType} onChange={(e) => setForm({ ...form, disasterType: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input type="date" className="form-control" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
            </div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Severity</label>
              <select className="form-control" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="CONTAINED">CONTAINED</option>
                <option value="RESOLVED">RESOLVED</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Location</label>
            <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
