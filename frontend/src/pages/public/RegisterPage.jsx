import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicLayout from '../../layouts/PublicLayout';
import { getDashboardPath, useAuth } from '../../context/AuthContext';
import api, { extractErrorMessage } from '../../services/api';

export default function RegisterPage() {
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'VOLUNTEER',
    phone: '',
    location: '',
    skills: '',
    experienceYears: 0,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Name, email, and password are required.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/register', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        phone: form.phone.trim() || null,
        location: form.location.trim() || null,
        skills: form.skills.trim() || null,
        experienceYears: Number(form.experienceYears) || 0,
      });
      const authData = res.data?.data;
      loginSuccess(authData);
      navigate(getDashboardPath(authData.user.role));
    } catch (err) {
      setError(extractErrorMessage(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="container" style={{ padding: '3rem 1.25rem', maxWidth: '580px' }}>
        <div className="card">
          <span className="badge badge-high" style={{ marginBottom: '0.75rem' }}>Account Registration</span>
          <h2>Join RescueGrid Relief Network</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Register as a Volunteer or Relief Coordinator to assist active disaster operations.
          </p>

          {error && <div className="alert alert-error" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-name">Full Name</label>
                <input
                  id="reg-name"
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">Email Address</label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">Password</label>
                <input
                  id="reg-password"
                  type="password"
                  className="form-control"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
                <input
                  id="reg-confirm"
                  type="password"
                  className="form-control"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-role">Role</label>
              <select
                id="reg-role"
                className="form-control"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="VOLUNTEER">Volunteer</option>
                <option value="RELIEF_COORDINATOR">Relief Coordinator</option>
              </select>
            </div>

            {form.role === 'VOLUNTEER' && (
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-phone">Phone</label>
                  <input
                    id="reg-phone"
                    className="form-control"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 9876543210"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-location">Base Location</label>
                  <input
                    id="reg-location"
                    className="form-control"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="City / District"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-skills">Skills (comma-separated)</label>
                  <input
                    id="reg-skills"
                    className="form-control"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    placeholder="First Aid, Food Distribution, Logistics"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-exp">Experience (Years)</label>
                  <input
                    id="reg-exp"
                    type="number"
                    min="0"
                    className="form-control"
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                  />
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Register Account'}
            </button>
          </form>

          <p style={{ marginTop: '1rem', marginBottom: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--orange-600)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
