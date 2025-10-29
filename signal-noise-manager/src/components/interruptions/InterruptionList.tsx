'use client';

import React from 'react';
import { useInterruptionContext } from '@/contexts/InterruptionContext';
import { InterruptionItem } from './InterruptionItem';

export const InterruptionList: React.FC = () => {
    const { interruptions, isLoading, error } = useInterruptionContext();

    if (isLoading) {
        return (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <p className="text-gray-600">Loading interruptions...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800 font-semibold">Error</p>
                <p className="text-red-700 text-sm">{error}</p>
            </div>
        );
    }

    if (interruptions.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <p className="text-gray-600">No interruptions logged yet.</p>
                <p className="text-gray-500 text-sm mt-2">
                    Use the form above to log your first interruption.
                </p>
            </div>
        );
    }

    // Sort interruptions by timestamp descending (most recent first)
    const sortedInterruptions = [...interruptions].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return (
        <div>
            <h2 className="text-xl font-semibold mb-4">
                Recent Interruptions ({interruptions.length})
            </h2>
            <div>
                {sortedInterruptions.map((interruption) => (
                    <InterruptionItem key={interruption.id} interruption={interruption} />
                ))}
            </div>
        </div>
    );
};
