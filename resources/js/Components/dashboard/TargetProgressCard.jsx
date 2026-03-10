import ProgressBar from '../shared/ProgressBar';
import CurrencyAmount from '../shared/CurrencyAmount';
import { getProgressColor } from '../../utils/formatters';

export default function TargetProgressCard({
    target,
    netProfit,
    progressPct,
    status,
    remaining,
}) {
    const color =
        progressPct >= 100
            ? 'green'
            : progressPct >= 70
              ? 'yellow'
              : progressPct >= 30
                ? 'orange'
                : 'red';

    return (
        <div className="rounded-xl border border-slate-600 bg-slate-800/50 p-5">
            <div className="flex justify-between items-center mb-3">
                <span className="text-slate-400 text-sm font-medium">
                    Goal: <CurrencyAmount amount={target} colored={false} />
                </span>
                <span className="text-slate-300 text-sm font-semibold">
                    {progressPct.toFixed(1)}%
                </span>
            </div>
            <ProgressBar
                percentage={progressPct}
                color={
                    progressPct >= 100
                        ? 'bg-green-500'
                        : progressPct >= 70
                          ? 'bg-yellow-400'
                          : progressPct >= 30
                            ? 'bg-orange-400'
                            : 'bg-red-500'
                }
                height="h-4"
            />
            <p className="mt-3 text-slate-200 text-sm">
                {status}
                {remaining > 0 && status !== 'Target Reached! 🎉' && (
                    <span className="text-slate-400">
                        {' '}
                        — need{' '}
                        <CurrencyAmount amount={remaining} colored={false} />{' '}
                        more
                    </span>
                )}
            </p>
        </div>
    );
}
