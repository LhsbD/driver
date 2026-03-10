import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateProfile } from '../api/profile';
import { logout as apiLogout } from '../api/auth';
import ErrorBanner from '../components/shared/ErrorBanner';

export default function Settings() {
    const navigate = useNavigate();
    const user = useAuthStore((s) => s.user);
    const updateUser = useAuthStore((s) => s.updateUser);
    const logoutStore = useAuthStore((s) => s.logout);
    const qc = useQueryClient();
    const [name, setName] = useState(user?.name ?? '');
    const [phone, setPhone] = useState(user?.phone ?? '');
    const [defaultTarget, setDefaultTarget] = useState(
        String(user?.default_daily_target ?? 200)
    );
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const mutation = useMutation({
        mutationFn: (data) => updateProfile(data),
        onSuccess: (res) => {
            updateUser(res.data.data);
            qc.invalidateQueries({ queryKey: ['profile'] });
            setSuccess(true);
            setError('');
            setTimeout(() => setSuccess(false), 3000);
        },
        onError: (err) => {
            setError(
                err.response?.data?.message || 'Failed to update profile'
            );
        },
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        const targetNum = parseFloat(defaultTarget);
        if (isNaN(targetNum) || targetNum < 1) {
            setError('Default target must be at least 1');
            return;
        }
        mutation.mutate({
            name,
            phone: phone || null,
            default_daily_target: targetNum,
        });
    };

    const [loggingOut, setLoggingOut] = useState(false);
    const handleLogout = async () => {
        setLoggingOut(true);
        setError('');
        try {
            await apiLogout();
        } finally {
            logoutStore();
            navigate('/login', { replace: true });
        }
    };

    return (
        <div className="pb-8">
            <h1 className="text-xl font-semibold text-slate-100 mb-6">
                Settings
            </h1>

            {error && (
                <ErrorBanner message={error} onDismiss={() => setError('')} />
            )}
            {success && (
                <div className="mb-4 p-4 rounded-lg bg-green-500/20 border border-green-500/50 text-green-200 text-sm">
                    Profile updated successfully
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <h2 className="text-slate-300 font-medium mb-3">
                        Profile
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">
                                Name
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-slate-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">
                                Email (read-only)
                            </label>
                            <input
                                type="email"
                                value={user?.email ?? ''}
                                readOnly
                                className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-slate-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">
                                Phone
                            </label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-slate-100"
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <h2 className="text-slate-300 font-medium mb-3">
                        Financial settings
                    </h2>
                    <div>
                        <label className="block text-sm text-slate-400 mb-1">
                            Default daily target (MAD)
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            min="1"
                            value={defaultTarget}
                            onChange={(e) =>
                                setDefaultTarget(e.target.value)
                            }
                            className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-600 text-slate-100"
                        />
                    </div>
                </div>

                <div>
                    <h2 className="text-slate-300 font-medium mb-3">About</h2>
                    <p className="text-slate-500 text-sm">
                        DeliveryTrack v1.0 — Currency: MAD
                    </p>
                </div>

                <button
                    type="submit"
                    disabled={mutation.isPending}
                    className="w-full py-4 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold"
                >
                    {mutation.isPending ? 'Saving...' : 'Save changes'}
                </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-700">
                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="w-full py-3 rounded-xl border border-slate-500 text-slate-300 hover:bg-slate-700/50 hover:border-slate-500 disabled:opacity-50"
                >
                    {loggingOut ? 'Logging out...' : 'Log out'}
                </button>
            </div>
        </div>
    );
}
