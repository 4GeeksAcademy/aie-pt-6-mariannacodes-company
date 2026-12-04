interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

const ErrorState = ({ message, onRetry }: ErrorStateProps) => (
  <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-6 text-center">
    <p className="text-sm text-red-800">{message}</p>
    <button
      type="button"
      onClick={onRetry}
      className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
    >
      Reintentar
    </button>
  </div>
);

export default ErrorState;
