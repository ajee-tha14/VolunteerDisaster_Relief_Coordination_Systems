export default function SimpleBarChart({ title, items = [] }) {
  const maxVal = Math.max(1, ...items.map((item) => Number(item.value) || 0));

  return (
    <div className="card">
      <div className="card-header">
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{title}</h3>
      </div>
      {items.length === 0 ? (
        <div className="empty-box">No records available yet.</div>
      ) : (
        <div className="bar-list">
          {items.map((item) => {
            const val = Number(item.value) || 0;
            const pct = Math.round((val / maxVal) * 100);
            return (
              <div key={item.label} className="bar-row">
                <div className="bar-meta">
                  <span>{item.label}</span>
                  <span>{val}</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
