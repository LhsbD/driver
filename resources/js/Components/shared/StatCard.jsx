import CurrencyAmount from './CurrencyAmount';

export default function StatCard({ label, value, color, icon, subtitle }) {
    const colorMap = {
        blue: 'border-blue-500/50 bg-blue-500/10',
        red: 'border-red-500/50 bg-red-500/10',
        green: 'border-green-500/50 bg-green-500/10',
    };
    const cardClass = colorMap[color] || 'border-slate-600 bg-slate-800/50';

    return (
        <div
            className={`rounded-xl border p-4 min-w-0 flex-1 ${cardClass}`}
        >
            {icon && <span className="text-2xl mb-2 block">{icon}</span>}
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">
                {label}
            </p>
            <div className="mt-1">
                <CurrencyAmount amount={value} colored />
            </div>
            {subtitle && (
                <p className="text-slate-500 text-xs mt-1">{subtitle}</p>
            )}
        </div>
    );
}
