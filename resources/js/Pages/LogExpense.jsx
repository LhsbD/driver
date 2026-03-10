import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import ExpenseForm from '../components/forms/ExpenseForm';
import { createExpense, updateExpense, getExpense } from '../api/expenses';
import PageHeader from '../components/shared/PageHeader';

export default function LogExpense() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = !!id;
    const qc = useQueryClient();

    const { data: expenseData } = useQuery({
        queryKey: ['expense', id],
        queryFn: () => getExpense(id).then((r) => r.data.data),
        enabled: isEdit,
    });

    const create = useMutation({
        mutationFn: createExpense,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['dashboard'] });
            navigate('/');
        },
    });

    const update = useMutation({
        mutationFn: ({ id: expenseId, data }) =>
            updateExpense(expenseId, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['dashboard'] });
            navigate('/');
        },
    });

    const handleSubmit = (data) => {
        if (isEdit) {
            return update.mutateAsync({ id, data });
        }
        return create.mutateAsync(data);
    };

    const loading = create.isPending || update.isPending;

    return (
        <div>
            <PageHeader
                title={isEdit ? 'Edit expense' : 'Log expense'}
                action={
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="text-slate-400 hover:text-slate-200"
                    >
                        Cancel
                    </button>
                }
            />
            <ExpenseForm
                initialData={expenseData}
                onSubmit={handleSubmit}
                isLoading={loading}
                submitLabel={isEdit ? 'Update' : 'Add expense'}
            />
        </div>
    );
}
