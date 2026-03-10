import { Link } from 'react-router-dom';
import CurrencyAmount from '../shared/CurrencyAmount';
import EmptyState from '../shared/EmptyState';

export default function TodayExpensesList({ expenses, onDelete, isLoading }) {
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

    if (!expenses?.length) {
        return (
            <EmptyState
                emoji="💸"
                message="No expenses today"
                subtitle="Tap + to log an expense"
            />
        );
    }

    return (
        <div className="space-y-2">
            {expenses.map((exp) => (
                <div
                    key={exp.id}
                    className="flex items-center justify-between p-4 bg-slate-800 rounded-xl border border-slate-700"
                >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span className="text-2xl">{exp.category_icon}</span>
                        <div>
                            <CurrencyAmount amount={exp.amount} size="lg" />
                            <p className="text-slate-500 text-xs">
                                {exp.category_label}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                        <Link
                            to={`/expenses/${exp.id}/edit`}
                            className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
                        >
                            ✏️
                        </Link>
                        <button
                            type="button"
                            onClick={() => onDelete?.(exp)}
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
