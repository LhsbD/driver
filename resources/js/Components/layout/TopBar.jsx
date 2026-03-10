export default function TopBar({ title, action }) {
    return (
        <div className="flex items-center justify-between py-4 px-4">
            <h1 className="text-lg font-semibold text-slate-100">{title}</h1>
            {action}
        </div>
    );
}
