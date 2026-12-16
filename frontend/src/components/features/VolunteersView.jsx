import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import LoadingState from '../LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function VolunteersView({ canVerify = false }) {
  const [volunteers, setVolunteers] = useState([]);
  const [search, setSearch] = useState('');
  const [verificationFilter, setVerificationFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reliefService.getVolunteers({
        verificationStatus: verificationFilter || undefined,
        availability: availabilityFilter || undefined,
        search: search || undefined,
      });
      setVolunteers(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load volunteers.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [verificationFilter, availabilityFilter]);

  const handleVerify = async (profileId, status) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.verifyVolunteer(profileId, status);
      setFeedback(`Volunteer marked ${status}.`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update volunteer verification.'));
    }
  };

  return (
    <div className="card">
      <div className="toolbar">
        <div className="toolbar-group">
          <input
            className="form-control"
            style={{ width: 240 }}
            placeholder="Search name, skill, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="button" className="btn btn-outline btn-sm" onClick={loadData}>Search</button>
          <select className="form-control" style={{ width: 160 }} value={verificationFilter} onChange={(e) => setVerificationFilter(e.target.value)}>
            <option value="">All Verification</option>
            <option value="PENDING">PENDING</option>
            <option value="VERIFIED">VERIFIED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
          <select className="form-control" style={{ width: 160 }} value={availabilityFilter} onChange={(e) => setAvailabilityFilter(e.target.value)}>
            <option value="">All Availability</option>
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="BUSY">BUSY</option>
            <option value="UNAVAILABLE">UNAVAILABLE</option>
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      {loading ? (
        <LoadingState />
      ) : volunteers.length === 0 ? (
        <div className="empty-box">No volunteer profiles matched your filters.</div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Volunteer</th>
                <th>Skills</th>
                <th>Location</th>
                <th>Experience</th>
                <th>Workload</th>
                <th>Availability</th>
                <th>Verification</th>
                {canVerify && <th>Verify</th>}
              </tr>
            </thead>
            <tbody>
              {volunteers.map((v) => (
                <tr key={v.id}>
                  <td>
                    <strong>{v.name}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{v.email} · {v.phone || 'No phone'}</div>
                  </td>
                  <td>{v.skills || 'Not specified'}</td>
                  <td>{v.location || 'Not specified'}</td>
                  <td>{v.experienceYears} yrs</td>
                  <td>
                    <strong>{v.activeWorkload} / {v.maxWorkload}</strong>
                  </td>
                  <td><StatusBadge value={v.availability} /></td>
                  <td><StatusBadge value={v.verificationStatus} /></td>
                  {canVerify && (
                    <td>
                      <div className="toolbar-group">
                        <button type="button" className="btn btn-navy btn-sm" onClick={() => handleVerify(v.id, 'VERIFIED')}>
                          <CheckCircle2 size={14} /> Verify
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleVerify(v.id, 'REJECTED')}>
                          <XCircle size={14} /> Reject
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
