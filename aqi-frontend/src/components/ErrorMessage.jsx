export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-2xl p-5
                    flex items-start gap-3 animate-fade-up">
      <span className="text-xl flex-shrink-0">⚠️</span>
      <div className="flex-1">
        <p className="text-sm font-semibold text-red-700">Could not fetch data</p>
        <p className="text-sm text-red-500 mt-1">{message}</p>
        {onRetry && (
          <button onClick={onRetry}
            className="mt-3 text-xs px-3 py-1.5 bg-red-100 text-red-700
                       rounded-lg hover:bg-red-200 transition-all duration-200">
            Try again
          </button>
        )}
      </div>
    </div>
  )
}