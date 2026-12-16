import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';
import AboutPage from '../pages/public/AboutPage';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { data: null } }),
    post: vi.fn(),
  },
  extractErrorMessage: (err, fallback) => err?.message || fallback,
}));

function renderWithProviders(ui) {
  return render(
    <MemoryRouter>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  );
}

describe('Public pages & validation', () => {
  it('renders AboutPage limitations clearly', () => {
    renderWithProviders(<AboutPage />);
    expect(screen.getByText(/Platform Limitations/i)).toBeInTheDocument();
    expect(screen.getByText(/official government emergency response systems/i)).toBeInTheDocument();
  });

  it('validates empty login form before API request', () => {
    renderWithProviders(<LoginPage />);
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Email and password are required/i);
  });

  it('validates password mismatch on RegisterPage', () => {
    renderWithProviders(<RegisterPage />);
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Maya' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'maya@example.org' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'secret123' } });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), { target: { value: 'mismatch' } });
    fireEvent.click(screen.getByRole('button', { name: /Register Account/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Passwords do not match/i);
  });
});
