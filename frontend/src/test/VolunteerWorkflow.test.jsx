import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import VolunteerProfilePage from '../pages/volunteer/VolunteerProfilePage';
import VolunteerSosPage from '../pages/volunteer/VolunteerSosPage';
import VolunteerAvailableTasksPage from '../pages/volunteer/VolunteerAvailableTasksPage';

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  put: vi.fn(),
  post: vi.fn(),
}));

vi.mock('../services/api', () => ({
  default: {
    get: mocks.get,
    put: mocks.put,
    post: mocks.post,
  },
  extractErrorMessage: (err, fallback) => err?.message || fallback,
}));

function renderVolunteer(ui) {
  localStorage.setItem('rescuegrid_token', 'fake-vol-jwt');
  localStorage.setItem(
    'rescuegrid_user',
    JSON.stringify({ id: 10, name: 'Maya Vol', email: 'maya@relief.org', role: 'VOLUNTEER' })
  );
  return render(
    <MemoryRouter>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  );
}

describe('Volunteer workflow pages', () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.get.mockReset();
    mocks.put.mockReset();
    mocks.post.mockReset();

    mocks.get.mockImplementation((url) => {
      if (url === '/auth/me') {
        return Promise.resolve({
          data: { data: { id: 10, name: 'Maya Vol', email: 'maya@relief.org', role: 'VOLUNTEER' } },
        });
      }
      if (url === '/notifications/unread-count') {
        return Promise.resolve({ data: { data: 1 } });
      }
      if (url === '/volunteers/me') {
        return Promise.resolve({
          data: {
            data: {
              id: 2,
              userId: 10,
              name: 'Maya Vol',
              email: 'maya@relief.org',
              phone: '9876543210',
              location: 'Chennai',
              skills: 'First Aid',
              availability: 'AVAILABLE',
              experience: '2 yrs flood relief',
              experienceYears: 2,
              verificationStatus: 'VERIFIED',
              activeWorkload: 1,
              maxWorkload: 3,
            },
          },
        });
      }
      if (url === '/tasks/available') {
        return Promise.resolve({
          data: {
            data: [
              {
                id: 5,
                title: 'Medical Triage Support',
                areaName: 'Velachery',
                location: 'Chennai',
                requiredSkill: 'First Aid',
                priority: 'CRITICAL',
              },
            ],
          },
        });
      }
      if (url === '/sos/my' || url === '/areas') {
        return Promise.resolve({ data: { data: [] } });
      }
      return Promise.resolve({ data: { data: [] } });
    });

    mocks.put.mockResolvedValue({ data: { data: { verificationStatus: 'VERIFIED' } } });
    mocks.post.mockResolvedValue({ data: { data: { id: 99 } } });
  });

  it('loads and saves volunteer profile', async () => {
    renderVolunteer(<VolunteerProfilePage />);
    await waitFor(() => expect(screen.getByDisplayValue('First Aid')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Save Volunteer Profile/i }));
    await waitFor(() => expect(mocks.put).toHaveBeenCalledWith('/volunteers/me', expect.any(Object)));
  });

  it('accepts an available task on VolunteerAvailableTasksPage', async () => {
    renderVolunteer(<VolunteerAvailableTasksPage />);
    await waitFor(() => expect(screen.getByText('Medical Triage Support')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Accept Task/i }));
    await waitFor(() => expect(mocks.post).toHaveBeenCalledWith('/assignments/accept/5'));
  });

  it('triggers SOS alert on VolunteerSosPage', async () => {
    renderVolunteer(<VolunteerSosPage />);
    await waitFor(() => expect(screen.getByPlaceholderText(/Bridge sector/i)).toBeInTheDocument());
    fireEvent.change(screen.getByPlaceholderText(/Bridge sector/i), { target: { value: 'Sector 4 Bridge' } });
    fireEvent.change(screen.getByPlaceholderText(/Describe immediate danger/i), {
      target: { value: 'Water rising rapidly' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send Emergency SOS Alert/i }));
    await waitFor(() => expect(mocks.post).toHaveBeenCalledWith('/sos', expect.objectContaining({ location: 'Sector 4 Bridge' })));
  });
});
