import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    getEarningsTrend,
    getExpenseBreakdown,
    getAllTimeStats,
} from '../api/analytics';
import { getDashboardWeek } from '../api/dashboard';
import PageHeader from '../components/shared/PageHeader';
import CurrencyAmount from '../components/shared/CurrencyAmount';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    Legend,
} from 'recharts';
import { formatShortDate } from '../utils/formatters';
import { EXPENSE_CATEGORIES } from '../utils/constants';

const COLORS = ['#f97316', '#22c55e', '#3b82f6', '#eab308', '#a855f7', '#ef4444'];

export default function Analytics() {
    const [period, setPeriod] = useState('30');
    const days = parseInt(period, 10) || 30;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data: trendData } = useQuery({
        queryKey: ['analytics', 'trend', days],
        queryFn: () =>
            getEarningsTrend(days).then((r) => r.data.data.trend),
    });

    const { data: breakdownData } = useQuery({
        queryKey: ['analytics', 'breakdown', startDate, endDate],
        queryFn: () =>
            getExpenseBreakdown(
                startDate.toISOString().split('T')[0],
                endDate.toISOString().split('T')[0]
            ).then((r) => r.data.data.breakdown),
    });

    const { data: allTimeData } = useQuery({
        queryKey: ['analytics', 'allTime'],
        queryFn: () => getAllTimeStats().then((r) => r.data.data),
    });

    const { data: weekData } = useQuery({
        queryKey: ['dashboard', 'week'],
        queryFn: () =>
            getDashboardWeek().then((r) => r.data.data),
    });

    const trend = trendData ?? [];
    const breakdown = breakdownData ?? [];
    const weekDays = weekData?.days ?? [];
    const allTime = allTimeData ?? {};

    const pieData = breakdown.map((b) => ({
        name: EXPENSE_CATEGORIES.find((c) => c.value === b.category)?.label ?? b.category,
        value: b.total,
    }));

    return (
        <div className="pb-8">
            <PageHeader title="Analytics" />

            <div className="flex gap-2 mb-6 flex-wrap">
                {['7', '30', '90'].map((d) => (
                    <button
                        key={d}
                        type="button"
                        onClick={() => setPeriod(d)}
                        className={`px-4 py-2 rounded-lg font-medium ${
                            period === d
                                ? 'bg-orange-500 text-white'
                                : 'bg-slate-800 text-slate-400'
                        }`}
                    >
                        {d} days
                    </button>
                ))}
            </div>

            <div className="space-y-8">
                <div>
                    <h2 className="text-slate-300 font-semibold mb-3">
                        Earnings trend
                    </h2>
                    <div className="h-48">
                        {trend.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={trend}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#334155"
                                    />
                                    <XAxis
                                        dataKey="date"
                                        tickFormatter={formatShortDate}
                                        stroke="#94a3b8"
                                        fontSize={10}
                                    />
                                    <YAxis
                                        stroke="#94a3b8"
                                        fontSize={10}
                                        tickFormatter={(v) => `${v} MAD`}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#1e293b',
                                            border: '1px solid #334155',
                                        }}
                                        formatter={(v) => [`${v} MAD`, 'Net']}
                                        labelFormatter={formatShortDate}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="net_profit"
                                        stroke="#f97316"
                                        strokeWidth={2}
                                        dot={false}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-500">
                                No data for this period
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <h2 className="text-slate-300 font-semibold mb-3">
                        This week
                    </h2>
                    <div className="h-40">
                        {weekDays.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={weekDays}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#334155"
                                    />
                                    <XAxis
                                        dataKey="day_name"
                                        tick={{ fontSize: 10 }}
                                        stroke="#94a3b8"
                                    />
                                    <YAxis
                                        stroke="#94a3b8"
                                        fontSize={10}
                                        tickFormatter={(v) => `${v}`}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#1e293b',
                                            border: '1px solid #334155',
                                        }}
                                    />
                                    <Bar
                                        dataKey="net"
                                        fill="#f97316"
                                        radius={[4, 4, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-500">
                                No data
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <h2 className="text-slate-300 font-semibold mb-3">
                        Expense breakdown
                    </h2>
                    <div className="h-48">
                        {pieData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={40}
                                        outerRadius={70}
                                        paddingAngle={2}
                                        dataKey="value"
                                    >
                                        {pieData.map((_, i) => (
                                            <Cell
                                                key={i}
                                                fill={COLORS[i % COLORS.length]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#1e293b',
                                            border: '1px solid #334155',
                                        }}
                                        formatter={(v) => [`${v} MAD`, '']}
                                    />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-500">
                                No expenses in this period
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <h2 className="text-slate-300 font-semibold mb-3">
                        All-time stats
                    </h2>
                    <div className="rounded-xl border border-slate-600 bg-slate-800/50 p-4 space-y-2">
                        <div className="flex justify-between">
                            <span className="text-slate-400">Total earned</span>
                            <CurrencyAmount
                                amount={allTime.total_net_all_time}
                                size="sm"
                            />
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400">Lifetime trips</span>
                            <span className="text-slate-200">
                                {allTime.lifetime_trips ?? 0}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400">Total hours</span>
                            <span className="text-slate-200">
                                {allTime.total_hours_worked ?? 0}h
                            </span>
                        </div>
                        {allTime.best_single_day != null && (
                            <div className="flex justify-between">
                                <span className="text-slate-400">Best day</span>
                                <CurrencyAmount
                                    amount={allTime.best_single_day}
                                    size="sm"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
