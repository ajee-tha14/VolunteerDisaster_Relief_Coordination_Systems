import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingState from '../../components/LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function VolunteerSosPage() {
  const [alerts, setAlerts] = useState([]);
  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState({ areaId: '', location: '', severity: 'CRITICAL', message: '' });
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [mySos, areaList] = await Promise.all([
        reliefService.getMySos(),
        reliefService.getAreas(),
      ]);
      setAlerts(mySos);
      setAreas(areaList);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load SOS history.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    setSending(true);
    try {
      await reliefService.triggerSos({
        areaId: form.areaId ? Number(form.areaId) : null,
        location: form.location,
        severity: form.severity,
        message: form.message,
      });
      setForm({ areaId: '', location: '', severity: 'CRITICAL', message: '' });
      setFeedback('Emergency SOS alert sent! Admins and Relief Coordinators have been notified.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to send SOS alert.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardLayout title="Emergency SOS Alerts">
      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0, color: 'var(--status-critical-text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={20} /> Trigger Emergency SOS
            </h3>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          {feedback && <div className="alert alert-success">{feedback}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Affected Area (Optional)</label>
              <select className="form-control" value={form.areaId} onChange={(e) => setForm({ ...form, areaId: e.target.value })}>
                <option value="">Select Area if applicable</option>
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>{a.areaName} — {a.location}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Exact Field Location</label>
              <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Bridge sector / Shelter camp" required />
            </div>
            <div className="form-group">
              <label className="form-label">Severity</label>
              <select className="form-control" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                <option value="CRITICAL">CRITICAL</option>
                <option value="HIGH">HIGH</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Emergency Message</label>
              <textarea rows={3} className="form-control" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Describe immediate danger, blocked route, or urgent support needed..." required />
            </div>
            <button type="submit" className="btn btn-danger" disabled={sending}>
              {sending ? 'Sending SOS...' : 'Send Emergency SOS Alert'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0 }}>My SOS Alert History</h3>
          </div>
          {loading ? (
            <LoadingState />
          ) : alerts.length === 0 ? (
            <div className="empty-box">No SOS alerts triggered.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Location</th>
                    <th>Message</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.location}</strong></td>
                      <td>{s.message}</td>
                      <td><StatusBadge value={s.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
