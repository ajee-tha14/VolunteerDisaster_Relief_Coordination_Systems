import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  ClipboardList,
  Compass,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  ShieldAlert,
  UserCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const NAV_BY_ROLE = {
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/volunteers', label: 'Volunteers', icon: UserCheck },
    { to: '/admin/disasters', label: 'Disasters', icon: Activity },
    { to: '/admin/areas', label: 'Affected Areas', icon: MapPin },
    { to: '/admin/tasks', label: 'Relief Tasks', icon: ClipboardList },
    { to: '/admin/resources', label: 'Resources', icon: Package },
    { to: '/admin/sos', label: 'SOS Alerts', icon: AlertTriangle },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  ],
  VOLUNTEER: [
    { to: '/volunteer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/volunteer/profile', label: 'My Profile', icon: UserCircle },
    { to: '/volunteer/available-tasks', label: 'Available Tasks', icon: Compass },
    { to: '/volunteer/assigned-tasks', label: 'Assigned Tasks', icon: ClipboardList },
    { to: '/volunteer/progress', label: 'Task Progress', icon: Activity },
    { to: '/volunteer/history', label: 'Task History', icon: History },
    { to: '/volunteer/sos', label: 'SOS Alerts', icon: AlertTriangle },
    { to: '/volunteer/notifications', label: 'Notifications', icon: Bell },
  ],
  RELIEF_COORDINATOR: [
    { to: '/coordinator/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/coordinator/disasters', label: 'Disasters', icon: Activity },
    { to: '/coordinator/areas', label: 'Affected Areas', icon: MapPin },
    { to: '/coordinator/volunteers', label: 'Volunteers', icon: Users },
    { to: '/coordinator/assign', label: 'Volunteer Assignment', icon: UserCheck },
    { to: '/coordinator/tasks', label: 'Task Monitoring', icon: ClipboardList },
    { to: '/coordinator/resources', label: 'Resource Monitoring', icon: Package },
    { to: '/coordinator/sos', label: 'SOS Alerts', icon: AlertTriangle },
    { to: '/coordinator/reports', label: 'Reports', icon: BarChart3 },
  ],
};

export default function DashboardLayout({ title, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = NAV_BY_ROLE[user?.role] || [];

  useEffect(() => {
    let active = true;
    async function loadUnread() {
      try {
        const res = await api.get('/notifications/unread-count');
        if (active && typeof res.data?.data === 'number') {
          setUnreadCount(res.data.data);
        }
      } catch {
        // Ignore until notifications endpoint is ready
      }
    }
    loadUnread();
    return () => {
      active = false;
    };
  }, [title]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <span className="brand-mark">
            <ShieldAlert size={20} />
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: '0.98rem' }}>RescueGrid</div>
            <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase' }}>
              {user?.role?.replace('_', ' ')}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm mobile-menu-btn"
            style={{ marginLeft: 'auto', background: 'transparent', color: '#fff' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Role navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div style={{ padding: '0.9rem 1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#fff', marginBottom: '0.15rem' }}>{user?.name}</div>
          <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.65rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.email}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-sm"
            style={{ width: '100%', background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <h1 style={{ fontSize: '1.2rem', margin: 0 }}>{title}</h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {user?.role === 'VOLUNTEER' && (
              <Link to="/volunteer/notifications" className="btn btn-outline btn-sm">
                <Bell size={15} />
                <span>Alerts ({unreadCount})</span>
              </Link>
            )}
            <Link to="/" className="btn btn-outline btn-sm">
              Public Site
            </Link>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
