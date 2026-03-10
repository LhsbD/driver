export function formatMAD(amount) {
    return `${Number(amount).toFixed(2)} MAD`;
}

export function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

export function formatShortDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
    });
}

export function formatDayName(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'long' });
}

export function formatDuration(minutes) {
    if (minutes == null || minutes < 0) return '-';
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    return `${h}h ${m}m`;
}

export function getProgressColor(pct) {
    if (pct >= 100) return 'green';
    if (pct >= 70) return 'yellow';
    if (pct >= 30) return 'orange';
    return 'red';
}

export function formatPercent(value) {
    return `${Number(value).toFixed(1)}%`;
}
