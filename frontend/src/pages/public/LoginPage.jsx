import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicLayout from '../../layouts/PublicLayout';
import { getDashboardPath, useAuth } from '../../context/AuthContext';
import api, { extractErrorMessage } from '../../services/api';

export default function LoginPage() {
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', {
        email: form.email.trim(),
        password: form.password,
      });
      const authData = res.data?.data;
      loginSuccess(authData);
      navigate(getDashboardPath(authData.user.role));
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="container" style={{ padding: '3.5rem 1.25rem', maxWidth: '460px' }}>
        <div className="card">
          <span className="badge badge-low" style={{ marginBottom: '0.75rem' }}>Secure JWT Sign In</span>
          <h2>Sign In to RescueGrid</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Access your Admin, Relief Coordinator, or Volunteer workspace.
          </p>

          {error && <div className="alert alert-error" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.org"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="form-control"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p style={{ marginTop: '1rem', marginBottom: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
            New volunteer or coordinator?{' '}
            <Link to="/register" style={{ color: 'var(--orange-600)', fontWeight: 600 }}>Create an account</Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
