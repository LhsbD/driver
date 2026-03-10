import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function QuickAddFAB() {
    const [open, setOpen] = useState(false);

    return (
        <div className="fixed bottom-24 right-6 z-40">
            {open && (
                <div className="absolute bottom-16 right-0 flex flex-col gap-2">
                    <Link
                        to="/trips/new"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2 px-4 py-3 bg-orange-600 hover:bg-orange-700 rounded-xl text-white font-medium shadow-lg"
                    >
                        🛵 Add Trip
                    </Link>
                    <Link
                        to="/expenses/new"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2 px-4 py-3 bg-orange-600 hover:bg-orange-700 rounded-xl text-white font-medium shadow-lg"
                    >
                        💸 Add Expense
                    </Link>
                </div>
            )}
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="w-14 h-14 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-2xl font-bold shadow-lg flex items-center justify-center transition-transform"
            >
                {open ? '×' : '+'}
            </button>
        </div>
    );
}
