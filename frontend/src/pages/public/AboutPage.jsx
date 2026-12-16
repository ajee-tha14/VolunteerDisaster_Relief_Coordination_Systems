import PublicLayout from '../../layouts/PublicLayout';

export default function AboutPage() {
  return (
    <PublicLayout>
      <div className="container" style={{ padding: '3rem 1.25rem', maxWidth: '920px' }}>
        <h1>About RescueGrid — Volunteer Disaster Relief Coordination System</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: '2rem' }}>
          RescueGrid is a centralized web platform designed to eliminate delays and coordination gaps during
          disasters such as floods, cyclones, earthquakes, and urban emergencies.
        </p>

        <div className="two-col-grid" style={{ marginBottom: '1.5rem' }}>
          <div className="card">
            <h3>Supported Roles</h3>
            <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)', margin: 0 }}>
              <li><strong>Admin:</strong> Governs users, volunteer verification, disasters, affected areas, tasks, resources, SOS alerts, and reports.</li>
              <li><strong>Relief Coordinator:</strong> Monitors disaster impact, matches and assigns volunteers within workload limits, allocates supplies, and tracks operations.</li>
              <li><strong>Volunteer:</strong> Maintains skills and availability, accepts suitable tasks, reports progress, and sends SOS alerts when needed.</li>
            </ul>
          </div>
          <div className="card">
            <h3>Platform Limitations</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
              This platform is strictly a coordination and resource-tracking system. It does <strong>not</strong> provide
              direct medical treatment, physical rescue operations, or replace official government emergency response systems.
            </p>
            <h4 style={{ fontSize: '0.95rem' }}>Planned Future Scope</h4>
            <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)', margin: 0 }}>
              <li>AI-based Volunteer Recommendation & Demand Prediction</li>
              <li>IoT Sensor & GPS Location Tracking</li>
              <li>Predictive Resource Allocation</li>
            </ul>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
