import { useEffect, useState } from 'react';
import { PackagePlus, Plus, Trash2 } from 'lucide-react';
import Modal from '../Modal';
import StatusBadge from '../StatusBadge';
import LoadingState from '../LoadingState';
import { reliefService } from '../../services/reliefService';
import { extractErrorMessage } from '../../services/api';

const EMPTY_RESOURCE = {
  name: '',
  category: 'Food & Water',
  quantityAvailable: 100,
  unit: 'kits',
  minimumThreshold: 20,
  storageLocation: '',
};

const EMPTY_ALLOC = {
  areaId: '',
  resourceId: '',
  quantityRequested: 10,
  allocateImmediately: true,
  notes: '',
};

export default function ResourcesView({ canManageInventory = false }) {
  const [resources, setResources] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [resModal, setResModal] = useState(false);
  const [resForm, setResForm] = useState(EMPTY_RESOURCE);
  const [allocModal, setAllocModal] = useState(false);
  const [allocForm, setAllocForm] = useState(EMPTY_ALLOC);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [resData, allocData, areaData] = await Promise.all([
        reliefService.getResources(),
        reliefService.getAllocations(),
        reliefService.getAreas(),
      ]);
      setResources(resData);
      setAllocations(allocData);
      setAreas(areaData);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load resources.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateResource = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      await reliefService.createResource({
        ...resForm,
        quantityAvailable: Number(resForm.quantityAvailable),
        minimumThreshold: Number(resForm.minimumThreshold),
      });
      setResModal(false);
      setResForm(EMPTY_RESOURCE);
      setFeedback('Resource added to inventory.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to add resource.'));
    }
  };

  const handleCreateAllocation = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      await reliefService.createAllocation({
        ...allocForm,
        areaId: Number(allocForm.areaId),
        resourceId: Number(allocForm.resourceId),
        quantityRequested: Number(allocForm.quantityRequested),
      });
      setAllocModal(false);
      setAllocForm(EMPTY_ALLOC);
      setFeedback('Resource allocation recorded.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to allocate resource.'));
    }
  };

  const handleStatusChange = async (id, status) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.updateAllocationStatus(id, status);
      setFeedback(`Allocation updated to ${status}.`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update allocation status.'));
    }
  };

  const handleDeleteResource = async (id) => {
    setError('');
    setFeedback('');
    try {
      await reliefService.deleteResource(id);
      setFeedback('Resource deleted.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Cannot delete resource with existing allocations.'));
    }
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="toolbar">
          <h3 style={{ margin: 0 }}>Warehouse Resource Inventory</h3>
          <div className="toolbar-group">
            <button
              type="button"
              className="btn btn-navy btn-sm"
              disabled={areas.length === 0 || resources.length === 0}
              onClick={() => {
                setAllocForm({
                  ...EMPTY_ALLOC,
                  areaId: areas[0]?.id || '',
                  resourceId: resources[0]?.id || '',
                });
                setAllocModal(true);
              }}
            >
              <PackagePlus size={16} /> Allocate to Area
            </button>
            {canManageInventory && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setResModal(true)}>
                <Plus size={16} /> Add Resource
              </button>
            )}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        {loading ? (
          <LoadingState />
        ) : resources.length === 0 ? (
          <div className="empty-box">No resources in inventory yet.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Resource</th>
                  <th>Category</th>
                  <th>Available</th>
                  <th>Min Threshold</th>
                  <th>Storage Hub</th>
                  <th>Stock Status</th>
                  {canManageInventory && <th>Delete</th>}
                </tr>
              </thead>
              <tbody>
                {resources.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.name}</strong></td>
                    <td>{r.category}</td>
                    <td><strong>{r.quantityAvailable}</strong> {r.unit}</td>
                    <td>{r.minimumThreshold} {r.unit}</td>
                    <td>{r.storageLocation}</td>
                    <td><StatusBadge value={r.status} /></td>
                    {canManageInventory && (
                      <td>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteResource(r.id)}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 style={{ margin: 0 }}>Resource Allocations &amp; Delivery Tracking</h3>
        </div>
        {allocations.length === 0 ? (
          <div className="empty-box">No resource allocations created yet.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Area</th>
                  <th>Resource</th>
                  <th>Requested</th>
                  <th>Allocated</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((al) => (
                  <tr key={al.id}>
                    <td><strong>{al.areaName}</strong></td>
                    <td>{al.resourceName}</td>
                    <td>{al.quantityRequested} {al.unit}</td>
                    <td>{al.quantityAllocated} {al.unit}</td>
                    <td><StatusBadge value={al.status} /></td>
                    <td>
                      <div className="toolbar-group">
                        {al.status === 'REQUESTED' && (
                          <button type="button" className="btn btn-navy btn-sm" onClick={() => handleStatusChange(al.id, 'ALLOCATED')}>
                            Allocate Stock
                          </button>
                        )}
                        {al.status === 'ALLOCATED' && (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => handleStatusChange(al.id, 'DELIVERED')}>
                            Mark Delivered
                          </button>
                        )}
                        {(al.status === 'REQUESTED' || al.status === 'ALLOCATED') && (
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleStatusChange(al.id, 'CANCELLED')}>
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={resModal} title="Add Relief Resource" onClose={() => setResModal(false)}>
        <form onSubmit={handleCreateResource}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Resource Name</label>
              <input className="form-control" value={resForm.name} onChange={(e) => setResForm({ ...resForm, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input className="form-control" value={resForm.category} onChange={(e) => setResForm({ ...resForm, category: e.target.value })} required />
            </div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input type="number" min="0" className="form-control" value={resForm.quantityAvailable} onChange={(e) => setResForm({ ...resForm, quantityAvailable: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Unit</label>
              <input className="form-control" value={resForm.unit} onChange={(e) => setResForm({ ...resForm, unit: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Low-Stock Threshold</label>
              <input type="number" min="0" className="form-control" value={resForm.minimumThreshold} onChange={(e) => setResForm({ ...resForm, minimumThreshold: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Storage Location</label>
            <input className="form-control" value={resForm.storageLocation} onChange={(e) => setResForm({ ...resForm, storageLocation: e.target.value })} required />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setResModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Resource</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={allocModal} title="Allocate Resource to Affected Area" onClose={() => setAllocModal(false)}>
        <form onSubmit={handleCreateAllocation}>
          <div className="form-group">
            <label className="form-label">Affected Area</label>
            <select className="form-control" value={allocForm.areaId} onChange={(e) => setAllocForm({ ...allocForm, areaId: e.target.value })} required>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>{a.areaName} ({a.priorityLevel})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Resource</label>
            <select className="form-control" value={allocForm.resourceId} onChange={(e) => setAllocForm({ ...allocForm, resourceId: e.target.value })} required>
              {resources.map((r) => (
                <option key={r.id} value={r.id}>{r.name} — {r.quantityAvailable} {r.unit} available</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Quantity</label>
            <input type="number" min="1" className="form-control" value={allocForm.quantityRequested} onChange={(e) => setAllocForm({ ...allocForm, quantityRequested: e.target.value })} required />
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
              <input type="checkbox" checked={allocForm.allocateImmediately} onChange={(e) => setAllocForm({ ...allocForm, allocateImmediately: e.target.checked })} />
              Allocate and deduct warehouse stock immediately
            </label>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <input className="form-control" value={allocForm.notes} onChange={(e) => setAllocForm({ ...allocForm, notes: e.target.value })} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setAllocModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Submit Allocation</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
