import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

export default function AppLayout() {
    return (
        <div className="min-h-screen pb-20">
            <main className="max-w-lg mx-auto px-4">
                <Outlet />
            </main>
            <BottomNav />
        </div>
    );
}
