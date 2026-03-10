import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import TripForm from '../components/forms/TripForm';
import { createTrip, updateTrip, getTrip } from '../api/trips';
import PageHeader from '../components/shared/PageHeader';

export default function LogTrip() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = !!id;
    const qc = useQueryClient();

    const { data: tripData } = useQuery({
        queryKey: ['trip', id],
        queryFn: () => getTrip(id).then((r) => r.data.data),
        enabled: isEdit,
    });

    const create = useMutation({
        mutationFn: createTrip,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['dashboard'] });
            navigate('/');
        },
    });

    const update = useMutation({
        mutationFn: ({ id: tripId, data }) => updateTrip(tripId, data),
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
                title={isEdit ? 'Edit trip' : 'Log trip'}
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
            <TripForm
                initialData={tripData}
                onSubmit={handleSubmit}
                isLoading={loading}
                submitLabel={isEdit ? 'Update' : 'Add trip'}
            />
        </div>
    );
}
