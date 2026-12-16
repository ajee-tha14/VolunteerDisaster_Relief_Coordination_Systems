import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingState from '../../components/LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function VolunteerNotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      setItems(await reliefService.getNotifications());
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load notifications.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const markRead = async (id) => {
    try {
      await reliefService.markNotificationRead(id);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to mark read.'));
    }
  };

  const markAll = async () => {
    try {
      await reliefService.markAllNotificationsRead();
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to mark all read.'));
    }
  };

  return (
    <DashboardLayout title="Notifications">
      <div className="card">
        <div className="toolbar">
          <h3 style={{ margin: 0 }}>Operational Updates &amp; Alerts</h3>
          <button type="button" className="btn btn-outline btn-sm" onClick={markAll} disabled={items.length === 0}>
            Mark All Read
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <div className="empty-box">No notifications yet.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {items.map((n) => (
              <div
                key={n.id}
                style={{
                  padding: '0.9rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  background: n.isRead ? 'var(--bg-card)' : 'var(--orange-100)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <StatusBadge value={n.type} />
                    <strong>{n.title}</strong>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{n.message}</div>
                </div>
                {!n.isRead && (
                  <button type="button" className="btn btn-navy btn-sm" onClick={() => markRead(n.id)}>
                    Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
