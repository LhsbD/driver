import { useEffect, useState } from 'react';
import { getProgressColor } from '../../utils/formatters';

export default function ProgressBar({
    percentage,
    color,
    animated = true,
    height = 'h-3',
    showLabel = false,
}) {
    const [displayPct, setDisplayPct] = useState(animated ? 0 : percentage);
    const pct = Math.min(100, Math.max(0, Number(percentage) ?? 0));

    useEffect(() => {
        if (!animated) {
            setDisplayPct(pct);
            return;
        }
        const t = setTimeout(() => setDisplayPct(pct), 50);
        return () => clearTimeout(t);
    }, [pct, animated]);

    const colorMap = {
        red: 'bg-red-500',
        orange: 'bg-orange-400',
        yellow: 'bg-yellow-400',
        green: 'bg-green-500',
    };
    const barColor =
        color || colorMap[getProgressColor(pct)] || 'bg-orange-500';

    return (
        <div className="w-full">
            <div
                className={`${height} w-full rounded-full bg-slate-700 overflow-hidden`}
            >
                <div
                    className={`${height} ${barColor} transition-all duration-500 ease-out rounded-full`}
                    style={{ width: `${displayPct}%` }}
                />
            </div>
            {showLabel && (
                <span className="text-sm text-slate-400 mt-1">
                    {pct.toFixed(1)}%
                </span>
            )}
        </div>
    );
}
