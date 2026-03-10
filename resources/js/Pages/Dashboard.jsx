import { useDashboard, useClockIn, useClockOut, useDeleteTrip, useDeleteExpense } from '../hooks/useDashboard';
import SummaryCards from '../components/dashboard/SummaryCards';
import TargetProgressCard from '../components/dashboard/TargetProgressCard';
import TodayTripsList from '../components/dashboard/TodayTripsList';
import TodayExpensesList from '../components/dashboard/TodayExpensesList';
import WorkSessionWidget from '../components/dashboard/WorkSessionWidget';
import QuickAddFAB from '../components/dashboard/QuickAddFAB';
import { useAuthStore } from '../store/authStore';
import { formatDate } from '../utils/formatters';
import { useState } from 'react';
import ConfirmModal from '../components/shared/ConfirmModal';

export default function Dashboard() {
    const user = useAuthStore((s) => s.user);
    const { data, isLoading, error } = useDashboard();
    const clockIn = useClockIn();
    const clockOut = useClockOut();
    const deleteTrip = useDeleteTrip();
    const deleteExpense = useDeleteExpense();
    const [deleteTarget, setDeleteTarget] = useState(null);

    const greeting = () => {
        const h = new Date().getHours();
        if (h < 12) return 'Good morning';
        if (h < 18) return 'Good afternoon';
        return 'Good evening';
    };

    const handleDeleteTrip = (trip) => {
        setDeleteTarget({ type: 'trip', item: trip });
    };
    const handleDeleteExpense = (exp) => {
        setDeleteTarget({ type: 'expense', item: exp });
    };
    const confirmDelete = () => {
        if (!deleteTarget) return;
        if (deleteTarget.type === 'trip') {
            deleteTrip.mutate(deleteTarget.item.id);
        } else {
            deleteExpense.mutate(deleteTarget.item.id);
        }
        setDeleteTarget(null);
    };

    if (error) {
        return (
            <div className="py-12 text-center text-red-400">
                Failed to load dashboard. Please try again.
            </div>
        );
    }

    const summary = data?.summary;
    const trips = data?.trips ?? [];
    const expenses = data?.expenses ?? [];
    const activeSession = data?.active_session ?? null;
    const todaySessions = data?.today_sessions ?? [];

    return (
        <div className="pb-8">
            <div className="mb-6">
                <h1 className="text-slate-400 text-sm">
                    {greeting()}, {user?.name}
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                    {formatDate(new Date().toISOString().split('T')[0])}
                </p>
            </div>

            {isLoading ? (
                <div className="space-y-4">
                    <div className="h-24 bg-slate-800 rounded-xl animate-pulse" />
                    <div className="h-32 bg-slate-800 rounded-xl animate-pulse" />
                </div>
            ) : (
                <>
                    <SummaryCards
                        gross={summary?.gross_income ?? 0}
                        expenses={summary?.total_expenses ?? 0}
                        net={summary?.net_profit ?? 0}
                    />

                    <div className="mt-6">
                        <TargetProgressCard
                            target={summary?.target_amount ?? 200}
                            netProfit={summary?.net_profit ?? 0}
                            progressPct={summary?.progress_pct ?? 0}
                            status={summary?.status ?? 'Not Started'}
                            remaining={summary?.remaining ?? 200}
                        />
                    </div>

                    <div className="mt-6">
                        <WorkSessionWidget
                            activeSession={activeSession}
                            todaySessions={todaySessions}
                            onClockIn={() => clockIn.mutate()}
                            onClockOut={() => clockOut.mutate()}
                            isLoading={isLoading}
                        />
                    </div>

                    {summary?.hourly_rate != null && (
                        <p className="mt-4 text-slate-400 text-sm">
                            Hourly rate: {Number(summary.hourly_rate).toFixed(2)} MAD/h
                        </p>
                    )}

                    <div className="mt-8">
                        <h2 className="text-slate-300 font-semibold mb-3">
                            Today's trips
                        </h2>
                        <TodayTripsList
                            trips={trips}
                            onDelete={handleDeleteTrip}
                            isLoading={isLoading}
                        />
                    </div>

                    <div className="mt-8">
                        <h2 className="text-slate-300 font-semibold mb-3">
                            Today's expenses
                        </h2>
                        <TodayExpensesList
                            expenses={expenses}
                            onDelete={handleDeleteExpense}
                            isLoading={isLoading}
                        />
                    </div>
                </>
            )}

            <QuickAddFAB />

            <ConfirmModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                title={deleteTarget?.type === 'trip' ? 'Delete trip?' : 'Delete expense?'}
                message="This action cannot be undone."
                confirmLabel="Delete"
            />
        </div>
    );
}
