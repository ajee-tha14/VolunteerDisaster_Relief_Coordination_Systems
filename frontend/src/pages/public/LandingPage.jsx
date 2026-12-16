import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, AlertTriangle, ClipboardCheck, PackageCheck, ShieldCheck, Users } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import api from '../../services/api';

export default function LandingPage() {
  const [overview, setOverview] = useState(null);
  const [statusError, setStatusError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadOverview() {
      try {
        const res = await api.get('/public/overview');
        if (active && res.data?.data) {
          setOverview(res.data.data);
        }
      } catch {
        if (active) setStatusError('Live backend metrics unavailable until API server is running.');
      }
    }
    loadOverview();
    return () => {
      active = false;
    };
  }, []);

  return (
    <PublicLayout>
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="badge badge-high" style={{ marginBottom: '1rem' }}>
              Emergency Response Operations Platform
            </span>
            <h1 style={{ color: '#ffffff', fontSize: 'clamp(2rem, 4vw, 3rem)', marginBottom: '1rem' }}>
              Coordinate Volunteers, Affected Areas & Relief Resources in Real Time
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.84)', fontSize: '1.05rem', maxWidth: '60ch', marginBottom: '1.75rem' }}>
              A centralized command platform connecting Administrators, Relief Coordinators, and verified Volunteers
              during floods, cyclones, earthquakes, and regional emergencies.
            </p>
            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary">
                Register as Volunteer or Coordinator
              </Link>
              <Link to="/login" className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                Sign In to Command Portal
              </Link>
            </div>
          </div>

          <div className="card" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.16)', color: '#fff' }}>
            <h3 style={{ color: '#fff', marginBottom: '1rem' }}>Live System Snapshot</h3>
            {statusError ? (
              <p style={{ color: '#fed7aa', fontSize: '0.9rem', margin: 0 }}>{statusError}</p>
            ) : !overview ? (
              <p style={{ color: 'rgba(255,255,255,0.75)', margin: 0 }}>Fetching live MySQL metrics...</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
                <div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ff7a3d' }}>{overview.activeDisasters}</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>Active Disasters</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff' }}>{overview.verifiedVolunteers}</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>Verified Volunteers</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff' }}>{overview.openTasks}</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>Active Relief Tasks</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#86efac' }}>{overview.completedTasks}</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>Completed Tasks</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: '3.5rem 1.25rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
          <h2>Core Coordination Capabilities</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '62ch', margin: '0 auto' }}>
            Built with structured priority scoring, skill-based volunteer matching, workload balancing, and transactional inventory control.
          </p>
        </div>

        <div className="stats-grid">
          <div className="card">
            <Activity size={24} color="var(--orange-500)" />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>Disaster Priority Scoring</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              Ranks affected zones as Critical, High, Medium, or Low using population, severity, and urgency weights.
            </p>
          </div>
          <div className="card">
            <Users size={24} color="var(--navy-700)" />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>Skill & Workload Matching</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              Matches verified volunteers by required skill and availability while enforcing workload caps.
            </p>
          </div>
          <div className="card">
            <ClipboardCheck size={24} color="var(--orange-500)" />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>End-to-End Task Workflow</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              Tracks every mission from Open to Assigned, Accepted, In Progress, Completed, and Verified.
            </p>
          </div>
          <div className="card">
            <PackageCheck size={24} color="var(--navy-700)" />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>Resource & Stock Control</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              Monitors warehouse quantities, flags low stock, and allocates supplies transactionally to areas.
            </p>
          </div>
          <div className="card">
            <AlertTriangle size={24} color="var(--orange-500)" />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>SOS Emergency Alerts</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              Enables field volunteers to raise immediate SOS alerts that notify Admins and Coordinators.
            </p>
          </div>
          <div className="card">
            <ShieldCheck size={24} color="var(--navy-700)" />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>Role-Based Security</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              Protected by BCrypt password hashing and stateless JWT authorization for all three roles.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
