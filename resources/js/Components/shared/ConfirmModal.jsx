export default function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title = 'Confirm',
    message = 'Are you sure?',
    confirmLabel = 'Delete',
    confirmVariant = 'danger',
}) {
    if (!isOpen) return null;

    const btnClass =
        confirmVariant === 'danger'
            ? 'bg-red-600 hover:bg-red-700'
            : 'bg-orange-600 hover:bg-orange-700';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
            <div className="bg-slate-800 rounded-xl p-6 max-w-sm w-full border border-slate-600">
                <h3 className="text-lg font-semibold text-slate-100 mb-2">
                    {title}
                </h3>
                <p className="text-slate-400 text-sm mb-6">{message}</p>
                <div className="flex gap-3 justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-slate-600 hover:bg-slate-500 text-slate-200"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        className={`px-4 py-2 rounded-lg text-white ${btnClass}`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
