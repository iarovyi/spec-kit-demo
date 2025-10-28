'use client';

import { useEffect } from 'react';

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error('Application error:', error);
    }, [error]);

    return (
        <div className="min-h-screen bg-background flex items-center justify-center px-4">
            <div className="max-w-md w-full text-center">
                <h2 className="text-3xl font-bold text-red-500 mb-4">Something went wrong!</h2>
                <p className="text-foreground/70 mb-6">
                    An unexpected error occurred. We apologize for the inconvenience.
                </p>
                {error.message && (
                    <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg text-left">
                        <p className="text-sm text-red-800 dark:text-red-200 font-mono">
                            {error.message}
                        </p>
                    </div>
                )}
                <div className="flex gap-3 justify-center">
                    <button
                        onClick={reset}
                        className="px-6 py-3 bg-signal text-white rounded-lg font-medium hover:bg-signal-dark transition focus:outline-none focus:ring-2 focus:ring-signal/50"
                    >
                        Try again
                    </button>
                    <button
                        onClick={() => window.location.href = '/'}
                        className="px-6 py-3 bg-foreground/10 rounded-lg font-medium hover:bg-foreground/20 transition"
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
}
