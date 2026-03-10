import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getWeeklyAnalytics } from '../api/analytics';
import PageHeader from '../components/shared/PageHeader';
import CurrencyAmount from '../components/shared/CurrencyAmount';
import EmptyState from '../components/shared/EmptyState';
import { formatDate } from '../utils/formatters';

function getWeekDates(anchor) {
    const d = new Date(anchor);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d);
    monday.setDate(diff);
    const dates = [];
    for (let i = 0; i < 7; i++) {
        const x = new Date(monday);
        x.setDate(monday.getDate() + i);
        dates.push(x.toISOString().split('T')[0]);
    }
    return dates;
}

export default function History() {
    const [view, setView] = useState('week');
    const [weekAnchor, setWeekAnchor] = useState(new Date().toISOString().split('T')[0]);

    const weekDates = getWeekDates(weekAnchor);
    const startDate = weekDates[0];
    const endDate = weekDates[6];

    const { data: weekData } = useQuery({
        queryKey: ['analytics', 'weekly', weekAnchor],
        queryFn: () =>
            getWeeklyAnalytics(weekAnchor).then((r) => r.data.data),
    });

    const days = weekData?.days ?? [];

    const prevWeek = () => {
        const d = new Date(startDate);
        d.setDate(d.getDate() - 7);
        setWeekAnchor(d.toISOString().split('T')[0]);
    };
    const nextWeek = () => {
        const d = new Date(startDate);
        d.setDate(d.getDate() + 7);
        setWeekAnchor(d.toISOString().split('T')[0]);
    };

    return (
        <div className="pb-8">
            <PageHeader title="History" />

            <div className="flex gap-2 mb-6">
                <button
                    type="button"
                    onClick={() => setView('week')}
                    className={`flex-1 py-2 rounded-lg font-medium ${
                        view === 'week'
                            ? 'bg-orange-500 text-white'
                            : 'bg-slate-800 text-slate-400'
                    }`}
                >
                    Week
                </button>
                <button
                    type="button"
                    onClick={() => setView('month')}
                    className={`flex-1 py-2 rounded-lg font-medium ${
                        view === 'month'
                            ? 'bg-orange-500 text-white'
                            : 'bg-slate-800 text-slate-400'
                    }`}
                >
                    Month
                </button>
            </div>

            {view === 'week' && (
                <>
                    <div className="flex items-center justify-between mb-4">
                        <button
                            type="button"
                            onClick={prevWeek}
                            className="p-2 rounded-lg bg-slate-800 text-slate-300"
                        >
                            ←
                        </button>
                        <span className="text-slate-300 font-medium">
                            {formatDate(startDate)} – {formatDate(endDate)}
                        </span>
                        <button
                            type="button"
                            onClick={nextWeek}
                            className="p-2 rounded-lg bg-slate-800 text-slate-300"
                        >
                            →
                        </button>
                    </div>

                    <div className="space-y-3">
                        {days.map((day) => (
                            <div
                                key={day.date}
                                className="rounded-xl border border-slate-600 bg-slate-800/50 p-4"
                            >
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-300 font-medium">
                                        {day.day_name}
                                    </span>
                                    <span className="text-slate-500 text-sm">
                                        {day.date}
                                    </span>
                                </div>
                                <div className="flex gap-4 mt-2 text-sm">
                                    <span>
                                        Gross:{' '}
                                        <CurrencyAmount
                                            amount={day.gross}
                                            size="sm"
                                        />
                                    </span>
                                    <span>
                                        Net:{' '}
                                        <CurrencyAmount
                                            amount={day.net}
                                            size="sm"
                                        />
                                    </span>
                                    {day.met_target && (
                                        <span className="text-green-500">
                                            ✓ Target met
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {view === 'month' && (
                <EmptyState
                    emoji="📅"
                    message="Month view coming soon"
                    subtitle="Use Week view for now"
                />
            )}
        </div>
    );
}
