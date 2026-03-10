import { useState, useEffect } from 'react';
import { EXPENSE_CATEGORIES } from '../../utils/constants';
import ErrorBanner from '../shared/ErrorBanner';

export default function ExpenseForm({
    initialData,
    onSubmit,
    isLoading,
    submitLabel = 'Save',
}) {
    const today = new Date().toISOString().split('T')[0];
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [expenseDate, setExpenseDate] = useState(today);
    const [note, setNote] = useState('');
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState('');

    useEffect(() => {
        if (initialData) {
            setAmount(String(initialData.amount ?? ''));
            setCategory(initialData.category ?? '');
            setExpenseDate(initialData.expense_date ?? today);
            setNote(initialData.note ?? '');
        }
    }, [initialData, today]);

    const handleSubmit = (e) => {
        e.preventDefault();
        setErrors({});
        setApiError('');

        const errs = {};
        const amt = parseFloat(amount);
        if (isNaN(amt) || amt < 0.01) {
            errs.amount = 'Amount must be at least 0.01';
        }
        if (!category) {
            errs.category = 'Category is required';
        }
        if (!expenseDate) {
            errs.expenseDate = 'Date is required';
        }
        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }

        onSubmit({
            amount: amt,
            category,
            expense_date: expenseDate,
            note: note || null,
        }).catch((err) => {
            const msg = err.response?.data?.message;
            const resErrors = err.response?.data?.errors ?? {};
            setApiError(msg || 'Failed to save');
            setErrors(
                Object.fromEntries(
                    Object.entries(resErrors).map(([k, v]) => [
                        k,
                        Array.isArray(v) ? v[0] : v,
                    ])
                )
            );
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {apiError && (
                <ErrorBanner
                    message={apiError}
                    onDismiss={() => setApiError('')}
                />
            )}

            <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">
                    Amount (MAD) *
                </label>
                <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-4 text-xl rounded-xl bg-slate-800 border border-slate-600 text-slate-100 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="0.00"
                />
                {errors.amount && (
                    <p className="text-red-400 text-sm mt-1">{errors.amount}</p>
                )}
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">
                    Category *
                </label>
                <div className="grid grid-cols-3 gap-3">
                    {EXPENSE_CATEGORIES.map((cat) => (
                        <button
                            key={cat.value}
                            type="button"
                            onClick={() => setCategory(cat.value)}
                            className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-colors ${
                                category === cat.value
                                    ? 'border-orange-500 bg-orange-500/20'
                                    : 'border-slate-600 bg-slate-800 hover:border-slate-500'
                            }`}
                        >
                            <span className="text-2xl mb-1">{cat.emoji}</span>
                            <span className="text-slate-300 text-xs font-medium">
                                {cat.label}
                            </span>
                        </button>
                    ))}
                </div>
                {errors.category && (
                    <p className="text-red-400 text-sm mt-1">
                        {errors.category}
                    </p>
                )}
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">
                    Date *
                </label>
                <input
                    type="date"
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    max={today}
                    className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-slate-100 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                {errors.expense_date && (
                    <p className="text-red-400 text-sm mt-1">
                        {errors.expense_date}
                    </p>
                )}
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">
                    Note (optional)
                </label>
                <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    maxLength={500}
                    className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                    placeholder="Any notes..."
                />
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold text-lg"
            >
                {isLoading ? 'Saving...' : submitLabel}
            </button>
        </form>
    );
}
