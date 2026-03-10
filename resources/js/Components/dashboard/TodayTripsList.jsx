import { Link } from 'react-router-dom';
import CurrencyAmount from '../shared/CurrencyAmount';
import EmptyState from '../shared/EmptyState';
export default function TodayTripsList({ trips, onDelete, isLoading }) {
    if (isLoading) {
        return (
            <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className="h-16 bg-slate-800 rounded-lg animate-pulse"
                    />
                ))}
            </div>
        );
    }

    if (!trips?.length) {
        return (
            <EmptyState
                emoji="🛵"
                message="No trips today"
                subtitle="Tap + to add your first trip"
            />
        );
    }

    return (
        <div className="space-y-2">
            {trips.map((trip) => (
                <div
                    key={trip.id}
                    className="flex items-center justify-between p-4 bg-slate-800 rounded-xl border border-slate-700"
                >
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                            <CurrencyAmount amount={trip.amount} size="lg" />
                            {trip.zone && (
                                <span className="text-slate-400 text-sm truncate">
                                    {trip.zone}
                                </span>
                            )}
                        </div>
                        {trip.note && (
                            <p className="text-slate-500 text-xs mt-1 truncate">
                                {trip.note}
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                        <Link
                            to={`/trips/${trip.id}/edit`}
                            className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
                        >
                            ✏️
                        </Link>
                        <button
                            type="button"
                            onClick={() => onDelete?.(trip)}
                            className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400"
                        >
                            🗑️
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
