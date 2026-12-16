import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, CheckCircle2, ClipboardList, Compass } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingState from '../../components/LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function VolunteerDashboardPage() {
  const [profile, setProfile] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [availableCount, setAvailableCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [prof, myAssign, avail, notifs] = await Promise.all([
          reliefService.getMyVolunteerProfile(),
          reliefService.getMyAssignments(),
          reliefService.getAvailableTasks(),
          reliefService.getNotifications(),
        ]);
        if (active) {
          setProfile(prof);
          setAssignments(myAssign);
          setAvailableCount(avail.length);
          setNotifications(notifs.slice(0, 5));
        }
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load volunteer dashboard.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <DashboardLayout title="Volunteer Dashboard"><LoadingState /></DashboardLayout>;

  const activeTasks = assignments.filter((a) => ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'].includes(a.status));
  const completedTasks = assignments.filter((a) => a.status === 'COMPLETED');

  return (
    <DashboardLayout title="Volunteer Dashboard">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <StatCard
          label="Active Workload"
          value={`${profile?.activeWorkload || 0} / ${profile?.maxWorkload || 3}`}
          hint={`Status: ${profile?.availability || 'AVAILABLE'}`}
          icon={ClipboardList}
          accent="orange"
        />
        <StatCard label="Open Suitable Tasks" value={availableCount} icon={Compass} />
        <StatCard label="Completed Missions" value={completedTasks.length} icon={CheckCircle2} />
        <StatCard label="Unread Alerts" value={notifications.filter((n) => !n.isRead).length} icon={Bell} accent="orange" />
      </div>

      <div className="card" style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ margin: 0 }}>Profile &amp; Verification Status</h3>
          <div style={{ marginTop: '0.4rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <StatusBadge value={profile?.verificationStatus} />
            <StatusBadge value={profile?.availability} />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Skills: {profile?.skills || 'Add your skills in Profile'}
            </span>
          </div>
        </div>
        <div className="toolbar-group">
          <Link to="/volunteer/profile" className="btn btn-outline btn-sm">Update Profile</Link>
          <Link to="/volunteer/available-tasks" className="btn btn-navy btn-sm">Browse Tasks</Link>
          <Link to="/volunteer/sos" className="btn btn-danger btn-sm"><AlertTriangle size={14} /> Send SOS</Link>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Active Assignments</h3>
            <Link to="/volunteer/progress" style={{ fontSize: '0.85rem', color: 'var(--orange-600)', fontWeight: 600 }}>Update Progress</Link>
          </div>
          {activeTasks.length === 0 ? (
            <div className="empty-box">No active assignments right now.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Progress</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activeTasks.map((a) => (
                    <tr key={a.id}>
                      <td><strong>{a.taskTitle}</strong></td>
                      <td>{a.progressPercent}%</td>
                      <td><StatusBadge value={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Recent Notifications</h3>
            <Link to="/volunteer/notifications" style={{ fontSize: '0.85rem', color: 'var(--orange-600)', fontWeight: 600 }}>View All</Link>
          </div>
          {notifications.length === 0 ? (
            <div className="empty-box">No notifications yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {notifications.map((n) => (
                <div key={n.id} style={{ padding: '0.65rem', borderRadius: '8px', background: n.isRead ? 'var(--bg-muted)' : 'var(--orange-100)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{n.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
