import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, ClipboardCheck, MapPin, Package, Users } from 'lucide-react';
import StatCard from '../StatCard';
import SimpleBarChart from '../SimpleBarChart';
import StatusBadge from '../StatusBadge';
import LoadingState from '../LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function OperationsOverviewPanel({ roleLabel }) {
  const [summary, setSummary] = useState(null);
  const [areas, setAreas] = useState([]);
  const [sosList, setSosList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [rep, areaData, sosData] = await Promise.all([
          reliefService.getReportsSummary(),
          reliefService.getAreas(),
          reliefService.getAllSos(),
        ]);
        if (active) {
          setSummary(rep);
          setAreas(areaData.slice(0, 5));
          setSosList(sosData.filter((s) => s.status !== 'RESOLVED').slice(0, 5));
        }
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load dashboard summary.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingState message={`Loading ${roleLabel} command overview...`} />;
  if (error) return <div className="alert alert-error">{error}</div>;

  const taskChart = Object.entries(summary?.tasksByStatus || {}).map(([label, value]) => ({
    label: label.replaceAll('_', ' '),
    value,
  }));

  const priorityChart = Object.entries(summary?.areasByPriority || {}).map(([label, value]) => ({
    label,
    value,
  }));

  return (
    <div>
      <div className="stats-grid">
        <StatCard label="Active Disasters" value={summary?.activeDisasters} icon={Activity} accent="orange" />
        <StatCard label="Critical Areas" value={summary?.criticalAreas} hint={`of ${summary?.totalAffectedAreas || 0} total`} icon={MapPin} accent="orange" />
        <StatCard label="Verified Volunteers" value={summary?.verifiedVolunteers} hint={`of ${summary?.totalVolunteers || 0} profiles`} icon={Users} />
        <StatCard label="Tasks Completed" value={summary?.completedOrVerifiedTasks} hint={`of ${summary?.totalTasks || 0} tasks`} icon={ClipboardCheck} />
        <StatCard label="Open SOS Alerts" value={summary?.openSosAlerts} icon={AlertTriangle} accent="orange" />
        <StatCard label="Low Stock Items" value={summary?.lowOrDepletedResources} icon={Package} />
      </div>

      <div className="two-col-grid" style={{ marginBottom: '1.25rem' }}>
        <SimpleBarChart title="Tasks by Workflow Status" items={taskChart} />
        <SimpleBarChart title="Affected Areas by Priority Level" items={priorityChart} />
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Top Priority Affected Areas</h3>
          </div>
          {areas.length === 0 ? (
            <div className="empty-box">No affected areas recorded yet.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Area</th>
                    <th>Population</th>
                    <th>Score</th>
                    <th>Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {areas.map((area) => (
                    <tr key={area.id}>
                      <td>
                        <strong>{area.areaName}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{area.disasterName}</div>
                      </td>
                      <td>{area.populationAffected?.toLocaleString()}</td>
                      <td>{area.priorityScore}</td>
                      <td><StatusBadge value={area.priorityLevel} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Active SOS Alerts</h3>
          </div>
          {sosList.length === 0 ? (
            <div className="empty-box">No open or acknowledged SOS alerts.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Volunteer</th>
                    <th>Location</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sosList.map((sos) => (
                    <tr key={sos.id}>
                      <td>
                        <strong>{sos.volunteerName}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{sos.message}</div>
                      </td>
                      <td>{sos.location}</td>
                      <td><StatusBadge value={sos.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
