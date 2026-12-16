import { Link, NavLink } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { getDashboardPath, useAuth } from '../context/AuthContext';

export default function PublicLayout({ children }) {
  const { isAuthenticated, user } = useAuth();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="public-header">
        <div className="container public-nav-inner">
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>
            <span className="brand-mark">
              <ShieldAlert size={20} />
            </span>
            <span>RescueGrid Relief</span>
          </Link>

          <nav className="public-links" aria-label="Public navigation">
            <NavLink to="/" style={({ isActive }) => ({ fontWeight: isActive ? 700 : 500, color: isActive ? '#ff7a3d' : '#e2e8f0' })}>
              Home
            </NavLink>
            <NavLink to="/about" style={({ isActive }) => ({ fontWeight: isActive ? 700 : 500, color: isActive ? '#ff7a3d' : '#e2e8f0' })}>
              About & Scope
            </NavLink>
            {isAuthenticated ? (
              <Link to={getDashboardPath(user?.role)} className="btn btn-primary btn-sm">
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}>
                  Log In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Join Relief Network
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer style={{ background: 'var(--navy-950)', color: 'rgba(255,255,255,0.72)', padding: '2rem 0', fontSize: '0.85rem' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <strong style={{ color: '#fff' }}>Volunteer Disaster Relief Coordination System</strong>
            <div>Coordinating responders, affected areas, relief tasks, and critical supplies.</div>
          </div>
          <div>Does not replace official government emergency services or direct medical care.</div>
        </div>
      </footer>
    </div>
  );
}
