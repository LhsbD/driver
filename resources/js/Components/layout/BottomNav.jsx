import { NavLink } from 'react-router-dom';

const navItems = [
    { to: '/', icon: '🏠', label: 'Home' },
    { to: '/history', icon: '📅', label: 'History' },
    { to: '/analytics', icon: '📊', label: 'Analytics' },
    { to: '/settings', icon: '⚙️', label: 'Settings' },
];

export default function BottomNav() {
    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-700 z-50 safe-area-pb">
            <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
                {navItems.map(({ to, icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === '/'}
                        className={({ isActive }) =>
                            `flex flex-col items-center justify-center flex-1 h-full gap-1 ${
                                isActive
                                    ? 'text-orange-500'
                                    : 'text-slate-500 hover:text-slate-300'
                            }`
                        }
                    >
                        <span className="text-xl">{icon}</span>
                        <span className="text-xs font-medium">{label}</span>
                    </NavLink>
                ))}
            </div>
        </nav>
    );
}
