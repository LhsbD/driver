export default function CurrencyAmount({ amount, colored = true, size = 'base' }) {
    const value = Number(amount ?? 0).toFixed(2);
    const text = `${value} MAD`;

    let colorClass = 'text-slate-300';
    if (colored) {
        if (amount > 0) colorClass = 'text-green-500';
        else if (amount < 0) colorClass = 'text-red-500';
    }

    const sizeClass =
        size === 'lg'
            ? 'text-xl font-bold'
            : size === 'sm'
              ? 'text-sm font-medium'
              : 'text-base font-semibold';

    return <span className={`${colorClass} ${sizeClass}`}>{text}</span>;
}
