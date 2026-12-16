import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingState from '../../components/LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function VolunteerProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    phone: '',
    location: '',
    skills: '',
    availability: 'AVAILABLE',
    experience: '',
    experienceYears: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await reliefService.getMyVolunteerProfile();
        if (active) {
          setProfile(data);
          setForm({
            phone: data.phone || '',
            location: data.location || '',
            skills: data.skills || '',
            availability: data.availability || 'AVAILABLE',
            experience: data.experience || '',
            experienceYears: data.experienceYears || 0,
          });
        }
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load profile.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    setSaving(true);
    try {
      const updated = await reliefService.updateMyVolunteerProfile({
        ...form,
        experienceYears: Number(form.experienceYears) || 0,
      });
      setProfile(updated);
      setFeedback('Volunteer profile saved successfully.');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardLayout title="My Volunteer Profile"><LoadingState /></DashboardLayout>;

  return (
    <DashboardLayout title="My Volunteer Profile">
      <div className="card" style={{ maxWidth: '720px' }}>
        <div className="card-header">
          <div>
            <h3 style={{ margin: 0 }}>{profile?.name}</h3>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{profile?.email}</div>
          </div>
          <StatusBadge value={profile?.verificationStatus} />
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Base Location</label>
              <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
            </div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Skills (comma-separated)</label>
              <input className="form-control" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="First Aid, Shelter Support, Logistics" required />
            </div>
            <div className="form-group">
              <label className="form-label">Availability</label>
              <select className="form-control" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })}>
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="BUSY">BUSY</option>
                <option value="UNAVAILABLE">UNAVAILABLE</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Experience (Years)</label>
              <input type="number" min="0" className="form-control" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Experience Summary</label>
            <textarea rows={3} className="form-control" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="Previous disaster response, certifications, or field background..." />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving Profile...' : 'Save Volunteer Profile'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
