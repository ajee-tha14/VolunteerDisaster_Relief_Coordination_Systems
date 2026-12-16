import { useEffect, useState } from 'react';
import SimpleBarChart from '../SimpleBarChart';
import StatusBadge from '../StatusBadge';
import LoadingState from '../LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

export default function ReportsView() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await reliefService.getReportsSummary();
        if (active) setSummary(data);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load reports.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingState message="Generating live operational analytics..." />;
  if (error) return <div className="alert alert-error">{error}</div>;

  const taskChart = Object.entries(summary?.tasksByStatus || {}).map(([label, value]) => ({
    label: label.replaceAll('_', ' '),
    value,
  }));

  const areaChart = Object.entries(summary?.areasByPriority || {}).map(([label, value]) => ({
    label,
    value,
  }));

  return (
    <div>
      <div className="two-col-grid" style={{ marginBottom: '1.25rem' }}>
        <SimpleBarChart title="Task Completion Breakdown" items={taskChart} />
        <SimpleBarChart title="Affected Areas Priority Distribution" items={areaChart} />
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Volunteer Workload Distribution</h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Volunteer</th>
                  <th>Active / Max</th>
                  <th>Availability</th>
                  <th>Verification</th>
                </tr>
              </thead>
              <tbody>
                {(summary?.volunteerWorkload || []).map((v) => (
                  <tr key={v.id}>
                    <td><strong>{v.name}</strong></td>
                    <td>{v.activeWorkload} / {v.maxWorkload}</td>
                    <td><StatusBadge value={v.availability} /></td>
                    <td><StatusBadge value={v.verificationStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Resource Stock Report</h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Resource</th>
                  <th>Hub</th>
                  <th>Available</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(summary?.resourceInventory || []).map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.name}</strong></td>
                    <td>{r.storageLocation}</td>
                    <td>{r.quantityAvailable} {r.unit}</td>
                    <td><StatusBadge value={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
