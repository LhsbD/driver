import StatCard from '../shared/StatCard';

export default function SummaryCards({ gross, expenses, net }) {
    return (
        <div className="grid grid-cols-3 gap-3">
            <StatCard label="Gross" value={gross} color="blue" icon="💰" />
            <StatCard label="Expenses" value={expenses} color="red" icon="📤" />
            <StatCard label="Net" value={net} color="green" icon="✅" />
        </div>
    );
}
