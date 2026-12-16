import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import DisastersView from '../components/features/DisastersView';
import ResourcesView from '../components/features/ResourcesView';

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
}));

vi.mock('../services/api', () => ({
  default: {
    get: mocks.get,
    post: mocks.post,
  },
  extractErrorMessage: (err, fallback) => err?.message || fallback,
}));

describe('Admin & Coordinator operational views', () => {
  beforeEach(() => {
    mocks.get.mockReset();
    mocks.post.mockReset();
    mocks.get.mockImplementation((url) => {
      if (url === '/disasters') {
        return Promise.resolve({
          data: {
            data: [
              {
                id: 1,
                name: 'Coastal Flood 2026',
                disasterType: 'Flood',
                severity: 'CRITICAL',
                startDate: '2026-12-01',
                location: 'Chennai',
                status: 'ACTIVE',
              },
            ],
          },
        });
      }
      if (url === '/resources') {
        return Promise.resolve({
          data: {
            data: [
              {
                id: 1,
                name: 'Water Packs',
                category: 'Water',
                quantityAvailable: 25,
                unit: 'crates',
                minimumThreshold: 30,
                storageLocation: 'Depot A',
                status: 'LOW_STOCK',
              },
            ],
          },
        });
      }
      return Promise.resolve({ data: { data: [] } });
    });
    mocks.post.mockResolvedValue({ data: { data: { id: 2 } } });
  });

  it('lists disasters and opens Add Disaster modal', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <DisastersView canManage />
        </AuthProvider>
      </MemoryRouter>
    );
    await waitFor(() => expect(screen.getByText('Coastal Flood 2026')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Add Disaster/i }));
    expect(screen.getByRole('dialog', { name: /Add New Disaster/i })).toBeInTheDocument();
  });

  it('shows LOW STOCK badge for resources below minimum threshold', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ResourcesView canManageInventory />
        </AuthProvider>
      </MemoryRouter>
    );
    await waitFor(() => expect(screen.getByText('Water Packs')).toBeInTheDocument());
    expect(screen.getByText('LOW STOCK')).toBeInTheDocument();
  });
});
