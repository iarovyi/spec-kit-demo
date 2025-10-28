import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-background flex items-center justify-center px-4">
            <div className="text-center">
                <h1 className="text-6xl font-bold text-signal mb-4">404</h1>
                <h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>
                <p className="text-foreground/70 mb-8">
                    The page you&apos;re looking for doesn&apos;t exist or has been moved.
                </p>
                <Link
                    href="/"
                    className="inline-block px-6 py-3 bg-signal text-white rounded-lg font-medium hover:bg-signal-dark transition focus:outline-none focus:ring-2 focus:ring-signal/50"
                >
                    ← Back to Dashboard
                </Link>
            </div>
        </div>
    );
}
