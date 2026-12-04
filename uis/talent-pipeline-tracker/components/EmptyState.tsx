interface EmptyStateProps {
  onClear: () => void;
}

const EmptyState = ({ onClear }: EmptyStateProps) => (
  <div className="rounded-xl border border-gray-200 bg-white px-5 py-12 text-center">
    <p className="text-gray-600">
      No hay candidaturas que coincidan con los filtros.
    </p>
    <button
      type="button"
      onClick={onClear}
      className="mt-3 rounded-lg px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
    >
      Limpiar filtros
    </button>
  </div>
);

export default EmptyState;
