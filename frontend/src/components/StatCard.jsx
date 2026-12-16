export default function StatCard({ label, value, hint, icon: Icon, accent = 'navy' }) {
  const accentBg = accent === 'orange' ? 'var(--orange-100)' : 'var(--navy-50)';
  const accentColor = accent === 'orange' ? 'var(--orange-600)' : 'var(--navy-700)';

  return (
    <div className="card" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
      <div>
        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
          {label}
        </div>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginTop: '0.35rem', color: 'var(--navy-950)' }}>
          {value ?? 0}
        </div>
        {hint && (
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            {hint}
          </div>
        )}
      </div>
      {Icon && (
        <div style={{ width: 42, height: 42, borderRadius: '10px', background: accentBg, color: accentColor, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}
