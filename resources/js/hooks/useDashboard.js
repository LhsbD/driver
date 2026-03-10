import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getDashboard } from '../api/dashboard';
import { clockIn, clockOut } from '../api/sessions';
import { deleteTrip } from '../api/trips';
import { deleteExpense } from '../api/expenses';

export function useDashboard() {
    return useQuery({
        queryKey: ['dashboard', 'today'],
        queryFn: () => getDashboard().then((res) => res.data.data),
        staleTime: 30_000,
        refetchOnWindowFocus: true,
    });
}

export function useClockIn() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: clockIn,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard'] }),
    });
}

export function useClockOut() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: clockOut,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard'] }),
    });
}

export function useDeleteTrip() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: deleteTrip,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard'] }),
    });
}

export function useDeleteExpense() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: deleteExpense,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard'] }),
    });
}
