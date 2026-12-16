import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import App from '../App';
import StatusBadge from '../components/StatusBadge';
import SimpleBarChart from '../components/SimpleBarChart';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn((url) => {
      if (url === '/auth/me') {
        const stored = localStorage.getItem('rescuegrid_user');
        return Promise.resolve({ data: { data: stored ? JSON.parse(stored) : null } });
      }
      if (url === '/notifications/unread-count') {
        return Promise.resolve({ data: { data: 2 } });
      }
      if (url === '/reports/summary') {
        return Promise.resolve({
          data: {
            data: {
              activeDisasters: 2,
              criticalAreas: 1,
              totalAffectedAreas: 3,
              verifiedVolunteers: 4,
              totalVolunteers: 5,
              completedOrVerifiedTasks: 3,
              totalTasks: 7,
              openSosAlerts: 1,
              lowOrDepletedResources: 1,
              tasksByStatus: { OPEN: 2, COMPLETED: 3 },
              areasByPriority: { CRITICAL: 1, HIGH: 2 },
              volunteerWorkload: [],
              resourceInventory: [],
            },
          },
        });
      }
      return Promise.resolve({ data: { data: [] } });
    }),
    post: vi.fn(),
  },
  extractErrorMessage: (err, fallback) => err?.message || fallback,
}));

describe('Role routing & shared components', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders StatusBadge and SimpleBarChart accurately', () => {
    render(
      <div>
        <StatusBadge value="IN_PROGRESS" />
        <SimpleBarChart title="Task Breakdown" items={[{ label: 'OPEN', value: 4 }]} />
      </div>
    );
    expect(screen.getByText('IN PROGRESS')).toBeInTheDocument();
    expect(screen.getByText('Task Breakdown')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected admin route to login', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText(/Sign In to RescueGrid/i)).toBeInTheDocument();
    });
  });

  it('renders Admin dashboard for authenticated ADMIN user', async () => {
    localStorage.setItem('rescuegrid_token', 'fake-jwt');
    localStorage.setItem(
      'rescuegrid_user',
      JSON.stringify({ id: 1, name: 'Admin User', email: 'admin@relief.org', role: 'ADMIN' })
    );

    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Admin Command Dashboard/i)).toBeInTheDocument();
      expect(screen.getByText(/Active Disasters/i)).toBeInTheDocument();
    });
  });
});
