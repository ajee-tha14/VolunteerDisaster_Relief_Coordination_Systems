export default function LoadingState({ message = 'Loading operational data...' }) {
  return (
    <div className="loading-box" role="status" aria-live="polite">
      <div className="spinner" />
      <p style={{ margin: 0 }}>{message}</p>
    </div>
  );
}
