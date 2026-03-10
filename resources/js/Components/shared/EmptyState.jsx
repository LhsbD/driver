export default function EmptyState({ emoji = '📭', message, subtitle }) {
    return (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <span className="text-5xl mb-4">{emoji}</span>
            <p className="text-slate-300 font-medium">{message}</p>
            {subtitle && (
                <p className="text-slate-500 text-sm mt-1">{subtitle}</p>
            )}
        </div>
    );
}
