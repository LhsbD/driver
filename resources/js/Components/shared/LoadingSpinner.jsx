export default function LoadingSpinner({ size = 'md' }) {
    const sizeClass =
        size === 'lg' ? 'w-10 h-10' : size === 'sm' ? 'w-5 h-5' : 'w-8 h-8';

    return (
        <div
            className={`${sizeClass} border-2 border-orange-500 border-t-transparent rounded-full animate-spin`}
        />
    );
}
