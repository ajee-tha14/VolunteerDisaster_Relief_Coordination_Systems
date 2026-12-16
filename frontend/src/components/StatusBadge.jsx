export default function StatusBadge({ value }) {
  const text = String(value || 'UNKNOWN').toUpperCase();
  let variant = 'badge-neutral';

  if (['CRITICAL', 'DEPLETED', 'REJECTED', 'INACTIVE', 'CANCELLED'].includes(text)) {
    variant = 'badge-critical';
  } else if (['HIGH', 'OPEN', 'LOW_STOCK', 'BUSY', 'SOS'].includes(text)) {
    variant = 'badge-high';
  } else if (['MEDIUM', 'PENDING', 'ASSIGNED', 'REQUESTED', 'ACKNOWLEDGED', 'IN_PROGRESS', 'CONTAINED'].includes(text)) {
    variant = 'badge-medium';
  } else if (['LOW', 'ACCEPTED', 'ALLOCATED'].includes(text)) {
    variant = 'badge-low';
  } else if (['VERIFIED', 'COMPLETED', 'RESOLVED', 'ACTIVE', 'AVAILABLE', 'DELIVERED'].includes(text)) {
    variant = 'badge-success';
  }

  return <span className={`badge ${variant}`}>{text.replaceAll('_', ' ')}</span>;
}
