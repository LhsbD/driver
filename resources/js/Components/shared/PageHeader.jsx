export default function PageHeader({ title, action }) {
    return (
        <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-semibold text-slate-100">{title}</h1>
            {action}
        </div>
    );
}
