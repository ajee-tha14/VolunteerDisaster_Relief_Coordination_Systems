export default function PaginationBar({ page, totalPages, totalItems, onPageChange }) {
  if (totalItems === 0 || totalPages <= 1) return null;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
        Page {page + 1} of {totalPages} ({totalItems} records)
      </span>
      <div className="toolbar-group">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={page + 1 >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
