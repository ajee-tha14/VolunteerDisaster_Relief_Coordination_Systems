import { useEffect, useState } from 'react';
import StatusBadge from '../StatusBadge';
import LoadingState from '../LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function SosAlertsView() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      setAlerts(await reliefService.getAllSos());
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load SOS alerts.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatus = async (id, status) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.updateSosStatus(id, status);
      setFeedback(`SOS alert #${id} marked ${status}.`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update SOS status.'));
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 style={{ margin: 0 }}>Emergency SOS Alerts Monitor</h3>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      {loading ? (
        <LoadingState />
      ) : alerts.length === 0 ? (
        <div className="empty-box">No SOS alerts have been triggered.</div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Volunteer</th>
                <th>Location</th>
                <th>Message</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.volunteerName}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.volunteerPhone || 'No phone'}</div>
                  </td>
                  <td>{s.location}</td>
                  <td>{s.message}</td>
                  <td><StatusBadge value={s.severity} /></td>
                  <td><StatusBadge value={s.status} /></td>
                  <td>
                    <div className="toolbar-group">
                      {s.status === 'OPEN' && (
                        <button type="button" className="btn btn-navy btn-sm" onClick={() => handleStatus(s.id, 'ACKNOWLEDGED')}>
                          Acknowledge
                        </button>
                      )}
                      {s.status !== 'RESOLVED' && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => handleStatus(s.id, 'RESOLVED')}>
                          Resolve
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
  );
}
