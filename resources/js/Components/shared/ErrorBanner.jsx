export default function ErrorBanner({ message, onDismiss }) {
    return (
        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 flex items-center justify-between gap-4">
            <p className="text-red-200 text-sm">{message}</p>
            {onDismiss && (
                <button
                    type="button"
                    onClick={onDismiss}
                    className="text-red-300 hover:text-red-100 text-sm font-medium"
                >
                    Dismiss
                </button>
            )}
        </div>
    );
}
