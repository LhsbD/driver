import { useState, useEffect } from 'react';
import { formatDuration } from '../../utils/formatters';

export default function WorkSessionWidget({
    activeSession,
    todaySessions,
    onClockIn,
    onClockOut,
    isLoading,
}) {
    const [elapsedSeconds, setElapsedSeconds] = useState(0);

    useEffect(() => {
        if (!activeSession?.started_at) return;
        const started = new Date(activeSession.started_at).getTime();
        const update = () =>
            setElapsedSeconds(Math.floor((Date.now() - started) / 1000));
        update();
        const id = setInterval(update, 1000);
        return () => clearInterval(id);
    }, [activeSession?.started_at]);

    const totalToday =
        todaySessions?.reduce((s, x) => s + (x.duration_minutes || 0), 0) || 0;

    if (isLoading) {
        return (
            <div className="rounded-xl border border-slate-600 bg-slate-800/50 p-5 animate-pulse h-24" />
        );
    }

    return (
        <div className="rounded-xl border border-slate-600 bg-slate-800/50 p-5">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-slate-400 text-sm font-medium">
                        Work session
                    </p>
                    {activeSession ? (
                        <p className="text-2xl font-bold text-orange-500 mt-1">
                            {elapsedSeconds < 60
                                ? `0:${String(elapsedSeconds).padStart(2, '0')}`
                                : formatDuration(Math.floor(elapsedSeconds / 60))}
                        </p>
                    ) : (
                        <p className="text-slate-300 text-sm mt-1">
                            Today: {formatDuration(totalToday)}
                        </p>
                    )}
                </div>
                {activeSession ? (
                    <button
                        type="button"
                        onClick={onClockOut}
                        className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold"
                    >
                        Clock Out
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={onClockIn}
                        className="px-6 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold"
                    >
                        Clock In
                    </button>
                )}
            </div>
        </div>
    );
}
