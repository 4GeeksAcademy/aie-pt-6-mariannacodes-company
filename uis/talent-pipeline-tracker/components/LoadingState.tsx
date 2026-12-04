const LoadingState = () => (
  <div className="space-y-3" role="status" aria-label="Cargando candidaturas">
    <p className="text-sm text-gray-600">Cargando candidaturas…</p>
    {[1, 2, 3].map((row) => (
      <div
        key={row}
        className="h-16 animate-pulse rounded-xl border border-gray-100 bg-gray-200"
      />
    ))}
  </div>
);

export default LoadingState;
