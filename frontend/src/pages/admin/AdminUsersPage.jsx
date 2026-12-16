import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import LoadingState from '../../components/LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

const EMPTY_USER = {
  name: '',
  email: '',
  password: '',
  role: 'VOLUNTEER',
  phone: '',
  location: '',
  skills: '',
  experienceYears: 0,
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_USER);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      setUsers(await reliefService.getUsers({ role: roleFilter || undefined, search: search || undefined }));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load users.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      await reliefService.createUser({ ...form, experienceYears: Number(form.experienceYears) || 0 });
      setModalOpen(false);
      setForm(EMPTY_USER);
      setFeedback('User account created.');
      await loadUsers();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to create user.'));
    }
  };

  const toggleStatus = async (u) => {
    setError('');
    setFeedback('');
    const next = u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await reliefService.updateUserStatus(u.id, next);
      setFeedback(`${u.name} marked ${next}.`);
      await loadUsers();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update status.'));
    }
  };

  const changeRole = async (u, role) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.updateUserRole(u.id, role);
      setFeedback(`Updated role for ${u.name} to ${role}.`);
      await loadUsers();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update role.'));
    }
  };

  return (
    <DashboardLayout title="User Management">
      <div className="card">
        <div className="toolbar">
          <div className="toolbar-group">
            <input
              className="form-control"
              style={{ width: 220 }}
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button" className="btn btn-outline btn-sm" onClick={loadUsers}>Search</button>
            <select className="form-control" style={{ width: 180 }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="">All Roles</option>
              <option value="ADMIN">ADMIN</option>
              <option value="RELIEF_COORDINATOR">RELIEF COORDINATOR</option>
              <option value="VOLUNTEER">VOLUNTEER</option>
            </select>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Create User
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        {loading ? (
          <LoadingState />
        ) : users.length === 0 ? (
          <div className="empty-box">No users found.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        className="form-control"
                        style={{ width: 185, padding: '0.35rem 0.5rem' }}
                        value={u.role}
                        onChange={(e) => changeRole(u, e.target.value)}
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="RELIEF_COORDINATOR">RELIEF_COORDINATOR</option>
                        <option value="VOLUNTEER">VOLUNTEER</option>
                      </select>
                    </td>
                    <td><StatusBadge value={u.status} /></td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${u.status === 'ACTIVE' ? 'btn-danger' : 'btn-navy'}`}
                        onClick={() => toggleStatus(u)}
                      >
                        {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} title="Create User Account" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Name</label>
              <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="VOLUNTEER">VOLUNTEER</option>
                <option value="RELIEF_COORDINATOR">RELIEF_COORDINATOR</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
          </div>
          {form.role === 'VOLUNTEER' && (
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Location</label>
                <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Skills</label>
                <input className="form-control" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
              </div>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create User</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
